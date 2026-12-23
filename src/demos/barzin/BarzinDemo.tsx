import { useMemo, useState } from "react";
import { AlertTriangle, Check, ClipboardCheck, Minus, Plus, RefreshCw, Repeat2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Field, NumberField, Panel, Pick, Segmented, Stat, inputClass } from "@/components/demo/ui";
import { Slider } from "@/components/ui/slider";
import {
  ACTIVITY_LEVELS,
  ASSESSMENT_TESTS,
  EATING_PATTERNS,
  EQUIPMENT,
  FOOD_CATALOG,
  GOALS,
  calcNutrition,
  generatePlan,
  swapExercise,
  type EatingPattern,
  type Equipment,
  type PlanDay,
} from "./engine";

type Profile = { name: string; role: "STUDENT" | "COACH"; goal: string; age: number; sex: "MALE" | "FEMALE"; heightCm: number; weightKg: number; activity: number; experience: string; weeklyDays: number; equipment: Equipment[] };
type Tab = "profile" | "plan" | "nutrition" | "assess";

/** The app's own default profile. */
const defaults: Profile = { name: "Barzin Athlete", role: "STUDENT", goal: "MUSCLE_GAIN", age: 27, sex: "MALE", heightCm: 175, weightKg: 74, activity: 1.55, experience: "INTERMEDIATE", weeklyDays: 4, equipment: ["BODYWEIGHT", "DUMBBELLS"] };
const equipmentLabel = (id: string) => EQUIPMENT.find(([value]) => value === id)?.[1] ?? id;

