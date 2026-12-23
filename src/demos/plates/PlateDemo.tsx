import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AlertTriangle, Cpu, ImageUp, Loader2, Play, RotateCcw, ScanSearch } from "lucide-react";

import { image, imageUrl } from "@/assets/images";
import { ToneBadge } from "@/components/site/demo-badge";
import { Slider } from "@/components/ui/slider";
import { recordedResults, type RecordedResult } from "./results";
import { MODEL_BYTES, detectPlates, loadModels, type Detection, type Thresholds } from "./yolo";

type Source = { id: string; url: string; label: string; recorded: RecordedResult | null; uploaded: boolean };
type RunState =
  | { status: "idle" }
  | { status: "loading-models"; progress: number }
  | { status: "running" }
  | { status: "done"; detection: Detection }
  | { status: "error"; message: string };

const samples: Source[] = recordedResults.map((result, index) => ({
  id: result.image,
  url: imageUrl("plates", result.image),
  label: `Frame ${index + 1}`,
  recorded: result,
  uploaded: false,
}));

const scenarios = [
  { name: "night_low_illumination", label: "Night, low illumination" },
  { name: "night_headlight_glare", label: "Night, headlight glare" },
  { name: "night_motion_blur", label: "Night, motion blur" },
  { name: "night_urban_parking", label: "Night, urban parking" },
  { name: "day_dense_traffic_01", label: "Day, dense traffic" },
  { name: "day_multi-veichle_sence_02", label: "Day, multiple vehicles" },
  { name: "day_perspective_distortion01", label: "Day, perspective distortion" },
  { name: "special_veichle_01", label: "Special vehicle" },
];

/** An Iranian plate drawn from its four parts: two digits, letter, three digits, region code. */
function IranPlate({ parts, className = "" }: { parts: { p1: string; p2: string; p3: string; p4: string }; className?: string }) {
  const empty = !parts.p1 && !parts.p2 && !parts.p3 && !parts.p4;
  return (
    <div dir="ltr" className={`inline-flex h-12 items-stretch overflow-hidden rounded-md border-2 border-ink bg-paper font-fa text-2xl font-extrabold text-ink ${className}`}>
      <span className="flex w-5 flex-col items-center justify-end bg-plate-blue pb-0.5 text-[6px] font-semibold leading-tight text-paper">
        <span>I.R.</span>
        <span>IRAN</span>
      </span>
      {empty ? (
        <span className="grid place-items-center px-4 text-sm font-medium text-ink/60">no characters read</span>
      ) : (
        <>
          <span className="grid place-items-center px-2.5 tracking-wider">{parts.p1 || "··"}</span>
          <span className="grid place-items-center px-1.5">{parts.p2 || "·"}</span>
          <span className="grid place-items-center px-2.5 tracking-wider">{parts.p3 || "···"}</span>
          <span className="grid place-items-center border-l-2 border-ink px-2 text-lg">{parts.p4 || "··"}</span>
        </>
      )}
    </div>
  );
}

function ConfBar({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2">
        <span className="block h-full rounded-full bg-signal" style={{ width: `${Math.round(value * 100)}%` }} />
      </span>
      <span className="font-mono text-xs tabular-nums">{value.toFixed(3)}</span>
    </span>
  );
}

