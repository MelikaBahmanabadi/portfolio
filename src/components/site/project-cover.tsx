import { image } from "@/assets/images";
import type { Project } from "@/data/projects";

/**
 * A project's cover: a real screenshot of its demo inside a browser frame.
 * Projects without a demo get a typographic cover instead of a fake screenshot.
 */
export function ProjectCover({ project, eager = false, className = "" }: { project: Project; eager?: boolean; className?: string }) {
  const shot = image("shots", project.slug);

  return (
    <div className={`overflow-hidden rounded-2xl border border-line bg-card shadow-2xl ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-line bg-surface-2 px-3.5 py-2.5">
        <span className="size-2.5 rounded-full bg-destructive/70" aria-hidden="true" />
        <span className="size-2.5 rounded-full bg-warning/80" aria-hidden="true" />
        <span className="size-2.5 rounded-full bg-success/80" aria-hidden="true" />
        <span className="ml-3 truncate rounded-full bg-surface px-3 py-0.5 font-mono text-[10px] text-muted-foreground">
          {project.demoPath ? `demos/${project.slug}` : project.repo.replace("https://", "")}
        </span>
      </div>
      {shot ? (
        <img
          src={shot.url}
          width={shot.width}
          height={shot.height}
          alt={`Screenshot of the ${project.name} demo`}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="aspect-[1280/744] w-full object-cover object-top"
        />
      ) : (
        <div className="relative grid aspect-[1280/744] place-items-center overflow-hidden bg-grid p-8">
          <div className="absolute -left-10 top-0 size-48 rounded-full bg-aurora opacity-30 blur-3xl" aria-hidden="true" />
          <div className="absolute -right-10 bottom-0 size-48 rounded-full bg-signal opacity-20 blur-3xl" aria-hidden="true" />
          <p className="display relative text-center text-4xl text-balance sm:text-5xl">{project.name}</p>
        </div>
      )}
    </div>
  );
}
