import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";

import { image } from "@/assets/images";
import { profile, socialLinks } from "@/data/profile";
import { GithubIcon, LinkedinIcon } from "@/components/site/icons";
import { Emph, useT } from "@/i18n/context";
import { NeuralField } from "./neural-field";

export function Hero() {
  const t = useT();
  const portrait = image("profile", "melika-portrait");

  return (
    <section id="home" className="relative isolate overflow-hidden pt-28 sm:pt-36">
      <NeuralField className="absolute inset-0 -z-10 size-full [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />

      <div className="container-page grid items-center gap-14 pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:pb-28">
        <div>
          <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-foreground">
              <span className="size-1.5 animate-pulse-soft rounded-full bg-success" aria-hidden="true" />
              {t(profile.role)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden="true" />
              {t(profile.location)}
            </span>
          </p>

          <h1 className="display mt-7 text-[clamp(2.6rem,7.4vw,5.75rem)] text-balance">
            <span className="block font-sans text-base font-medium tracking-normal text-muted-foreground sm:text-lg">
              {t(profile.name)}
            </span>
            <span className="mt-3 block">
              <Emph text={t("Engineering *Intelligence.*")} className="text-signal" />
            </span>
            <span className="block">
              <Emph text={t("Building *What's Next.*")} className="text-aurora" />
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">{t(profile.heroSupport)}</p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/"
              hash="projects"
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-medium text-primary-foreground shadow-glow transition-transform hover:-translate-y-0.5"
            >
              {t("Explore My Work")}
              <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" />
            </Link>
            <Link
              to="/"
              hash="contact"
              className="glass group inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-medium transition-transform hover:-translate-y-0.5"
            >
              {t("Let's Work Together")}
              <ArrowUpRight className="size-4" />
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <span className="eyebrow">{t("Find me on")}</span>
            <a href={socialLinks.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
              <GithubIcon className="size-4.5" /> GitHub
            </a>
            <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
              <LinkedinIcon className="size-4.5" /> LinkedIn
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-aurora opacity-25 blur-3xl" aria-hidden="true" />
          <div className="glass relative overflow-hidden rounded-[2.25rem] p-2.5">
            {portrait && (
              <img
                src={portrait.url}
                width={portrait.width}
                height={portrait.height}
                alt={t("Portrait of Melika Bahmanabadi")}
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/5] w-full rounded-[1.75rem] object-cover object-top"
              />
            )}
            <div className="absolute inset-x-2.5 bottom-2.5 rounded-b-[1.75rem] bg-linear-to-t from-ink/90 to-transparent p-5 pt-16 text-paper">
              <p className="eyebrow text-paper/70">{t("Currently")}</p>
              <p className="mt-1 font-medium">{t(profile.currently)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-y border-line bg-surface">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-10 gap-y-3 py-5 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">{t("I understand complex problems.")}</p>
          <p className="font-medium text-foreground">{t("I engineer intelligent solutions.")}</p>
          <p className="font-medium text-foreground">{t("I turn your idea into a real product.")}</p>
        </div>
      </div>
    </section>
  );
}
