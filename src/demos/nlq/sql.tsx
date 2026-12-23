import type { ReactNode } from "react";

import { SCHEMA } from "./data";

const KEYWORDS = new Set(
  "select top from join inner left right outer on where and or not in group by order desc asc as with over having distinct union all case when then else end is null between like limit".split(" "),
);
const FUNCTIONS = new Set(["sum", "count", "avg", "min", "max", "lag", "lead", "round", "row_number", "rank", "coalesce", "cast"]);

/** Small T-SQL highlighter for display. It colours tokens; it does not parse. */
export function highlightSql(sql: string): ReactNode[] {
  const pattern = /(--[^\n]*)|(N?'(?:[^']|'')*')|(\[[^\]]+\])|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)|(\s+|.)/g;
  const out: ReactNode[] = [];
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = pattern.exec(sql)) !== null) {
    const [text, comment, str, bracket, num, word] = match;
    const key = i++;
    if (comment) out.push(<span key={key} className="tok-cm">{text}</span>);
    else if (str) out.push(<span key={key} className="tok-str">{text}</span>);
    else if (bracket) out.push(<span key={key} className="tok-id">{text}</span>);
    else if (num) out.push(<span key={key} className="tok-num">{text}</span>);
    else if (word) {
      const lower = word.toLowerCase();
      if (KEYWORDS.has(lower)) out.push(<span key={key} className="tok-kw">{text}</span>);
      else if (FUNCTIONS.has(lower)) out.push(<span key={key} className="tok-fn">{text}</span>);
      else out.push(text);
    } else out.push(text);
  }
  return out;
}

export type GuardVerdict = { allowed: boolean; checks: { label: string; passed: boolean; detail: string }[] };

const ALLOWED_TABLES = new Set(SCHEMA.map((table) => table.name.toLowerCase()));
const FORBIDDEN = ["insert", "update", "delete", "drop", "alter", "truncate", "create", "merge", "exec", "execute", "grant", "revoke"];

/**
 * A simplified illustration of the guard's rules, written for this page.
 * The real guard parses the statement with sqlglot and walks the syntax tree;
 * this one inspects tokens, which is enough to show what is refused and why.
 */
export function checkSql(sql: string): GuardVerdict {
  const stripped = sql.replace(/--[^\n]*/g, " ").replace(/N?'(?:[^']|'')*'/g, "''");
  const lower = stripped.toLowerCase().trim();
  const statements = lower.split(";").map((part) => part.trim()).filter(Boolean);

  const single = statements.length <= 1;
  const readOnly = /^(select|with)\b/.test(lower) && !FORBIDDEN.some((word) => new RegExp(`\\b${word}\\b`).test(lower));
  const forbidden = FORBIDDEN.filter((word) => new RegExp(`\\b${word}\\b`).test(lower));

  const cteNames = new Set([...lower.matchAll(/\b(?:with|,)\s*([a-z_][a-z0-9_]*)\s+as\s*\(/g)].map((m) => m[1] ?? ""));
  const referenced = [...lower.matchAll(/\b(?:from|join)\s+((?:\[[^\]]+\]|[a-z_][a-z0-9_]*)(?:\.(?:\[[^\]]+\]|[a-z_][a-z0-9_]*))*)/g)]
    .map((m) => (m[1] ?? "").split(".").pop()?.replace(/[[\]]/g, "") ?? "")
    .filter((name) => name && !cteNames.has(name));
  const unknown = [...new Set(referenced.filter((name) => !ALLOWED_TABLES.has(name)))];
  const hasTables = referenced.length > 0;

  const checks = [
    { label: "Single statement", passed: single, detail: single ? "One statement, nothing chained after it." : "More than one statement was found. Chained statements are refused." },
    {
      label: "Read-only",
      passed: readOnly,
      detail: readOnly ? "A SELECT with no data-changing keywords." : forbidden.length > 0 ? `Contains ${forbidden.map((w) => w.toUpperCase()).join(", ")}. Only SELECT is allowed.` : "The statement must start with SELECT or WITH.",
    },
    {
      label: "Tables on the allowlist",
      passed: hasTables && unknown.length === 0,
      detail: !hasTables ? "No table reference was found." : unknown.length === 0 ? `References ${[...new Set(referenced)].join(", ")}; all are on the allowlist.` : `Not on the allowlist: ${unknown.join(", ")}.`,
    },
  ];
  return { allowed: checks.every((check) => check.passed), checks };
}
