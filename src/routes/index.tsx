import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";

import { About } from "@/components/home/about";
import { Contact } from "@/components/home/contact";
import { Experience } from "@/components/home/experience";
import { Expertise } from "@/components/home/expertise";
import { Hero } from "@/components/home/hero";
import { Projects } from "@/components/home/projects";
import { Services } from "@/components/home/services";
import { SiteLayout } from "@/components/site/site-layout";
import { githubActivityQuery } from "@/lib/github";

const TITLE = "Melika Bahmanabadi | AI Engineer";
const DESCRIPTION =
  "AI Engineer who turns complex ideas into real AI-powered products. Explore six working demos: a natural-language SQL agent, licence plate recognition and more.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { filter?: string; service?: string } => {
    const filter = search["filter"];
    const service = search["service"];
    return {
      ...(typeof filter === "string" && filter ? { filter } : {}),
      ...(typeof service === "string" && service ? { service } : {}),
    };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(githubActivityQuery),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Melika Bahmanabadi",
          jobTitle: "AI Engineer",
          worksFor: { "@type": "Organization", name: "Iran Mercantile Exchange" },
          address: { "@type": "PostalAddress", addressLocality: "Tehran", addressCountry: "IR" },
          sameAs: ["https://github.com/MelikaBahmanabadi", "https://www.linkedin.com/in/melikabahmanabadi/"],
        }),
      },
    ],
  }),
  component: Index,
  errorComponent: IndexError,
  notFoundComponent: () => null,
});

function IndexError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <div className="grid min-h-screen place-items-center bg-background p-6 text-center">
      <div>
        <h1 className="display text-5xl">This page didn't load</h1>
        <p className="mt-3 text-muted-foreground">Please refresh the page to try again.</p>
        <a href="/" className="mt-6 inline-block rounded-full bg-primary px-5 py-2.5 font-medium text-primary-foreground">
          Reload
        </a>
      </div>
    </div>
  );
}

function Index() {
  return (
    <SiteLayout>
      <Hero />
      <About />
      <Expertise />
      <Projects />
      <Services />
      <Experience />
      <Contact />
    </SiteLayout>
  );
}
