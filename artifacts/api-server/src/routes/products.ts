import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, optionGroupsTable, optionsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

// GET /products
router.get("/", async (req, res) => {
  try {
    const { category, featured } = req.query;
    let query = db.select().from(productsTable);

    const products = await db.select().from(productsTable);

    let filtered = products;
    if (category) {
      filtered = filtered.filter((p) => p.category === category);
    }
    if (featured !== undefined) {
      const isFeatured = featured === "true";
      filtered = filtered.filter((p) => p.featured === isFeatured);
    }

    const result = filtered.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      basePrice: parseFloat(p.basePrice),
      category: p.category,
      shortDescription: p.shortDescription,
      images: p.images,
      featured: p.featured,
      badge: p.badge,
      rating: p.rating ? parseFloat(p.rating) : 4.5,
      reviewCount: p.reviewCount ?? 0,
    }));

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error listing products");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /products/featured
router.get("/featured", async (req, res) => {
  try {
    const products = await db.select().from(productsTable).where(eq(productsTable.featured, true));
    const result = products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      basePrice: parseFloat(p.basePrice),
      category: p.category,
      shortDescription: p.shortDescription,
      images: p.images,
      featured: p.featured,
      badge: p.badge,
      rating: p.rating ? parseFloat(p.rating) : 4.5,
      reviewCount: p.reviewCount ?? 0,
    }));
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error getting featured products");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /products/stats
router.get("/stats", async (req, res) => {
  try {
    const products = await db.select().from(productsTable);
    const featuredCount = products.filter((p) => p.featured).length;
    const categories = [...new Set(products.map((p) => p.category))];
    const avgRating =
      products.length > 0
        ? products.reduce((sum, p) => sum + (p.rating ? parseFloat(p.rating) : 4.5), 0) / products.length
        : 4.5;

    res.json({
      totalProducts: products.length,
      featuredCount,
      categories,
      avgRating: Math.round(avgRating * 10) / 10,
    });
  } catch (err) {
    req.log.error({ err }, "Error getting product stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /products/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
    if (!product) return res.status(404).json({ error: "Product not found" });

    res.json({
      id: product.id,
      name: product.name,
      slug: product.slug,
      basePrice: parseFloat(product.basePrice),
      category: product.category,
      shortDescription: product.shortDescription,
      description: product.description,
      images: product.images,
      specs: product.specs,
      featured: product.featured,
      badge: product.badge,
      rating: product.rating ? parseFloat(product.rating) : 4.5,
      reviewCount: product.reviewCount ?? 0,
    });
  } catch (err) {
    req.log.error({ err }, "Error getting product");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /products/:id/options
router.get("/:id/options", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const groups = await db
      .select()
      .from(optionGroupsTable)
      .where(eq(optionGroupsTable.productId, id));

    const result = await Promise.all(
      groups.map(async (group) => {
        const opts = await db
          .select()
          .from(optionsTable)
          .where(eq(optionsTable.groupId, group.id));
        return {
          id: group.id,
          name: group.name,
          type: group.type,
          options: opts.map((o) => ({
            id: o.id,
            label: o.label,
            priceDelta: parseFloat(o.priceDelta),
            default: o.isDefault,
            description: o.description,
          })),
        };
      })
    );

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error getting product options");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
