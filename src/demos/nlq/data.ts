/**
 * Prepared scenarios for the NLQ demo, ported from the demo bundled with the
 * repository (demo.zip → demo/data.js). All values are SYNTHETIC and generated
 * deterministically; no real query runs and no real data is shown.
 */

export const MONTHS = ["Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"] as const;
const RINGS = ["Petrochemical", "Cement", "Steel", "Electricity", "Agri", "Export-Kish", "Metals", "Vehicle"] as const;
type Ring = (typeof RINGS)[number];

/** Deterministic PRNG so the dataset never changes between reloads. */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const base: Record<Ring, number> = { Petrochemical: 42, Cement: 18, Steel: 26, Electricity: 9, Agri: 7, "Export-Kish": 12, Metals: 15, Vehicle: 11 };
const MONTHLY = {} as Record<Ring, number[]>;
{
  const rand = mulberry32(1404);
  for (const ring of RINGS) {
    const trend = 1 + (rand() - 0.45) * 0.5;
    MONTHLY[ring] = MONTHS.map((_, i) => {
      const wobble = 0.82 + rand() * 0.42;
      const growth = 1 + i * 0.02;
      return Math.round((base[ring] * 1e9 * trend * wobble * growth) / 1e8) * 1e8;
    });
  }
}
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const monthTotal = (i: number) => RINGS.reduce((a, ring) => a + (MONTHLY[ring][i] ?? 0), 0);

const RING_TOTALS = RINGS.map((ring) => ({ Ring: ring as string, TradeValue: sum(MONTHLY[ring]) })).sort((a, b) => b.TradeValue - a.TradeValue);

const TOP_CUSTOMERS_1402 = [
  { Rank: 1, Customer: "Kian Steel Trading Co.", PurchaseValue: 8_940_000_000_000 },
  { Rank: 2, Customer: "Alborz Petrochemical JV", PurchaseValue: 7_120_000_000_000 },
  { Rank: 3, Customer: "Pars Cement Group", PurchaseValue: 5_680_000_000_000 },
  { Rank: 4, Customer: "Mehr Industrial Supplies", PurchaseValue: 4_950_000_000_000 },
  { Rank: 5, Customer: "Arya Metals Ltd.", PurchaseValue: 4_210_000_000_000 },
  { Rank: 6, Customer: "Novin Agri Exports", PurchaseValue: 3_480_000_000_000 },
  { Rank: 7, Customer: "Kish Trade Partners", PurchaseValue: 2_930_000_000_000 },
  { Rank: 8, Customer: "Sina Energy Solutions", PurchaseValue: 2_410_000_000_000 },
  { Rank: 9, Customer: "Hormoz Shipping & Trade", PurchaseValue: 1_980_000_000_000 },
  { Rank: 10, Customer: "Giti Automotive Parts", PurchaseValue: 1_540_000_000_000 },
];

const Q3_TOTAL = sum(MONTHLY.Petrochemical.slice(3, 6));
const Q4_TOTAL = sum(MONTHLY.Petrochemical.slice(6, 9));
const QOQ_CHANGE = Math.round(((Q4_TOTAL - Q3_TOTAL) / Q3_TOTAL) * 1000) / 10;

