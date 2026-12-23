import { Link, getRouteApi } from "@tanstack/react-router";
import { ArrowUpRight, Play } from "lucide-react";
import { Emph, useT } from "@/i18n/context";

import { archiveProjects } from "@/data/archive";
import { projectFilters, showcaseProjects, type Project } from "@/data/projects";
import { DemoBadge } from "@/components/site/demo-badge";
import { GithubIcon } from "@/components/site/icons";
import { ProjectCover } from "@/components/site/project-cover";
import { Reveal, trackSheen } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/site-layout";

const route = getRouteApi("/");

function ProjectCard({ project, wide, index }: { project: Project; wide: boolean; index: number }) {
  const t = useT();
  return (
    <Reveal
      as="article"
      delay={(index % 2) * 90}
      onPointerMove={trackSheen}
      className={`glass glass-sheen group relative flex flex-col overflow-hidden rounded-[2rem] p-5 sm:p-7 ${wide ? "lg:col-span-2 lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10 lg:p-10" : ""}`}
    >
      <>
        <div className="relative">
          {project.demoPath ? (
            <Link to={project.demoPath} aria-label={t("Open the {name} live demo").replace("{name}", project.name)} className="block rounded-2xl">
              <ProjectCover project={project} eager={index === 0} className="transition-transform duration-700 group-hover:-translate-y-1 group-hover:scale-[1.015]" />
              <span className="absolute inset-0 grid place-items-center rounded-2xl bg-background/55 opacity-0 backdrop-blur-xs transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-medium text-primary-foreground shadow-glow">
                  <Play className="size-4 fill-current" /> {t("Try the live demo")}
                </span>
              </span>
            </Link>
          ) : (
            <ProjectCover project={project} />
          )}
        </div>

        <div className={`flex flex-1 flex-col ${wide ? "mt-7 lg:mt-0" : "mt-7"}`}>
          <div className="flex flex-wrap items-center gap-2">
            {project.demoKind && <DemoBadge kind={project.demoKind} />}
            {project.categories.slice(0, 2).map((category) => (
              <span key={category} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {t(category)}
              </span>
            ))}
          </div>
          <h3 className={`display mt-4 text-balance ${wide ? "text-5xl sm:text-6xl" : "text-4xl sm:text-5xl"}`}>{project.name}</h3>
          <p className="mt-2 text-primary">{t(project.tagline)}</p>
          <p className="mt-4 leading-relaxed text-muted-foreground text-pretty">{t(project.summary)}</p>

          <ul className="mt-5 space-y-2 text-sm">
            {project.features.slice(0, 3).map((feature) => (
              <li key={feature} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                <span className="mt-2 size-1.5 rounded-full bg-primary" aria-hidden="true" />
                <span>{t(feature)}</span>
              </li>
            ))}
          </ul>

          <p className="mt-5 font-mono text-xs leading-relaxed text-muted-foreground">{project.stack.join("  ·  ")}</p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5 pt-1">
            {project.demoPath && (
              <Link to={project.demoPath} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5">
                <Play className="size-3.5 fill-current" /> {t("Live demo")}
              </Link>
            )}
            <Link
              to="/projects/$slug"
              params={{ slug: project.slug }}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium transition-colors hover:bg-surface-2"
            >
              {t("Case study")} <ArrowUpRight className="size-4" />
            </Link>
            <a
              href={project.repo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <GithubIcon className="size-4" /> {t("Source")}
            </a>
          </div>
        </div>
      </>
    </Reveal>
  );
}

export function Projects() {
  const t = useT();
  const { filter } = route.useSearch();
  const navigate = route.useNavigate();
  const activeFilter = projectFilters.find((item) => item === filter);
  const visible = activeFilter ? showcaseProjects.filter((project) => project.filters.includes(activeFilter)) : showcaseProjects;

  function setFilter(next: string | undefined) {
    void navigate({
      to: ".",
      search: (prev) => (next ? { ...prev, filter: next } : { ...(prev.service ? { service: prev.service } : {}) }),
      replace: true,
      resetScroll: false,
    });
  }

  return (
    <section id="projects" className="container-page py-24 sm:py-32">
      <Reveal>
        <SectionHeading
          eyebrow={t("Featured projects")}
          title={<Emph text={t("Six products. *All of them work here.*")} className="text-signal" />}
          lead={t("Each project below has a demo you can use in your browser and a case study. Every demo says plainly what is real, what was recorded and what is simulated.")}
        />
      </Reveal>

      <Reveal className="mt-10">
        <div role="group" aria-label={t("Filter projects")} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {[undefined, ...projectFilters].map((item) => {
            const selected = item === activeFilter;
            const count = item ? showcaseProjects.filter((project) => project.filters.includes(item)).length : showcaseProjects.length;
            return (
              <button
                key={item ?? "all"}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(item)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${
                  selected ? "border-primary bg-primary text-primary-foreground" : "border-line bg-surface text-muted-foreground hover:text-foreground"
                }`}
              >
                {item ? t(item) : t("All projects")} <span className="ms-1 font-mono text-xs opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      </Reveal>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {visible.map((project, index) => (
          <ProjectCard key={project.slug} project={project} index={index} wide={index === 0 || (visible.length % 2 === 0 && index === visible.length - 1)} />
        ))}
      </div>

      <Reveal className="mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{t("Earlier work")}</p>
            <h3 className="display mt-3 text-4xl">{t("More from the archive")}</h3>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">{t("Research code, data work and experiments. Each has a short case study and its source on GitHub.")}</p>
        </div>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {archiveProjects.map((project) => (
            <li key={project.slug}>
              <Link
                to="/projects/$slug"
                params={{ slug: project.slug }}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-5 transition-colors hover:bg-surface sm:grid-cols-[4rem_minmax(0,1.1fr)_minmax(0,1.4fr)_auto] sm:px-3"
              >
                <span className="hidden font-mono text-xs text-muted-foreground sm:block">{project.year}</span>
                <span className="min-w-0">
                  <span className="block truncate text-lg font-medium tracking-tight">{project.name}</span>
                  <span className="block truncate text-sm text-muted-foreground sm:hidden">{t(project.tagline)}</span>
                </span>
                <span className="hidden truncate text-sm text-muted-foreground sm:block">{t(project.tagline)}</span>
                <ArrowUpRight className="size-5 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
