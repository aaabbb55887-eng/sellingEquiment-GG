import { pgTable, serial, text, numeric, boolean, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  basePrice: numeric("base_price", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(),
  shortDescription: text("short_description").notNull(),
  description: text("description").notNull(),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  specs: jsonb("specs").$type<{ label: string; value: string }[]>().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  badge: text("badge"),
  rating: numeric("rating", { precision: 3, scale: 2 }).default("4.5"),
  reviewCount: integer("review_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const optionGroupsTable = pgTable("option_groups", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => productsTable.id),
  name: text("name").notNull(),
  type: text("type").notNull().default("radio"), // radio | select | checkbox
  sortOrder: integer("sort_order").notNull().default(0),
});

export const optionsTable = pgTable("options", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").notNull().references(() => optionGroupsTable.id),
  label: text("label").notNull(),
  priceDelta: numeric("price_delta", { precision: 10, scale: 2 }).notNull().default("0"),
  isDefault: boolean("is_default").notNull().default(false),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const cartsTable = pgTable("carts", {
  id: serial("id").primaryKey(),
  sessionKey: text("session_key").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cartItemsTable = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  cartId: integer("cart_id").notNull().references(() => cartsTable.id),
  productId: integer("product_id").notNull().references(() => productsTable.id),
  quantity: integer("quantity").notNull().default(1),
  selectedOptionIds: jsonb("selected_option_ids").$type<number[]>().notNull().default([]),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  sessionKey: text("session_key").notNull().default("legacy"),
  status: text("status").notNull().default("pending"),
  customerInfo: jsonb("customer_info").$type<{
    firstName: string; lastName: string; email: string; phone: string;
  }>().notNull(),
  shippingInfo: jsonb("shipping_info").$type<{
    address: string; city: string; state: string; zip: string; country: string;
  }>().notNull(),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  tax: numeric("tax", { precision: 10, scale: 2 }).notNull(),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  items: jsonb("items").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProductSchema = createInsertSchema(productsTable);
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;

export const insertCartItemSchema = createInsertSchema(cartItemsTable);
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type CartItem = typeof cartItemsTable.$inferSelect;
