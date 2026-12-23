import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, Check, ChevronsUpDown, Copy, Database, KeyRound, Link2, Loader2, ShieldCheck, ShieldX, Sparkles, Table2, X } from "lucide-react";
import { toast } from "sonner";

import { ToneBadge } from "@/components/site/demo-badge";
import { PIPELINE, SAMPLE_QUESTIONS, SCHEMA, fmtCompact, isOutOfScope, matchScenario, type Cell, type Scenario } from "./data";
import { checkSql, highlightSql } from "./sql";

type Turn = {
  id: number;
  question: string;
  status: "running" | "done" | "out-of-scope" | "no-match";
  step: number;
  scenario: Scenario | null;
  ms: number[];
};

const STEP_MS = [420, 780, 300, 520, 380];
const isRtl = (text: string) => /[\u0600-\u06FF]/.test(text);

function SqlBlock({ sql }: { sql: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-code">
      <div className="flex items-center justify-between border-b border-line px-4 py-2">
        <span className="eyebrow">Generated T-SQL</span>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(sql).then(() => toast.success("SQL copied"), () => toast.error("Could not copy"))}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-muted-foreground hover:bg-surface-2 hover:text-foreground"
        >
          <Copy className="size-3.5" /> Copy
        </button>
      </div>
      <pre dir="ltr" className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <code>{highlightSql(sql)}</code>
      </pre>
    </div>
  );
}

