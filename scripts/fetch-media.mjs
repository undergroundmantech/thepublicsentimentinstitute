// Runs before every build (package.json prebuild). The generated loops and films are not kept in the repo: they
// ride in one tar bundle named in scripts/media-manifest.json, and this unpacks it into public/media so Vercel
// serves the films from the site's own domain. It never fails the build. Files already there are left alone,
// and if the bundle cannot be fetched every page keeps its poster still, which is the designed fallback.
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";

const root = process.cwd();
const done = (msg) => { console.log(`fetch-media: ${msg}`); process.exit(0); };

let man;
try { man = JSON.parse(readFileSync(join(root, "scripts/media-manifest.json"), "utf8")); } catch { done("no manifest, nothing to do"); }
const want = (man.files ?? []).filter((f) => /^public\/media\/[\w./-]+\.(mp4|webm)$/.test(f) && !f.includes(".."));
const missing = want.filter((f) => { try { return !(existsSync(join(root, f)) && statSync(join(root, f)).size > 10000); } catch { return true; } });
if (!missing.length) done(`${want.length} films already here`);
if (!man.bundle?.url) done("no bundle address, posters stand in");

try {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 120000);
  const res = await fetch(man.bundle.url, { signal: ctl.signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const tar = Buffer.from(await res.arrayBuffer());
  clearTimeout(timer);
  if (man.bundle.bytes && tar.length !== man.bundle.bytes) throw new Error(`unexpected bundle size ${tar.length}`);
  // a plain ustar archive: 512 byte headers, each followed by the file padded to 512
  let at = 0, wrote = 0;
  while (at + 512 <= tar.length) {
    const head = tar.subarray(at, at + 512);
    const name = head.subarray(0, 100).toString("utf8").replace(/\0.*$/, "");
    if (!name) break;
    const size = parseInt(head.subarray(124, 136).toString("utf8").replace(/\0.*$/, "").trim() || "0", 8);
    const type = String.fromCharCode(head[156] || 48);
    const clean = name.replace(/^\.\//, "");
    if ((type === "0" || type === "\0") && missing.includes(clean)) {
      const dest = join(root, clean);
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, tar.subarray(at + 512, at + 512 + size));
      wrote++;
    }
    at += 512 + Math.ceil(size / 512) * 512;
  }
  done(`${wrote} films unpacked, ${want.length - missing.length} already here`);
} catch (e) {
  done(`bundle skipped (${e?.message ?? e}); posters stand in`);
}
