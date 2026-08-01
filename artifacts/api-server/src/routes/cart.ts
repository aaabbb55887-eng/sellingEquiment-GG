import { Router } from "express";
import { db } from "@workspace/db";
import { cartsTable, cartItemsTable, productsTable, optionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

async function getOrCreateCart(sessionKey: string) {
  let [cart] = await db.select().from(cartsTable).where(eq(cartsTable.sessionKey, sessionKey));
  if (!cart) {
    [cart] = await db.insert(cartsTable).values({ sessionKey }).returning();
  }
  return cart;
}

async function buildCartResponse(cartId: number) {
  const items = await db.select().from(cartItemsTable).where(eq(cartItemsTable.cartId, cartId));
  const [cart] = await db.select().from(cartsTable).where(eq(cartsTable.id, cartId));

  const enrichedItems = await Promise.all(
    items.map(async (item) => {
      const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
      const selectedOptionIds = (item.selectedOptionIds as number[]) || [];

      const selectedOptions = await Promise.all(
        selectedOptionIds.map(async (optId) => {
          const [opt] = await db.select().from(optionsTable).where(eq(optionsTable.id, optId));
          if (!opt) return null;
          const { optionGroupsTable } = await import("@workspace/db");
          const [group] = await db.select().from(optionGroupsTable).where(eq(optionGroupsTable.id, opt.groupId));
          return opt ? { groupName: group?.name || "", optionLabel: opt.label } : null;
        })
      );

      return {
        id: item.id,
        productId: item.productId,
        productName: product?.name || "",
        productImage: product?.images?.[0] || "",
        quantity: item.quantity,
        unitPrice: parseFloat(item.unitPrice),
        selectedOptions: selectedOptions.filter(Boolean),
      };
    })
  );

  const subtotal = enrichedItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const itemCount = enrichedItems.reduce((sum, i) => sum + i.quantity, 0);

  return {
    id: cartId,
    items: enrichedItems,
    subtotal: Math.round(subtotal * 100) / 100,
    itemCount,
  };
}

// GET /cart
router.get("/", async (req, res) => {
  try {
    const sessionKey = (req.headers["x-session-key"] as string) || "default";
    const cart = await getOrCreateCart(sessionKey);
    res.json(await buildCartResponse(cart.id));
  } catch (err) {
    req.log.error({ err }, "Error getting cart");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /cart/items
router.post("/items", async (req, res) => {
  try {
    const sessionKey = (req.headers["x-session-key"] as string) || "default";
    const cart = await getOrCreateCart(sessionKey);
    const { productId, quantity, selectedOptionIds = [] } = req.body;

    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
    if (!product) return res.status(404).json({ error: "Product not found" });

    // Calculate unit price including options
    let priceDelta = 0;
    if (selectedOptionIds.length > 0) {
      const opts = await db.select().from(optionsTable);
      for (const optId of selectedOptionIds) {
        const opt = opts.find((o) => o.id === optId);
        if (opt) priceDelta += parseFloat(opt.priceDelta);
      }
    }

    const unitPrice = parseFloat(product.basePrice) + priceDelta;

    await db.insert(cartItemsTable).values({
      cartId: cart.id,
      productId,
      quantity,
      selectedOptionIds,
      unitPrice: unitPrice.toFixed(2),
    });

    res.status(201).json(await buildCartResponse(cart.id));
  } catch (err) {
    req.log.error({ err }, "Error adding cart item");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /cart/items/:itemId
router.patch("/items/:itemId", async (req, res) => {
  try {
    const sessionKey = req.headers["x-session-key"] as string | undefined;
    if (!sessionKey) return res.status(401).json({ error: "Missing session key" });
    const itemId = parseInt(req.params.itemId);
    const { quantity } = req.body;

    const [item] = await db.select().from(cartItemsTable).where(eq(cartItemsTable.id, itemId));
    if (!item) return res.status(404).json({ error: "Item not found" });

    // Verify ownership: the item must belong to the caller's session cart
    const [sessionCart] = await db.select().from(cartsTable).where(eq(cartsTable.sessionKey, sessionKey));
    if (!sessionCart || item.cartId !== sessionCart.id) {
      return res.status(403).json({ error: "Forbidden" });
    }

    if (quantity <= 0) {
      await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
    } else {
      await db.update(cartItemsTable).set({ quantity }).where(eq(cartItemsTable.id, itemId));
    }

    res.json(await buildCartResponse(item.cartId));
  } catch (err) {
    req.log.error({ err }, "Error updating cart item");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /cart/items/:itemId
router.delete("/items/:itemId", async (req, res) => {
  try {
    const sessionKey = req.headers["x-session-key"] as string | undefined;
    if (!sessionKey) return res.status(401).json({ error: "Missing session key" });
    const itemId = parseInt(req.params.itemId);

    const [item] = await db.select().from(cartItemsTable).where(eq(cartItemsTable.id, itemId));
    if (!item) return res.status(404).json({ error: "Item not found" });

    // Verify ownership: the item must belong to the caller's session cart
    const [sessionCart] = await db.select().from(cartsTable).where(eq(cartsTable.sessionKey, sessionKey));
    if (!sessionCart || item.cartId !== sessionCart.id) {
      return res.status(403).json({ error: "Forbidden" });
    }

    await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
    res.json(await buildCartResponse(item.cartId));
  } catch (err) {
    req.log.error({ err }, "Error removing cart item");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
