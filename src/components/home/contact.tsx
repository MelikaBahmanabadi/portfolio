import { useEffect, useState, type FormEvent } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, CheckCircle2, Loader2, MapPin, Send } from "lucide-react";
import { Emph, useT } from "@/i18n/context";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { profile, socialLinks } from "@/data/profile";
import { BUDGET_OPTIONS, SERVICE_OPTIONS, TIMELINE_OPTIONS, inquirySchema } from "@/lib/inquiry";
import { submitInquiry } from "@/lib/inquiry.functions";
import { STATIC_HOST } from "@/lib/static-host";
import { GithubIcon, LinkedinIcon } from "@/components/site/icons";
import { Reveal } from "@/components/site/reveal";

const route = getRouteApi("/");

type Fields = { name: string; email: string; company: string; service: string; budget: string; timeline: string; message: string; website: string };
const EMPTY: Fields = { name: "", email: "", company: "", service: "", budget: "", timeline: "", message: "", website: "" };

export function Contact() {
  const t = useT();
  const { service } = route.useSearch();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [sent, setSent] = useState(false);
  const submit = useServerFn(submitInquiry);

  // A "Discuss This Solution" link preselects the matching service.
  useEffect(() => {
    if (service && (SERVICE_OPTIONS as readonly string[]).includes(service)) {
      setFields((current) => ({ ...current, service }));
    }
  }, [service]);

  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: (result) => {
      if (result.ok) {
        setSent(true);
        setFields(EMPTY);
      }
    },
  });
  const failed = mutation.isError || (mutation.isSuccess && !mutation.data.ok);

  function set<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;
    const parsed = inquirySchema.safeParse({ ...fields, source: "Portfolio contact form" });
    if (!parsed.success) {
      const next: Partial<Record<keyof Fields, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && key in EMPTY && !next[key as keyof Fields]) next[key as keyof Fields] = issue.message;
      }
      setErrors(next);
      return;
    }
    mutation.mutate({ data: parsed.data });
  }

  return (
    <section id="contact" className="relative overflow-hidden py-24 sm:py-32">
      <div className="orb left-1/2 top-10 size-[40rem] -translate-x-1/2 bg-ember opacity-20" aria-hidden="true" />
      <div className="container-page relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-signal" aria-hidden="true" />
            {t("Contact")}
          </p>
          <h2 className="display mt-5 text-5xl text-balance sm:text-6xl lg:text-7xl">
            <Emph text={t("Have an Idea? *Let's Make It Intelligent.*")} className="text-signal" />
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            {t("Describe what you want to build, the problem behind it and what success looks like. A rough idea is enough to start.")}
          </p>

          <ul className="mt-10 space-y-3">
            <li>
              <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" className="glass group flex items-center gap-4 rounded-2xl p-4 transition-transform hover:-translate-y-0.5">
                <span className="grid size-11 place-items-center rounded-xl bg-surface-2">
                  <LinkedinIcon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">LinkedIn</span>
                  <span className="block truncate text-sm text-muted-foreground">linkedin.com/in/melikabahmanabadi</span>
                </span>
                <ArrowUpRight className="size-5 text-muted-foreground group-hover:text-primary" />
              </a>
            </li>
            <li>
              <a href={socialLinks.github} target="_blank" rel="noreferrer" className="glass group flex items-center gap-4 rounded-2xl p-4 transition-transform hover:-translate-y-0.5">
                <span className="grid size-11 place-items-center rounded-xl bg-surface-2">
                  <GithubIcon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">GitHub</span>
                  <span className="block truncate text-sm text-muted-foreground">github.com/MelikaBahmanabadi</span>
                </span>
                <ArrowUpRight className="size-5 text-muted-foreground group-hover:text-primary" />
              </a>
            </li>
            {profile.email && (
              <li>
                <a href={`mailto:${profile.email}`} className="glass flex items-center gap-4 rounded-2xl p-4">
                  <span className="grid size-11 place-items-center rounded-xl bg-surface-2">
                    <Send className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{t("Email")}</span>
                    <span className="block truncate text-sm text-muted-foreground">{profile.email}</span>
                  </span>
                </a>
              </li>
            )}
          </ul>
          <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4" /> {t("Based in {location}. Working with clients remotely.").replace("{location}", t(profile.location))}
          </p>
        </Reveal>

        <Reveal delay={100} className="glass rounded-[2rem] p-6 sm:p-9">
          {STATIC_HOST ? (
            <div className="grid min-h-[20rem] place-items-center text-center">
              <div>
                <LinkedinIcon className="mx-auto size-12 text-primary" />
                <h3 className="display mt-5 text-4xl">{t("Project inquiry")}</h3>
                <p className="mx-auto mt-3 max-w-sm leading-relaxed text-muted-foreground">
                  {t("This copy of the site cannot store messages. Please send me your idea on LinkedIn.")}
                </p>
                <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-medium text-primary-foreground shadow-glow">
                  {t("Message on LinkedIn")} <ArrowUpRight className="size-4" />
                </a>
              </div>
            </div>
          ) : sent ? (
            <div role="status" className="grid min-h-[28rem] place-items-center text-center">
              <div>
                <CheckCircle2 className="mx-auto size-14 text-success" />
                <h3 className="display mt-5 text-4xl">{t("Your inquiry was received.")}</h3>
                <p className="mx-auto mt-3 max-w-sm leading-relaxed text-muted-foreground">
                  {t("Thank you. Your message has been saved and I will reply to the email address you gave.")}
                </p>
                <button type="button" onClick={() => { setSent(false); mutation.reset(); }} className="mt-7 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium hover:bg-surface-2">
                  {t("Send another inquiry")}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate aria-label={t("Project inquiry")} className="space-y-5">
              <div>
                <h3 className="text-2xl font-medium tracking-tight">{t("Project inquiry")}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t("Fields marked with * are required.")}</p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="inq-name">{t("Your name")} *</Label>
                  <Input id="inq-name" autoComplete="name" value={fields.name} onChange={(e) => set("name", e.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "inq-name-err" : undefined} className="h-11 bg-surface" />
                  {errors.name && <p id="inq-name-err" className="text-sm text-destructive">{t(errors.name)}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inq-email">{t("Email")} *</Label>
                  <Input id="inq-email" type="email" autoComplete="email" value={fields.email} onChange={(e) => set("email", e.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "inq-email-err" : undefined} className="h-11 bg-surface" />
                  {errors.email && <p id="inq-email-err" className="text-sm text-destructive">{t(errors.email)}</p>}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="inq-company">{t("Company or organisation")}</Label>
                  <Input id="inq-company" autoComplete="organization" value={fields.company} onChange={(e) => set("company", e.target.value)} className="h-11 bg-surface" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inq-service">{t("What do you need?")}</Label>
                  <Select value={fields.service} onValueChange={(value) => set("service", value)}>
                    <SelectTrigger id="inq-service" className="h-11 w-full bg-surface">
                      <SelectValue placeholder={t("Choose a service")} />
                    </SelectTrigger>
                    <SelectContent>
                      {SERVICE_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>{t(option)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="inq-budget">{t("Project size")}</Label>
                  <Select value={fields.budget} onValueChange={(value) => set("budget", value)}>
                    <SelectTrigger id="inq-budget" className="h-11 w-full bg-surface">
                      <SelectValue placeholder={t("Choose a size")} />
                    </SelectTrigger>
                    <SelectContent>
                      {BUDGET_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>{t(option)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inq-timeline">{t("Timeline")}</Label>
                  <Select value={fields.timeline} onValueChange={(value) => set("timeline", value)}>
                    <SelectTrigger id="inq-timeline" className="h-11 w-full bg-surface">
                      <SelectValue placeholder={t("Choose a timeline")} />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMELINE_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>{t(option)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="inq-message">{t("Your idea, requirements and objectives")} *</Label>
                <Textarea
                  id="inq-message"
                  rows={7}
                  value={fields.message}
                  onChange={(e) => set("message", e.target.value)}
                  placeholder={t("What do you want to build? What problem does it solve, what data do you have, and what would make it a success?")}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "inq-message-err" : "inq-message-hint"}
                  className="bg-surface"
                />
                {errors.message ? (
                  <p id="inq-message-err" className="text-sm text-destructive">{t(errors.message)}</p>
                ) : (
                  <p id="inq-message-hint" className="text-end font-mono text-xs text-muted-foreground">{fields.message.length} / 4000</p>
                )}
              </div>

              {/* Honeypot: hidden from people, tempting to bots. */}
              <div className="absolute -start-[9999px]" aria-hidden="true">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" value={fields.website} onChange={(e) => set("website", e.target.value)} />
                </label>
              </div>

              {failed && (
                <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-3.5 text-sm text-destructive">
                  {t("Your inquiry could not be saved. Please try again, or reach me on LinkedIn.")}
                </p>
              )}

              <button
                type="submit"
                disabled={mutation.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 font-medium text-primary-foreground shadow-glow transition-transform hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> {t("Sending…")}
                  </>
                ) : (
                  <>
                    {t("Send project inquiry")} <Send className="size-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