export function fmtCompact(v: number): string {
  const abs = Math.abs(v);
  if (abs >= 1e12) return (v / 1e12).toFixed(2).replace(/\.00$/, "") + "T";
  if (abs >= 1e9) return (v / 1e9).toFixed(1).replace(/\.0$/, "") + "B";
  if (abs >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  return String(v);
}

export type Cell = string | number;
export type Scenario = {
  key: string;
  match: string[];
  sql: string;
  tables: string[];
  columns: string[];
  rows: Record<string, Cell>[];
  insight: string;
  chart: { title: string; bars: { label: string; value: number }[] };
  assumptions: string[];
};

export const SCENARIOS: Scenario[] = [
  {
    key: "ring-totals-1404",
    match: ["highest sales", "highest", "sales by ring", "ring", "1404"],
    sql: "SELECT TOP 5 r.Name AS Ring,\n       SUM(c.TotalPrice) AS TradeValue\nFROM [Auction_Fact].[Contract] c\nJOIN [Auction_Dim].[Ring] r ON c.Ring_ID = r.ID\nJOIN [Auction_Dim].[Date] d ON c.Date_ID = d.ID\nWHERE d.PersianYear = 1404\nGROUP BY r.Name\nORDER BY TradeValue DESC",
    tables: ["Contract", "Ring", "Date"],
    columns: ["Rank", "Ring", "TradeValue"],
    rows: RING_TOTALS.slice(0, 5).map((r, i) => ({ Rank: i + 1, ...r })),
    insight:
      "In 1404 the Petrochemical ring led the exchange by trade value, followed by Steel and Cement. Together the top five rings accounted for the overwhelming majority of traded value. All values are in Iranian Rials.",
    chart: { title: "Trade value by ring (1404)", bars: RING_TOTALS.slice(0, 5).map((r) => ({ label: r.Ring, value: r.TradeValue })) },
    assumptions: ["Measure: trade value (TotalPrice)", "Period: Persian year 1404", "Scope: top 5 rings"],
  },
  {
    key: "top-customers-1402",
    match: ["top 10 customers", "top customers", "customers", "purchase value", "برترین مشتریان", "ارزش خرید", "1402"],
    sql: "SELECT TOP 10 c.Name AS Customer,\n       SUM(cc.TotalPrice) AS PurchaseValue\nFROM [Auction_Fact].[CustomerContract] cc\nJOIN [Auction_Dim].[Customer] c ON cc.BuyerCustomer_ID = c.ID\nJOIN [Auction_Dim].[Date] d ON cc.Date_ID = d.ID\nWHERE d.PersianYear = 1402\nGROUP BY c.Name\nORDER BY PurchaseValue DESC",
    tables: ["CustomerContract", "Customer", "Date"],
    columns: ["Rank", "Customer", "PurchaseValue"],
    rows: TOP_CUSTOMERS_1402,
    insight:
      "The ten largest buyers of 1402 were led by Kian Steel Trading Co. and Alborz Petrochemical JV, which together represented over a quarter of top-10 purchase value. Industrial raw-materials buyers dominate the ranking. Values are in Iranian Rials.",
    chart: { title: "Top 10 customers by purchase value (1402)", bars: TOP_CUSTOMERS_1402.map((c) => ({ label: c.Customer.split(" ")[0] ?? c.Customer, value: c.PurchaseValue })) },
    assumptions: ["Measure: purchase value (buyer side)", "Period: Persian year 1402", "Scope: top 10 customers"],
  },
  {
    key: "cement-trend",
    match: ["cement", "trend", "month over month", "monthly"],
    sql: "SELECT d.PersianMonthName AS Month,\n       SUM(c.TotalPrice) AS TradeValue\nFROM [Auction_Fact].[Contract] c\nJOIN [Auction_Dim].[Date] d ON c.Date_ID = d.ID\nJOIN [Auction_Dim].[Ring] r ON c.Ring_ID = r.ID\nWHERE r.Name = N'سيمان'\n  AND d.PersianYear = 1404\nGROUP BY d.PersianMonthName\nORDER BY d.PersianMonthNumber",
    tables: ["Contract", "Date", "Ring"],
    columns: ["Month", "TradeValue"],
    rows: MONTHS.map((m, i) => ({ Month: m, TradeValue: MONTHLY.Cement[i] ?? 0 })),
    insight:
      "Cement trades are shown month by month for 1404. The ring name was resolved to its stored Persian value before the query was written. Values are in Iranian Rials.",
    chart: { title: "Cement monthly trade value (1404)", bars: MONTHS.map((m, i) => ({ label: m.slice(0, 3), value: MONTHLY.Cement[i] ?? 0 })) },
    assumptions: ["Ring: Cement, resolved to «سيمان»", "Period: Persian year 1404 (assumed, not stated)", "Grain: monthly"],
  },
  {
    key: "qoq-comparison",
    match: ["quarter", "vs", "compared", "comparison", "quarter before"],
    sql: "WITH q AS (\n  SELECT d.PersianQuarter AS Quarter, SUM(c.TotalPrice) AS Value\n  FROM [Auction_Fact].[Contract] c\n  JOIN [Auction_Dim].[Date] d ON c.Date_ID = d.ID\n  WHERE d.PersianYear = 1404 AND d.PersianQuarter IN (3, 4)\n  GROUP BY d.PersianQuarter\n)\nSELECT Quarter, Value,\n       LAG(Value) OVER (ORDER BY Quarter) AS PrevQuarter,\n       ROUND((Value - LAG(Value) OVER (ORDER BY Quarter)) * 100.0 /\n             LAG(Value) OVER (ORDER BY Quarter), 1) AS ChangePct\nFROM q ORDER BY Quarter",
    tables: ["Contract", "Date"],
    columns: ["Quarter", "Value", "PrevQuarter", "ChangePct"],
    rows: [
      { Quarter: "Q3 1404", Value: Q3_TOTAL, PrevQuarter: "n/a", ChangePct: "n/a" },
      { Quarter: "Q4 1404", Value: Q4_TOTAL, PrevQuarter: Q3_TOTAL, ChangePct: `${QOQ_CHANGE}%` },
    ],
    insight: `Trade value in Q4 1404 came in at ${fmtCompact(Q4_TOTAL)} Rials, ${QOQ_CHANGE >= 0 ? "up" : "down"} ${Math.abs(QOQ_CHANGE)}% quarter over quarter (${fmtCompact(Q3_TOTAL)} Rials in Q3). Values are in Iranian Rials.`,
    chart: { title: "Quarter over quarter (1404)", bars: [{ label: "Q3 1404", value: Q3_TOTAL }, { label: "Q4 1404", value: Q4_TOTAL }] },
    assumptions: ["\"Last quarter\": Q4 1404", "Compared with: Q3 1404", "Measure: trade value"],
  },
  {
    key: "monthly-totals",
    match: ["total", "sales", "month", "1404", "trades", "sum"],
    sql: "SELECT d.PersianMonthName AS Month,\n       SUM(c.TotalPrice) AS TradeValue\nFROM [Auction_Fact].[Contract] c\nJOIN [Auction_Dim].[Date] d ON c.Date_ID = d.ID\nWHERE d.PersianYear = 1404\nGROUP BY d.PersianMonthName\nORDER BY d.PersianMonthNumber",
    tables: ["Contract", "Date"],
    columns: ["Month", "TradeValue"],
    rows: MONTHS.map((m, i) => ({ Month: m, TradeValue: monthTotal(i) })),
    insight: "Aggregate trade value across all rings is shown for each month of 1404. Values are in Iranian Rials.",
    chart: { title: "All rings, monthly total (1404)", bars: MONTHS.map((m, i) => ({ label: m.slice(0, 3), value: monthTotal(i) })) },
    assumptions: ["Measure: trade value", "Period: Persian year 1404", "Scope: all rings"],
  },
];

/** Topics the demo treats as out of scope, mirroring the real API's taxonomy. */
const OUT_OF_SCOPE = ["weather", "stock price", "news", "football", "هوا", "خبر"];

export function isOutOfScope(question: string): boolean {
  const text = question.toLowerCase();
  return OUT_OF_SCOPE.some((word) => text.includes(word));
}

/** Keyword scoring, as in the repository's demo. Returns null when nothing matches. */
export function matchScenario(question: string): Scenario | null {
  const text = question.toLowerCase();
  let best: { scenario: Scenario; score: number } | null = null;
  for (const scenario of SCENARIOS) {
    const score = scenario.match.reduce((n, keyword) => n + (text.includes(keyword.toLowerCase()) ? 1 : 0), 0);
    if (score > (best?.score ?? 0)) best = { scenario, score };
  }
  return best?.scenario ?? null;
}

export const SAMPLE_QUESTIONS = [
  { label: "Highest sales by ring (1404)", question: "Which ring had the highest sales in 1404?" },
  { label: "Top 10 customers (1402)", question: "Top 10 customers by purchase value in 1402" },
  { label: "Cement monthly trend", question: "How did cement trades trend month over month?" },
  { label: "Quarter over quarter", question: "Sales last quarter vs the quarter before" },
  { label: "Persian: top customers", question: "برترین مشتریان از نظر ارزش خرید در سال 1402 کدامند؟", rtl: true },
];

export type SchemaTable = { name: string; schema: string; kind: "fact" | "dimension"; description: string; columns: { name: string; note: string; key?: "pk" | "fk" }[] };

/** The tables the prepared queries reference. An illustrative schema, not a real warehouse. */
export const SCHEMA: SchemaTable[] = [
  {
    name: "Contract", schema: "Auction_Fact", kind: "fact", description: "One row per traded contract",
    columns: [
      { name: "ID", note: "Primary key", key: "pk" },
      { name: "Ring_ID", note: "→ Ring", key: "fk" },
      { name: "Date_ID", note: "→ Date", key: "fk" },
      { name: "TotalPrice", note: "Trade value, Rials" },
    ],
  },
  {
    name: "CustomerContract", schema: "Auction_Fact", kind: "fact", description: "Contracts by buying customer",
    columns: [
      { name: "ID", note: "Primary key", key: "pk" },
      { name: "BuyerCustomer_ID", note: "→ Customer", key: "fk" },
      { name: "Date_ID", note: "→ Date", key: "fk" },
      { name: "TotalPrice", note: "Purchase value, Rials" },
    ],
  },
  {
    name: "Ring", schema: "Auction_Dim", kind: "dimension", description: "Trading rings",
    columns: [
      { name: "ID", note: "Primary key", key: "pk" },
      { name: "Name", note: "Ring name (Persian)" },
    ],
  },
  {
    name: "Customer", schema: "Auction_Dim", kind: "dimension", description: "Customer master data",
    columns: [
      { name: "ID", note: "Primary key", key: "pk" },
      { name: "Name", note: "Customer name" },
    ],
  },
  {
    name: "Date", schema: "Auction_Dim", kind: "dimension", description: "Persian calendar dimension",
    columns: [
      { name: "ID", note: "Primary key", key: "pk" },
      { name: "PersianYear", note: "e.g. 1404" },
      { name: "PersianQuarter", note: "1 to 4" },
      { name: "PersianMonthNumber", note: "1 to 12" },
      { name: "PersianMonthName", note: "Month name" },
    ],
  },
];

export const PIPELINE = [
  { key: "understand", label: "Understand", detail: "Retrievers select tables, joins, rules and examples" },
  { key: "generate", label: "Generate", detail: "The model writes T-SQL from the scoped prompt" },
  { key: "validate", label: "Validate", detail: "The SQL guard checks the syntax tree against the allowlist" },
  { key: "execute", label: "Execute", detail: "The statement runs with a read-only login" },
  { key: "interpret", label: "Interpret", detail: "Rows become a table, chart and summary" },
] as const;
