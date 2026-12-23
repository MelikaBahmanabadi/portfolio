import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, FileText, GraduationCap, Star } from "lucide-react";
import { Emph, useT } from "@/i18n/context";

import { education, experience, publications, socialLinks } from "@/data/profile";
import { githubActivityQuery } from "@/lib/github";
import { GithubIcon } from "@/components/site/icons";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/site-layout";

function GithubActivity() {
  const t = useT();
  const { data } = useSuspenseQuery(githubActivityQuery);

  return (
    <div className="glass rounded-[2rem] p-7 sm:p-9">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-surface-2">
            <GithubIcon className="size-5" />
          </span>
          <div>
            <p className="font-medium tracking-tight">{t("Recent activity on GitHub")}</p>
            <p className="text-sm text-muted-foreground">
              {data.available && data.publicRepos !== null ? t("{n} public repositories").replace("{n}", String(data.publicRepos)) : "@MelikaBahmanabadi"}
            </p>
          </div>
        </div>
        <a href={socialLinks.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium hover:bg-surface-2">
          {t("View profile")} <ArrowUpRight className="size-4" />
        </a>
      </div>

      {data.available && data.repos.length > 0 ? (
        <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.repos.map((repo) => (
            <li key={repo.name}>
              <a href={repo.url} target="_blank" rel="noreferrer" className="block h-full rounded-2xl border border-line bg-surface p-4 transition-colors hover:bg-surface-2">
                <p className="truncate font-mono text-sm">{repo.name}</p>
                <p className="mt-1.5 line-clamp-2 min-h-10 text-sm text-muted-foreground">{repo.description ?? t("No description provided.")}</p>
                <p className="mt-3 flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
                  {repo.language && <span>{repo.language}</span>}
                  <span className="inline-flex items-center gap-1">
                    <Star className="size-3" /> {repo.stars}
                  </span>
                  <span>
                    {t("updated")} <time dateTime={repo.pushedAt}>{repo.pushedAt.slice(0, 10)}</time>
                  </span>
                </p>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-2xl border border-line bg-surface p-5 text-sm text-muted-foreground">
          {t("GitHub's activity feed could not be loaded right now. The full history is on the profile.")}
        </p>
      )}
    </div>
  );
}

export function Experience() {
  const t = useT();
  return (
    <section id="experience" className="container-page py-24 sm:py-32">
      <Reveal>
        <SectionHeading
          eyebrow={t("Experience")}
          title={<Emph text={t("Applied AI in industry, *grounded in research.*")} className="text-aurora" />}
          lead={t("Only publicly verifiable roles and publications are listed here.")}
        />
      </Reveal>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
        <ol className="relative space-y-10 border-s border-line ps-8">
          {experience.map((item, index) => (
            <Reveal as="li" key={item.role} delay={index * 90} className="relative">
              <span className="absolute -start-[2.35rem] top-2 size-3 rounded-full border-2 border-primary bg-background" aria-hidden="true" />
              <p className="eyebrow">{t(item.period)}{item.location ? ` · ${t(item.location)}` : ""}</p>
              <h3 className="mt-2 text-2xl font-medium tracking-tight">{t(item.role)}</h3>
              <p className="mt-1 text-primary">
                {item.companyUrl ? (
                  <a href={item.companyUrl} target="_blank" rel="noreferrer" className="hover:underline">
                    {t(item.company)}
                  </a>
                ) : (
                  t(item.company)
                )}
              </p>
              <p className="mt-4 leading-relaxed text-muted-foreground">{t(item.summary)}</p>
              <ul className="mt-4 space-y-2.5">
                {item.highlights.map((highlight) => (
                  <li key={highlight} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 leading-relaxed">
                    <span className="mt-2.5 size-1.5 rounded-full bg-primary" aria-hidden="true" />
                    <span>{t(highlight)}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </ol>

        <div className="space-y-6">
          <Reveal className="glass rounded-3xl p-7">
            <p className="eyebrow flex items-center gap-2">
              <GraduationCap className="size-4" /> {t("Education")}
            </p>
            {education.map((item) => (
              <div key={item.school} className="mt-4">
                <p className="text-lg font-medium tracking-tight">{t(item.school)}</p>
                <p className="text-sm text-muted-foreground">{t(item.location)}</p>
                <p className="mt-2 text-sm leading-relaxed">{t(item.detail)}</p>
              </div>
            ))}
          </Reveal>

          <Reveal className="glass rounded-3xl p-7" delay={80}>
            <p className="eyebrow flex items-center gap-2">
              <FileText className="size-4" /> {t("Publications")}
            </p>
            <ul className="mt-4 space-y-5">
              {publications.map((paper) => (
                <li key={paper.href}>
                  <a href={paper.href} target="_blank" rel="noreferrer" className="group block">
                    <p className="font-medium leading-snug tracking-tight group-hover:text-primary">{paper.title}</p>
                    <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                      {t(paper.venue)} · {paper.year}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(paper.summary)}</p>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={140}>
            <Link to="/resume" className="glass flex items-center justify-between rounded-3xl p-6 transition-transform hover:-translate-y-0.5">
              <span>
                <span className="block font-medium tracking-tight">{t("Résumé")}</span>
                <span className="block text-sm text-muted-foreground">{t("Read online or download the PDF")}</span>
              </span>
              <ArrowUpRight className="size-5 text-primary" />
            </Link>
          </Reveal>
        </div>
      </div>

      <Reveal className="mt-16">
        <GithubActivity />
      </Reveal>
    </section>
  );
}
