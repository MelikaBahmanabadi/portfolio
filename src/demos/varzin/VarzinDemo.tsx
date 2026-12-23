import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Dumbbell, Plus, Search, Timer, Trash2, Trophy, X } from "lucide-react";
import { toast } from "sonner";

import { Chip, NumberField, Panel, Pick, Segmented, Stat, inputClass } from "@/components/demo/ui";
import { exerciseRows } from "./exercises";
import { ACTIVITY_TIERS, BAR_KG, SET_KINDS, energy, epley1Rm, platesPerSide, type SetKind } from "./science";

type Exercise = { name: string; muscle: string; equipment: string; difficulty: string; secondary: string[] };
const DIFFICULTY: Record<string, string> = { B: "Beginner", I: "Intermediate", A: "Advanced" };
const exercises: Exercise[] = exerciseRows.map(([name, muscle, equipment, difficulty, secondary]) => ({ name, muscle, equipment, difficulty: DIFFICULTY[difficulty] ?? difficulty, secondary }));
const title = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();
const muscles = [...new Set(exercises.map((exercise) => exercise.muscle))].sort();
const equipmentTypes = [...new Set(exercises.map((exercise) => exercise.equipment))].sort();

type WorkoutSet = { kg: number; reps: number; kind: SetKind; done: boolean };
type SessionExercise = { name: string; muscle: string; sets: WorkoutSet[] };
type Tab = "library" | "workout" | "tools";

const starter: SessionExercise[] = [
  { name: "Bench Press", muscle: "CHEST", sets: [{ kg: 40, reps: 10, kind: "Warm-up", done: false }, { kg: 60, reps: 8, kind: "Normal", done: false }, { kg: 60, reps: 8, kind: "Normal", done: false }] },
  { name: "Barbell Row", muscle: "BACK", sets: [{ kg: 50, reps: 10, kind: "Normal", done: false }, { kg: 50, reps: 10, kind: "Normal", done: false }] },
];

const clock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