export function PlateDemo() {
  const [source, setSource] = useState<Source>(samples[1] ?? samples[0]!);
  const [run, setRun] = useState<RunState>({ status: "idle" });
  const [thresholds, setThresholds] = useState<Thresholds>({ plateConf: 0.5, charConf: 0.3 });
  const [showRecorded, setShowRecorded] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [natural, setNatural] = useState<{ w: number; h: number }>({ w: 640, h: 480 });
  const imgRef = useRef<HTMLImageElement | null>(null);
  const runToken = useRef(0);
  const objectUrl = useRef<string | null>(null);

  useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); }, []);

  const select = useCallback((next: Source) => {
    runToken.current++;
    setSource(next);
    setRun({ status: "idle" });
  }, []);

  function acceptFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setRun({ status: "error", message: "That file is not an image. Choose a JPG, PNG or WebP photo." });
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setRun({ status: "error", message: "That image is larger than 12 MB. Please choose a smaller one." });
      return;
    }
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = URL.createObjectURL(file);
    select({ id: `upload-${Date.now()}`, url: objectUrl.current, label: file.name, recorded: null, uploaded: true });
  }

  async function runModel(current: Thresholds = thresholds) {
    const element = imgRef.current;
    if (!element) return;
    const token = ++runToken.current;
    try {
      setRun({ status: "loading-models", progress: 0 });
      const models = await loadModels((progress) => {
        if (runToken.current === token) setRun({ status: "loading-models", progress });
      });
      if (runToken.current !== token) return;
      setRun({ status: "running" });
      if (!element.complete || element.naturalWidth === 0) await element.decode();
      const detection = await detectPlates(element, current, models);
      if (runToken.current === token) setRun({ status: "done", detection });
    } catch (error) {
      console.error(error);
      if (runToken.current === token) {
        setRun({ status: "error", message: "The model could not run in this browser. Try a recent version of Chrome, Edge, Firefox or Safari." });
      }
    }
  }

  const busy = run.status === "loading-models" || run.status === "running";
  const detection = run.status === "done" ? run.detection : null;
  const recorded = source.recorded;

  return (
    <div className="mx-auto max-w-[90rem] space-y-6 px-4 py-6 sm:px-6">
      <div className="max-w-3xl">
        <h1 className="display text-5xl text-balance sm:text-6xl">
          Find the plate. <em className="text-signal">Read it.</em>
        </h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          Pick a camera frame or upload your own photo, then run the two models. Detection happens on your device; your photo is never uploaded.
        </p>
      </div>

      {/* Source picker */}
      <section aria-label="Choose an image" className="glass rounded-3xl p-4">
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto">
          <label
            onDragOver={(event: DragEvent) => { event.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event: DragEvent) => { event.preventDefault(); setDragging(false); acceptFile(event.dataTransfer.files[0]); }}
            className={`grid h-24 w-36 shrink-0 cursor-pointer place-items-center rounded-2xl border-2 border-dashed text-center text-xs transition-colors focus-within:border-primary ${dragging ? "border-primary bg-primary/10" : "border-line hover:bg-surface-2"}`}
          >
            <input type="file" accept="image/*" className="sr-only" onChange={(event: ChangeEvent<HTMLInputElement>) => { acceptFile(event.target.files?.[0]); event.target.value = ""; }} />
            <span>
              <ImageUp className="mx-auto size-5 text-primary" />
              <span className="mt-1.5 block font-medium">Upload a photo</span>
              <span className="block text-muted-foreground">or drop it here</span>
            </span>
          </label>
          {samples.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => select(sample)}
              aria-pressed={source.id === sample.id}
              aria-label={`${sample.label}, recorded with ${sample.recorded?.plates_count ?? 0} plates`}
              className={`relative h-24 w-32 shrink-0 overflow-hidden rounded-2xl border-2 transition-colors ${source.id === sample.id ? "border-primary" : "border-transparent hover:border-line"}`}
            >
              <img src={sample.url} alt="" loading="lazy" className="size-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 bg-background/75 px-2 py-0.5 text-left font-mono text-[10px]">{sample.label}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Viewer */}
        <section aria-label="Image and detections" className="space-y-4">
          <div className="glass overflow-hidden rounded-3xl p-2.5">
            <div className="relative overflow-hidden rounded-2xl bg-code">
              <img
                ref={imgRef}
                src={source.url}
                alt={source.uploaded ? "Your uploaded photo" : `Camera ${source.label.toLowerCase()} from the repository`}
                onLoad={(event) => setNatural({ w: event.currentTarget.naturalWidth, h: event.currentTarget.naturalHeight })}
                className="mx-auto block max-h-[70vh] w-full object-contain"
              />
              <svg viewBox={`0 0 ${natural.w} ${natural.h}`} preserveAspectRatio="xMidYMid meet" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
                {showRecorded && recorded?.plates.map((plate, index) => {
                  const [x1, y1, x2, y2] = plate.bbox_xyxy;
                  return <rect key={`r${index}`} x={x1} y={y1} width={x2 - x1} height={y2 - y1} fill="none" stroke="var(--electric)" strokeWidth={natural.w / 320} strokeDasharray={`${natural.w / 80} ${natural.w / 110}`} rx={3} />;
                })}
                {detection?.plates.map((plate, index) => (
                  <g key={`d${index}`}>
                    <rect x={plate.box.x1} y={plate.box.y1} width={plate.box.x2 - plate.box.x1} height={plate.box.y2 - plate.box.y1} fill="color-mix(in oklab, var(--ember) 12%, transparent)" stroke="var(--ember)" strokeWidth={natural.w / 260} rx={3} />
                    {plate.chars.map((char, charIndex) => (
                      <rect key={charIndex} x={plate.box.x1 + char.box.x1} y={plate.box.y1 + char.box.y1} width={char.box.x2 - char.box.x1} height={char.box.y2 - char.box.y1} fill="none" stroke="var(--success)" strokeWidth={natural.w / 640} />
                    ))}
                  </g>
                ))}
              </svg>
              {run.status === "running" && <div className="pointer-events-none absolute inset-x-0 top-0 h-full animate-scan bg-linear-to-b from-transparent via-primary/30 to-transparent" style={{ height: "30%" }} aria-hidden="true" />}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 bg-ember" /> Plate found in your browser</span>
            <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 bg-success" /> Characters</span>
            {recorded && (
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={showRecorded} onChange={(event) => setShowRecorded(event.target.checked)} className="accent-(--electric)" />
                <span className="h-0.5 w-5 border-t-2 border-dashed border-electric" /> Recorded box from the Python pipeline
              </label>
            )}
          </div>
        </section>

        {/* Results */}
        <div className="space-y-4">
          <section aria-labelledby="live-title" className="glass rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="live-title" className="text-lg font-medium tracking-tight">Run the models</h2>
              <ToneBadge tone="live">Real inference, on your device</ToneBadge>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <label id="plate-conf-label">Plate confidence</label>
                  <span className="font-mono tabular-nums">{thresholds.plateConf.toFixed(2)}</span>
                </div>
                <Slider aria-labelledby="plate-conf-label" min={0.1} max={0.95} step={0.05} value={[thresholds.plateConf]} onValueChange={([value]) => setThresholds((t) => ({ ...t, plateConf: value ?? t.plateConf }))} className="mt-2.5" />
              </div>
              <div>
                <div className="flex items-center justify-between text-sm">
                  <label id="char-conf-label">Character confidence</label>
                  <span className="font-mono tabular-nums">{thresholds.charConf.toFixed(2)}</span>
                </div>
                <Slider aria-labelledby="char-conf-label" min={0.1} max={0.95} step={0.05} value={[thresholds.charConf]} onValueChange={([value]) => setThresholds((t) => ({ ...t, charConf: value ?? t.charConf }))} className="mt-2.5" />
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Defaults match the repository's API: 0.50 for plates, 0.30 for characters.</p>

            <button type="button" onClick={() => runModel()} disabled={busy} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-medium text-primary-foreground shadow-glow transition-opacity disabled:opacity-70">
              {busy ? <Loader2 className="size-4 animate-spin" /> : detection ? <RotateCcw className="size-4" /> : <Play className="size-4 fill-current" />}
              {run.status === "loading-models" ? "Downloading the models…" : run.status === "running" ? "Detecting…" : detection ? "Run again" : "Detect plates"}
            </button>

            <div aria-live="polite" className="mt-4">
              {run.status === "idle" && (
                <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted-foreground">
                  <Cpu className="mb-2 size-5 text-primary" />
                  The first run downloads two models ({(MODEL_BYTES / 1e6).toFixed(0)} MB in total). After that, each run takes a moment on most devices.
                </p>
              )}
              {run.status === "loading-models" && (
                <div className="rounded-2xl border border-line bg-surface p-4 text-sm">
                  <p>Downloading models: {Math.round(run.progress * 100)}%</p>
                  <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(run.progress * 100)} aria-label="Model download" className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-signal transition-[width]" style={{ width: `${run.progress * 100}%` }} />
                  </div>
                </div>
              )}
              {run.status === "error" && (
                <p role="alert" className="flex gap-2.5 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" /> {run.message}
                </p>
              )}
              {detection && detection.plates.length === 0 && (
                <p className="flex gap-2.5 rounded-2xl border border-line bg-surface p-4 text-sm">
                  <ScanSearch className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  No plate was found above a confidence of {thresholds.plateConf.toFixed(2)}. Lower the plate threshold and run again, or try a clearer photo.
                </p>
              )}
              {detection && detection.plates.length > 0 && (
                <ul className="space-y-3">
                  {detection.plates.map((plate, index) => (
                    <li key={index} className="rounded-2xl border border-line bg-surface p-4">
                      <div className="flex flex-wrap items-center gap-4">
                        <img src={plate.cropUrl} alt={`Cropped plate ${index + 1}`} className="h-12 max-w-40 rounded-md border border-line object-contain" />
                        <IranPlate parts={plate.parts} />
                      </div>
                      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
                        <dt className="text-muted-foreground">Plate confidence</dt>
                        <dd><ConfBar value={plate.conf} /></dd>
                        <dt className="text-muted-foreground">Output text</dt>
                        <dd dir="ltr" className="font-mono">{plate.predText || "none"}</dd>
                      </dl>
                      {plate.chars.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Characters, left to right">
                          {plate.chars.map((char, charIndex) => (
                            <li key={charIndex} className="rounded-lg border border-line bg-background px-2 py-1 text-center">
                              <span className="block font-fa text-base font-semibold leading-tight">{char.name}</span>
                              <span className="block font-mono text-[10px] text-muted-foreground">{char.conf.toFixed(2)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {detection && (
                <p className="mt-3 font-mono text-[11px] text-muted-foreground">
                  measured on this device: plate model {detection.ms.plate.toFixed(0)} ms · character model {detection.ms.chars.toFixed(0)} ms · {detection.width}×{detection.height} px
                </p>
              )}
            </div>
          </section>

          {recorded && (
            <section aria-labelledby="recorded-title" className="glass rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="recorded-title" className="text-lg font-medium tracking-tight">Recorded result</h2>
                <ToneBadge tone="recorded">From plates_results.json</ToneBadge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                What the Python pipeline wrote for this frame on <time dateTime={recorded.processed_at}>{recorded.processed_at.replace("T", " at ")}</time>. Shown as recorded, not recomputed.
              </p>
              {recorded.plates.length === 0 ? (
                <p className="mt-3 rounded-2xl border border-line bg-surface p-4 text-sm">The pipeline recorded no plate for this frame.</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {recorded.plates.map((plate, index) => (
                    <li key={index} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
                      <IranPlate parts={plate} />
                      <ConfBar value={plate.plate_conf} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Documented scenarios */}
      <section aria-labelledby="scenarios-title" className="pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="scenarios-title" className="display text-4xl">Documented scenarios</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Annotated outputs published in the repository's README. The boxes and labels were drawn by the pipeline itself.
            </p>
          </div>
          <ToneBadge tone="recorded">Published model outputs</ToneBadge>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {scenarios.map((scenario) => {
            const pointer = image("plates-readme", scenario.name);
            if (!pointer) return null;
            return (
              <li key={scenario.name}>
                <a href={pointer.url} target="_blank" rel="noreferrer" className="group block overflow-hidden rounded-2xl border border-line bg-surface">
                  <img src={pointer.url} width={pointer.width} height={pointer.height} alt={`Annotated model output: ${scenario.label}`} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="block px-3.5 py-2.5 text-sm">{scenario.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
