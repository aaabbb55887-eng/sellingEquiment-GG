import { Router, type Request, type Response, type NextFunction } from "express";
import { createHmac } from "crypto";
import multer from "multer";
import { db } from "@workspace/db";
import {
  productsTable,
  optionGroupsTable,
  optionsTable,
  settingsTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { removeBackgroundAndSave, saveRawFile } from "../lib/image-processing";
import { getMergedSettings } from "../lib/settings";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });
const uploadVideo = multer({ storage: multer.memoryStorage(), limits: { fileSize: 100 * 1024 * 1024 } });

/* ─── AUTH HELPERS ─── */

function makeToken(): string {
  const secret = process.env.SESSION_SECRET ?? "fallback-secret";
  return createHmac("sha256", secret).update("netforge-admin-v1").digest("hex");
}

function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"] ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (token && token === makeToken()) return next();
  res.status(401).json({ error: "Unauthorized" });
}

/* ─── AUTH ENDPOINTS (public — no middleware) ─── */

router.post("/auth", (req, res) => {
  const { pin } = req.body ?? {};
  const expected = process.env.ADMIN_PIN;
  if (!expected) {
    return res.status(500).json({ error: "ADMIN_PIN not configured" });
  }
  if (!pin || String(pin) !== String(expected)) {
    return res.status(401).json({ error: "Incorrect PIN" });
  }
  res.json({ token: makeToken() });
});

router.get("/verify", (req, res) => {
  const authHeader = req.headers["authorization"] ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  res.json({ valid: token === makeToken() });
});

/* ─── PROTECT ALL REMAINING ADMIN ROUTES ─── */

router.use(authMiddleware);

/* ─── PRODUCT IMPORT (paste a product URL, extract name/price/images) ─── */

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function matchMeta(html: string, keys: string[]): string | null {
  for (const key of keys) {
    const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']*)["']`, "i");
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${key}["']`, "i");
    const m = html.match(re1) || html.match(re2);
    if (m?.[1]) return decodeEntities(m[1]);
  }
  return null;
}

