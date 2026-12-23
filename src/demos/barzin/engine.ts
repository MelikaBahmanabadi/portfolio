/**
 * Plan and nutrition logic ported from Barzin's offline web app (pwa/app.js).
 * Data and rules are kept as they are in the repository.
 */

export const GOALS = [
  ["FAT_LOSS", "Fat loss", "چربی‌سوزی"],
  ["MUSCLE_GAIN", "Muscle gain", "عضله‌سازی"],
  ["WEIGHT_GAIN", "Weight gain", "افزایش وزن"],
  ["MAINTENANCE", "Maintenance", "تثبیت"],
  ["STRENGTH", "Strength", "قدرت"],
  ["MOBILITY", "Mobility", "تحرک‌پذیری"],
  ["GENERAL_FITNESS", "General fitness", "آمادگی عمومی"],
] as const;

export const EQUIPMENT = [
  ["BODYWEIGHT", "Bodyweight"],
  ["DUMBBELLS", "Dumbbells"],
  ["BARBELL", "Barbell"],
  ["MACHINES", "Machines"],
  ["BANDS", "Resistance bands"],
] as const;
export type Equipment = (typeof EQUIPMENT)[number][0];

export const EATING_PATTERNS = [
  ["NONE", "No named pattern (flexible)"],
  ["MEDITERRANEAN", "Mediterranean style"],
  ["INTERMITTENT_FASTING", "Intermittent fasting (16:8)"],
  ["KETOGENIC", "Ketogenic style"],
  ["ATKINS_STYLE", "Atkins style"],
  ["CARB_CYCLING", "Carb cycling (training / rest)"],
] as const;
export type EatingPattern = (typeof EATING_PATTERNS)[number][0];

type Pattern = "Push" | "Squat" | "Pull" | "Hinge" | "Mobility";
export type BankExercise = { id: string; name: string; equip: Equipment; pattern: Pattern; alt: string; sets: string; reps: string };

export const EXERCISE_BANK: BankExercise[] = [
  { id: "pushup", name: "Push-Up", equip: "BODYWEIGHT", pattern: "Push", alt: "dumbbell_press", sets: "3", reps: "10-15" },
  { id: "dumbbell_press", name: "Dumbbell Floor/Bench Press", equip: "DUMBBELLS", pattern: "Push", alt: "pushup", sets: "4", reps: "8-12" },
  { id: "barbell_bench", name: "Barbell Bench Press", equip: "BARBELL", pattern: "Push", alt: "dumbbell_press", sets: "4", reps: "6-8" },
  { id: "goblet_squat", name: "Goblet Squat", equip: "DUMBBELLS", pattern: "Squat", alt: "bw_squat", sets: "4", reps: "10-12" },
  { id: "bw_squat", name: "Bodyweight Tempo Squat", equip: "BODYWEIGHT", pattern: "Squat", alt: "goblet_squat", sets: "3", reps: "15" },
  { id: "back_squat", name: "High-Bar Back Squat", equip: "BARBELL", pattern: "Squat", alt: "goblet_squat", sets: "4", reps: "6-8" },
  { id: "db_row", name: "Single-Arm Dumbbell Row", equip: "DUMBBELLS", pattern: "Pull", alt: "band_row", sets: "4", reps: "10-12" },
  { id: "band_row", name: "Seated Band Row", equip: "BANDS", pattern: "Pull", alt: "inv_row", sets: "3", reps: "12-15" },
  { id: "inv_row", name: "Table / Bar Inverted Row", equip: "BODYWEIGHT", pattern: "Pull", alt: "db_row", sets: "3", reps: "8-12" },
  { id: "hip_hinge", name: "Romanian Deadlift / Hip Hinge", equip: "BARBELL", pattern: "Hinge", alt: "bw_bridge", sets: "3", reps: "8-10" },
  { id: "bw_bridge", name: "Single-Leg Glute Bridge", equip: "BODYWEIGHT", pattern: "Hinge", alt: "hip_hinge", sets: "3", reps: "12/side" },
  { id: "thoracic_open", name: "Thoracic Open Book & Cat-Cow", equip: "BODYWEIGHT", pattern: "Mobility", alt: "bw_bridge", sets: "2", reps: "8/side" },
];

export type PlannedExercise = { id: string; name: string; equip: Equipment; pattern: Pattern; sets: string; reps: string; reason: string };
export type PlanDay = { dayIndex: number; dayLabel: string; completed: boolean; exercises: PlannedExercise[] };

/** One exercise per movement pattern: the first in the bank that fits the equipment, else a bodyweight fallback. */
export function pickExercisesForEquipment(equipment: Equipment[]): PlannedExercise[] {
  const allowed = new Set<Equipment>(equipment.length > 0 ? equipment : ["BODYWEIGHT"]);
  allowed.add("BODYWEIGHT");
  const patterns: Pattern[] = ["Push", "Squat", "Pull", "Hinge"];
  return patterns.flatMap((pattern) => {
    const candidates = EXERCISE_BANK.filter((exercise) => exercise.pattern === pattern);
    const match = candidates.find((exercise) => allowed.has(exercise.equip)) ?? candidates[0];
    if (!match) return [];
    return [{ id: match.id, name: match.name, equip: match.equip, pattern, sets: match.sets, reps: match.reps, reason: allowed.has(match.equip) ? "Matches equipment" : "Bodyweight fallback" }];
  });
}

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function generatePlan(weeklyDays: number, goal: string, equipment: Equipment[]): PlanDay[] {
  const days = Math.max(2, Math.min(6, Math.round(weeklyDays) || 4));
  return Array.from({ length: days }, (_, i) => ({
    dayIndex: i,
    dayLabel: `${DAY_NAMES[i] ?? `Day ${i + 1}`} · ${goal.replace(/_/g, " ").toLowerCase()}`,
    completed: false,
    exercises: pickExercisesForEquipment(equipment),
  }));
}

