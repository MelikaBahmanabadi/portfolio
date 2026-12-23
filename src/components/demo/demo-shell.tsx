import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Info } from "lucide-react";
import { Emph, useT } from "@/i18n/context";

import { DemoBadge } from "@/components/site/demo-badge";
import { GithubIcon, Monogram } from "@/components/site/icons";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { ThemeToggle } from "@/components/site/theme";
import { showcaseProjects } from "@/data/projects";

/**
 * Frame shared by all six demos: a slim bar back to the portfolio, the
 * disclosure of what is real, and links to the case study and source.
 */
export function DemoShell({ slug, children }: { slug: string; children: ReactNode }) {
  const t = useT();
  const project = showcaseProjects.find((item) => item.slug === slug);
  if (!project) return null;
  const others = showcaseProjects.filter((item) => item.slug !== slug && item.demoPath);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-line bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-2 px-3 sm:px-5">
          <Link to="/" hash="projects" className="flex shrink-0 items-center gap-2 rounded-full py-1.5 ps-1.5 pe-3 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground">
            <span className="grid size-8 place-items-center rounded-full bg-surface-2 text-foreground">
              <Monogram className="size-5" />
            </span>
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">{t("Portfolio")}</span>
          </Link>
          <span className="h-5 w-px bg-line" aria-hidden="true" />
          <p className="min-w-0 truncate ps-1 text-sm font-medium tracking-tight">
            {project.name} <span className="font-normal text-muted-foreground">{t("demo")}</span>
          </p>
          {project.demoKind && <DemoBadge kind={project.demoKind} className="ms-1 hidden md:inline-flex" />}
          <div className="ms-auto flex items-center gap-1">
            <Link to="/projects/$slug" params={{ slug }} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground">
              <BookOpen className="size-4" /> <span className="hidden sm:inline">{t("Case study")}</span>
            </Link>
            <a href={project.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground">
              <GithubIcon className="size-4" /> <span className="hidden sm:inline">{t("Source")}</span>
            </a>
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {project.demoKind && (
        <div className="border-b border-line bg-surface">
          <p className="mx-auto flex max-w-[90rem] items-start gap-2.5 px-4 py-2.5 text-sm text-muted-foreground sm:px-6">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              <strong className="font-medium text-foreground">{t(project.demoKind.label)}.</strong> {t(project.demoKind.disclosure)}
            </span>
          </p>
        </div>
      )}

      <main id="main" dir="ltr" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-sm text-muted-foreground">
            {t("Built by")} <Link to="/" className="font-medium text-foreground hover:text-primary">{t("Melika Bahmanabadi")}</Link>. {t("Want something like this?")}{" "}
            <Link to="/" hash="contact" className="font-medium text-primary hover:underline">
              {t("Let's talk")}
            </Link>
            .
          </p>
          <nav aria-label="Other demos" className="flex flex-wrap items-center gap-2 text-sm">
            <span className="eyebrow me-1">{t("More demos")}</span>
            {others.map((item) =>
              item.demoPath ? (
                <Link key={item.slug} to={item.demoPath} className="rounded-full border border-line px-3 py-1.5 text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground">
                  {item.name}
                </Link>
              ) : null,
            )}
          </nav>
        </div>
      </footer>
    </div>
  );
}

/** head() for a demo route. */
export function demoHead(slug: string) {
  const project = showcaseProjects.find((item) => item.slug === slug);
  const title = `${project?.name ?? "Project"} live demo | Melika Bahmanabadi`;
  const description = project ? `Try ${project.name} in your browser. ${project.summary}` : "Interactive project demo.";
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