function MacroBar({ label, grams, eaten, tone }: { label: string; grams: number; eaten: number; tone: string }) {
  const pct = grams > 0 ? Math.min(100, (eaten / grams) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-xs text-muted-foreground">{eaten} / {grams} g</span>
      </div>
      <div role="progressbar" aria-label={`${label} eaten`} aria-valuemin={0} aria-valuemax={grams} aria-valuenow={Math.min(eaten, grams)} className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2">
        <div className={`h-full rounded-full transition-[width] duration-500 ${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function BarzinDemo() {
  const [tab, setTab] = useState<Tab>("profile");
  const [profile, setProfile] = useState<Profile>(defaults);
  const [plan, setPlan] = useState<PlanDay[]>(() => generatePlan(defaults.weeklyDays, defaults.goal, defaults.equipment));
  const [delta, setDelta] = useState(250);
  const [pattern, setPattern] = useState<EatingPattern>("NONE");
  const [trainingDay, setTrainingDay] = useState(true);
  const [meals, setMeals] = useState<Record<string, number>>({});
  const [testId, setTestId] = useState<string>(ASSESSMENT_TESTS[0].id);
  const [testValue, setTestValue] = useState<number>(Number.NaN);
  const [records, setRecords] = useState<{ id: number; test: string; value: number; unit: string }[]>([]);

  const profileValid = [profile.age, profile.heightCm, profile.weightKg].every((value) => Number.isFinite(value) && value > 0);
  const nutrition = useMemo(() => calcNutrition(profile, { calorieDelta: delta, pattern, trainingDay }), [profile, delta, pattern, trainingDay]);
  const eaten = useMemo(() => {
    const totals = { kcal: 0, p: 0, c: 0, f: 0 };
    for (const food of FOOD_CATALOG) {
      const servings = meals[food.id] ?? 0;
      totals.kcal += food.kcal * servings;
      totals.p += food.p * servings;
      totals.c += food.c * servings;
      totals.f += food.f * servings;
    }
    return totals;
  }, [meals]);

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }
  function toggleEquipment(id: Equipment) {
    setProfile((current) => ({ ...current, equipment: current.equipment.includes(id) ? current.equipment.filter((item) => item !== id) : [...current.equipment, id] }));
  }
  function regenerate() {
    setPlan(generatePlan(profile.weeklyDays, profile.goal, profile.equipment));
    setTab("plan");
    toast.success("Weekly plan regenerated from your profile");
  }
  function serve(id: string, change: number) {
    setMeals((current) => ({ ...current, [id]: Math.max(0, (current[id] ?? 0) + change) }));
  }
  const completed = plan.filter((day) => day.completed).length;
  const currentTest = ASSESSMENT_TESTS.find((test) => test.id === testId) ?? ASSESSMENT_TESTS[0];

  return (
    <div className="theme-barzin mx-auto max-w-[80rem] space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="display text-5xl sm:text-6xl">
            Barzin <em className="text-signal">training planner</em>
          </h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">Set a profile, generate a weekly plan that fits your equipment, and get nutrition targets.</p>
        </div>
        <Segmented label="Sections" value={tab} onChange={setTab} options={[["profile", "Profile"], ["plan", "Weekly plan"], ["nutrition", "Nutrition"], ["assess", "Assess"]]} />
      </div>

      {tab === "profile" && (
        <Panel title="Your profile">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Name" htmlFor="bz-name">
              <input id="bz-name" value={profile.name} maxLength={60} onChange={(event) => update("name", event.target.value)} className={inputClass} />
            </Field>
            <Pick id="bz-role" label="Role" value={profile.role} onChange={(value) => update("role", value)} options={[["STUDENT", "Athlete"], ["COACH", "Coach"]]} />
            <Pick id="bz-goal" label="Primary goal" value={profile.goal} onChange={(value) => update("goal", value)} options={GOALS.map(([value, label]) => [value, label] as const)} />
            <Pick id="bz-exp" label="Experience" value={profile.experience} onChange={(value) => update("experience", value)} options={[["BEGINNER", "Beginner"], ["INTERMEDIATE", "Intermediate"], ["ADVANCED", "Advanced"]]} />
            <NumberField id="bz-age" label="Age" value={profile.age} onChange={(value) => update("age", value)} min={14} max={99} />
            <Pick id="bz-sex" label="Biological sex (for energy estimate)" value={profile.sex} onChange={(value) => update("sex", value)} options={[["MALE", "Male"], ["FEMALE", "Female"]]} />
            <NumberField id="bz-height" label="Height" value={profile.heightCm} onChange={(value) => update("heightCm", value)} min={120} max={230} suffix="cm" />
            <NumberField id="bz-weight" label="Weight" value={profile.weightKg} onChange={(value) => update("weightKg", value)} min={30} max={250} suffix="kg" />
            <Pick id="bz-activity" label="Activity level" value={String(profile.activity)} onChange={(value) => update("activity", Number(value))} options={ACTIVITY_LEVELS.map(([value, label]) => [String(value), label] as const)} />
            <Field label={`Training days per week: ${profile.weeklyDays}`} className="sm:col-span-1 lg:col-span-3">
              <Slider aria-label="Training days per week" min={2} max={6} step={1} value={[profile.weeklyDays]} onValueChange={([value]) => update("weeklyDays", value ?? 4)} className="mt-4" />
            </Field>
          </div>

          <fieldset className="mt-6">
            <legend className="text-sm font-medium">Available equipment</legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {EQUIPMENT.map(([id, label]) => {
                const on = profile.equipment.includes(id);
                return (
                  <button key={id} type="button" aria-pressed={on} onClick={() => toggleEquipment(id)} className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-line bg-surface text-muted-foreground hover:text-foreground"}`}>
                    {on && <Check className="size-3.5" />} {label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Bodyweight exercises are always available as a fallback.</p>
          </fieldset>

          {!profileValid && <p role="alert" className="mt-5 text-sm text-destructive">Enter a valid age, height and weight to generate a plan.</p>}
          <button type="button" onClick={regenerate} disabled={!profileValid} className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground disabled:opacity-50">
            <RefreshCw className="size-4" /> Update profile & regenerate plan
          </button>
        </Panel>
      )}

      {tab === "plan" && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Sessions this week" value={plan.length} />
            <Stat label="Completed" value={`${completed} / ${plan.length}`} />
            <Stat label="Equipment" value={<span className="text-2xl">{profile.equipment.length > 0 ? profile.equipment.map(equipmentLabel).join(", ") : "Bodyweight"}</span>} />
          </div>
          <ul className="grid gap-4 lg:grid-cols-2">
            {plan.map((day, dayIndex) => (
              <li key={day.dayIndex} className={`glass rounded-3xl p-5 ${day.completed ? "opacity-75" : ""}`}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-medium capitalize tracking-tight">{day.dayLabel}</h2>
                  <button
                    type="button"
                    aria-pressed={day.completed}
                    onClick={() => setPlan((current) => current.map((item, i) => (i === dayIndex ? { ...item, completed: !item.completed } : item)))}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ${day.completed ? "bg-success/15 text-success" : "bg-primary text-primary-foreground"}`}
                  >
                    <Check className="size-4" /> {day.completed ? "Completed" : "Mark complete"}
                  </button>
                </div>
                <ul className="mt-4 space-y-2">
                  {day.exercises.map((exercise, exerciseIndex) => (
                    <li key={`${exercise.pattern}-${exercise.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
                      <div className="min-w-0">
                        <p className="eyebrow">{exercise.pattern}</p>
                        <p className="mt-1 truncate font-medium">{exercise.name}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {exercise.sets} sets × {exercise.reps} · {equipmentLabel(exercise.equip)} · {exercise.reason}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = swapExercise(exercise);
                          setPlan((current) => current.map((item, i) => (i !== dayIndex ? item : { ...item, exercises: item.exercises.map((entry, j) => (j === exerciseIndex ? { ...next, pattern: exercise.pattern } : entry)) })));
                          toast(`Swapped to ${next.name}`);
                        }}
                        aria-label={`Swap ${exercise.name} for its alternative`}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-2 text-xs hover:bg-surface-2"
                      >
                        <Repeat2 className="size-3.5" /> Swap
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === "nutrition" && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Panel title="Energy & macro targets">
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="Est. maintenance" value={`${nutrition.maintenance.toLocaleString("en-US")}`} note="kcal per day, Mifflin-St Jeor" />
              <Stat label="Daily target" value={`${nutrition.target.toLocaleString("en-US")}`} note={`${nutrition.delta >= 0 ? "+" : ""}${nutrition.delta} kcal from maintenance`} />
            </div>
            <div className="mt-5">
              <div className="flex items-center justify-between text-sm">
                <span id="bz-delta-label" className="font-medium">Daily surplus or deficit</span>
                <span className="font-mono">{delta >= 0 ? "+" : ""}{delta} kcal</span>
              </div>
              <Slider aria-labelledby="bz-delta-label" min={-1000} max={1000} step={50} value={[delta]} onValueChange={([value]) => setDelta(value ?? 0)} className="mt-3" />
            </div>
            {nutrition.needsClinicalCheck && (
              <p role="status" className="mt-4 flex gap-2.5 rounded-2xl border border-warning/50 bg-warning/10 p-3.5 text-sm">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                A change of 750 kcal or more is flagged for review with a qualified professional.
              </p>
            )}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Pick id="bz-pattern" label="Eating pattern" value={pattern} onChange={setPattern} options={EATING_PATTERNS} />
              {pattern === "CARB_CYCLING" && (
                <Field label="Carb cycling day">
                  <Segmented label="Carb cycling day" value={trainingDay ? "train" : "rest"} onChange={(value) => setTrainingDay(value === "train")} options={[["train", "Training day"], ["rest", "Rest day"]]} />
                </Field>
              )}
            </div>
            <div className="mt-6 space-y-4">
              <MacroBar label="Protein" grams={nutrition.proteinG} eaten={eaten.p} tone="bg-electric" />
              <MacroBar label="Carbohydrate" grams={nutrition.carbsG} eaten={eaten.c} tone="bg-signal" />
              <MacroBar label="Fat" grams={nutrition.fatG} eaten={eaten.f} tone="bg-violet" />
            </div>
            <p className="mt-5 font-mono text-xs text-muted-foreground">
              Logged today: {eaten.kcal.toLocaleString("en-US")} of {nutrition.target.toLocaleString("en-US")} kcal
            </p>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Targets adjust transparently from the profile. They are planning estimates, not medical advice.</p>
          </Panel>

          <Panel title="Iranian & international foods" action={eaten.kcal > 0 ? <button type="button" onClick={() => setMeals({})} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs hover:bg-surface-2"><Trash2 className="size-3.5" /> Clear today</button> : undefined}>
            <ul className="space-y-2.5">
              {FOOD_CATALOG.map((food) => {
                const servings = meals[food.id] ?? 0;
                return (
                  <li key={food.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{food.nameEn}</p>
                      <p dir="rtl" className="truncate text-right font-fa text-sm text-muted-foreground sm:text-left">{food.nameFa}</p>
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                        {food.measure} · {food.kcal} kcal · P {food.p} · C {food.c} · F {food.f} · {food.source}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button type="button" onClick={() => serve(food.id, -1)} disabled={servings === 0} aria-label={`Remove a serving of ${food.nameEn}`} className="grid size-9 place-items-center rounded-full border border-line disabled:opacity-40">
                        <Minus className="size-4" />
                      </button>
                      <span aria-live="polite" className="w-6 text-center font-mono text-sm">{servings}</span>
                      <button type="button" onClick={() => serve(food.id, 1)} aria-label={`Log a serving of ${food.nameEn}`} className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
                        <Plus className="size-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      )}

      {tab === "assess" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="Record an assessment">
            <Pick id="bz-test" label="Test" value={testId} onChange={setTestId} options={ASSESSMENT_TESTS.map((test) => [test.id, `${test.category}: ${test.name}`] as const)} />
            <p className="mt-2 text-sm text-muted-foreground">{currentTest.desc}</p>
            <div className="mt-4">
              <NumberField id="bz-test-value" label={`Result (${currentTest.unit})`} value={testValue} onChange={setTestValue} min={0} suffix={currentTest.unit} />
            </div>
            <button
              type="button"
              disabled={!Number.isFinite(testValue) || testValue < 0}
              onClick={() => {
                setRecords((current) => [{ id: Date.now(), test: currentTest.name, value: testValue, unit: currentTest.unit }, ...current]);
                setTestValue(Number.NaN);
                toast.success("Assessment recorded");
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground disabled:opacity-50"
            >
              <ClipboardCheck className="size-4" /> Record assessment
            </button>
          </Panel>
          <Panel title="History">
            {records.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">No assessments yet. Record a test to start tracking your baseline.</p>
            ) : (
              <ul className="space-y-2">
                {records.map((record) => (
                  <li key={record.id} className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-4 py-3">
                    <span className="min-w-0 truncate">{record.test}</span>
                    <span className="shrink-0 font-mono">{record.value} {record.unit}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
