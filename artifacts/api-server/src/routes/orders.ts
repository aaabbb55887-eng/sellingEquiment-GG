import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, cartsTable, cartItemsTable, productsTable, optionsTable, optionGroupsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

// POST /orders
router.post("/", async (req, res) => {
  try {
    const sessionKey = req.headers["x-session-key"] as string | undefined;
    if (!sessionKey) return res.status(401).json({ error: "Missing session key" });
    const { cartId, customer, shipping } = req.body;

    // Verify the cartId belongs to the caller's session to prevent IDOR
    const [sessionCart] = await db.select().from(cartsTable).where(eq(cartsTable.sessionKey, sessionKey));
    if (!sessionCart || sessionCart.id !== cartId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const items = await db.select().from(cartItemsTable).where(eq(cartItemsTable.cartId, cartId));
    if (items.length === 0) return res.status(400).json({ error: "Cart is empty" });

    const enrichedItems = await Promise.all(
      items.map(async (item) => {
        const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
        const selectedOptionIds = (item.selectedOptionIds as number[]) || [];

        const selectedOptions = await Promise.all(
          selectedOptionIds.map(async (optId) => {
            const [opt] = await db.select().from(optionsTable).where(eq(optionsTable.id, optId));
            if (!opt) return null;
            const [group] = await db.select().from(optionGroupsTable).where(eq(optionGroupsTable.id, opt.groupId));
            return { groupName: group?.name || "", optionLabel: opt.label };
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
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    const [order] = await db.insert(ordersTable).values({
      sessionKey,
      status: "confirmed",
      customerInfo: customer,
      shippingInfo: shipping,
      subtotal: subtotal.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2),
      items: enrichedItems,
    }).returning();

    // Clear the cart
    await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cartId));

    res.status(201).json({
      id: order.id,
      status: order.status,
      customer: order.customerInfo,
      shipping: order.shippingInfo,
      items: enrichedItems,
      subtotal: parseFloat(order.subtotal),
      tax: parseFloat(order.tax),
      total: parseFloat(order.total),
      createdAt: order.createdAt?.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error creating order");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /orders/:id
router.get("/:id", async (req, res) => {
  try {
    const sessionKey = req.headers["x-session-key"] as string | undefined;
    if (!sessionKey) return res.status(401).json({ error: "Missing session key" });
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
    if (!order) return res.status(404).json({ error: "Order not found" });

    // Strictly scope to the session that created the order.
    // Orders without a sessionKey (legacy rows created before this check was
    // introduced) are treated as inaccessible until ownership can be
    // established — do not fall back to an open read.
    if (!order.sessionKey || order.sessionKey !== sessionKey) {
      return res.status(403).json({ error: "Forbidden" });
    }

    res.json({
      id: order.id,
      status: order.status,
      customer: order.customerInfo,
      shipping: order.shippingInfo,
      items: order.items,
      subtotal: parseFloat(order.subtotal),
      tax: parseFloat(order.tax),
      total: parseFloat(order.total),
      createdAt: order.createdAt?.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error getting order");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
