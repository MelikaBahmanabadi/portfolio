/**
 * Formulas ported from Varzin's science engine (pwa/js/science-engine.js).
 * These are estimates for training and nutrition planning, not medical advice.
 */

/** Epley estimate of a one-rep max. A single rep is the max itself. */
export function epley1Rm(weightKg: number, reps: number): number {
  if (!(weightKg > 0) || !(reps > 0)) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

export const BAR_KG = 20;
const PLATES_KG = [25, 20, 15, 10, 5, 2.5, 1.25];

/** Plates to load on each side of a 20 kg barbell, largest first. */
export function platesPerSide(totalKg: number): { plates: { kg: number; count: number }[]; loadedKg: number } {
  let remaining = Math.max(0, (totalKg - BAR_KG) / 2);
  const plates: { kg: number; count: number }[] = [];
  for (const kg of PLATES_KG) {
    const count = Math.floor((remaining + 1e-9) / kg);
    if (count > 0) {
      plates.push({ kg, count });
      remaining -= count * kg;
    }
  }
  const loadedKg = BAR_KG + 2 * plates.reduce((sum, plate) => sum + plate.kg * plate.count, 0);
  return { plates, loadedKg };
}

export const ACTIVITY_TIERS = [
  { id: "SEDENTARY", pal: 1.2, label: "Sedentary (desk, minimal)" },
  { id: "LIGHT", pal: 1.375, label: "Light (1 to 3 days a week)" },
  { id: "MODERATE", pal: 1.55, label: "Moderate (3 to 5 days a week)" },
  { id: "VERY_ACTIVE", pal: 1.725, label: "Very active (6 to 7 days a week)" },
  { id: "ATHLETE", pal: 1.9, label: "Athlete, twice daily" },
] as const;

export type EnergyInput = { sex: "MALE" | "FEMALE"; age: number; heightCm: number; weightKg: number; bodyFatPct: number | null; pal: number };

/**
 * Resting energy: Katch-McArdle (370 + 21.6 × fat-free mass) when body fat is
 * known, otherwise Mifflin-St Jeor. Daily energy is that times the activity level.
 */
export function energy(input: EnergyInput): { bmr: number; tdee: number; formula: string } {
  if (input.bodyFatPct !== null && input.bodyFatPct > 0 && input.bodyFatPct < 70) {
    const fatFree = input.weightKg * (1 - input.bodyFatPct / 100);
    const bmr = 370 + 21.6 * fatFree;
    return { bmr, tdee: bmr * input.pal, formula: "Katch-McArdle (fat-free mass)" };
  }
  const bmr = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + (input.sex === "FEMALE" ? -161 : 5);
  return { bmr, tdee: bmr * input.pal, formula: "Mifflin-St Jeor (1990)" };
}

export const SET_KINDS = ["Normal", "Warm-up", "Drop", "Failure", "Rest-Pause", "Cluster"] as const;
export type SetKind = (typeof SET_KINDS)[number];
