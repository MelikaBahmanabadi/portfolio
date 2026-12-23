import type { ReactNode } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const inputClass =
  "h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3.5 text-sm outline-hidden transition-colors placeholder:text-muted-foreground focus-visible:border-primary";

export function Field({ label, htmlFor, hint, error, children, className = "" }: { label: string; htmlFor?: string; hint?: string; error?: string | undefined; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-xs text-destructive">{error}</p> : hint ? <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function NumberField({ id, label, value, onChange, min, max, step = 1, suffix, hint }: { id: string; label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; suffix?: string; hint?: string }) {
  return (
    <Field label={label} htmlFor={id} {...(hint ? { hint } : {})}>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : ""}
          min={min}
          max={max}
          step={step}
          onChange={(event) => onChange(event.target.value === "" ? Number.NaN : Number(event.target.value))}
          className={`${inputClass} ${suffix ? "pr-12" : ""}`}
        />
        {suffix && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-muted-foreground">{suffix}</span>}
      </div>
    </Field>
  );
}

export function Pick<T extends string>({ id, label, value, onChange, options, placeholder }: { id: string; label: string; value: T | ""; onChange: (value: T) => void; options: readonly (readonly [T, string])[]; placeholder?: string }) {
  return (
    <Field label={label} htmlFor={id}>
      <Select value={value} onValueChange={(next) => onChange(next as T)}>
        <SelectTrigger id={id} className="h-11 w-full rounded-xl border-line bg-surface">
          <SelectValue placeholder={placeholder ?? "Choose"} />
        </SelectTrigger>
        <SelectContent>
          {options.map(([optionValue, optionLabel]) => (
            <SelectItem key={optionValue} value={optionValue}>
              {optionLabel}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

export function Segmented<T extends string>({ label, value, onChange, options, className = "" }: { label: string; value: T; onChange: (value: T) => void; options: readonly (readonly [T, string])[]; className?: string }) {
  return (
    <div role="tablist" aria-label={label} className={`no-scrollbar inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1 ${className}`}>
      {options.map(([optionValue, optionLabel]) => (
        <button
          key={optionValue}
          type="button"
          role="tab"
          aria-selected={value === optionValue}
          onClick={() => onChange(optionValue)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${value === optionValue ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          {optionLabel}
        </button>
      ))}
    </div>
  );
}

export function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${selected ? "border-primary bg-primary text-primary-foreground" : "border-line bg-surface text-muted-foreground hover:text-foreground"}`}
    >
      {children}
    </button>
  );
}

export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="eyebrow">{label}</p>
      <p className="mt-2 text-3xl font-medium tracking-tight tabular-nums">{value}</p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

export function Panel({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`glass rounded-3xl p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-lg font-medium tracking-tight">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