function ResultTable({ scenario }: { scenario: Scenario }) {
  const [sort, setSort] = useState<{ column: string; dir: 1 | -1 } | null>(null);
  const rows = sort
    ? [...scenario.rows].sort((a, b) => {
        const x = a[sort.column];
        const y = b[sort.column];
        if (typeof x === "number" && typeof y === "number") return (x - y) * sort.dir;
        return String(x ?? "").localeCompare(String(y ?? "")) * sort.dir;
      })
    : scenario.rows;
  const format = (value: Cell | undefined) => (typeof value === "number" ? value.toLocaleString("en-US") : (value ?? ""));

  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <div className="max-h-80 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-card">
            <tr>
              {scenario.columns.map((column) => (
                <th key={column} scope="col" aria-sort={sort?.column === column ? (sort.dir === 1 ? "ascending" : "descending") : "none"} className="border-b border-line p-0 font-medium">
                  <button
                    type="button"
                    onClick={() => setSort((current) => (current?.column === column ? (current.dir === 1 ? { column, dir: -1 } : null) : { column, dir: 1 }))}
                    className="flex w-full items-center gap-1.5 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
                  >
                    {column} <ChevronsUpDown className={`size-3 ${sort?.column === column ? "text-primary" : ""}`} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} className="border-b border-line last:border-0 hover:bg-surface">
                {scenario.columns.map((column) => (
                  <td key={column} className={`px-4 py-2.5 ${typeof row[column] === "number" ? "font-mono tabular-nums" : ""}`}>
                    {format(row[column])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-line bg-surface px-4 py-2 font-mono text-[11px] text-muted-foreground">
        {scenario.rows.length} rows · synthetic sample data · no query was executed
      </p>
    </div>
  );
}

function BarChart({ scenario }: { scenario: Scenario }) {
  const max = Math.max(...scenario.chart.bars.map((bar) => bar.value), 1);
  return (
    <figure className="rounded-2xl border border-line bg-surface p-4">
      <figcaption className="eyebrow">{scenario.chart.title}</figcaption>
      <div className="mt-4 flex h-44 items-end gap-1.5 sm:gap-2.5">
        {scenario.chart.bars.map((bar) => (
          <div key={bar.label} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
            <span className="font-mono text-[10px] text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">{fmtCompact(bar.value)}</span>
            <div className="w-full rounded-t-md bg-aurora transition-[height] duration-700" style={{ height: `${Math.max(4, (bar.value / max) * 82)}%` }} title={`${bar.label}: ${bar.value.toLocaleString("en-US")}`} />
            <span className="w-full truncate text-center font-mono text-[10px] text-muted-foreground">{bar.label}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}

function TurnView({ turn }: { turn: Turn }) {
  const rtl = isRtl(turn.question);
  return (
    <article className="space-y-4">
      <div className="flex justify-end">
        <p dir={rtl ? "rtl" : "ltr"} className={`max-w-[85%] rounded-3xl rounded-br-md bg-primary px-5 py-3 text-primary-foreground ${rtl ? "font-fa" : ""}`}>
          {turn.question}
        </p>
      </div>

      <div className="glass space-y-4 rounded-3xl rounded-tl-md p-4 sm:p-6">
        <ol className="grid gap-2 sm:grid-cols-5" aria-label="Pipeline progress">
          {PIPELINE.map((stage, index) => {
            const done = turn.step > index;
            const running = turn.status === "running" && turn.step === index;
            const failed = (turn.status === "out-of-scope" || turn.status === "no-match") && index === 0;
            return (
              <li key={stage.key} title={stage.detail} className={`rounded-xl border px-3 py-2 text-xs transition-colors ${failed ? "border-destructive/40 bg-destructive/10" : done ? "border-success/30 bg-success/10" : running ? "border-primary/50 bg-primary/10" : "border-line bg-surface opacity-60"}`}>
                <span className="flex items-center gap-1.5 font-medium">
                  {failed ? <X className="size-3.5 text-destructive" /> : done ? <Check className="size-3.5 text-success" /> : running ? <Loader2 className="size-3.5 animate-spin text-primary" /> : <span className="size-3.5 rounded-full border border-line" />}
                  {stage.label}
                </span>
                <span className="mt-0.5 block font-mono text-[10px] text-muted-foreground">{done ? `${turn.ms[index] ?? 0} ms (simulated)` : running ? "running…" : failed ? "stopped" : "waiting"}</span>
              </li>
            );
          })}
        </ol>

        {turn.status === "out-of-scope" && (
          <p role="status" className="rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed">
            <strong className="font-medium">Out of scope.</strong> This question is not about the data in the warehouse, so the engine stops before it writes any SQL. The real API returns the same kind of refusal.
          </p>
        )}
        {turn.status === "no-match" && (
          <p role="status" className="rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed">
            <strong className="font-medium">No prepared answer for this question.</strong> The real engine would send it to a language model. This page has no model connected, so it will not invent SQL. Try one of the example questions below.
          </p>
        )}

        {turn.scenario && turn.step >= 2 && <SqlBlock sql={turn.scenario.sql} />}

        {turn.scenario && turn.step >= 3 && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-sm">
            <ShieldCheck className="size-4 text-success" />
            <span className="font-medium">SQL guard: allowed.</span>
            <span className="text-muted-foreground">Read-only, single statement, tables on the allowlist: {turn.scenario.tables.join(", ")}.</span>
          </div>
        )}

        {turn.scenario && turn.status === "done" && (
          <>
            <div>
              <p className="eyebrow">Declared assumptions</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {turn.scenario.assumptions.map((assumption) => (
                  <li key={assumption} className="rounded-full border border-line bg-surface px-3 py-1 text-xs">
                    {assumption}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-4 xl:grid-cols-2">
              <ResultTable scenario={turn.scenario} />
              <BarChart scenario={turn.scenario} />
            </div>
            <p className="flex gap-3 rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                <span className="eyebrow mb-1 block">Summary (prepared text)</span>
                {turn.scenario.insight}
              </span>
            </p>
          </>
        )}
      </div>
    </article>
  );
}

function GuardPlayground() {
  const [sql, setSql] = useState("DROP TABLE [Auction_Fact].[Contract]");
  const verdict = checkSql(sql);
  const presets = [
    { label: "Destructive", sql: "DROP TABLE [Auction_Fact].[Contract]" },
    { label: "Unknown table", sql: "SELECT * FROM [HR].[Salaries]" },
    { label: "Chained", sql: "SELECT Name FROM [Auction_Dim].[Ring]; DELETE FROM [Auction_Dim].[Ring]" },
    { label: "Valid", sql: "SELECT TOP 5 Name FROM [Auction_Dim].[Ring] ORDER BY Name" },
  ];
  return (
    <section aria-labelledby="guard-title" className="glass rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="guard-title" className="text-lg font-medium tracking-tight">Try to get past the SQL guard</h2>
        <ToneBadge tone="live">Runs in your browser</ToneBadge>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Every generated statement must pass a guard before it runs. This is a simplified version of its rules written for this page; the real guard parses the statement with sqlglot and also enforces column-level access.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button key={preset.label} type="button" onClick={() => setSql(preset.sql)} className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs hover:bg-surface-2">
            {preset.label}
          </button>
        ))}
      </div>
      <label htmlFor="guard-sql" className="sr-only">SQL to check</label>
      <textarea id="guard-sql" dir="ltr" value={sql} onChange={(event) => setSql(event.target.value)} rows={3} spellCheck={false} className="mt-3 w-full rounded-2xl border border-line bg-code p-4 font-mono text-[13px] outline-hidden focus-visible:border-primary" />
      <div aria-live="polite" className={`mt-3 rounded-2xl border p-4 ${verdict.allowed ? "border-success/30 bg-success/10" : "border-destructive/40 bg-destructive/10"}`}>
        <p className="flex items-center gap-2 font-medium">
          {verdict.allowed ? <ShieldCheck className="size-4 text-success" /> : <ShieldX className="size-4 text-destructive" />}
          {verdict.allowed ? "Allowed to run" : "Refused"}
        </p>
        <ul className="mt-2 space-y-1.5 text-sm">
          {verdict.checks.map((check) => (
            <li key={check.label} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
              {check.passed ? <Check className="mt-0.5 size-4 text-success" /> : <X className="mt-0.5 size-4 text-destructive" />}
              <span>
                <span className="font-medium">{check.label}.</span> <span className="text-muted-foreground">{check.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function NlqDemo() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [activeTables, setActiveTables] = useState<string[]>([]);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const endRef = useRef<HTMLDivElement | null>(null);
  const busy = turns.some((turn) => turn.status === "running");

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);
  useEffect(() => {
    if (turns.length > 0) endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns]);

  function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    const id = nextId.current++;
    const scenario = isOutOfScope(text) ? null : matchScenario(text);
    const turn: Turn = { id, question: text, status: "running", step: 0, scenario, ms: STEP_MS.map((ms) => ms + ((id * 37) % 90)) };
    setTurns((current) => [...current, turn]);
    setInput("");

    if (!scenario) {
      const status = isOutOfScope(text) ? "out-of-scope" : "no-match";
      timers.current.push(window.setTimeout(() => setTurns((current) => current.map((item) => (item.id === id ? { ...item, status } : item))), 600));
      return;
    }
    let elapsed = 0;
    turn.ms.forEach((ms, index) => {
      elapsed += ms;
      timers.current.push(
        window.setTimeout(() => {
          setTurns((current) => current.map((item) => (item.id === id ? { ...item, step: index + 1, status: index === turn.ms.length - 1 ? "done" : "running" } : item)));
          if (index === turn.ms.length - 1) setActiveTables(scenario.tables);
        }, elapsed),
      );
    });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    ask(input);
  }

  return (
    <div className="mx-auto grid max-w-[90rem] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
      {/* Schema */}
      <aside aria-label="Database schema" className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto">
        <div className="glass rounded-3xl p-5">
          <p className="eyebrow flex items-center gap-2">
            <Database className="size-4" /> Schema
          </p>
          <p className="mt-2 text-sm text-muted-foreground">An illustrative warehouse. Tables light up when a query uses them.</p>
          <ul className="mt-4 space-y-3">
            {SCHEMA.map((table) => {
              const active = activeTables.includes(table.name);
              return (
                <li key={table.name} className={`rounded-2xl border p-3 transition-colors ${active ? "border-primary/60 bg-primary/10" : "border-line bg-surface"}`}>
                  <p className="flex items-center gap-2 font-mono text-sm">
                    <Table2 className={`size-4 ${table.kind === "fact" ? "text-primary" : "text-electric"}`} />
                    <span className="min-w-0 truncate">
                      <span className="text-muted-foreground">{table.schema}.</span>
                      {table.name}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{table.description}</p>
                  <ul className="mt-2 space-y-1">
                    {table.columns.map((column) => (
                      <li key={column.name} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 font-mono text-[11px]">
                        {column.key === "pk" ? <KeyRound className="size-3 text-warning" /> : column.key === "fk" ? <Link2 className="size-3 text-electric" /> : <span className="size-3" />}
                        <span className="truncate">{column.name}</span>
                        <span className="text-muted-foreground">{column.note}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      <div className="min-w-0 space-y-6">
        <section aria-label="Conversation" className="space-y-6">
          {turns.length === 0 ? (
            <div className="glass rounded-3xl p-8 text-center sm:p-12">
              <h1 className="display text-5xl text-balance sm:text-6xl">
                Ask your database <em className="text-signal">a question.</em>
              </h1>
              <p className="mx-auto mt-4 max-w-xl leading-relaxed text-muted-foreground">
                In Persian or English. Watch the five pipeline steps, read the generated SQL and explore the result. Choose an example to begin.
              </p>
            </div>
          ) : (
            turns.map((turn) => <TurnView key={turn.id} turn={turn} />)
          )}
          <div ref={endRef} />
        </section>

        <div className="sticky bottom-3 z-10">
          <div className="glass rounded-3xl p-3 shadow-2xl">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2.5">
              {SAMPLE_QUESTIONS.map((sample) => (
                <button key={sample.label} type="button" disabled={busy} onClick={() => ask(sample.question)} className="shrink-0 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm transition-colors hover:bg-surface-2 disabled:opacity-50">
                  {sample.label}
                </button>
              ))}
              <button type="button" disabled={busy} onClick={() => ask("What is the weather in Tehran?")} className="shrink-0 rounded-full border border-dashed border-line px-3.5 py-1.5 text-sm text-muted-foreground hover:bg-surface-2 disabled:opacity-50">
                Off-topic question
              </button>
            </div>
            <form onSubmit={onSubmit} className="flex items-center gap-2">
              <label htmlFor="nlq-question" className="sr-only">Your question</label>
              <input
                id="nlq-question"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                dir={isRtl(input) ? "rtl" : "ltr"}
                placeholder="Ask about sales, rings or customers…"
                autoComplete="off"
                className="h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4 outline-hidden placeholder:text-muted-foreground focus-visible:border-primary"
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Ask" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground transition-opacity disabled:opacity-40">
                {busy ? <Loader2 className="size-5 animate-spin" /> : <ArrowUp className="size-5" />}
              </button>
            </form>
          </div>
        </div>

        <GuardPlayground />
      </div>
    </div>
  );
}
