import { CircleDot, FlaskConical, History } from "lucide-react";
import { Emph, useT } from "@/i18n/context";

import type { DemoKind } from "@/data/projects";

const toneClass: Record<DemoKind["tone"], string> = {
  live: "border-success/40 bg-success/10 text-success",
  recorded: "border-electric/40 bg-electric/10 text-electric",
  simulated: "border-warning/50 bg-warning/10 text-warning",
};

/** Says, at a glance, how real a demo is. */
export function DemoBadge({ kind, className = "" }: { kind: DemoKind; className?: string }) {
  const t = useT();
  const Icon = kind.tone === "live" ? CircleDot : kind.tone === "recorded" ? History : FlaskConical;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider ${toneClass[kind.tone]} ${className}`}>
      <Icon className="size-3" aria-hidden="true" />
      {t(kind.label)}
    </span>
  );
}

export function ToneBadge({ tone, children, className = "" }: { tone: DemoKind["tone"]; children: React.ReactNode; className?: string }) {
  const Icon = tone === "live" ? CircleDot : tone === "recorded" ? History : FlaskConical;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider ${toneClass[tone]} ${className}`}>
      <Icon className="size-3" aria-hidden="true" />
      {children}
    </span>
  );
}