function Library({ onAdd, inSession }: { onAdd: (exercise: Exercise) => void; inSession: Set<string> }) {
  const [query, setQuery] = useState("");
  const [muscle, setMuscle] = useState<string | null>(null);
  const [equipment, setEquipment] = useState<string | null>(null);
  const [level, setLevel] = useState<string | null>(null);
  const [limit, setLimit] = useState(24);

  const results = useMemo(() => {
    const text = query.trim().toLowerCase();
    return exercises.filter(
      (exercise) =>
        (!text || exercise.name.toLowerCase().includes(text)) &&
        (!muscle || exercise.muscle === muscle || exercise.secondary.includes(muscle)) &&
        (!equipment || exercise.equipment === equipment) &&
        (!level || exercise.difficulty === level),
    );
  }, [query, muscle, equipment, level]);
  useEffect(() => setLimit(24), [query, muscle, equipment, level]);

  return (
    <div className="space-y-5">
      <Panel>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="varzin-search" className="sr-only">Search exercises</label>
          <input id="varzin-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${exercises.length} exercises`} className={`${inputClass} pl-10`} />
        </div>
        <div className="mt-4 space-y-3">
          <div>
            <p className="eyebrow mb-2">Muscle</p>
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
              <Chip selected={muscle === null} onClick={() => setMuscle(null)}>All</Chip>
              {muscles.map((item) => (
                <Chip key={item} selected={muscle === item} onClick={() => setMuscle(muscle === item ? null : item)}>{title(item)}</Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-2">Equipment</p>
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
              <Chip selected={equipment === null} onClick={() => setEquipment(null)}>Any</Chip>
              {equipmentTypes.map((item) => (
                <Chip key={item} selected={equipment === item} onClick={() => setEquipment(equipment === item ? null : item)}>{title(item)}</Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-2">Level</p>
            <div className="flex flex-wrap gap-2">
              <Chip selected={level === null} onClick={() => setLevel(null)}>Any</Chip>
              {Object.values(DIFFICULTY).map((item) => (
                <Chip key={item} selected={level === item} onClick={() => setLevel(level === item ? null : item)}>{item}</Chip>
              ))}
            </div>
          </div>
        </div>
      </Panel>

      <p aria-live="polite" className="font-mono text-xs text-muted-foreground">
        {results.length} of {exercises.length} exercises
      </p>

      {results.length === 0 ? (
        <Panel>
          <p className="py-8 text-center text-muted-foreground">No exercise matches those filters. Clear a filter or try another word.</p>
        </Panel>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {results.slice(0, limit).map((exercise) => {
            const added = inSession.has(exercise.name);
            return (
              <li key={exercise.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-line bg-surface p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{exercise.name}</p>
                  <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground">
                    {title(exercise.muscle)} · {title(exercise.equipment)} · {exercise.difficulty}
                  </p>
                  {exercise.secondary.length > 0 && <p className="mt-1 truncate text-xs text-muted-foreground">Also works {exercise.secondary.map(title).join(", ").toLowerCase()}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onAdd(exercise)}
                  disabled={added}
                  aria-label={added ? `${exercise.name} is in your workout` : `Add ${exercise.name} to workout`}
                  className={`grid size-10 shrink-0 place-items-center rounded-full transition-colors ${added ? "bg-success/15 text-success" : "bg-primary text-primary-foreground hover:opacity-90"}`}
                >
                  {added ? <Check className="size-4" /> : <Plus className="size-4" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {results.length > limit && (
        <div className="text-center">
          <button type="button" onClick={() => setLimit((current) => current + 24)} className="rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium hover:bg-surface-2">
            Show 24 more
          </button>
        </div>
      )}
    </div>
  );
}

function Workout({ session, setSession, onBrowse }: { session: SessionExercise[]; setSession: (update: (current: SessionExercise[]) => SessionExercise[]) => void; onBrowse: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const [restFor, setRestFor] = useState(90);
  const [rest, setRest] = useState(0);
  const [summary, setSummary] = useState<null | { sets: number; volume: number; minutes: number; bests: { name: string; est: number }[] }>(null);
  const started = useRef<number | null>(null);

  useEffect(() => {
    if (summary) return;
    const timer = window.setInterval(() => {
      if (started.current === null) started.current = Date.now();
      setElapsed(Math.floor((Date.now() - started.current) / 1000));
      setRest((current) => {
        if (current === 1) toast("Rest over. Next set.");
        return Math.max(0, current - 1);
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [summary]);

  function updateSet(exerciseIndex: number, setIndex: number, patch: Partial<WorkoutSet>) {
    setSession((current) => current.map((exercise, i) => (i !== exerciseIndex ? exercise : { ...exercise, sets: exercise.sets.map((set, j) => (j !== setIndex ? set : { ...set, ...patch })) })));
    if (patch.done) setRest(restFor);
  }

  const done = session.flatMap((exercise) => exercise.sets.filter((set) => set.done));
  const volume = done.reduce((total, set) => total + set.kg * set.reps, 0);

  function finish() {
    setSummary({
      sets: done.length,
      volume,
      minutes: Math.max(1, Math.round(elapsed / 60)),
      bests: session.map((exercise) => ({ name: exercise.name, est: Math.max(0, ...exercise.sets.filter((set) => set.done).map((set) => epley1Rm(set.kg, set.reps))) })).filter((best) => best.est > 0),
    });
  }

  if (summary) {
    return (
      <Panel>
        <div className="py-6 text-center">
          <Trophy className="mx-auto size-12 text-primary" />
          <h2 className="display mt-4 text-5xl">Workout complete</h2>
          <div className="mx-auto mt-6 grid max-w-xl gap-3 sm:grid-cols-3">
            <Stat label="Duration" value={`${summary.minutes} min`} />
            <Stat label="Sets" value={summary.sets} />
            <Stat label="Volume" value={`${summary.volume.toLocaleString("en-US")} kg`} />
          </div>
          {summary.bests.length > 0 && (
            <ul className="mx-auto mt-6 max-w-xl space-y-2 text-left">
              {summary.bests.map((best) => (
                <li key={best.name} className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface px-4 py-3 text-sm">
                  <span className="min-w-0 truncate">{best.name}</span>
                  <span className="shrink-0 font-mono">Est. 1RM {best.est.toFixed(1)} kg</span>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => {
              started.current = null;
              setElapsed(0);
              setRest(0);
              setSummary(null);
              setSession((current) => current.map((exercise) => ({ ...exercise, sets: exercise.sets.map((set) => ({ ...set, done: false })) })));
            }}
            className="mt-7 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground"
          >
            Start another session
          </button>
        </div>
      </Panel>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Elapsed" value={<span className="font-mono tabular-nums">{clock(elapsed)}</span>} />
        <Stat label="Sets done" value={done.length} />
        <Stat label="Volume" value={`${volume.toLocaleString("en-US")} kg`} />
        <div className={`rounded-2xl border p-4 transition-colors ${rest > 0 ? "border-primary bg-primary/10" : "border-line bg-surface"}`}>
          <p className="eyebrow flex items-center gap-1.5"><Timer className="size-3.5" /> Rest</p>
          <p aria-live="off" className="mt-2 font-mono text-3xl font-medium tabular-nums">{rest > 0 ? clock(rest) : "ready"}</p>
          <div className="mt-2 flex gap-1.5">
            {[60, 90, 120].map((seconds) => (
              <button key={seconds} type="button" aria-pressed={restFor === seconds} onClick={() => setRestFor(seconds)} className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${restFor === seconds ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground"}`}>
                {seconds}s
              </button>
            ))}
            {rest > 0 && (
              <button type="button" onClick={() => setRest(0)} className="rounded-full bg-surface-2 px-2.5 py-0.5 font-mono text-[11px]">skip</button>
            )}
          </div>
        </div>
      </div>

      {session.length === 0 ? (
        <Panel>
          <div className="py-10 text-center">
            <Dumbbell className="mx-auto size-10 text-muted-foreground" />
            <p className="mt-3 font-medium">Your workout is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">Add exercises from the library to start logging sets.</p>
            <button type="button" onClick={onBrowse} className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Browse the library</button>
          </div>
        </Panel>
      ) : (
        session.map((exercise, exerciseIndex) => {
          const best = Math.max(0, ...exercise.sets.filter((set) => set.done).map((set) => epley1Rm(set.kg, set.reps)));
          return (
            <Panel
              key={exercise.name}
              title={exercise.name}
              action={
                <span className="flex items-center gap-2">
                  {best > 0 && <span className="rounded-full bg-success/15 px-3 py-1 font-mono text-xs text-success">Est. 1RM {best.toFixed(1)} kg</span>}
                  <button type="button" aria-label={`Remove ${exercise.name}`} onClick={() => setSession((current) => current.filter((_, i) => i !== exerciseIndex))} className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-surface-2 hover:text-destructive">
                    <Trash2 className="size-4" />
                  </button>
                </span>
              }
            >
              <ul className="space-y-2">
                {exercise.sets.map((set, setIndex) => (
                  <li key={setIndex} className={`grid grid-cols-[1.5rem_minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 rounded-xl border p-2 sm:grid-cols-[1.5rem_8rem_minmax(0,1fr)_minmax(0,1fr)_auto_auto] ${set.done ? "border-success/40 bg-success/10" : "border-line bg-surface"}`}>
                    <span className="text-center font-mono text-xs text-muted-foreground">{setIndex + 1}</span>
                    <button
                      type="button"
                      onClick={() => updateSet(exerciseIndex, setIndex, { kind: SET_KINDS[(SET_KINDS.indexOf(set.kind) + 1) % SET_KINDS.length] ?? "Normal" })}
                      aria-label={`Set type: ${set.kind}. Change`}
                      className="hidden rounded-lg bg-surface-2 px-2 py-2 text-xs font-medium sm:block"
                    >
                      {set.kind}
                    </button>
                    <label className="relative block">
                      <span className="sr-only">Weight in kg, set {setIndex + 1}</span>
                      <input type="number" inputMode="decimal" min={0} step={2.5} value={set.kg} onChange={(event) => updateSet(exerciseIndex, setIndex, { kg: Number(event.target.value) })} className={`${inputClass} h-10 pr-9`} />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-muted-foreground">kg</span>
                    </label>
                    <label className="relative block">
                      <span className="sr-only">Reps, set {setIndex + 1}</span>
                      <input type="number" inputMode="numeric" min={0} step={1} value={set.reps} onChange={(event) => updateSet(exerciseIndex, setIndex, { reps: Number(event.target.value) })} className={`${inputClass} h-10 pr-11`} />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-muted-foreground">reps</span>
                    </label>
                    <button type="button" aria-pressed={set.done} aria-label={`Mark set ${setIndex + 1} of ${exercise.name} done`} onClick={() => updateSet(exerciseIndex, setIndex, { done: !set.done })} className={`grid size-10 place-items-center rounded-lg transition-colors ${set.done ? "bg-success text-background" : "bg-surface-2 hover:bg-primary hover:text-primary-foreground"}`}>
                      <Check className="size-4" />
                    </button>
                    <button type="button" aria-label={`Delete set ${setIndex + 1}`} onClick={() => setSession((current) => current.map((item, i) => (i !== exerciseIndex ? item : { ...item, sets: item.sets.filter((_, j) => j !== setIndex) })))} className="hidden size-10 place-items-center rounded-lg text-muted-foreground hover:text-destructive sm:grid">
                      <X className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setSession((current) => current.map((item, i) => (i !== exerciseIndex ? item : { ...item, sets: [...item.sets, { ...(item.sets[item.sets.length - 1] ?? { kg: 20, reps: 10, kind: "Normal" as SetKind }), done: false }] })))}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm hover:bg-surface-2"
              >
                <Plus className="size-4" /> Add set
              </button>
            </Panel>
          );
        })
      )}

      {session.length > 0 && (
        <div className="flex flex-wrap justify-between gap-3">
          <button type="button" onClick={onBrowse} className="rounded-full border border-line bg-surface px-5 py-3 text-sm font-medium hover:bg-surface-2">Add exercise</button>
          <button type="button" onClick={finish} disabled={done.length === 0} className="rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground disabled:opacity-50">
            Finish workout
          </button>
        </div>
      )}
    </div>
  );
}

function Tools() {
  const [weight, setWeight] = useState(80);
  const [reps, setReps] = useState(5);
  const [pct, setPct] = useState(85);
  const [barLoad, setBarLoad] = useState(100);
  const [sex, setSex] = useState<"MALE" | "FEMALE">("FEMALE");
  const [age, setAge] = useState(30);
  const [height, setHeight] = useState(165);
  const [body, setBody] = useState(62);
  const [fat, setFat] = useState<number>(Number.NaN);
  const [tier, setTier] = useState<string>("MODERATE");

  const oneRm = epley1Rm(weight, reps);
  const target = Math.round(((oneRm * pct) / 100) * 2) / 2;
  const breakdown = platesPerSide(barLoad);
  const pal = ACTIVITY_TIERS.find((item) => item.id === tier)?.pal ?? 1.55;
  const valid = [age, height, body].every((value) => Number.isFinite(value) && value > 0);
  const result = valid ? energy({ sex, age, heightCm: height, weightKg: body, bodyFatPct: Number.isFinite(fat) ? fat : null, pal }) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel title="One-rep max">
        <div className="grid grid-cols-2 gap-3">
          <NumberField id="orm-weight" label="Weight" value={weight} onChange={setWeight} min={0} step={2.5} suffix="kg" />
          <NumberField id="orm-reps" label="Reps" value={reps} onChange={setReps} min={1} max={30} />
        </div>
        <div className="mt-4"><Stat label="Estimated 1RM (Epley)" value={oneRm > 0 ? `${oneRm.toFixed(1)} kg` : "enter a lift"} /></div>
        <div className="mt-4">
          <NumberField id="orm-pct" label="Working percentage" value={pct} onChange={setPct} min={40} max={100} step={5} suffix="%" />
          <p className="mt-2 text-sm text-muted-foreground">Target load: <span className="font-mono text-foreground">{oneRm > 0 && Number.isFinite(pct) ? `${target} kg` : "n/a"}</span>, rounded to 0.5 kg.</p>
        </div>
      </Panel>

      <Panel title="Barbell plates">
        <NumberField id="plates-total" label="Total weight on the bar" value={barLoad} onChange={setBarLoad} min={BAR_KG} step={2.5} suffix="kg" hint={`Includes a ${BAR_KG} kg barbell.`} />
        <div className="mt-5 flex h-28 items-center justify-center gap-1 rounded-2xl border border-line bg-surface px-4" aria-hidden="true">
          <span className="h-2 w-10 rounded-l-full bg-muted-foreground/60" />
          {breakdown.plates.flatMap((plate) => Array.from({ length: plate.count }, (_, i) => <span key={`${plate.kg}-${i}`} className="w-3 rounded-sm bg-signal" style={{ height: `${28 + plate.kg * 2.6}px` }} />))}
          <span className="h-2 w-16 bg-muted-foreground/60" />
        </div>
        <p aria-live="polite" className="mt-4 text-sm">
          {!Number.isFinite(barLoad) || barLoad < BAR_KG ? (
            <span className="text-muted-foreground">Enter at least {BAR_KG} kg, the weight of the empty bar.</span>
          ) : breakdown.plates.length === 0 ? (
            "Empty 20 kg barbell."
          ) : (
            <>
              Per side: <span className="font-mono">{breakdown.plates.map((plate) => `${plate.count}×${plate.kg} kg`).join(" + ")}</span>
              {breakdown.loadedKg !== barLoad && <span className="block text-xs text-muted-foreground">Closest loadable weight: {breakdown.loadedKg} kg.</span>}
            </>
          )}
        </p>
      </Panel>

      <Panel title="Daily energy">
        <div className="grid grid-cols-2 gap-3">
          <Pick id="tdee-sex" label="Sex" value={sex} onChange={setSex} options={[["FEMALE", "Female"], ["MALE", "Male"]]} />
          <NumberField id="tdee-age" label="Age" value={age} onChange={setAge} min={14} max={99} />
          <NumberField id="tdee-height" label="Height" value={height} onChange={setHeight} min={120} max={230} suffix="cm" />
          <NumberField id="tdee-weight" label="Weight" value={body} onChange={setBody} min={30} max={250} suffix="kg" />
        </div>
        <div className="mt-3 grid gap-3">
          <NumberField id="tdee-fat" label="Body fat (optional)" value={fat} onChange={setFat} min={3} max={60} suffix="%" hint="When given, the Katch-McArdle formula is used." />
          <Pick id="tdee-activity" label="Activity" value={tier} onChange={setTier} options={ACTIVITY_TIERS.map((item) => [item.id, item.label] as const)} />
        </div>
        {result ? (
          <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
            <p className="eyebrow">Estimated daily energy</p>
            <p className="display mt-2 text-5xl">{Math.round(result.tdee).toLocaleString("en-US")} <span className="text-2xl">kcal</span></p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">Resting {Math.round(result.bmr)} kcal × {pal} · {result.formula}</p>
          </div>
        ) : (
          <p className="mt-4 rounded-2xl border border-line bg-surface p-4 text-sm text-muted-foreground">Enter your age, height and weight to see an estimate.</p>
        )}
      </Panel>
    </div>
  );
}

export function VarzinDemo() {
  const [tab, setTab] = useState<Tab>("library");
  const [session, setSessionState] = useState<SessionExercise[]>(starter);
  const inSession = useMemo(() => new Set(session.map((exercise) => exercise.name)), [session]);

  function add(exercise: Exercise) {
    setSessionState((current) => [...current, { name: exercise.name, muscle: exercise.muscle, sets: [{ kg: 20, reps: 10, kind: "Normal", done: false }] }]);
    toast.success(`${exercise.name} added to your workout`);
  }

  return (
    <div className="theme-varzin mx-auto max-w-[80rem] space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="display text-5xl sm:text-6xl">
            Varzin <em className="text-signal">strength tracker</em>
          </h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">Browse the real exercise library, log a workout with rest timers, and use the app's calculators.</p>
        </div>
        <Segmented label="Sections" value={tab} onChange={setTab} options={[["library", "Library"], ["workout", `Workout (${session.length})`], ["tools", "Calculators"]]} />
      </div>
      {tab === "library" && <Library onAdd={add} inSession={inSession} />}
      {tab === "workout" && <Workout session={session} setSession={setSessionState} onBrowse={() => setTab("library")} />}
      {tab === "tools" && <Tools />}
    </div>
  );
}
