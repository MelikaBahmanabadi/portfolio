import { useState } from "react";
import { BrainCircuit, Bot, ChartScatter, Database, Eye, LayoutDashboard, ServerCog, Workflow, type LucideIcon } from "lucide-react";
import { Emph, useT } from "@/i18n/context";

import { expertise } from "@/data/profile";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/site-layout";

const icons: Record<string, LucideIcon> = {
  ml: BrainCircuit,
  llm: Bot,
  ds: ChartScatter,
  cv: Eye,
  de: Database,
  be: ServerCog,
  fe: LayoutDashboard,
  auto: Workflow,
};

export function Expertise() {
  const t = useT();
  const [activeId, setActiveId] = useState<string>(expertise[0]?.id ?? "ml");
  const active = expertise.find((area) => area.id === activeId) ?? expertise[0];
  if (!active) return null;
  const ActiveIcon = icons[active.id] ?? BrainCircuit;

  return (
    <section id="expertise" className="relative border-y border-line bg-surface py-24 sm:py-32">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={t("Expertise & technologies")}
            title={<Emph text={t("Eight disciplines, *one engineer.*")} className="text-aurora" />}
            lead={t("Every technology listed here is used in a public repository on my GitHub. Select an area to see what I do with it and where to find the proof.")}
          />
        </Reveal>

        <Reveal className="mt-14 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div role="tablist" aria-label={t("Areas of expertise")} aria-orientation="vertical" className="flex flex-col">
            {expertise.map((area, index) => {
              const Icon = icons[area.id] ?? BrainCircuit;
              const selected = area.id === active.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  role="tab"
                  id={`expertise-tab-${area.id}`}
                  aria-selected={selected}
                  aria-controls="expertise-panel"
                  onClick={() => setActiveId(area.id)}
                  onMouseEnter={() => setActiveId(area.id)}
                  className={`group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-line py-4 text-start transition-colors first:border-t ${
                    selected ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="font-mono text-xs">0{index + 1}</span>
                  <span className="text-lg font-medium tracking-tight sm:text-xl">{t(area.title)}</span>
                  <span className={`grid size-9 place-items-center rounded-full transition-colors ${selected ? "bg-primary text-primary-foreground" : "bg-surface-2"}`}>
                    <Icon className="size-4" />
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id="expertise-panel"
            role="tabpanel"
            aria-labelledby={`expertise-tab-${active.id}`}
            className="glass relative overflow-hidden rounded-[2rem] p-8 sm:p-10 lg:sticky lg:top-28 lg:self-start"
          >
            <div className="absolute -right-16 -top-16 size-56 rounded-full bg-aurora opacity-20 blur-3xl" aria-hidden="true" />
            <span className="grid size-14 place-items-center rounded-2xl bg-surface-2 text-primary">
              <ActiveIcon className="size-7" />
            </span>
            <h3 className="display mt-6 text-4xl text-balance">{t(active.title)}</h3>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{t(active.summary)}</p>
            <p className="eyebrow mt-8">{t("Technologies")}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {active.technologies.map((technology) => (
                <li key={technology} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm">
                  {technology}
                </li>
              ))}
            </ul>
            <p className="eyebrow mt-8">{t("Demonstrated in")}</p>
            <p className="mt-2 font-mono text-sm text-muted-foreground">{active.evidence}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
