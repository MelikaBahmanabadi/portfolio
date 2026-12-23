import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUpRight, Menu } from "lucide-react";
import { Emph, useT } from "@/i18n/context";

import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { profile, socialLinks } from "@/data/profile";
import { msg } from "@/i18n/key";
import { LanguageSwitcher } from "./language-switcher";
import { GithubIcon, LinkedinIcon, Monogram } from "./icons";
import { ThemeToggle } from "./theme";

export const navItems = [
  { id: "home", label: msg("Home") },
  { id: "about", label: msg("About") },
  { id: "expertise", label: msg("Expertise") },
  { id: "projects", label: msg("Projects") },
  { id: "services", label: msg("Services") },
  { id: "experience", label: msg("Experience") },
  { id: "contact", label: msg("Contact") },
] as const;

/** Highlights the section currently in view on the home page. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string>("home");

  useEffect(() => {
    if (!enabled) return;
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => node !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, [enabled]);

  return active;
}

export function SiteHeader() {
  const t = useT();
  const { pathname } = useLocation();
  const onHome = pathname === "/";
  const active = useActiveSection(onHome);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="no-print fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {t("Skip to content")}
      </a>
      <div
        className={`glass mx-auto flex h-14 max-w-7xl items-center gap-2 rounded-full ps-3 pe-2 transition-shadow duration-500 sm:h-16 sm:ps-5 sm:pe-3 ${scrolled ? "shadow-2xl" : ""}`}
      >
        <Link to="/" hash="home" className="flex shrink-0 items-center gap-2.5 rounded-full pe-2" aria-label="Melika Bahmanabadi, home">
          <span className="grid size-9 place-items-center rounded-full bg-surface-2 text-foreground">
            <Monogram className="size-6" />
          </span>
          <span className="hidden whitespace-nowrap text-sm font-medium tracking-tight sm:block lg:hidden 2xl:block">{t(profile.name)}</span>
        </Link>

        <nav aria-label="Primary" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {navItems.map((item) => {
              const isActive = onHome && active === item.id;
              return (
                <li key={item.id}>
                  <Link
                    to="/"
                    hash={item.id}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative block whitespace-nowrap rounded-full px-3 py-2 text-sm transition-colors ${
                      isActive ? "bg-surface-2 text-foreground" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t(item.label)}
                    {isActive && <span className="absolute inset-x-4 -bottom-px h-px bg-signal" aria-hidden="true" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-1 lg:ms-0">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link
            to="/"
            hash="contact"
            className="group hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-glow transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            {t("Let's Build Something")}
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <Sheet>
            <SheetTrigger asChild>
              <button type="button" aria-label={t("Open menu")} className="grid size-10 place-items-center rounded-full text-foreground hover:bg-surface-2 lg:hidden">
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="glass w-[88vw] max-w-sm border-s bg-background/80 p-0">
              <div className="flex h-full flex-col p-6">
                <SheetTitle className="eyebrow">{t("Menu")}</SheetTitle>
                <SheetDescription className="sr-only">{t("Site navigation")}</SheetDescription>
                <nav aria-label="Mobile" className="mt-6">
                  <ul className="space-y-1">
                    {navItems.map((item, index) => (
                      <li key={item.id}>
                        <SheetClose asChild>
                          <Link
                            to="/"
                            hash={item.id}
                            className="flex items-baseline gap-4 rounded-xl px-3 py-3 text-foreground hover:bg-surface-2"
                          >
                            <span className="font-mono text-xs text-muted-foreground">0{index + 1}</span>
                            <span className="display text-3xl">{t(item.label)}</span>
                          </Link>
                        </SheetClose>
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="mt-auto space-y-4">
                  <SheetClose asChild>
                    <Link to="/" hash="contact" className="flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 font-medium text-primary-foreground">
                      {t("Let's Build Something")} <ArrowUpRight className="size-4" />
                    </Link>
                  </SheetClose>
                  <div className="flex items-center justify-center gap-2">
                    <a href={socialLinks.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="grid size-11 place-items-center rounded-full bg-surface-2">
                      <GithubIcon className="size-5" />
                    </a>
                    <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="grid size-11 place-items-center rounded-full bg-surface-2">
                      <LinkedinIcon className="size-5" />
                    </a>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
