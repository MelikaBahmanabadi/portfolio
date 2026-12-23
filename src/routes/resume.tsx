import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Download, Printer } from "lucide-react";

import { SiteLayout } from "@/components/site/site-layout";
import { education, experience, profile, publications, resumeSkills, socialLinks } from "@/data/profile";
import { showcaseProjects } from "@/data/projects";
import { RESUME_SUMMARY } from "@/lib/resume-pdf";
import { publicPath } from "@/lib/static-host";

const TITLE = "Résumé | Melika Bahmanabadi, AI Engineer";
const DESCRIPTION = "Résumé of Melika Bahmanabadi: AI Engineer working on LLM applications, AI agents, computer vision and speech analytics.";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResumePage,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line py-8 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-10">
      <h2 className="eyebrow pt-1 text-primary">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function ResumePage() {
  return (
    <SiteLayout>
      <div dir="ltr" lang="en" className="container-page pb-24 pt-32 sm:pt-40">
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Back to portfolio
          </Link>
          <div className="flex gap-2">
            <button type="button" onClick={() => window.print()} className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium">
              <Printer className="size-4" /> Print
            </button>
            <a href={publicPath("resume.pdf")} download className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-glow">
              <Download className="size-4" /> Download PDF
            </a>
          </div>
        </div>

        <article className="glass mx-auto mt-8 max-w-4xl rounded-[2rem] p-7 sm:p-12 print:border-0 print:p-0 print:shadow-none">
          <header className="pb-8">
            <h1 className="display text-6xl sm:text-7xl">{profile.name}</h1>
            <p className="mt-3 text-xl text-primary">
              {profile.role} · {profile.location}
            </p>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-mono text-sm text-muted-foreground">
              <a href={socialLinks.github} className="hover:text-foreground">github.com/MelikaBahmanabadi</a>
              <a href={socialLinks.linkedin} className="hover:text-foreground">linkedin.com/in/melikabahmanabadi</a>
              <span>{profile.company}</span>
            </p>
          </header>

          <Section title="Profile">
            <p className="text-lg leading-relaxed">{RESUME_SUMMARY}</p>
          </Section>

          <Section title="Technical skills">
            <dl className="space-y-3">
              {resumeSkills.map((group) => (
                <div key={group.label} className="grid gap-1 sm:grid-cols-[8rem_minmax(0,1fr)]">
                  <dt className="font-medium">{group.label}</dt>
                  <dd className="text-muted-foreground">{group.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section title="Experience">
            <div className="space-y-8">
              {experience.map((role) => (
                <div key={role.role}>
                  <h3 className="text-xl font-medium tracking-tight">{role.role}</h3>
                  <p className="mt-1 text-sm text-primary">{[role.company, role.location, role.period].filter(Boolean).join("  ·  ")}</p>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{role.summary}</p>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed marker:text-primary">
                    {role.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Selected projects">
            <ul className="space-y-5">
              {showcaseProjects.map((project) => (
                <li key={project.slug}>
                  <h3 className="font-medium tracking-tight">
                    <Link to="/projects/$slug" params={{ slug: project.slug }} className="hover:text-primary">
                      {project.name}
                    </Link>
                    <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">{project.stack.slice(0, 4).join(", ")}</span>
                  </h3>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{project.summary}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Education">
            {education.map((entry) => (
              <div key={entry.school}>
                <h3 className="font-medium tracking-tight">{entry.school}</h3>
                <p className="mt-1 text-muted-foreground">
                  {entry.location} · {entry.detail}
                </p>
              </div>
            ))}
          </Section>

          <Section title="Publications">
            <ul className="space-y-4">
              {publications.map((paper) => (
                <li key={paper.href}>
                  <a href={paper.href} target="_blank" rel="noreferrer" className="font-medium leading-snug hover:text-primary">
                    {paper.title} ({paper.year})
                  </a>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {paper.authors}. {paper.venue}.
                  </p>
                </li>
              ))}
            </ul>
          </Section>
        </article>
      </div>
    </SiteLayout>
  );
}
