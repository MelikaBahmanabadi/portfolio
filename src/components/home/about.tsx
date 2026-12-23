import { about, profile } from "@/data/profile";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/site-layout";
import { Emph, useT } from "@/i18n/context";

export function About() {
  const t = useT();
  return (
    <section id="about" className="container-page py-24 sm:py-32">
      <Reveal>
        <SectionHeading
          eyebrow={t("About")}
          title={<Emph text={t("A model is not a product. *I build the product.*")} className="text-signal" />}
        />
      </Reveal>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <Reveal>
          <p className="display text-3xl leading-[1.15] text-balance sm:text-4xl">{t(about.lead)}</p>
          <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="text-pretty">
                {t(paragraph)}
              </p>
            ))}
          </div>
          <blockquote className="mt-10 border-s-2 border-primary ps-5 text-foreground">
            <p className="text-lg leading-relaxed">{t(profile.positioning)}</p>
          </blockquote>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow">{t("How I work")}</p>
          </Reveal>
          <ol className="mt-5 divide-y divide-line border-y border-line">
            {about.principles.map((principle, index) => (
              <Reveal as="li" key={principle.title} delay={index * 70} className="grid grid-cols-[auto_minmax(0,1fr)] gap-5 py-6">
                <span className="font-mono text-sm text-primary">0{index + 1}</span>
                <div>
                  <h3 className="text-lg font-medium tracking-tight">{t(principle.title)}</h3>
                  <p className="mt-1.5 leading-relaxed text-muted-foreground">{t(principle.body)}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>

      <dl className="mt-16 grid gap-4 sm:grid-cols-3">
        {about.facts.map((fact, index) => (
          <Reveal key={fact.label} delay={index * 80} className="glass rounded-3xl p-7">
            <dd className="display text-6xl text-signal">{fact.value}</dd>
            <dt className="mt-3 text-sm leading-relaxed text-muted-foreground">{t(fact.label)}</dt>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
