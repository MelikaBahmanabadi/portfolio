/**
 * Runs the repository's two YOLO models in the browser with ONNX Runtime Web.
 *
 * The models are the trained weights from the repository
 * (models/plate_detection.pt and models/char_Recognition.pt), converted to ONNX
 * without retraining. The steps below mirror plate_recognition.py:
 * detect plates → crop → detect characters → keep the 8 most confident →
 * sort left to right → split into the four parts of an Iranian plate.
 */
import type { InferenceSession, Tensor } from "onnxruntime-web/wasm";

import { assetUrl } from "@/lib/static-host";
import plateModel from "@/assets/plates-plate_detection.onnx.asset.json";
import charModel from "@/assets/plates-char_Recognition.onnx.asset.json";

const ORT_VERSION = "1.31.1";

/** Class names of the character model (data.yaml in the repository). */
export const CHAR_NAMES = [
  "0", "1", "2", "3", "4", "5", "6", "7", "8", "9",
  "الف", "ب", "پ", "ت", "ث", "ج", "د", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "ف", "ق", "ک", "گ", "ل", "م", "ن", "و", "ه", "ی",
  "d", "s", "ژ", "تشریفات", "ح",
];
/** In the plate model, class 0 is the whole plate region ("کل ناحیه پلاک"). */
const PLATE_CLASS = 0;

export type Box = { x1: number; y1: number; x2: number; y2: number; conf: number; cls: number };
export type DetectedChar = { name: string; conf: number; box: Box };
export type DetectedPlate = {
  box: Box;
  conf: number;
  chars: DetectedChar[];
  predText: string;
  parts: { p1: string; p2: string; p3: string; p4: string };
  cropUrl: string;
};
export type Detection = { plates: DetectedPlate[]; width: number; height: number; ms: { plate: number; chars: number } };
export type Thresholds = { plateConf: number; charConf: number };

type Loaded = { ort: typeof import("onnxruntime-web/wasm"); plate: InferenceSession; chars: InferenceSession };
let loading: Promise<Loaded> | null = null;

async function fetchModel(url: string, onProgress: (loaded: number) => void): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`Model download failed (${response.status})`);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
    onProgress(value.length);
  }
  const out = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

export const MODEL_BYTES = plateModel.size + charModel.size;

/** Downloads both models once and keeps the sessions for later runs. */
export function loadModels(onProgress: (fraction: number) => void): Promise<Loaded> {
  if (loading) return loading;
  loading = (async () => {
    const ort = await import("onnxruntime-web/wasm");
    ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
    ort.env.wasm.numThreads = 1;
    let received = 0;
    const tick = (bytes: number) => {
      received += bytes;
      onProgress(Math.min(1, received / MODEL_BYTES));
    };
    const [plateBytes, charBytes] = await Promise.all([fetchModel(assetUrl(plateModel.url), tick), fetchModel(assetUrl(charModel.url), tick)]);
    const options = { executionProviders: ["wasm"] };
    const plate = await ort.InferenceSession.create(plateBytes, options);
    const chars = await ort.InferenceSession.create(charBytes, options);
    return { ort, plate, chars };
  })();
  loading.catch(() => {
    loading = null;
  });
  return loading;
}

type Letterbox = { data: Float32Array; scale: number; padX: number; padY: number };

/** Resize keeping aspect ratio, pad with grey (114), convert to CHW floats in 0..1. */
function letterbox(source: CanvasImageSource, sw: number, sh: number, size: number): Letterbox {
  const scale = Math.min(size / sw, size / sh);
  const w = Math.round(sw * scale);
  const h = Math.round(sh * scale);
  const padX = (size - w) / 2;
  const padY = (size - h) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas is not available in this browser");
  ctx.fillStyle = "rgb(114,114,114)";
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingQuality = "medium";
  ctx.drawImage(source, 0, 0, sw, sh, Math.round(padX - 0.1), Math.round(padY - 0.1), w, h);
  const pixels = ctx.getImageData(0, 0, size, size).data;
  const area = size * size;
  const data = new Float32Array(area * 3);
  for (let i = 0; i < area; i++) {
    data[i] = (pixels[i * 4] ?? 0) / 255;
    data[i + area] = (pixels[i * 4 + 1] ?? 0) / 255;
    data[i + area * 2] = (pixels[i * 4 + 2] ?? 0) / 255;
  }
  return { data, scale, padX: Math.round(padX - 0.1), padY: Math.round(padY - 0.1) };
}

