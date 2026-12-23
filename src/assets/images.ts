/**
 * Every photo used by the site lives on the Lovable CDN; the repository keeps
 * only small `.asset.json` pointers. This resolves a pointer by group + name.
 */
import { assetUrl } from "@/lib/static-host";

export type ImagePointer = { url: string; width?: number; height?: number };

const pointers = import.meta.glob<ImagePointer>("./**/*.asset.json", {
  eager: true,
  import: "default",
});

const index = new Map<string, ImagePointer>();
for (const [path, pointer] of Object.entries(pointers)) {
  // "./cafe/espresso.webp.asset.json" -> "cafe/espresso"
  const key = path.replace(/^\.\//, "").replace(/\.[a-z0-9]+\.asset\.json$/i, "");
  index.set(key, { ...pointer, url: assetUrl(pointer.url) });
}

export function image(group: string, name: string): ImagePointer | undefined {
  return index.get(`${group}/${name}`);
}

export function imageUrl(group: string, name: string): string {
  return index.get(`${group}/${name}`)?.url ?? "";
}
