// Nov 24 2026 storage cut: server side reader for data files that ship gzip compressed. A plain .json wins when both exist
// (it is the newer export); otherwise the .json.gz copy is read. Throws like readFileSync when neither exists.
import fs from "node:fs";
import zlib from "node:zlib";

export function readJsonFile<T>(file: string): T {
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  return JSON.parse(zlib.gunzipSync(fs.readFileSync(`${file}.gz`)).toString("utf8")) as T;
}
