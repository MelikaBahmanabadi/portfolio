/**
 * Packs every CDN asset the site uses into media-pack/*.tar, so the static copy
 * on GitHub Pages can serve them itself. Run inside the Lovable sandbox, where
 * the dev server can reach the CDN: bun scripts/pages-pack.ts <output dir>
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const out = process.argv[2] ?? "media-pack";
const origin = process.env["ASSET_ORIGIN"] ?? "http://localhost:8080";
const stage = join(out, ".stage");

function pointers(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? pointers(join(dir, entry.name)) : entry.name.endsWith(".asset.json") ? [join(dir, entry.name)] : [],
  );
}

const groups = new Map<string, string[]>();
for (const file of pointers("src/assets")) {
  const pointer = JSON.parse(readFileSync(file, "utf8")) as { url: string; size: number };
  const relative = pointer.url.replace("/__l5e/assets-v1/", "");
  const response = await fetch(origin + pointer.url);
  if (!response.ok) throw new Error(`${pointer.url}: ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength !== pointer.size) throw new Error(`${pointer.url}: got ${bytes.byteLength} bytes, expected ${pointer.size}`);
  mkdirSync(join(stage, relative, ".."), { recursive: true });
  writeFileSync(join(stage, relative), bytes);
  // Each model is large enough to need its own archive; all images share one.
  const group = relative.endsWith(".onnx") ? relative.split("/")[1]!.replace(/\W+/g, "-") : "images";
  groups.set(group, [...(groups.get(group) ?? []), relative]);
}
for (const [group, files] of groups) {
  execFileSync("tar", ["-cf", join("..", `${group}.tar`), ...files.sort()], { cwd: stage });
  console.log(`${group}.tar: ${files.length} file(s)`);
}
