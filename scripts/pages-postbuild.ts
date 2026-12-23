/**
 * GitHub Pages serves files only. The client-rendered shell becomes index.html,
 * and 404.html so that deep links such as /portfolio/projects/nlq also open it.
 */
import { copyFileSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2] ?? "dist/client";
const shell = join(dir, "_shell.html");
if (!existsSync(shell)) throw new Error(`${shell} not found: the build did not produce a shell`);
copyFileSync(shell, join(dir, "index.html"));
copyFileSync(shell, join(dir, "404.html"));
writeFileSync(join(dir, ".nojekyll"), "");
console.log(`static site ready in ${dir}`);
