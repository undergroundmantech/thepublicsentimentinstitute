// Nov 24 2026 storage cut. Gzips the big per item data folders the site reads through app/lib/gzjson.ts (browser) and
// app/lib/gzjsonFs.ts (server): every plain .json in them becomes .json.gz and the plain file is removed. A plain file
// next to an older .json.gz (a fresh export) replaces it. Runs before every build (package.json prebuild); safe to rerun.
//   node scripts/compress-data.mjs [repoRoot]
import { readdirSync, readFileSync, writeFileSync, unlinkSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const root = process.argv[2] || process.cwd();
// whole folders, every .json inside them, and single files by pattern
const DIRS = ["public/forecast/donormap/races"];
const FILES = [["public/forecast/donormap", /^\d{4}\.json$/]];
let n = 0, before = 0, after = 0;
function squeeze(file) {
  const raw = readFileSync(file);
  const gz = gzipSync(raw, { level: 9 });
  writeFileSync(`${file}.gz`, gz); unlinkSync(file);
  n++; before += raw.length; after += gz.length;
}
function walk(dir) {
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith(".json")) squeeze(p);
  }
}
for (const d of DIRS) walk(join(root, d));
for (const [d, re] of FILES) { const dir = join(root, d); if (existsSync(dir)) for (const f of readdirSync(dir)) if (re.test(f)) squeeze(join(dir, f)); }
console.log(n ? `compress-data: ${n} files, ${(before / 1e6).toFixed(1)} MB to ${(after / 1e6).toFixed(1)} MB` : "compress-data: nothing to compress");
