import { db } from "@workspace/db";
import { settingsTable } from "@workspace/db";

/**
 * Default site settings. `heroBgType` controls what renders behind the
 * homepage hero banner: "none" keeps the plain dark/gradient backdrop,
 * "image" shows a full-bleed image (heroBgImageUrl), and "video" shows a
 * looping muted background video (heroBgVideoUrl).
 */
export const DEFAULT_SETTINGS: Record<string, string> = {
  storeName: "NETFORGE",
  heroTitle: "DOMINATE THE NETWORK",
  heroSubtitle: "We build high-performance, military-grade networking hardware for enthusiasts who refuse to compromise on latency, bandwidth, or aesthetic.",
  heroCtaText: "CONFIGURE YOURS",
  accentColor: "#00ff88",
  announcementBar: "FREE SHIPPING ON ALL ORDERS OVER $299 | LIFETIME SUPPORT",
  announcementEnabled: "true",
  featuredProductId: "1",
  heroBgType: "none",
  heroBgImageUrl: "",
  heroBgVideoUrl: "",
  // Optional custom hero product photo, layered on top of the background.
  // When empty, the hero falls back to auto-rotating the featured products.
  heroProductImageUrl: "",
  heroProductImageX: "50",
  heroProductImageY: "50",
  heroProductImageZoom: "100",
};

export async function getMergedSettings(): Promise<Record<string, string>> {
  const rows = await db.select().from(settingsTable);
  const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const row of rows) settings[row.key] = row.value;
  return settings;
}
