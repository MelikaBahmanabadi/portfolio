import type { Dict, Lang } from "./key";

// Each locale file is its own chunk, fetched only when that language is shown.
const files = import.meta.glob<{ default: Dict }>("./locales/*.json");

/** "core" covers the home page and shared chrome; "cases" the long case-study text. */
export async function loadDict(lang: Lang, namespace: "core" | "cases"): Promise<Dict> {
  if (lang === "en") return {};
  const load = files[`./locales/${lang}.${namespace}.json`];
  if (!load) return {};
  return (await load()).default;
}
