/**
 * Collects every English string the portfolio shows, in two groups:
 * "core" (home page and shared chrome) and "cases" (long case-study text).
 * Used by scripts/i18n-translate.ts and by the locale coverage test.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { about, education, experience, expertise, process as steps, profile, publications, services } from "../src/data/profile";
import { allProjects, projectFilters } from "../src/data/projects";
import { BUDGET_OPTIONS, INQUIRY_MESSAGES, SERVICE_OPTIONS, TIMELINE_OPTIONS } from "../src/lib/inquiry";

// Run from the project root (bun scripts/..., vitest).
const SRC = join(process.cwd(), "src");
const SKIP_DIRS = new Set(["demos", "ui", "test", "locales", "integrations"]);
const CALL = /(?<![\w.])(?:t|msg)\(\s*"((?:[^"\\]|\\.)*)"/g;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : sourceFiles(join(dir, entry.name));
    return /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : [];
  });
}

export function collect(): { core: string[]; cases: string[] } {
  const core = new Set<string>();
  const cases = new Set<string>();
  const add = (set: Set<string>, ...values: (string | undefined | null)[]) => {
    for (const value of values) if (value && value.trim()) set.add(value);
  };

  for (const file of sourceFiles(SRC)) {
    for (const match of readFileSync(file, "utf8").matchAll(CALL)) add(core, JSON.parse(`"${match[1] ?? ""}"`) as string);
  }

  add(core, profile.name, profile.role, profile.location, profile.company, profile.positioning, profile.heroSupport, profile.currently);
  add(core, about.lead, ...about.paragraphs);
  for (const item of about.principles) add(core, item.title, item.body);
  for (const item of about.facts) add(core, item.label);
  for (const item of expertise) add(core, item.title, item.summary);
  for (const item of services) add(core, item.title, item.value, ...item.useCases);
  for (const item of steps) add(core, item.title, item.body);
  for (const item of experience) add(core, item.role, item.company, item.period, item.location, item.summary, ...item.highlights);
  for (const item of education) add(core, item.school, item.location, item.detail);
  for (const item of publications) add(core, item.venue, item.summary);
  add(core, ...projectFilters, ...SERVICE_OPTIONS, ...BUDGET_OPTIONS, ...TIMELINE_OPTIONS, ...Object.values(INQUIRY_MESSAGES));

  for (const project of allProjects) {
    add(core, project.tagline, project.summary, ...project.categories, ...project.features.slice(0, 3));
    add(core, project.demoKind?.label, project.demoKind?.disclosure);
    add(cases, project.overview, project.problem, project.solution, ...project.features, ...(project.limitations ?? []), project.credits);
    for (const stage of project.architecture) add(cases, stage.step, stage.detail);
  }
  for (const value of core) cases.delete(value);

  return { core: [...core], cases: [...cases] };
}
