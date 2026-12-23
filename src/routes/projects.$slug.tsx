import { Link, createFileRoute, notFound, redirect, type ErrorComponentProps } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { Emph, useT } from "@/i18n/context";

import { DemoBadge } from "@/components/site/demo-badge";
import { GithubIcon } from "@/components/site/icons";
import { ProjectCover } from "@/components/site/project-cover";
import { Reveal } from "@/components/site/reveal";
import { SiteLayout } from "@/components/site/site-layout";
import { getProject, legacySlugs, type Project } from "@/data/projects";
import { ExtraDict } from "@/i18n/context";
import type { Dict } from "@/i18n/key";
import { loadDict } from "@/i18n/load";

export const Route = createFileRoute("/projects/$slug")({
  loaderDeps: ({ search }) => ({ lang: search.lang }),
  loader: async ({ params, deps }): Promise<{ project: Project; related: Project[]; dict: Dict }> => {
    const target = legacySlugs[params.slug];
    if (target) throw redirect({ to: "/projects/$slug", params: { slug: target }, statusCode: 301 });
    const project = getProject(params.slug);
    if (!project) throw notFound();
    const related = (project.related ?? []).map((slug) => getProject(slug)).filter((item): item is Project => item !== undefined);
    return { project, related, dict: await loadDict(deps.lang ?? "en", "cases") };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Project not found | Melika Bahmanabadi" }, { name: "robots", content: "noindex" }] };
    const { project } = loaderData;
    const title = `${project.name}: case study | Melika Bahmanabadi`;
    return {
      meta: [
        { title },
        { name: "description", content: project.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: project.summary },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProjectPage,
  notFoundComponent: ProjectNotFound,
  errorComponent: ProjectError,
});

function ProjectNotFound() {
  const t = useT();
  const { slug } = Route.useParams();
  return (
    <SiteLayout>
      <div className="container-page grid min-h-[70vh] place-items-center pt-32 text-center">
        <div>
          <p className="eyebrow">404</p>
          <h1 className="display mt-4 text-6xl">{t("No project called \"{slug}\"").replace("{slug}", slug)}</h1>
          <p className="mt-4 text-muted-foreground">{t("It may have been renamed. All projects are listed on the home page.")}</p>
          <Link to="/" hash="projects" className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-medium text-primary-foreground">
            <ArrowLeft className="size-4" /> {t("Back to projects")}
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}

function ProjectError({ error }: ErrorComponentProps) {
  const t = useT();
  console.error(error);
  return (
    <SiteLayout>
      <div className="container-page grid min-h-[70vh] place-items-center pt-32 text-center">
        <div>
          <h1 className="display text-5xl">{t("This case study didn't load")}</h1>
          <Link to="/" hash="projects" className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-medium text-primary-foreground">
            {t("Back to projects")}
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}

function Block({ label, title, children }: { label: string; title: string; children: React.ReactNode }) {
  return (
    <Reveal as="section" className="grid gap-6 border-t border-line py-14 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
      <div>
        <p className="eyebrow">{label}</p>
        <h2 className="display mt-3 text-4xl">{title}</h2>
      </div>
      <div className="min-w-0">{children}</div>
    </Reveal>
  );
}

function ProjectPage() {
  const { project, related, dict } = Route.useLoaderData();

  return (
    <ExtraDict dict={dict}>
      <ProjectBody project={project} related={related} />
    </ExtraDict>
  );
}

function ProjectBody({ project, related }: { project: Project; related: Project[] }) {
  const t = useT();
  return (
    <SiteLayout>
      <article className="container-page pb-24 pt-32 sm:pt-40">
        <Link to="/" hash="projects" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="size-4" /> {t("All projects")}
        </Link>

        <header className="mt-8 grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {project.demoKind && <DemoBadge kind={project.demoKind} />}
              {project.categories.map((category) => (
                <span key={category} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {t(category)}
                </span>
              ))}
            </div>
            <h1 className="display mt-6 text-6xl text-balance sm:text-7xl lg:text-8xl">{project.name}</h1>
            <p className="mt-4 text-xl text-primary">{t(project.tagline)}</p>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty">{t(project.summary)}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {project.demoPath && (
                <Link to={project.demoPath} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-medium text-primary-foreground shadow-glow transition-transform hover:-translate-y-0.5">
                  <Play className="size-4 fill-current" /> {t("Open the live demo")}
                </Link>
              )}
              <a href={project.repo} target="_blank" rel="noreferrer" className="glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-medium transition-transform hover:-translate-y-0.5">
                <GithubIcon className="size-4.5" /> {t("View on GitHub")}
              </a>
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-2 py-3.5 text-sm text-muted-foreground hover:text-foreground">
                  {t("Original deployment")} <ArrowUpRight className="size-4" />
                </a>
              )}
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line text-sm">
            <div className="bg-background p-5">
              <dt className="eyebrow">{t("Year")}</dt>
              <dd className="mt-2 text-lg">{project.year}</dd>
            </div>
            <div className="bg-background p-5">
              <dt className="eyebrow">{t("Type")}</dt>
              <dd className="mt-2 text-lg">{t(project.categories[0] ?? "")}</dd>
            </div>
            <div className="col-span-2 bg-background p-5">
              <dt className="eyebrow">{t("Technology stack")}</dt>
              <dd className="mt-3 flex flex-wrap gap-2">
                {project.stack.map((item) => (
                  <span key={item} className="rounded-full border border-line bg-surface px-3 py-1">
                    {item}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </header>

        <Reveal className="relative mt-14">
          <div className="absolute -inset-4 -z-10 rounded-[3rem] bg-aurora opacity-20 blur-3xl" aria-hidden="true" />
          {project.demoPath ? (
            <Link to={project.demoPath} className="group relative block" aria-label={t("Open the {name} live demo").replace("{name}", project.name)}>
              <ProjectCover project={project} eager className="transition-transform duration-700 group-hover:scale-[1.005]" />
              <span className="absolute bottom-5 end-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-medium text-primary-foreground shadow-glow">
                <Play className="size-4 fill-current" /> {t("Try it yourself")}
              </span>
            </Link>
          ) : (
            <ProjectCover project={project} eager />
          )}
          {project.demoKind && (
            <p className="mt-4 text-sm text-muted-foreground">
              <strong className="font-medium text-foreground">{t("About the demo:")}</strong> {t(project.demoKind.disclosure)}
            </p>
          )}
        </Reveal>

        <div className="mt-16">
          <Block label="01" title={t("Overview")}>
            <p className="text-xl leading-relaxed text-pretty">{t(project.overview)}</p>
          </Block>

          <Block label="02" title={t("Problem & motivation")}>
            <p className="text-lg leading-relaxed text-muted-foreground text-pretty">{t(project.problem)}</p>
            {project.solution && (
              <div className="glass mt-8 rounded-3xl p-7">
                <p className="eyebrow text-primary">{t("The solution")}</p>
                <p className="mt-3 text-lg leading-relaxed text-pretty">{t(project.solution)}</p>
              </div>
            )}
          </Block>

          <Block label="03" title={t("What it does")}>
            <ul className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
              {project.features.map((feature, index) => (
                <li key={feature} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 bg-background p-5">
                  <span className="font-mono text-xs text-primary">{String(index + 1).padStart(2, "0")}</span>
                  <span className="leading-relaxed">{t(feature)}</span>
                </li>
              ))}
            </ul>
          </Block>

          <Block label="04" title={t("Technical architecture")}>
            <ol className="space-y-3">
              {project.architecture.map((stage, index) => (
                <li key={stage.step} className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-5">
                  <div className="flex flex-col items-center">
                    <span className="glass grid size-11 place-items-center rounded-full font-mono text-sm text-primary">{index + 1}</span>
                    {index < project.architecture.length - 1 && <span className="mt-1 w-px flex-1 bg-linear-to-b from-primary/60 to-transparent" aria-hidden="true" />}
                  </div>
                  <div className="pb-7">
                    <h3 className="text-xl font-medium tracking-tight">{t(stage.step)}</h3>
                    <p className="mt-1.5 leading-relaxed text-muted-foreground">{t(stage.detail)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Block>

          {(project.limitations || project.credits) && (
            <Block label="05" title={t("Limitations & credits")}>
              {project.limitations && (
                <ul className="space-y-3">
                  {project.limitations.map((item) => (
                    <li key={item} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 leading-relaxed">
                      <AlertTriangle className="mt-1 size-4 text-warning" aria-hidden="true" />
                      <span>{t(item)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {project.credits && <p className="mt-6 rounded-2xl border border-line bg-surface p-5 text-sm leading-relaxed text-muted-foreground">{t(project.credits)}</p>}
            </Block>
          )}
        </div>

        {related.length > 0 && (
          <Reveal as="section" className="border-t border-line pt-14">
            <p className="eyebrow">{t("Related projects")}</p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link to="/projects/$slug" params={{ slug: item.slug }} className="glass group flex h-full flex-col rounded-3xl p-6 transition-transform hover:-translate-y-1">
                    <span className="eyebrow">{t(item.categories[0] ?? "")}</span>
                    <span className="display mt-3 text-3xl">{item.name}</span>
                    <span className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{t(item.tagline)}</span>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      {t("Read the case study")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <Reveal className="glass mt-16 flex flex-col items-start justify-between gap-6 rounded-[2rem] p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="display text-4xl">{t("Need something like this?")}</h2>
            <p className="mt-2 text-muted-foreground">{t("Tell me about your idea and I'll tell you how I would build it.")}</p>
          </div>
          <Link to="/" hash="contact" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-medium text-primary-foreground shadow-glow">
            {t("Let's Work Together")} <ArrowUpRight className="size-4" />
          </Link>
        </Reveal>
      </article>
    </SiteLayout>
  );
}
