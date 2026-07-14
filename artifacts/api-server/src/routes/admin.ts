import { Router, type Request, type Response, type NextFunction } from "express";
import { createHmac } from "crypto";
import { db } from "@workspace/db";
import {
  productsTable,
  optionGroupsTable,
  optionsTable,
  settingsTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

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

const DEFAULT_SETTINGS: Record<string, string> = {
  storeName: "NETFORGE",
  heroTitle: "DOMINATE THE NETWORK",
  heroSubtitle: "We build high-performance, military-grade networking hardware for enthusiasts who refuse to compromise on latency, bandwidth, or aesthetic.",
  heroCtaText: "CONFIGURE YOURS",
  accentColor: "#00ff88",
  announcementBar: "FREE SHIPPING ON ALL ORDERS OVER $299 | LIFETIME SUPPORT",
  announcementEnabled: "true",
  featuredProductId: "1",
};

router.get("/settings", async (req, res) => {
  try {
    const rows = await db.select().from(settingsTable);
    const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
    for (const row of rows) settings[row.key] = row.value;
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
    const rows = await db.select().from(settingsTable);
    const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
    for (const row of rows) settings[row.key] = row.value;
    res.json(settings);
  } catch (err) {
    req.log.error({ err }, "admin: update settings");
    res.status(500).json({ error: "Internal server error" });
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
