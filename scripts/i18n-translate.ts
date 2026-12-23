/**
 * Fills src/i18n/locales/<lang>.<group>.json with translations of every string
 * found by i18n-extract.ts. Only missing strings are translated; strings that no
 * longer exist are removed. Run: bun scripts/i18n-translate.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { streamResponse } from "@lovable.dev/ai-gateway";

import { keyOf, type Dict } from "../src/i18n/key";
import { collect } from "./i18n-extract";

const TARGETS = {
  tr: "Turkish",
  de: "German",
  ar: "Modern Standard Arabic",
  fa: "Persian (Farsi), modern and professional, with correct half-spaces (ZWNJ)",
} as const;

const NAMES: Record<keyof typeof TARGETS, string> = {
  tr: "Keep 'Melika Bahmanabadi' in Latin script.",
  de: "Keep 'Melika Bahmanabadi' in Latin script. Use the informal-neutral professional register and address the reader with 'Sie'.",
  ar: "Write the name as 'مليكا بهمن آبادي', Iran Mercantile Exchange as 'بورصة السلع الإيرانية', Shahed University as 'جامعة شاهد', Tehran, Iran as 'طهران، إيران'.",
  fa: "Write the name as 'ملیکا بهمن‌آبادی', Iran Mercantile Exchange as 'بورس کالای ایران', Shahed University as 'دانشگاه شاهد', Tehran, Iran as 'تهران، ایران'. AI Engineer is 'مهندس هوش مصنوعی'.",
};

const BATCH = 30;

async function translateBatch(lang: keyof typeof TARGETS, texts: string[]): Promise<string[]> {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    input: [
      {
        role: "system",
        content: [
          `You translate the copy of an AI engineer's portfolio website from English into ${TARGETS[lang]}.`,
          "The speaker is a woman writing in the first person. Translate faithfully: add nothing, omit nothing, never change a fact or number.",
          "Keep in Latin script and unchanged: technology, library and product names (PyTorch, YOLO, FastAPI, RAG, SQL, LLM, Varzin, Barzin, Ember & Oak, Horizon Properties, NLQ, GitHub, LinkedIn, arXiv), repository and file names, licences, code, numbers with units, and placeholders in braces such as {n}, {name}, {slug}, {location}.",
          "A pair of asterisks marks an emphasised phrase: keep exactly one pair around the matching phrase in the translation.",
          "Short interface labels stay short. Keep the punctuation style of the source (a trailing full stop stays, none is added).",
          NAMES[lang],
          'Reply with JSON: {"translations": [...]} holding one translation per input string, in the same order.',
        ].join("\n"),
      },
      { role: "user", content: JSON.stringify({ strings: texts }) },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "translations",
        strict: true,
        schema: {
          type: "object",
          properties: { translations: { type: "array", items: { type: "string" } } },
          required: ["translations"],
          additionalProperties: false,
        },
      },
    },
  });

  let json = "";
  let completed = false;
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") json += event.delta;
    if (event.type === "response.completed") completed = true;
  }
  if (!completed) throw new Error(`Translation to ${lang} did not complete`);
  const parsed = JSON.parse(json) as { translations: string[] };
  if (parsed.translations.length !== texts.length) throw new Error(`Translation to ${lang} returned ${parsed.translations.length} of ${texts.length} strings`);
  return parsed.translations;
}

const groups = collect();
const seen = new Map<string, string>();
for (const text of [...groups.core, ...groups.cases]) {
  const key = keyOf(text);
  const other = seen.get(key);
  if (other !== undefined && other !== text) throw new Error(`Key collision between "${other}" and "${text}"`);
  seen.set(key, text);
}

async function fill(lang: keyof typeof TARGETS, group: "core" | "cases") {
  const path = fileURLToPath(new URL(`../src/i18n/locales/${lang}.${group}.json`, import.meta.url));
  const existing = JSON.parse(readFileSync(path, "utf8")) as Dict;
  const texts = groups[group];
  const next: Dict = {};
  for (const text of texts) {
    const value = existing[keyOf(text)];
    if (value) next[keyOf(text)] = value;
  }
  const missing = texts.filter((text) => !next[keyOf(text)]);
  const batches: string[][] = [];
  for (let index = 0; index < missing.length; index += BATCH) batches.push(missing.slice(index, index + BATCH));

  const save = () => writeFileSync(path, `${JSON.stringify(Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b))), null, 1)}\n`);
  for (let index = 0; index < batches.length; index += 3) {
    await Promise.all(
      batches.slice(index, index + 3).map(async (batch) => {
        const translated = await translateBatch(lang, batch);
        batch.forEach((text, position) => {
          const value = translated[position];
          if (value) next[keyOf(text)] = value;
        });
      }),
    );
    save();
  }
  save();
  console.log(`${lang}.${group}: ${Object.keys(next).length}/${texts.length} (${missing.length} new)`);
}

for (const lang of Object.keys(TARGETS) as (keyof typeof TARGETS)[]) {
  await Promise.all([fill(lang, "core"), fill(lang, "cases")]);
}
