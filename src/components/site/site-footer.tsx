import { Link } from "@tanstack/react-router";
import { Emph, useT } from "@/i18n/context";

import { profile, socialLinks } from "@/data/profile";
import { showcaseProjects } from "@/data/projects";
import { GithubIcon, LinkedinIcon, Monogram } from "./icons";
import { navItems } from "./site-header";

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="no-print relative border-t border-line">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="glass grid size-11 place-items-center rounded-2xl">
              <Monogram className="size-7" />
            </span>
            <div>
              <p className="font-medium tracking-tight">{t(profile.name)}</p>
              <p className="text-sm text-muted-foreground">{t(profile.role)}</p>
            </div>
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">{t(profile.positioning)}</p>
          <div className="mt-6 flex gap-2">
            <a href={socialLinks.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="glass-soft grid size-10 place-items-center rounded-full transition-colors hover:text-primary">
              <GithubIcon className="size-4.5" />
            </a>
            <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="glass-soft grid size-10 place-items-center rounded-full transition-colors hover:text-primary">
              <LinkedinIcon className="size-4.5" />
            </a>
          </div>
        </div>

        <nav aria-label="Footer">
          <p className="eyebrow">{t("Explore")}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {navItems.map((item) => (
              <li key={item.id}>
                <Link to="/" hash={item.id} className="text-muted-foreground transition-colors hover:text-foreground">
                  {t(item.label)}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/resume" className="text-muted-foreground transition-colors hover:text-foreground">
                {t("Résumé")}
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <p className="eyebrow">{t("Projects")}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {showcaseProjects.map((project) => (
              <li key={project.slug}>
                <Link to="/projects/$slug" params={{ slug: project.slug }} className="text-muted-foreground transition-colors hover:text-foreground">
                  {project.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow">{t("Contact")}</p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>{t(profile.location)}</li>
            <li>
              <Link to="/" hash="contact" className="transition-colors hover:text-foreground">
                {t("Project inquiry form")}
              </Link>
            </li>
            {profile.email && (
              <li>
                <a href={`mailto:${profile.email}`} className="transition-colors hover:text-foreground">
                  {profile.email}
                </a>
              </li>
            )}
            <li>
              <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" className="transition-colors hover:text-foreground">
                {t("Message on LinkedIn")}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {t(profile.name)}. {t("All rights reserved.")}
          </p>
          <p className="font-mono">{t("Engineering intelligence. Building what's next.")}</p>
        </div>
      </div>
    </footer>
  );
}