function findPriceInObject(obj: any, depth = 0): number | null {
  if (!obj || typeof obj !== "object" || depth > 4) return null;
  if (obj.offers) {
    const offers = Array.isArray(obj.offers) ? obj.offers : [obj.offers];
    for (const o of offers) {
      if (o?.price) {
        const n = parseFloat(String(o.price).replace(/[^0-9.]/g, ""));
        if (!isNaN(n) && n > 0) return n;
      }
    }
  }
  if (obj.price) {
    const n = parseFloat(String(obj.price).replace(/[^0-9.]/g, ""));
    if (!isNaN(n) && n > 0) return n;
  }
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (val && typeof val === "object") {
      const found = findPriceInObject(val, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

function extractPrice(html: string): number | null {
  const ldMatches = html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  for (const m of ldMatches) {
    try {
      const json = JSON.parse(m[1].trim());
      const candidates = Array.isArray(json) ? json : [json];
      for (const c of candidates) {
        const price = findPriceInObject(c);
        if (price) return price;
      }
    } catch {
      // ignore malformed JSON-LD blocks
    }
  }
  const metaPrice = matchMeta(html, ["product:price:amount", "og:price:amount", "twitter:data1"]);
  if (metaPrice) {
    const n = parseFloat(metaPrice.replace(/[^0-9.]/g, ""));
    if (!isNaN(n) && n > 0) return n;
  }
  const itemPropMatch =
    html.match(/itemprop=["']price["'][^>]*content=["']([^"']+)["']/i) ||
    html.match(/<[^>]+itemprop=["']price["'][^>]*>\s*\$?\s*([\d,.]+)/i);
  if (itemPropMatch?.[1]) {
    const n = parseFloat(itemPropMatch[1].replace(/[^0-9.]/g, ""));
    if (!isNaN(n) && n > 0) return n;
  }
  const dollarMatch = html.match(/\$\s?(\d{1,5}(?:,\d{3})*(?:\.\d{2})?)/);
  if (dollarMatch?.[1]) {
    const n = parseFloat(dollarMatch[1].replace(/,/g, ""));
    if (!isNaN(n) && n > 0) return n;
  }
  return null;
}

function extractProductInfo(html: string, sourceUrl: string) {
  const title =
    matchMeta(html, ["og:title", "twitter:title"]) ||
    decodeEntities(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "");
  const description = matchMeta(html, ["og:description", "description", "twitter:description"]);
  let image = matchMeta(html, ["og:image:secure_url", "og:image", "twitter:image"]);
  if (image?.startsWith("//")) image = "https:" + image;
  if (image && !/^https?:\/\//i.test(image)) {
    try {
      image = new URL(image, sourceUrl).toString();
    } catch {
      image = null;
    }
  }
  const basePrice = extractPrice(html);

  return {
    name: title || "",
    shortDescription: description ? description.slice(0, 160) : "",
    description: description || "",
    basePrice,
    images: image ? [image] : [],
    sourceUrl,
  };
}

// Fetches an external image and runs it through background removal, saving
// it into attached_assets. Returns null (rather than throwing) on any
// failure so callers can fall back to the original image URL instead of
// failing the whole import.
async function fetchAndStripBackground(imageUrl: string, log: Request["log"]): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const imgResponse = await fetch(imageUrl, { signal: controller.signal });
      if (!imgResponse.ok) return null;
      const buf = Buffer.from(await imgResponse.arrayBuffer());
      const name = decodeURIComponent(imageUrl.split("/").pop()?.split("?")[0] || "product-image");
      return await removeBackgroundAndSave(buf, name);
    } finally {
      clearTimeout(timeout);
    }
  } catch (err) {
    log.warn({ err, imageUrl }, "admin: background removal on imported image failed, using original");
    return null;
  }
}

router.post("/products/import-url", async (req, res) => {
  const { url } = req.body ?? {};
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "A product URL is required" });
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return res.status(400).json({ error: "That doesn't look like a valid URL" });
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return res.status(400).json({ error: "URL must start with http:// or https://" });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(parsed.toString(), {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (!response.ok) {
      return res.status(502).json({ error: `That site responded with ${response.status}` });
    }
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html") && !contentType.includes("xhtml")) {
      return res.status(422).json({ error: "That URL doesn't point to a product page" });
    }
    const raw = await response.text();
    const html = raw.slice(0, 500_000);
    const extracted = extractProductInfo(html, parsed.toString());
    if (!extracted.name) {
      return res.status(422).json({ error: "Couldn't find product details on that page" });
    }

    // Strip the background from the fetched product photo so it matches the
    // site's transparent-cutout look, falling back to the original if it fails.
    if (extracted.images.length > 0) {
      const cleaned = await fetchAndStripBackground(extracted.images[0], req.log);
      if (cleaned) extracted.images = [cleaned];
    }

    res.json(extracted);
  } catch (err: any) {
    if (err?.name === "AbortError") {
      return res.status(504).json({ error: "Timed out fetching that page" });
    }
    req.log.error({ err }, "admin: import product from url");
    res.status(502).json({ error: "Couldn't reach that URL" });
  } finally {
    clearTimeout(timeout);
  }
});

router.post("/products/upload-image", upload.single("image"), async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "No image file was uploaded" });
  }
  if (!file.mimetype.startsWith("image/")) {
    return res.status(400).json({ error: "File must be an image" });
  }
  try {
    const publicPath = await removeBackgroundAndSave(file.buffer, file.originalname);
    return res.json({ path: publicPath });
  } catch (err) {
    req.log.error({ err }, "admin: upload image / remove background");
    // Last-resort fallback: save raw without any processing
    try {
      const publicPath = await saveRawFile(file.buffer, file.originalname);
      return res.json({ path: publicPath });
    } catch (err2) {
      req.log.error({ err: err2 }, "admin: upload image / raw fallback also failed");
      return res.status(500).json({ error: "Couldn't save that image. Try a different file." });
    }
  }
});

