/** Languages the portfolio is published in. English is the source text. */
export const LANGS = ["en", "tr", "de", "ar", "fa"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_NAMES: Record<Lang, string> = {
  en: "English",
  tr: "Türkçe",
  de: "Deutsch",
  ar: "العربية",
  fa: "فارسی",
};

const RTL_LANGS: readonly Lang[] = ["ar", "fa"];

export function isRtl(lang: Lang): boolean {
  return RTL_LANGS.includes(lang);
}

export function toLang(value: unknown): Lang {
  return LANGS.find((lang) => lang === value) ?? "en";
}

export type Dict = Record<string, string>;

/** Stable short key for an English source string (FNV-1a, base 36). */
export function keyOf(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/** Marks an English string outside a component so the extractor picks it up. */
export function msg(text: string): string {
  return text;
}
