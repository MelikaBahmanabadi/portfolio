import { useEffect, useMemo, useState, type FormEvent } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { Bath, BedDouble, Check, ChevronLeft, ChevronRight, Heart, Mail, MapPin, Phone, Ruler, Search, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";

import { image, imageUrl } from "@/assets/images";
import { Field, Pick, inputClass } from "@/components/demo/ui";
import { ToneBadge } from "@/components/site/demo-badge";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { agents, properties, type Property } from "./catalogue";

const route = getRouteApi("/demos/real-estate-website");
const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
const place = (property: Property) => `${property.city}, ${property.region}`;

const ANY = "any";
const locations = [...new Set(properties.map(place))];
const types = [...new Set(properties.map((property) => property.type))];
const priceOptions = [
  ["2000000", "Up to $2M"],
  ["3000000", "Up to $3M"],
  ["4000000", "Up to $4M"],
  ["5000000", "Up to $5M"],
  ["7000000", "Up to $7M"],
  ["10000000", "Up to $10M"],
] as const;
const sortOptions = [
  ["featured", "Featured first"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["size", "Largest first"],
] as const;

export type EstateSearch = { q?: string; location?: string; type?: string; maxPrice?: string; beds?: string; baths?: string; sort?: string; property?: string };

/** Filters and sorts the catalogue the way the original PropertiesPage does. */
export function filterProperties(search: EstateSearch): Property[] {
  const text = (search.q ?? "").trim().toLowerCase();
  const maxPrice = Number(search.maxPrice) || Infinity;
  const beds = Number(search.beds) || 0;
  const baths = Number(search.baths) || 0;
  const list = properties.filter(
    (property) =>
      (!text || `${property.name} ${property.city} ${property.region} ${property.type}`.toLowerCase().includes(text)) &&
      (!search.location || place(property) === search.location) &&
      (!search.type || property.type === search.type) &&
      property.price <= maxPrice &&
      property.beds >= beds &&
      property.baths >= baths,
  );
  const sort = search.sort ?? "featured";
  return [...list].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "size") return b.sqft - a.sqft;
    return Number(b.featured) - Number(a.featured);
  });
}

function useFavourites() {
  const [favourites, setFavourites] = useState<string[]>([]);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("horizon-favourites") ?? "[]");
      if (Array.isArray(saved)) setFavourites(saved.filter((item): item is string => typeof item === "string"));
    } catch {
      /* nothing saved yet */
    }
  }, []);
  function toggle(slug: string) {
    setFavourites((current) => {
      const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug];
      try {
        localStorage.setItem("horizon-favourites", JSON.stringify(next));
      } catch {
        /* private mode */
      }
      return next;
    });
  }
  return { favourites, toggle };
}

