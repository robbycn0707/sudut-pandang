// Render beberapa frame jadi PNG buat dicek cepat, cukup satu kali bundle.
// Usage: node scripts/cek-frame.mjs <compositionId> <frame1,frame2,...> <outDir>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const [id, frames, outDir] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id, inputProps: {} });
for (const fr of frames.split(",").map(Number)) {
  const output = path.join(outDir, `f${String(fr).padStart(4, "0")}.png`);
  await renderStill({ serveUrl, composition, frame: fr, output, scale: 0.5, chromiumOptions: { gl: process.env.GL || null } });
  console.log("ok", output);
}
