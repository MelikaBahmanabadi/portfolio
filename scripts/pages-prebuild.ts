/**
 * Prepares public/ for the static GitHub Pages build: unpacks media-pack/*.tar
 * into public/media/ and writes the résumé PDF that a server route makes elsewhere.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { buildResumePdf } from "../src/lib/resume-pdf";

mkdirSync("public/media", { recursive: true });
for (const file of readdirSync("media-pack").filter((name) => name.endsWith(".tar"))) {
  execFileSync("tar", ["-xf", join("media-pack", file), "-C", "public/media"]);
  console.log(`unpacked ${file}`);
}
writeFileSync("public/resume.pdf", buildResumePdf());
console.log("wrote public/resume.pdf");