// Upload a hero background image — saved raw (no background removal, keeps the full scene)
router.post("/settings/upload-image", upload.single("image"), async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "No image file was uploaded" });
  }
  if (!file.mimetype.startsWith("image/")) {
    return res.status(400).json({ error: "File must be an image" });
  }
  try {
    const publicPath = await saveRawFile(file.buffer, file.originalname);
    return res.json({ path: publicPath });
  } catch (err) {
    req.log.error({ err }, "admin: upload bg image");
    return res.status(500).json({ error: "Couldn't save that image. Try a different file." });
  }
});

/* ─── PRODUCTS ─── */

router.get("/products", async (req, res) => {
  try {
    const products = await db.select().from(productsTable).orderBy(productsTable.id);
    res.json(
      products.map((p) => ({
        ...p,
        basePrice: parseFloat(p.basePrice),
        rating: p.rating ? parseFloat(p.rating) : 4.5,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "admin: list products");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [p] = await db.select().from(productsTable).where(eq(productsTable.id, id));
    if (!p) return res.status(404).json({ error: "Not found" });
    res.json({ ...p, basePrice: parseFloat(p.basePrice), rating: p.rating ? parseFloat(p.rating) : 4.5 });
  } catch (err) {
    req.log.error({ err }, "admin: get product");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/products", async (req, res) => {
  try {
    const { name, slug, basePrice, category, shortDescription, description, images, specs, featured, badge, rating, reviewCount } = req.body;
    const [p] = await db
      .insert(productsTable)
      .values({
        name,
        slug,
        basePrice: String(basePrice),
        category,
        shortDescription,
        description: description || "",
        images: images || [],
        specs: specs || [],
        featured: !!featured,
        badge: badge || null,
        rating: rating ? String(rating) : "4.5",
        reviewCount: reviewCount || 0,
      })
      .returning();
    res.status(201).json({ ...p, basePrice: parseFloat(p.basePrice) });
  } catch (err) {
    req.log.error({ err }, "admin: create product");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, slug, basePrice, category, shortDescription, description, images, specs, featured, badge, rating, reviewCount } = req.body;
    const [p] = await db
      .update(productsTable)
      .set({
        name,
        slug,
        basePrice: String(basePrice),
        category,
        shortDescription,
        description,
        images,
        specs,
        featured: !!featured,
        badge: badge || null,
        rating: rating ? String(rating) : "4.5",
        reviewCount: reviewCount || 0,
      })
      .where(eq(productsTable.id, id))
      .returning();
    if (!p) return res.status(404).json({ error: "Not found" });
    res.json({ ...p, basePrice: parseFloat(p.basePrice) });
  } catch (err) {
    req.log.error({ err }, "admin: update product");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(optionGroupsTable).where(eq(optionGroupsTable.productId, id));
    await db.delete(productsTable).where(eq(productsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "admin: delete product");
    res.status(500).json({ error: "Internal server error" });
  }
});

/* ─── OPTION GROUPS ─── */

router.get("/option-groups", async (req, res) => {
  try {
    const productId = req.query.productId ? parseInt(req.query.productId as string) : undefined;
    const groups = productId
      ? await db.select().from(optionGroupsTable).where(eq(optionGroupsTable.productId, productId))
      : await db.select().from(optionGroupsTable);
    res.json(groups);
  } catch (err) {
    req.log.error({ err }, "admin: list option groups");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/option-groups", async (req, res) => {
  try {
    const { productId, name, type, sortOrder } = req.body;
    const [g] = await db.insert(optionGroupsTable).values({ productId, name, type: type || "radio", sortOrder: sortOrder || 0 }).returning();
    res.status(201).json(g);
  } catch (err) {
    req.log.error({ err }, "admin: create option group");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/option-groups/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, type, sortOrder } = req.body;
    const [g] = await db.update(optionGroupsTable).set({ name, type, sortOrder }).where(eq(optionGroupsTable.id, id)).returning();
    res.json(g);
  } catch (err) {
    req.log.error({ err }, "admin: update option group");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/option-groups/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(optionsTable).where(eq(optionsTable.groupId, id));
    await db.delete(optionGroupsTable).where(eq(optionGroupsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "admin: delete option group");
    res.status(500).json({ error: "Internal server error" });
  }
});

/* ─── OPTIONS ─── */

router.get("/options", async (req, res) => {
  try {
    const groupId = req.query.groupId ? parseInt(req.query.groupId as string) : undefined;
    const opts = groupId
      ? await db.select().from(optionsTable).where(eq(optionsTable.groupId, groupId))
      : await db.select().from(optionsTable);
    res.json(opts.map(o => ({ ...o, priceDelta: parseFloat(o.priceDelta) })));
  } catch (err) {
    req.log.error({ err }, "admin: list options");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/options", async (req, res) => {
  try {
    const { groupId, label, priceDelta, isDefault, description, sortOrder } = req.body;
    const [o] = await db.insert(optionsTable).values({
      groupId, label, priceDelta: String(priceDelta || 0),
      isDefault: !!isDefault, description: description || null, sortOrder: sortOrder || 0,
    }).returning();
    res.status(201).json({ ...o, priceDelta: parseFloat(o.priceDelta) });
  } catch (err) {
    req.log.error({ err }, "admin: create option");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/options/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { label, priceDelta, isDefault, description, sortOrder } = req.body;
    const [o] = await db.update(optionsTable).set({
      label, priceDelta: String(priceDelta || 0),
      isDefault: !!isDefault, description: description || null, sortOrder: sortOrder || 0,
    }).where(eq(optionsTable.id, id)).returning();
    res.json({ ...o, priceDelta: parseFloat(o.priceDelta) });
  } catch (err) {
    req.log.error({ err }, "admin: update option");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/options/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(optionsTable).where(eq(optionsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "admin: delete option");
    res.status(500).json({ error: "Internal server error" });
  }
});

/* ─── SETTINGS ─── */

router.get("/settings", async (req, res) => {
  try {
    const settings = await getMergedSettings();
    res.json(settings);
  } catch (err) {
    req.log.error({ err }, "admin: get settings");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/settings", async (req, res) => {
  try {
    const updates: Record<string, string> = req.body;
    for (const [key, value] of Object.entries(updates)) {
      await db
        .insert(settingsTable)
        .values({ key, value: String(value) })
        .onConflictDoUpdate({ target: settingsTable.key, set: { value: String(value), updatedAt: new Date() } });
    }
    const settings = await getMergedSettings();
    res.json(settings);
  } catch (err) {
    req.log.error({ err }, "admin: update settings");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/settings/upload-video", uploadVideo.single("video"), async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "No video file was uploaded" });
  }
  if (!file.mimetype.startsWith("video/")) {
    return res.status(400).json({ error: "File must be a video" });
  }
  try {
    const publicPath = await saveRawFile(file.buffer, file.originalname);
    return res.json({ path: publicPath });
  } catch (err) {
    req.log.error({ err }, "admin: upload hero background video");
    return res.status(500).json({ error: "Couldn't save that video. Try a different file." });
  }
});

/* ─── ORDERS (read-only) ─── */

router.get("/orders", async (req, res) => {
  try {
    const { ordersTable } = await import("@workspace/db");
    const orders = await db.select().from(ordersTable).orderBy(ordersTable.id);
    res.json(orders.map(o => ({
      id: o.id, status: o.status,
      customer: o.customerInfo,
      total: parseFloat(o.total),
      createdAt: o.createdAt,
    })));
  } catch (err) {
    req.log.error({ err }, "admin: list orders");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
