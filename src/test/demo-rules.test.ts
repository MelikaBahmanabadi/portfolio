import { describe, expect, it } from "vitest";

import { calcNutrition, generatePlan, pickExercisesForEquipment, swapExercise } from "@/demos/barzin/engine";
import { TIME_SLOTS, isDateAllowed, isOpenAt, reservationSchema } from "@/demos/cafe/reservation";
import { filterProperties } from "@/demos/estate/EstateDemo";
import { matchScenario, isOutOfScope } from "@/demos/nlq/data";
import { checkSql } from "@/demos/nlq/sql";
import { plateParts } from "@/demos/plates/yolo";
import { energy, epley1Rm, platesPerSide } from "@/demos/varzin/science";
import { inquirySchema } from "@/lib/inquiry";

describe("Varzin formulas", () => {
  it("estimates a one-rep max with Epley", () => {
    expect(epley1Rm(60, 8)).toBeCloseTo(76, 5);
    expect(epley1Rm(100, 1)).toBe(100);
    expect(epley1Rm(0, 5)).toBe(0);
  });
  it("loads plates on a 20 kg bar, largest first", () => {
    expect(platesPerSide(100).plates).toEqual([{ kg: 25, count: 1 }, { kg: 15, count: 1 }]);
    expect(platesPerSide(20).plates).toEqual([]);
  });
  it("uses Mifflin-St Jeor without body fat and Katch-McArdle with it", () => {
    const base = { sex: "MALE" as const, age: 27, heightCm: 175, weightKg: 74, pal: 1.55 };
    expect(energy({ ...base, bodyFatPct: null }).bmr).toBeCloseTo(1703.75, 2);
    expect(energy({ ...base, bodyFatPct: 20 }).bmr).toBeCloseTo(370 + 21.6 * 59.2, 2);
  });
});

describe("Barzin plan and nutrition", () => {
  it("picks one exercise per pattern that fits the equipment", () => {
    expect(pickExercisesForEquipment(["BARBELL"]).map((e) => e.id)).toEqual(["pushup", "bw_squat", "inv_row", "hip_hinge"]);
    expect(pickExercisesForEquipment(["DUMBBELLS"]).map((e) => e.id)).toEqual(["pushup", "goblet_squat", "db_row", "bw_bridge"]);
  });
  it("keeps training days between 2 and 6", () => {
    expect(generatePlan(9, "STRENGTH", [])).toHaveLength(6);
    expect(generatePlan(1, "STRENGTH", [])).toHaveLength(2);
  });
  it("swaps to the listed alternative", () => {
    const [push] = pickExercisesForEquipment([]);
    expect(push && swapExercise(push).id).toBe("dumbbell_press");
  });
  it("computes targets and flags large calorie changes", () => {
    const profile = { sex: "MALE" as const, age: 27, heightCm: 175, weightKg: 74, activity: 1.55 };
    const result = calcNutrition(profile, { calorieDelta: 250, pattern: "NONE", trainingDay: true });
    expect(result.maintenance).toBe(2641);
    expect(result.target).toBe(2891);
    expect(result.needsClinicalCheck).toBe(false);
    expect(calcNutrition(profile, { calorieDelta: -5000, pattern: "KETOGENIC", trainingDay: true })).toMatchObject({ delta: -1000, needsClinicalCheck: true });
  });
});

describe("Cafe table requests", () => {
  it("offers half-hour slots from 07:00 to 20:00", () => {
    expect(TIME_SLOTS[0]).toBe("07:00");
    expect(TIME_SLOTS.at(-1)).toBe("20:00");
    expect(TIME_SLOTS).toHaveLength(27);
  });
  it("accepts dates from today up to 60 days ahead", () => {
    const today = new Date("2026-03-01T10:00:00Z");
    expect(isDateAllowed("2026-03-01", today)).toBe(true);
    expect(isDateAllowed("2026-04-30", today)).toBe(true);
    expect(isDateAllowed("2026-05-01", today)).toBe(false);
    expect(isDateAllowed("2026-02-28", today)).toBe(false);
  });
  it("limits a party to 12 and requires a phone number", () => {
    const base = { full_name: "Test Guest", phone: "+1 555 010 2000", reservation_date: "2026-03-02", reservation_time: "19:30", party_size: 2 };
    expect(reservationSchema.safeParse(base).success).toBe(true);
    expect(reservationSchema.safeParse({ ...base, party_size: 13 }).success).toBe(false);
    expect(reservationSchema.safeParse({ ...base, phone: "abc" }).success).toBe(false);
  });
  it("knows the opening hours", () => {
    expect(isOpenAt(new Date(2026, 2, 2, 7, 30))).toBe(true); // Monday morning
    expect(isOpenAt(new Date(2026, 2, 2, 21, 30))).toBe(false);
    expect(isOpenAt(new Date(2026, 2, 7, 21, 30))).toBe(true); // Saturday evening
  });
});

describe("Plate parts", () => {
  it("splits characters into the four parts of an Iranian plate", () => {
    expect(plateParts(["9", "8", "ل", "9", "1", "1", "4", "0"])).toEqual({ parts: { p1: "98", p2: "ل", p3: "911", p4: "40" }, predText: "9 8 9 1 1 4 0 | ل" });
  });
});

describe("NLQ demo", () => {
  it("matches prepared scenarios and refuses to invent the rest", () => {
    expect(matchScenario("Which ring had the highest sales in 1404?")?.key).toBe("ring-totals-1404");
    expect(matchScenario("برترین مشتریان از نظر ارزش خرید در سال 1402 کدامند؟")?.key).toBe("top-customers-1402");
    expect(matchScenario("how many employees do we have")).toBeNull();
    expect(isOutOfScope("What is the weather in Tehran?")).toBe(true);
  });
  it("guard refuses writes, chained statements and unknown tables", () => {
    expect(checkSql("DROP TABLE [Auction_Fact].[Contract]").allowed).toBe(false);
    expect(checkSql("SELECT * FROM [HR].[Salaries]").allowed).toBe(false);
    expect(checkSql("SELECT Name FROM [Auction_Dim].[Ring]; DELETE FROM [Auction_Dim].[Ring]").allowed).toBe(false);
    expect(checkSql("SELECT TOP 5 Name FROM [Auction_Dim].[Ring] ORDER BY Name").allowed).toBe(true);
    expect(matchScenario("quarter vs quarter before") && checkSql(matchScenario("quarter vs quarter before")!.sql).allowed).toBe(true);
  });
});

describe("Property filters", () => {
  it("filters by type, price and bedrooms and sorts by price", () => {
    expect(filterProperties({ type: "Villa" })).toHaveLength(2);
    expect(filterProperties({ maxPrice: "2000000" }).every((p) => p.price <= 2_000_000)).toBe(true);
    const sorted = filterProperties({ sort: "price-asc" });
    expect(sorted[0]?.price).toBe(1_480_000);
    expect(filterProperties({ q: "zzz" })).toHaveLength(0);
  });
});

describe("Project inquiry", () => {
  it("requires a name, a valid email and a real description", () => {
    const ok = { name: "Sam", email: "sam@example.com", message: "We need a document search assistant." };
    expect(inquirySchema.safeParse(ok).success).toBe(true);
    expect(inquirySchema.safeParse({ ...ok, email: "nope" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...ok, message: "too short" }).success).toBe(false);
  });
});
