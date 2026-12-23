import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarCheck, Clock, MapPin, Minus, Plus, Star } from "lucide-react";

import { imageUrl } from "@/assets/images";
import { Field, Pick, inputClass } from "@/components/demo/ui";
import { ToneBadge } from "@/components/site/demo-badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { menu, type MenuItem } from "./menu";
import { AREAS, CATEGORIES, OCCASIONS, TIME_SLOTS, isDateAllowed, isOpenAt, reservationSchema } from "./reservation";

const isoDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function Vessel({ item }: { item: MenuItem }) {
  const plate = item.cat === "desserts";
  const glass = /iced|cold|shaken|cloud/i.test(item.name + item.tag);
  return (
    <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-line bg-surface p-3.5">
      <div aria-hidden="true" className={`flex flex-col-reverse overflow-hidden border-2 border-foreground/40 ${plate ? "h-10 w-20 rounded-[50%]" : glass ? "h-24 w-14 rounded-b-xl rounded-t-sm" : "h-20 w-16 rounded-b-[2rem] rounded-t-md"}`}>
        {item.ingredients.map((layer) => (
          <span key={layer.label} style={{ height: `${layer.pct}%`, background: layer.color }} className="block w-full" />
        ))}
      </div>
      <ul className="space-y-1 text-sm">
        {[...item.ingredients].reverse().map((layer) => (
          <li key={layer.label} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
            <span className="size-2.5 rounded-full border border-foreground/20" style={{ background: layer.color }} aria-hidden="true" />
            <span className="truncate">{layer.label}</span>
            <span className="font-mono text-[11px] text-muted-foreground">{layer.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Request = { date: string; time: string; party: number; area: (typeof AREAS)[number]; occasion: (typeof OCCASIONS)[number]; name: string; phone: string; email: string; notes: string };

function ReserveDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const today = useMemo(() => new Date(), []);
  const max = useMemo(() => new Date(today.getTime() + 60 * 86400000), [today]);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<Request>({ date: isoDate(today), time: "", party: 2, area: "Main hall", occasion: "None", name: "", phone: "", email: "", notes: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setStep(1);
      setErrors({});
    }
  }, [open]);

  const set = <K extends keyof Request>(key: K, value: Request[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  function nextFromOne() {
    const next: Record<string, string> = {};
    if (!isDateAllowed(form.date, today)) next["date"] = "Choose a date from today up to 60 days ahead.";
    if (!TIME_SLOTS.includes(form.time)) next["time"] = "Choose a time.";
    setErrors(next);
    if (Object.keys(next).length === 0) setStep(2);
  }

  function submit() {
    const parsed = reservationSchema.safeParse({
      full_name: form.name,
      phone: form.phone,
      email: form.email,
      reservation_date: form.date,
      reservation_time: form.time,
      party_size: form.party,
      area: form.area,
      occasion: form.occasion,
      notes: form.notes,
    });
    if (!parsed.success) {
      const map: Record<string, string> = { full_name: "name", phone: "phone", email: "email", notes: "notes" };
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = map[String(issue.path[0])];
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setStep(3);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="theme-cafe max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="display text-3xl font-normal">Request a table</DialogTitle>
          <DialogDescription>{step === 3 ? "Request summary" : `Step ${step} of 2 · the cafe confirms every request`}</DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Date" htmlFor="cafe-date" error={errors["date"]}>
                <input id="cafe-date" type="date" value={form.date} min={isoDate(today)} max={isoDate(max)} onChange={(event) => set("date", event.target.value)} className={inputClass} />
              </Field>
              <div>
                <Pick id="cafe-time" label="Time" value={form.time} onChange={(value) => set("time", value)} options={TIME_SLOTS.map((slot) => [slot, slot] as const)} placeholder="Choose a time" />
                {errors["time"] && <p className="mt-1.5 text-xs text-destructive">{errors["time"]}</p>}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium">Party size</p>
              <div className="flex items-center gap-3">
                <button type="button" aria-label="Fewer guests" disabled={form.party <= 1} onClick={() => set("party", form.party - 1)} className="grid size-11 place-items-center rounded-full border border-line disabled:opacity-40"><Minus className="size-4" /></button>
                <span aria-live="polite" className="w-28 text-center"><span className="display text-4xl">{form.party}</span> <span className="text-sm text-muted-foreground">{form.party === 1 ? "guest" : "guests"}</span></span>
                <button type="button" aria-label="More guests" disabled={form.party >= 12} onClick={() => set("party", form.party + 1)} className="grid size-11 place-items-center rounded-full border border-line disabled:opacity-40"><Plus className="size-4" /></button>
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">Up to 12 guests per request.</p>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Seating area</legend>
              <div className="flex flex-wrap gap-2">
                {AREAS.map((area) => (
                  <button key={area} type="button" aria-pressed={form.area === area} onClick={() => set("area", area)} className={`rounded-full border px-4 py-2 text-sm ${form.area === area ? "border-primary bg-primary text-primary-foreground" : "border-line bg-surface"}`}>
                    {area}
                  </button>
                ))}
              </div>
            </fieldset>
            <button type="button" onClick={nextFromOne} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground">
              Continue <ArrowRight className="size-4" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <Field label="Full name" htmlFor="cafe-name" error={errors["name"]}>
              <input id="cafe-name" autoComplete="name" value={form.name} onChange={(event) => set("name", event.target.value)} className={inputClass} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone" htmlFor="cafe-phone" error={errors["phone"]}>
                <input id="cafe-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => set("phone", event.target.value)} className={inputClass} />
              </Field>
              <Field label="Email (optional)" htmlFor="cafe-email" error={errors["email"]}>
                <input id="cafe-email" type="email" autoComplete="email" value={form.email} onChange={(event) => set("email", event.target.value)} className={inputClass} />
              </Field>
            </div>
            <Pick id="cafe-occasion" label="Occasion" value={form.occasion} onChange={(value) => set("occasion", value)} options={OCCASIONS.map((occasion) => [occasion, occasion] as const)} />
            <Field label="Notes (optional)" htmlFor="cafe-notes" error={errors["notes"]} hint={`${form.notes.length} / 500`}>
              <textarea id="cafe-notes" rows={3} value={form.notes} onChange={(event) => set("notes", event.target.value)} className={`${inputClass} h-auto py-3`} />
            </Field>
            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-medium"><ArrowLeft className="size-4" /> Back</button>
              <button type="button" onClick={submit} className="flex-1 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground">Send request</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div role="status" className="space-y-4">
            <div className="rounded-2xl border border-warning/50 bg-warning/10 p-4 text-sm leading-relaxed">
              <ToneBadge tone="simulated">Simulated</ToneBadge>
              <p className="mt-2">Your details passed every check the real site applies, but this demo did not send or store anything. No table was requested.</p>
            </div>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 rounded-2xl border border-line bg-surface p-4 text-sm">
              <dt className="text-muted-foreground">When</dt><dd>{form.date} at {form.time}</dd>
              <dt className="text-muted-foreground">Guests</dt><dd>{form.party}</dd>
              <dt className="text-muted-foreground">Area</dt><dd>{form.area}</dd>
              <dt className="text-muted-foreground">Occasion</dt><dd>{form.occasion}</dd>
              <dt className="text-muted-foreground">Name</dt><dd className="truncate">{form.name}</dd>
            </dl>
            <button type="button" onClick={() => onOpenChange(false)} className="w-full rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground">Close</button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function CafeDemo() {
  const [category, setCategory] = useState<string>("all");
  const [openItem, setOpenItem] = useState<number | null>(null);
  const [reserve, setReserve] = useState(false);
  const [openNow, setOpenNow] = useState<boolean | null>(null);
  const items = category === "all" ? menu : menu.filter((item) => item.cat === category);

  // Depends on the visitor's clock, so it is worked out after the page loads.
  useEffect(() => setOpenNow(isOpenAt(new Date())), []);

  return (
    <div className="theme-cafe">
      <section className="relative isolate overflow-hidden border-b border-line">
        <div className="orb -left-20 -top-24 size-[30rem] bg-ember opacity-25" aria-hidden="true" />
        <div className="mx-auto grid max-w-[80rem] items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1fr]">
        <div>
          <p className="eyebrow">Specialty coffee house</p>
          <h1 className="display mt-4 text-6xl sm:text-8xl">
            Ember <em className="text-signal">&amp;</em> Oak
          </h1>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">Slow mornings, honest espresso and pastry pulled warm from the oven.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setReserve(true)} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-medium text-primary-foreground shadow-glow">
              <CalendarCheck className="size-4" /> Request a table
            </button>
            <a href="#cafe-menu" className="glass rounded-full px-6 py-3.5 font-medium">See the menu</a>
          </div>
          <dl className="mt-9 grid max-w-xl gap-4 text-sm sm:grid-cols-2">
            <div className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
              <div>
                <dt className="flex items-center gap-2 font-medium">
                  Hours
                  {openNow !== null && (
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${openNow ? "bg-success/15 text-success" : "bg-surface-2 text-muted-foreground"}`}>
                      <span className={`size-1.5 rounded-full ${openNow ? "bg-success" : "bg-muted-foreground"}`} /> {openNow ? "Open" : "Closed"}
                    </span>
                  )}
                </dt>
                <dd className="mt-1 text-muted-foreground">Mon to Fri · 7:00 AM to 9:00 PM<br />Sat and Sun · 8:00 AM to 10:00 PM</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <div>
                <dt className="font-medium">Address</dt>
                <dd className="mt-1 text-muted-foreground">218 Birchwood Lane, Suite 4<br />Portland, OR 97204</dd>
              </div>
            </div>
          </dl>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:gap-4" aria-hidden="true">
          {["cappuccino", "croissant", "matcha-latte"].map((name, index) => (
            <div key={name} className={`glass overflow-hidden rounded-[2rem] p-1.5 ${index === 1 ? "translate-y-8" : ""}`}>
              <img src={imageUrl("cafe", name)} alt="" fetchPriority={index === 0 ? "high" : "auto"} className="aspect-[3/4] w-full rounded-[1.6rem] bg-paper object-cover" />
            </div>
          ))}
        </div>
        </div>
      </section>

      <section id="cafe-menu" className="mx-auto max-w-[80rem] scroll-mt-20 px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">The menu</p>
            <h2 className="display mt-2 text-5xl">Drinks &amp; pastries</h2>
          </div>
          <p aria-live="polite" className="font-mono text-xs text-muted-foreground">{items.length} of {menu.length} items</p>
        </div>

        <div role="tablist" aria-label="Menu categories" className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {CATEGORIES.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={category === id} onClick={() => { setCategory(id); setOpenItem(null); }} className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${category === id ? "border-primary bg-primary text-primary-foreground" : "border-line bg-surface text-muted-foreground hover:text-foreground"}`}>
              {label}
            </button>
          ))}
        </div>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => {
            const expanded = openItem === item.id;
            return (
              <li key={item.id} className="glass flex flex-col overflow-hidden rounded-3xl">
                <div className="relative aspect-square bg-paper">
                  <img src={imageUrl("cafe", item.image)} alt={item.name} loading="lazy" className="size-full object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-background/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider backdrop-blur-sm">{item.tag}</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-lg font-medium tracking-tight">{item.name}</h3>
                    <span className="display shrink-0 text-2xl text-primary">${item.price.toFixed(2)}</span>
                  </div>
                  <p className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                    <Star className="size-3 fill-current text-primary" /> {item.rating.toFixed(1)}
                  </p>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                  <button type="button" aria-expanded={expanded} onClick={() => setOpenItem(expanded ? null : item.id)} className="mt-4 self-start rounded-full border border-line px-4 py-2 text-sm font-medium hover:bg-surface-2">
                    {expanded ? "Hide" : "What's inside"}
                  </button>
                  {expanded && <Vessel item={item} />}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="glass mt-12 flex flex-col items-start justify-between gap-5 rounded-3xl p-7 sm:flex-row sm:items-center">
          <div>
            <h2 className="display text-4xl">Planning a visit?</h2>
            <p className="mt-1 text-muted-foreground">Choose a date, a time and a seating area. The cafe confirms each request.</p>
          </div>
          <button type="button" onClick={() => setReserve(true)} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-medium text-primary-foreground">
            <CalendarCheck className="size-4" /> Request a table
          </button>
        </div>
      </section>

      <ReserveDialog open={reserve} onOpenChange={setReserve} />
    </div>
  );
}
