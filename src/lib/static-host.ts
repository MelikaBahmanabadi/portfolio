/**
 * The site also ships as a static copy on GitHub Pages, where nothing runs on a
 * server. The Pages build sets VITE_STATIC_HOST=1 and a base path.
 */
export const STATIC_HOST = import.meta.env["VITE_STATIC_HOST"] === "1";

/** CDN media is unpacked into <base>/media/ for the static copy. */
export function assetUrl(url: string): string {
  return STATIC_HOST ? url.replace("/__l5e/assets-v1/", `${import.meta.env.BASE_URL}media/`) : url;
}

/** A file served from the site root, under the base path when there is one. */
export function publicPath(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}