function Detail({ property, onClose, favourite, onFavourite }: { property: Property; onClose: () => void; favourite: boolean; onFavourite: () => void }) {
  const [index, setIndex] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", message: `I would like to know more about ${property.name}.` });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [sent, setSent] = useState(false);
  const agent = agents.find((item) => item.id === property.agentId);
  const photo = image("estate", property.images[index] ?? "");
  const agentPhoto = agent ? image("estate-agents", agent.image) : undefined;

  function submit(event: FormEvent) {
    event.preventDefault();
    const next: { name?: string; email?: string } = {};
    if (form.name.trim().length < 2) next.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Enter a valid email address.";
    setErrors(next);
    if (Object.keys(next).length === 0) setSent(true);
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="theme-estate max-h-[94vh] gap-0 overflow-y-auto p-0 sm:max-w-5xl">
        <div className="relative bg-code">
          {photo && <img src={photo.url} width={photo.width} height={photo.height} alt={`${property.name}, photo ${index + 1} of ${property.images.length}`} className="aspect-[16/9] max-h-[46vh] w-full object-cover" />}
          <button type="button" aria-label="Previous photo" onClick={() => setIndex((current) => (current - 1 + property.images.length) % property.images.length)} className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-background/80 backdrop-blur-sm">
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" aria-label="Next photo" onClick={() => setIndex((current) => (current + 1) % property.images.length)} className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-background/80 backdrop-blur-sm">
            <ChevronRight className="size-5" />
          </button>
          <span className="absolute bottom-3 left-3 rounded-full bg-background/80 px-3 py-1 font-mono text-xs backdrop-blur-sm">{index + 1} / {property.images.length}</span>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto p-3">
          {property.images.map((name, i) => (
            <button key={name} type="button" aria-label={`Show photo ${i + 1}`} aria-pressed={i === index} onClick={() => setIndex(i)} className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${i === index ? "border-primary" : "border-transparent opacity-70"}`}>
              <img src={imageUrl("estate", name)} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <p className="eyebrow">{property.type} · {property.status}</p>
            <DialogTitle className="display mt-2 text-5xl font-normal">{property.name}</DialogTitle>
            <DialogDescription className="mt-2 flex items-center gap-1.5 text-base">
              <MapPin className="size-4" /> {place(property)}, {property.country}
            </DialogDescription>
            <p className="display mt-4 text-4xl text-primary">{money(property.price)}</p>
            <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line text-sm sm:grid-cols-4">
              {[
                ["Bedrooms", property.beds],
                ["Bathrooms", property.baths],
                ["Interior", `${property.sqft.toLocaleString("en-US")} sq ft`],
                ["Built", property.year],
              ].map(([label, value]) => (
                <div key={label} className="bg-background p-3.5">
                  <dt className="eyebrow">{label}</dt>
                  <dd className="mt-1 text-lg">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="display mt-6 text-2xl italic leading-snug">{property.tagline}</p>
            {property.description.map((paragraph) => (
              <p key={paragraph.slice(0, 30)} className="mt-4 leading-relaxed text-muted-foreground">{paragraph}</p>
            ))}
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div>
                <p className="eyebrow">Features</p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {property.features.map((item) => (
                    <li key={item} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" /> {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="eyebrow">Amenities</p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {property.amenities.map((item) => (
                    <li key={item} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" /> {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <button type="button" aria-pressed={favourite} onClick={onFavourite} className={`inline-flex w-full items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-medium ${favourite ? "border-primary bg-primary/10 text-primary" : "border-line hover:bg-surface-2"}`}>
              <Heart className={`size-4 ${favourite ? "fill-current" : ""}`} /> {favourite ? "Saved to favourites" : "Save to favourites"}
            </button>
            {agent && (
              <div className="rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-center gap-3">
                  {agentPhoto && <img src={agentPhoto.url} alt={agent.name} loading="lazy" className="size-14 rounded-full object-cover" />}
                  <div className="min-w-0">
                    <p className="truncate font-medium">{agent.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{agent.role}</p>
                  </div>
                </div>
                <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><Phone className="size-3.5" /> {agent.phone}</p>
                <p className="mt-1 flex items-center gap-2 truncate text-sm text-muted-foreground"><Mail className="size-3.5" /> {agent.email}</p>
                <p className="mt-2 text-xs text-muted-foreground">Sample contact details from the repository.</p>
              </div>
            )}
            <div className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium">Enquire about this home</p>
                <ToneBadge tone="simulated">Simulated</ToneBadge>
              </div>
              {sent ? (
                <p role="status" className="mt-3 rounded-xl border border-warning/50 bg-warning/10 p-3 text-sm leading-relaxed">
                  The form is valid, but this demo sent nothing. In the full site, the enquiry is saved by the API for the agent.
                </p>
              ) : (
                <form onSubmit={submit} noValidate className="mt-3 space-y-3">
                  <Field label="Name" htmlFor="est-name" error={errors.name}>
                    <input id="est-name" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} />
                  </Field>
                  <Field label="Email" htmlFor="est-email" error={errors.email}>
                    <input id="est-email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClass} />
                  </Field>
                  <Field label="Message" htmlFor="est-message">
                    <textarea id="est-message" rows={3} maxLength={1000} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className={`${inputClass} h-auto py-3`} />
                  </Field>
                  <button type="submit" className="w-full rounded-full bg-primary px-5 py-3 font-medium text-primary-foreground">Send enquiry</button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function EstateDemo() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const { favourites, toggle } = useFavourites();
  const [onlySaved, setOnlySaved] = useState(false);
  const [query, setQuery] = useState(search.q ?? "");
  const filtered = useMemo(() => filterProperties(search), [search]);
  const results = onlySaved ? filtered.filter((property) => favourites.includes(property.slug)) : filtered;
  const selected = search.property ? properties.find((property) => property.slug === search.property) : undefined;
  const activeCount = [search.q, search.location, search.type, search.maxPrice, search.beds, search.baths].filter(Boolean).length;

  function patch(change: Partial<EstateSearch>) {
    void navigate({
      to: ".",
      search: (prev) => {
        const next: Record<string, string> = {};
        for (const [key, value] of Object.entries({ ...prev, ...change })) if (typeof value === "string" && value) next[key] = value;
        return next;
      },
      replace: true,
      resetScroll: false,
    });
  }
  // Typing updates the address bar after a short pause.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (query !== (search.q ?? "")) patch({ q: query });
    }, 250);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  function reset() {
    setQuery("");
    setOnlySaved(false);
    void navigate({ to: ".", search: {}, replace: true, resetScroll: false });
  }
  const choose = (key: keyof EstateSearch) => (value: string) => patch({ [key]: value === ANY ? "" : value });
  const hero = image("estate", "the-cliffside-pavilion-1");

  return (
    <div className="theme-estate">
      <section className="relative isolate overflow-hidden">
        {hero && <img src={hero.url} width={hero.width} height={hero.height} alt="A modern home on a cliff above the ocean" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover" />}
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/70 to-background/30" />
        <div className="mx-auto max-w-[84rem] px-4 pb-10 pt-20 sm:px-6 sm:pt-32">
          <p className="eyebrow">Horizon Properties · Exceptional homes &amp; investments</p>
          <h1 className="display mt-4 max-w-3xl text-6xl text-balance sm:text-7xl">
            The property <em className="text-signal">register.</em>
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-[84rem] space-y-6 px-4 pb-12 sm:px-6">
        <section aria-label="Search and filters" className="glass -mt-2 rounded-3xl p-4 sm:p-5">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
            <Field label="Search" htmlFor="est-q">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input id="est-q" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, city or type" className={`${inputClass} pl-10`} />
              </div>
            </Field>
            <Pick id="est-location" label="Location" value={search.location ?? ANY} onChange={choose("location")} options={[[ANY, "All locations"], ...locations.map((item) => [item, item] as const)]} />
            <Pick id="est-type" label="Property type" value={search.type ?? ANY} onChange={choose("type")} options={[[ANY, "All types"], ...types.map((item) => [item, item] as const)]} />
            <Pick id="est-price" label="Maximum price" value={search.maxPrice ?? ANY} onChange={choose("maxPrice")} options={[[ANY, "No maximum"], ...priceOptions]} />
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
            <Pick id="est-beds" label="Bedrooms" value={search.beds ?? ANY} onChange={choose("beds")} options={[[ANY, "Any"], ["3", "3 or more"], ["4", "4 or more"], ["5", "5 or more"], ["6", "6 or more"]]} />
            <Pick id="est-baths" label="Bathrooms" value={search.baths ?? ANY} onChange={choose("baths")} options={[[ANY, "Any"], ["3", "3 or more"], ["4", "4 or more"], ["5", "5 or more"]]} />
            <Pick id="est-sort" label="Sort by" value={search.sort ?? "featured"} onChange={(value) => patch({ sort: value === "featured" ? "" : value })} options={sortOptions} />
            <div className="flex items-end gap-2 sm:col-span-3 lg:col-span-1">
              <button type="button" aria-pressed={onlySaved} onClick={() => setOnlySaved((current) => !current)} className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium ${onlySaved ? "border-primary bg-primary/10 text-primary" : "border-line bg-surface"}`}>
                <Heart className={`size-4 ${onlySaved ? "fill-current" : ""}`} /> Saved ({favourites.length})
              </button>
              <button type="button" onClick={reset} disabled={activeCount === 0 && !onlySaved && !search.sort} className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-line px-4 text-sm disabled:opacity-40">
                <X className="size-4" /> Reset
              </button>
            </div>
          </div>
        </section>

        <p aria-live="polite" className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <SlidersHorizontal className="size-3.5" />
          {results.length} of {properties.length} properties{activeCount > 0 ? ` · ${activeCount} filter${activeCount === 1 ? "" : "s"} active` : ""}
        </p>

        {results.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center">
            <p className="display text-4xl">No homes match those filters</p>
            <p className="mt-2 text-muted-foreground">{onlySaved && favourites.length === 0 ? "You have not saved any homes yet. Tap the heart on a listing to save it." : "Try widening the price range or clearing a filter."}</p>
            <button type="button" onClick={reset} className="mt-6 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground">Reset filters</button>
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((property) => {
              const cover = image("estate", property.images[0] ?? "");
              const saved = favourites.includes(property.slug);
              return (
                <li key={property.slug} className="group relative">
                  <button type="button" onClick={() => patch({ property: property.slug })} className="block w-full overflow-hidden rounded-3xl border border-line bg-card text-left transition-transform duration-500 hover:-translate-y-1">
                    <span className="relative block overflow-hidden">
                      {cover && <img src={cover.url} width={cover.width} height={cover.height} alt={property.name} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" />}
                      {property.featured && <span className="absolute left-3 top-3 rounded-full bg-background/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider backdrop-blur-sm">Featured</span>}
                    </span>
                    <span className="block p-5">
                      <span className="eyebrow block">{property.type} · {place(property)}</span>
                      <span className="display mt-2 block text-3xl">{property.name}</span>
                      <span className="mt-1 block text-xl text-primary">{money(property.price)}</span>
                      <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5"><BedDouble className="size-4" /> {property.beds} beds</span>
                        <span className="inline-flex items-center gap-1.5"><Bath className="size-4" /> {property.baths} baths</span>
                        <span className="inline-flex items-center gap-1.5"><Ruler className="size-4" /> {property.sqft.toLocaleString("en-US")} sq ft</span>
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={saved}
                    aria-label={saved ? `Remove ${property.name} from favourites` : `Save ${property.name} to favourites`}
                    onClick={() => { toggle(property.slug); toast(saved ? "Removed from favourites" : "Saved to favourites"); }}
                    className={`absolute right-3 top-3 grid size-10 place-items-center rounded-full backdrop-blur-sm transition-colors ${saved ? "bg-primary text-primary-foreground" : "bg-background/80 hover:text-primary"}`}
                  >
                    <Heart className={`size-4 ${saved ? "fill-current" : ""}`} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">The homes, prices and agents are the sample catalogue from the repository.</p>
      </div>

      {selected && <Detail key={selected.slug} property={selected} onClose={() => patch({ property: "" })} favourite={favourites.includes(selected.slug)} onFavourite={() => toggle(selected.slug)} />}
    </div>
  );
}
