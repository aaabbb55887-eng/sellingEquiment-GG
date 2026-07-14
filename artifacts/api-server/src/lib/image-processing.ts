import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { removeBackground } from "@imgly/background-removal-node";

// The workspace-level `attached_assets` directory is symlinked into
// `artifacts/router-store/public/attached_assets`, which Vite serves as
// static files at `/attached_assets/<filename>`. esbuild bundles this
// module into a single `dist/index.mjs`, so `import.meta.url` at runtime
// points at `artifacts/api-server/dist/index.mjs` — three levels up from
// there is the workspace root.
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const ATTACHED_ASSETS_DIR = path.resolve(currentDir, "../../../attached_assets");

function slugifyBaseName(name: string): string {
  const base = name.replace(/\.[^.]+$/, "");
  return base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "image";
}

/**
 * Saves a raw file buffer (no processing) into the shared `attached_assets`
 * directory, preserving its original extension. Used for media — like hero
 * background videos — that should not go through background removal.
 *
 * Returns the public path (e.g. "/attached_assets/foo_173..._raw.mp4").
 */
export async function saveRawFile(
  input: Buffer,
  originalName: string,
): Promise<string> {
  await mkdir(ATTACHED_ASSETS_DIR, { recursive: true });

  const ext = path.extname(originalName) || "";
  const base = slugifyBaseName(originalName);
  const filename = `${base}_${Date.now()}${ext}`;
  const outputPath = path.join(ATTACHED_ASSETS_DIR, filename);
  await writeFile(outputPath, input);

  return `/attached_assets/${filename}`;
}

/**
 * Runs an image buffer through background removal and saves the resulting
 * transparent PNG into the shared `attached_assets` directory.
 *
 * Returns the public path (e.g. "/attached_assets/foo_no_bg.png") the
 * frontend can use directly, or throws if background removal fails.
 */
export async function removeBackgroundAndSave(
  input: Buffer,
  originalName: string,
): Promise<string> {
  await mkdir(ATTACHED_ASSETS_DIR, { recursive: true });

  try {
    const blob = new Blob([new Uint8Array(input)]);
    const resultBlob = await removeBackground(blob);
    const resultBuffer = Buffer.from(await resultBlob.arrayBuffer());

    const base = slugifyBaseName(originalName);
    const filename = `${base}_${Date.now()}_no_bg.png`;
    const outputPath = path.join(ATTACHED_ASSETS_DIR, filename);
    await writeFile(outputPath, resultBuffer);
    return `/attached_assets/${filename}`;
  } catch {
    // Background removal failed — fall back to saving the original file as-is
    return saveRawFile(input, originalName);
  }
}
