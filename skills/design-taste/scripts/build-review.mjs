// Builds a self-contained love-or-pass page from a folder of screenshots.
// Usage: bun build-review.mjs <image-folder> <output.html> [site name]
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

const [dir, out, site = "this site"] = process.argv.slice(2);
if (!dir || !out) {
  console.error('Usage: bun build-review.mjs <image-folder> <output.html> ["site name"]');
  process.exit(1);
}
const types = { ".jpg": "jpeg", ".jpeg": "jpeg", ".png": "png", ".webp": "webp", ".avif": "avif" };
const items = readdirSync(dir)
  .filter((f) => types[extname(f).toLowerCase()])
  .sort()
  .map((f) => ({
    name: f, // full filename: votes are keyed by it, and a.jpg and a.png must stay separate
    src: `data:image/${types[extname(f).toLowerCase()]};base64,${readFileSync(join(dir, f)).toString("base64")}`,
  }));
if (!items.length) {
  console.error(`No images found in ${dir}`);
  process.exit(1);
}
// "<" is escaped so a file or site name can't close the script tag.
const data = JSON.stringify({ site, items }).replace(/</g, "\\u003c");
const page = readFileSync(join(import.meta.dirname, "review.html"), "utf8");
writeFileSync(out, page.replace("__DATA__", () => data));
console.log(`${items.length} designs -> ${out}`);
