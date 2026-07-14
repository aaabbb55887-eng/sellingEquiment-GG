import { Router } from "express";
import { getMergedSettings } from "../lib/settings";

const router = Router();

// GET /api/settings — public, read-only site settings (store name, hero
// copy/background, accent color, announcement bar). Used by the storefront
// to render the homepage hero; no admin auth required.
router.get("/", async (req, res) => {
  try {
    const settings = await getMergedSettings();
    res.json(settings);
  } catch (err) {
    req.log.error({ err }, "settings: get");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
