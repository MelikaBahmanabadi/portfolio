import type { ReactNode } from "react";

import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Ambient light behind every portfolio page: two slow orbs and a faint grid. */
export function Atmosphere() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
      <div className="orb -left-[10%] -top-[15%] size-[46rem] animate-drift bg-electric" />
      <div className="orb -right-[12%] top-[8%] size-[38rem] animate-drift-slow bg-violet" />
      <div className="orb bottom-[-25%] left-[30%] size-[34rem] animate-drift bg-ember opacity-20" />
    </div>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Atmosphere />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p className={`eyebrow flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}>
        <span className="h-px w-8 bg-signal" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="display mt-5 text-4xl text-balance sm:text-5xl lg:text-6xl">{title}</h2>
      {lead && <p className="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">{lead}</p>}
    </div>
  );
}