function iou(a: Box, b: Box): number {
  const w = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
  const h = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
  const inter = w * h;
  const union = (a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - inter;
  return union > 0 ? inter / union : 0;
}

/** Class-aware non-maximum suppression, as Ultralytics applies by default. */
function nms(boxes: Box[], threshold: number): Box[] {
  const sorted = [...boxes].sort((a, b) => b.conf - a.conf);
  const kept: Box[] = [];
  for (const box of sorted) {
    if (!kept.some((other) => other.cls === box.cls && iou(other, box) > threshold)) kept.push(box);
  }
  return kept;
}

/** Decodes a YOLO head of shape [1, 4 + classes, anchors] back into source pixels. */
function decode(output: Tensor, lb: Letterbox, minConf: number, sw: number, sh: number): Box[] {
  const dims = output.dims;
  const channels = Number(dims[1] ?? 0);
  const anchors = Number(dims[2] ?? 0);
  const values = output.data as Float32Array;
  const boxes: Box[] = [];
  for (let i = 0; i < anchors; i++) {
    let best = 0;
    let cls = -1;
    for (let c = 4; c < channels; c++) {
      const score = values[c * anchors + i] ?? 0;
      if (score > best) {
        best = score;
        cls = c - 4;
      }
    }
    if (best < minConf) continue;
    const cx = values[i] ?? 0;
    const cy = values[anchors + i] ?? 0;
    const w = values[2 * anchors + i] ?? 0;
    const h = values[3 * anchors + i] ?? 0;
    const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value));
    boxes.push({
      x1: clamp((cx - w / 2 - lb.padX) / lb.scale, sw),
      y1: clamp((cy - h / 2 - lb.padY) / lb.scale, sh),
      x2: clamp((cx + w / 2 - lb.padX) / lb.scale, sw),
      y2: clamp((cy + h / 2 - lb.padY) / lb.scale, sh),
      conf: best,
      cls,
    });
  }
  return boxes;
}

/** Splits the ordered characters into the four parts of an Iranian plate (main.py). */
export function plateParts(names: string[]) {
  const digits = names.filter((name) => /^\d$/.test(name));
  const letters = names.filter((name) => !/^\d$/.test(name));
  const p1 = digits.slice(0, 2).join("");
  const p3 = digits.slice(2, 5).join("");
  const p4 = digits.slice(5, 7).join("");
  const digitText = digits.join(" ");
  const letterText = letters.join(" ");
  const predText = digitText && letterText ? `${digitText} | ${letterText}` : digitText || letterText;
  return { parts: { p1, p2: letterText, p3, p4 }, predText };
}

async function run(ort: Loaded["ort"], session: InferenceSession, lb: Letterbox, size: number): Promise<Tensor> {
  const input = new ort.Tensor("float32", lb.data, [1, 3, size, size]);
  const name = session.inputNames[0];
  const outName = session.outputNames[0];
  if (!name || !outName) throw new Error("Unexpected model signature");
  const result = await session.run({ [name]: input });
  const output = result[outName];
  if (!output) throw new Error("The model returned no output");
  return output;
}

export async function detectPlates(image: HTMLImageElement, thresholds: Thresholds, models: Loaded): Promise<Detection> {
  const sw = image.naturalWidth;
  const sh = image.naturalHeight;
  const startPlate = performance.now();
  const plateInput = letterbox(image, sw, sh, 640);
  const plateOutput = await run(models.ort, models.plate, plateInput, 640);
  const candidates = nms(decode(plateOutput, plateInput, thresholds.plateConf, sw, sh), 0.7).filter((box) => box.cls === PLATE_CLASS);
  const plateMs = performance.now() - startPlate;

  const startChars = performance.now();
  const plates: DetectedPlate[] = [];
  for (const candidate of candidates) {
    const x1 = Math.floor(candidate.x1);
    const y1 = Math.floor(candidate.y1);
    const cw = Math.floor(candidate.x2) - x1;
    const ch = Math.floor(candidate.y2) - y1;
    if (cw <= 1 || ch <= 1) continue;
    const crop = document.createElement("canvas");
    crop.width = cw;
    crop.height = ch;
    crop.getContext("2d")?.drawImage(image, x1, y1, cw, ch, 0, 0, cw, ch);

    const charInput = letterbox(crop, cw, ch, 320);
    const charOutput = await run(models.ort, models.chars, charInput, 320);
    const detected = nms(decode(charOutput, charInput, thresholds.charConf, cw, ch), 0.5)
      .sort((a, b) => b.conf - a.conf)
      .slice(0, 8)
      .sort((a, b) => (a.x1 + a.x2) / 2 - (b.x1 + b.x2) / 2);
    const chars = detected.map((box) => ({ name: CHAR_NAMES[box.cls] ?? `class ${box.cls}`, conf: box.conf, box }));
    const { parts, predText } = plateParts(chars.map((item) => item.name));
    plates.push({ box: candidate, conf: candidate.conf, chars, predText, parts, cropUrl: crop.toDataURL("image/jpeg", 0.9) });
  }
  return { plates, width: sw, height: sh, ms: { plate: plateMs, chars: performance.now() - startChars } };
}
