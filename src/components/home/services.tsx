import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Emph, useT } from "@/i18n/context";

import { process, services } from "@/data/profile";
import { Reveal, trackSheen } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/site-layout";

/** Maps a service to the matching option in the inquiry form. */
const inquiryOption: Record<string, string> = {
  "custom-ai": "Custom AI application",
  agents: "AI agent or assistant",
  rag: "LLM integration / RAG",
  ml: "Machine learning",
  cv: "Computer vision",
  ds: "Data science & analytics",
  automation: "Process automation",
  de: "Data engineering",
  web: "Web application",
};

export function Services() {
  const t = useT();
  return (
    <section id="services" className="relative border-y border-line bg-surface py-24 sm:py-32">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={t("Services")}
            title={<Emph text={t("What you can *commission.*")} className="text-signal" />}
            lead={t("Each engagement ends with something your team can use. Pick the closest match and tell me about your situation.")}
          />
        </Reveal>

        <div className="mt-14 grid gap-px overflow-hidden rounded-[2rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal
              as="article"
              key={service.id}
              delay={(index % 3) * 70}
              onPointerMove={trackSheen}
              className="glass-sheen group relative flex flex-col bg-background p-7 transition-colors hover:bg-card sm:p-8"
            >
              <p className="font-mono text-xs text-primary">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-4 text-xl font-medium tracking-tight">{t(service.title)}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{t(service.value)}</p>
              <p className="eyebrow mt-6">{t("Typical use")}</p>
              <ul className="mt-2.5 space-y-1.5 text-sm">
                {service.useCases.map((useCase) => (
                  <li key={useCase} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
                    <span className="mt-2 size-1 rounded-full bg-muted-foreground" aria-hidden="true" />
                    <span>{t(useCase)}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/"
                search={{ service: inquiryOption[service.id] ?? "Not sure yet" }}
                hash="contact"
                className="mt-7 inline-flex items-center gap-1.5 self-start border-b border-primary/50 pb-0.5 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {t("Discuss This Solution")} <ArrowUpRight className="size-4" />
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Development process */}
        <Reveal className="mt-28">
          <SectionHeading
            eyebrow={t("Development process")}
            title={<Emph text={t("From first conversation to *a system in use.*")} className="text-aurora" />}
          />
        </Reveal>
        <ol className="relative mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {process.map((stage, index) => (
            <Reveal as="li" key={stage.step} delay={(index % 3) * 80} className="relative">
              <div className="flex items-center gap-4">
                <span className="display text-6xl text-signal">{stage.step}</span>
                <span className="h-px flex-1 bg-linear-to-r rtl:bg-linear-to-l from-primary/60 to-transparent" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-xl font-medium tracking-tight">{t(stage.title)}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{t(stage.body)}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
