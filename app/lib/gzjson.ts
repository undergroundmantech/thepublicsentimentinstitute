// Nov 24 2026 storage cut: the big per item data folders ship gzip compressed as .json.gz (scripts/compress-data.mjs runs
// before every build). In the browser, read the .gz file and decompress it here, unless the host already did; fall back to
// the plain .json so a folder that has not been compressed yet still loads.
async function parse<T>(r: Response): Promise<T | null> {
  const buf = new Uint8Array(await r.arrayBuffer());
  if (buf.length > 2 && buf[0] === 0x1f && buf[1] === 0x8b) {
    if (typeof DecompressionStream === "undefined") return null;
    const text = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
    return JSON.parse(text) as T;
  }
  return JSON.parse(new TextDecoder().decode(buf)) as T;
}
/** Fetch `url` (a .json path) from its compressed copy, url + ".gz", or the plain file. Null when neither loads. */
export async function fetchJsonGz<T>(url: string): Promise<T | null> {
  try {
    const z = await fetch(`${url}.gz`);
    if (z.ok) { const v = await parse<T>(z); if (v != null) return v; }
  } catch { /* fall through to the plain file */ }
  try {
    const r = await fetch(url);
    return r.ok ? await parse<T>(r) : null;
  } catch { return null; }
}
