/**
 * Table-request rules ported from the cafe repository (src/lib/reservation.ts).
 * The original validates these on the server before saving a request.
 */
import { z } from "zod";

/** Half-hour slots from 07:00 to 20:00. */
export const TIME_SLOTS = Array.from({ length: 27 }, (_, i) => {
  const minutes = 7 * 60 + i * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${minutes % 60 === 0 ? "00" : "30"}`;
});

export const AREAS = ["Main hall", "Lounge", "Terrace", "Private room"] as const;
export const OCCASIONS = ["None", "Birthday", "Anniversary", "Business", "Date night", "Other"] as const;

export const reservationSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(100),
  phone: z.string().trim().regex(/^[+\d][\d\s()-]{6,19}$/, "Enter a valid phone number."),
  email: z.string().trim().email("Enter a valid email address.").max(255).optional().or(z.literal("")),
  reservation_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date."),
  reservation_time: z.string().refine((value) => TIME_SLOTS.includes(value), "Choose a time."),
  party_size: z.coerce.number().int().min(1).max(12),
  area: z.enum(AREAS).optional(),
  occasion: z.enum(OCCASIONS).optional(),
  notes: z.string().trim().max(500, "Keep notes under 500 characters.").optional(),
});

/** A table can be requested from today up to 60 days ahead. */
export function isDateAllowed(date: string, today = new Date()): boolean {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return false;
  const t = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const diff = (d.getTime() - t) / 86400000;
  return diff >= 0 && diff <= 60;
}

/** Mon to Fri 7:00 to 21:00, Sat and Sun 8:00 to 22:00, in the visitor's local time. */
export function isOpenAt(now: Date): boolean {
  const day = now.getDay();
  const hour = now.getHours() + now.getMinutes() / 60;
  const weekend = day === 0 || day === 6;
  return weekend ? hour >= 8 && hour < 22 : hour >= 7 && hour < 21;
}

export const CATEGORIES = [
  ["all", "All"],
  ["espresso", "Espresso"],
  ["cappuccino", "Cappuccino"],
  ["latte", "Latte"],
  ["flatwhite", "Flat White"],
  ["matcha", "Matcha"],
  ["signature", "Signature"],
  ["desserts", "Desserts"],
] as const;
