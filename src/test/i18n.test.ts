import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { collect } from "../../scripts/i18n-extract";
import { LANGS, keyOf, type Dict } from "@/i18n/key";

function locale(lang: string, group: string): Dict {
  return JSON.parse(readFileSync(join(process.cwd(), "src/i18n/locales", `${lang}.${group}.json`), "utf8")) as Dict;
}

describe("translations", () => {
  const groups = collect();

  it("offers English, Turkish, German, Arabic and Persian", () => {
    expect([...LANGS]).toEqual(["en", "tr", "de", "ar", "fa"]);
  });

  for (const lang of LANGS.filter((code) => code !== "en")) {
    for (const group of ["core", "cases"] as const) {
      it(`${lang}.${group} translates every string the site shows`, () => {
        const dict = locale(lang, group);
        const missing = groups[group].filter((text) => !dict[keyOf(text)]);
        expect(missing).toEqual([]);
      });
    }
  }

  it("keeps the emphasis markers of headlines in every language", () => {
    for (const lang of LANGS.filter((code) => code !== "en")) {
      const dict = locale(lang, "core");
      for (const text of groups.core.filter((value) => /\*[^*]+\*/.test(value))) {
        expect(dict[keyOf(text)]?.split("*").length, `${lang}: ${text}`).toBe(3);
      }
    }
  });
});