/** Manual swap: move to the exercise's listed alternative. */
export function swapExercise(current: PlannedExercise): PlannedExercise {
  const meta = EXERCISE_BANK.find((exercise) => exercise.id === current.id);
  const alt = EXERCISE_BANK.find((exercise) => exercise.id === meta?.alt) ?? EXERCISE_BANK[0];
  if (!alt) return current;
  return { id: alt.id, name: alt.name, equip: alt.equip, pattern: alt.pattern, sets: alt.sets, reps: alt.reps, reason: "Swapped manually" };
}

export type NutritionProfile = { sex: "MALE" | "FEMALE"; age: number; heightCm: number; weightKg: number; activity: number };
export type NutritionSettings = { calorieDelta: number; pattern: EatingPattern; trainingDay: boolean };

/** Mifflin-St Jeor maintenance, a bounded surplus or deficit, and macros by eating pattern. */
export function calcNutrition(profile: NutritionProfile, settings: NutritionSettings) {
  const base = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age + (profile.sex === "FEMALE" ? -161 : 5);
  const maintenance = Math.round(base * (profile.activity || 1.55));
  const delta = Math.max(-1000, Math.min(1000, settings.calorieDelta || 0));
  const target = Math.max(1200, maintenance + delta);

  let protein = 0.28;
  let carbs = 0.44;
  let fat = 0.28;
  if (settings.pattern === "KETOGENIC") [protein, carbs, fat] = [0.25, 0.07, 0.68];
  else if (settings.pattern === "ATKINS_STYLE") [protein, carbs, fat] = [0.32, 0.12, 0.56];
  else if (settings.pattern === "CARB_CYCLING") [protein, carbs, fat] = settings.trainingDay ? [0.28, 0.5, 0.22] : [0.32, 0.28, 0.4];

  return {
    maintenance,
    delta,
    target,
    proteinG: Math.round((target * protein) / 4),
    carbsG: Math.round((target * carbs) / 4),
    fatG: Math.round((target * fat) / 9),
    needsClinicalCheck: Math.abs(delta) >= 750,
  };
}

export type Food = { id: string; nameEn: string; nameFa: string; origin: "Iranian" | "International"; measure: string; kcal: number; p: number; c: number; f: number; source: string };

export const FOOD_CATALOG: Food[] = [
  { id: "ghormeh_sabzi", nameEn: "Ghormeh Sabzi + Steamed Rice", nameFa: "قورمه‌سبزی با برنج", origin: "Iranian", measure: "1 plate (~350g)", kcal: 540, p: 28, c: 58, f: 21, source: "Verified recipe estimate" },
  { id: "kabab_koobideh", nameEn: "Chelo Kabab Koobideh (2 skewers + rice)", nameFa: "چلوکباب کوبیده", origin: "Iranian", measure: "1 full plate (~420g)", kcal: 790, p: 42, c: 74, f: 36, source: "Database reference" },
  { id: "mirza_ghasemi", nameEn: "Mirza Ghasemi (smoked eggplant & egg)", nameFa: "میرزاقاسمی", origin: "Iranian", measure: "1 bowl (~220g)", kcal: 245, p: 11, c: 14, f: 16, source: "Database reference" },
  { id: "chicken_rice", nameEn: "Grilled Chicken Breast & Basmati Rice", nameFa: "سینه مرغ گریل با برنج باسماتی", origin: "International", measure: "1 bowl (~320g)", kcal: 465, p: 44, c: 52, f: 8, source: "Database reference" },
  { id: "oats_yogurt", nameEn: "Rolled Oats, Greek Yogurt & Walnuts", nameFa: "جودوسر با ماست یونانی و گردو", origin: "International", measure: "1 bowl (~240g)", kcal: 380, p: 20, c: 42, f: 14, source: "Database reference" },
];

export const ASSESSMENT_TESTS = [
  { id: "wall_sit", category: "Static", name: "Wall Sit Endurance", unit: "sec", desc: "Back flat against wall, knees at 90 degrees." },
  { id: "plank_hold", category: "Static", name: "Forearm Plank Hold", unit: "sec", desc: "Neutral spine, stop immediately if lower back sags." },
  { id: "single_leg_balance", category: "Static", name: "Single-Leg Balance", unit: "sec", desc: "Eyes open, hands on hips; compare left vs right." },
  { id: "overhead_squat", category: "Dynamic", name: "Bodyweight Overhead Squat", unit: "reps", desc: "Assess ankle, hip, and thoracic symmetry." },
  { id: "pushup_test", category: "Dynamic", name: "Controlled Push-Up Capacity", unit: "reps", desc: "Full chest-to-floor cadence until technical breakdown." },
] as const;

export const ACTIVITY_LEVELS = [
  [1.2, "Sedentary"],
  [1.375, "Light"],
  [1.55, "Moderate"],
  [1.725, "Very active"],
  [1.9, "Athlete"],
] as const;
