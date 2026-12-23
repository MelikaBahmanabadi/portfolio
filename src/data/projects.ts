/**
 * The six showcase projects. Every claim below was taken from the repository's
 * README or source code. Each one has an interactive demo at `demoPath` and a
 * case study at /projects/<slug>.
 */
import { archiveProjects } from "./archive";

export type ProjectFilter = "AI & LLM" | "Computer Vision" | "Mobile Apps" | "Web Products";

export type DemoKind = {
  /** Short label shown on badges. */
  label: string;
  /** One sentence that says exactly what is real and what is not. */
  disclosure: string;
  tone: "live" | "recorded" | "simulated";
};

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  filters: ProjectFilter[];
  categories: string[];
  stack: string[];
  year: string;
  repo: string;
  /** Original deployment published from the project's own repository. */
  liveUrl?: string;
  demoPath?: DemoPath;
  demoKind?: DemoKind;
  overview: string;
  problem: string;
  solution?: string;
  features: string[];
  architecture: { step: string; detail: string }[];
  limitations?: string[];
  credits?: string;
  related?: string[];
};

export type DemoPath =
  | "/demos/varzin"
  | "/demos/cafe"
  | "/demos/real-estate-website"
  | "/demos/barzin"
  | "/demos/nlq"
  | "/demos/car-plate-detector";

const gh = "https://github.com/MelikaBahmanabadi";

export const showcaseProjects: Project[] = [
  {
    slug: "nlq",
    name: "NLQ: Local SQL Agent",
    tagline: "Ask a database in Persian or English, get validated SQL",
    summary:
      "A natural-language-to-SQL engine built to run fully on-premise: scoped retrieval, an AST-based SQL guard, conversational sessions and an evaluation harness.",
    filters: ["AI & LLM"],
    categories: ["AI Agents", "LLM Applications", "Data Engineering"],
    stack: ["Python", "FastAPI", "sqlglot", "SQL Server / T-SQL", "SQLite", "OpenAI-compatible LLMs", "TF-IDF retrieval"],
    year: "2026",
    repo: `${gh}/nlq`,
    demoPath: "/demos/nlq",
    demoKind: {
      label: "Simulated run",
      disclosure:
        "No language model or database is connected. The questions, SQL and result sets are the prepared, synthetic scenarios bundled with the repository's own demo.",
      tone: "simulated",
    },
    overview:
      "NLQ is a text-to-SQL engine for an on-premise data warehouse where analysts ask in Persian, the data is too sensitive to leave the building, and there is no budget for external APIs. Before the model sees anything, six retrievers build a scoped context from the question. The generated SQL is then cleaned, validated against a closed allowlist, transpiled to the target dialect and only then executed.",
    problem:
      "Most text-to-SQL tools assume the data is in the cloud and the questions are in English. Regulated organisations have the opposite situation: a private warehouse, Persian-speaking analysts and a rule that no question, schema or row may leave the network.",
    solution:
      "Keep the model small and local, and make it accurate by scoping what it sees. The domain (schema, aliases, business rules, examples) lives in configuration outside the engine, and a guard built on the SQL syntax tree decides what is allowed to run.",
    features: [
      "Persian and English questions handled natively.",
      "Six independent retrievers: entities, facts, relationships, business rules, few-shot examples and named values.",
      "AST-based SQL guard with a closed table and column allowlist; blocks DDL, DML and injection, and applies a row cap.",
      "Bounded auto-correct loop that retries with the validation or execution error.",
      "Conversational sessions: follow-up questions are composed against the previous turn as a CTE, with every assumption declared.",
      "API keys with per-principal column-level access control enforced in the guard.",
      "Analyst web UI with a conversation sidebar, formatted SQL, result table, chart and Excel export.",
      "Evaluation harness with execution accuracy, error taxonomy and a regression gate.",
    ],
    architecture: [
      { step: "Understand", detail: "Six retrievers build a scoped context: matching tables, JOIN hints, business rules, examples and resolved values." },
      { step: "Generate", detail: "The prompt has a byte-identical prefix per data source, so a local endpoint reuses its cache; the model writes T-SQL." },
      { step: "Validate", detail: "The SQL guard parses the statement and checks every table and column against the allowlist and the caller's access rules." },
      { step: "Execute", detail: "The statement is transpiled to the target dialect, re-validated in that dialect and run with a read-only login." },
      { step: "Interpret", detail: "Rows come back as a table, chart and optional plain-language summary, with Excel, CSV or JSON export." },
    ],
    limitations: [
      "The real engine needs a local LLM endpoint, a SQL Server database and a private domain configuration, none of which can run inside a web page.",
      "The demo on this site replays prepared scenarios with synthetic data and says so on every run.",
    ],
    credits:
      "Based on Local SQL Agent by Ali Sadeghi Aghili (github.com/alisadeghiaghili/local-sql-agent), licensed under the Business Source License 1.1.",
    related: ["car-plate-detector", "persian-asr-pipeline", "instagram-dm-assistant"],
  },
  {
    slug: "car-plate-detector",
    name: "Car Plate Detector",
    tagline: "Iranian licence plates, from camera frame to structured data",
    summary:
      "A two-stage YOLO pipeline that finds licence plates in street and parking images, then reads the digits and Persian letters on each plate.",
    filters: ["Computer Vision", "AI & LLM"],
    categories: ["Computer Vision", "Machine Learning"],
    stack: ["Python", "Ultralytics YOLO", "PyTorch", "OpenCV", "FastAPI", "Pillow"],
    year: "2026",
    repo: `${gh}/car-plate-detector`,
    demoPath: "/demos/car-plate-detector",
    demoKind: {
      label: "Real model in your browser",
      disclosure:
        "The repository's two trained models run directly in your browser. The gallery also shows the pipeline's own recorded results, labelled as recorded.",
      tone: "live",
    },
    overview:
      "The system detects and reads Iranian vehicle plates in real parking and street scenes. A first model locates each plate; the crop is passed to a second model that detects every character. The characters are ordered left to right and returned as a structured plate: two digits, a letter, three digits and a two-digit region code.",
    problem:
      "Vehicle access and parking workflows still depend on someone reading plates by hand. Persian plates add their own difficulty: right-to-left letters between digit groups, several plate types, glare at night and motion blur.",
    solution:
      "Split the task in two. A detector trained on real street footage finds plates; a second detector trained on plate crops, including 40,000 synthetic plates for balanced character coverage, reads them. Confidence thresholds decide what is reported.",
    features: [
      "Plate detection across multiple vehicles in one image.",
      "Character recognition for 40 classes: digits, Persian letters and special plate tokens.",
      "Structured output: plate text, bounding box, confidence and the four plate parts.",
      "FastAPI service with adjustable plate and character confidence thresholds.",
      "Camera capture loop that saves frames and appends results to a JSON log.",
      "Training data: 93,528 images after merging synthetic and manually reviewed real-world sets.",
    ],
    architecture: [
      { step: "Capture", detail: "OpenCV grabs a frame from the camera, or an image is uploaded to the API." },
      { step: "Detect plates", detail: "The first YOLO model returns plate boxes above a 0.5 confidence threshold." },
      { step: "Read characters", detail: "Each plate crop goes to a second YOLO model at 320 px; up to eight characters are kept and sorted left to right." },
      { step: "Structure", detail: "Digits and the letter are split into the four parts of an Iranian plate and returned as JSON." },
    ],
    limitations: [
      "The README reports qualitative results only; it does not publish mAP figures, so none are quoted here.",
      "Partial occlusion and very small, distant plates are the documented failure modes.",
      "For this site the two models were converted to ONNX so they can run in a browser. Results can differ slightly from the Python pipeline.",
    ],
    related: ["nlq", "hosdv-video-tensors"],
  },
  {
    slug: "varzin",
    name: "Varzin",
    tagline: "An offline-first strength tracker with a science coach",
    summary:
      "A free workout logger and personalised fitness and nutrition platform, shipped as a native Android app and an installable web app for iOS.",
    filters: ["Mobile Apps"],
    categories: ["Mobile", "Progressive Web App", "Health & Fitness"],
    stack: ["Kotlin", "Jetpack Compose", "Material 3", "JavaScript", "IndexedDB", "Service Worker"],
    year: "2026",
    repo: `${gh}/varzin`,
    liveUrl: "https://melikabahmanabadi.github.io/varzin/",
    demoPath: "/demos/varzin",
    demoKind: {
      label: "Working demo",
      disclosure:
        "The exercise library is the app's real catalogue of 473 exercises and the calculators use the app's formulas. Your entries stay in this browser tab.",
      tone: "live",
    },
    overview:
      "Varzin tracks strength training end to end: a daily dashboard with streaks and weekly goals, an anatomical body map that builds a workout for the muscles you tap, a live session with rest timers and set types, and a library of 473 animated exercises. A science engine adds fitness assessments, energy and macro targets and dietary protocol screening, in English, Persian, Arabic and German.",
    problem:
      "Most fitness apps need an account and a connection, and hide how they arrive at a calorie target. Gym floors have poor signal, and people want to know why a number was recommended.",
    solution:
      "Everything is stored on the device and works without a connection. Every target comes with a decision audit trail that names the formula, the inputs and the safety guardrail behind it.",
    features: [
      "Today dashboard with streak counter, rest-day protection and weekly goal progress.",
      "Interactive front and back body map that generates a targeted workout filtered by equipment.",
      "Live workout session: rest timer, set types (normal, warm-up, drop, failure, rest-pause, cluster) and estimated one-rep max.",
      "Library of 473 exercises with search, filters and form cues.",
      "Built-in one-rep max, barbell plate and energy calculators.",
      "Science coach: Mifflin-St Jeor and Katch-McArdle energy estimates, macro targets and protocol screening.",
      "Coach and athlete roles with client and programme management.",
      "ZIP backup and restore across Android and web.",
    ],
    architecture: [
      { step: "Android app", detail: "Kotlin with Jetpack Compose and Material 3; data in atomic JSON files and DataStore." },
      { step: "Web app", detail: "A zero-build static app with a service worker, storing data in IndexedDB and media as blobs." },
      { step: "Science engine", detail: "Shared formulas for energy, macros, assessments and protocol screening, each with a citation." },
      { step: "Backup", detail: "A ZIP archive moves a full history between the Android and web versions." },
    ],
    limitations: [
      "The demo on this site covers the library, a workout session and the calculators. The body map, coach studio and backups are in the full app.",
      "Fitness and nutrition figures are estimates and not medical advice.",
    ],
    credits:
      "Based on GymMane by InlitX (GPL-3.0). Varzin's additions are licensed under EUPL-1.2. Exercise illustrations by Workout Guide (Bryl Lim) and Everkinetic, CC BY-SA 4.0.",
    related: ["barzin", "cafe"],
  },
  {
    slug: "barzin",
    name: "Barzin",
    tagline: "A training platform for gyms, coaches and their athletes",
    summary:
      "A multilingual Android app with cloud sync and an offline web version: weekly plans that adapt to your equipment, physical assessments and nutrition targets.",
    filters: ["Mobile Apps"],
    categories: ["Mobile", "Progressive Web App", "Health & Fitness"],
    stack: ["Kotlin", "Jetpack Compose", "Room", "Firebase Auth", "Cloud Firestore", "JavaScript"],
    year: "2026",
    repo: `${gh}/barzin`,
    demoPath: "/demos/barzin",
    demoKind: {
      label: "Working demo",
      disclosure:
        "The plan generator and nutrition targets are a faithful port of the app's offline web version. Your entries stay in this browser tab; nothing syncs to a server.",
      tone: "live",
    },
    overview:
      "Barzin connects coaches and athletes. An athlete enters a goal, experience, weekly training days and available equipment; the app generates a weekly plan built on push, squat, pull and hinge patterns and swaps any exercise the athlete cannot do for one that fits their equipment or movement limitation. Nutrition targets, a food log with Iranian dishes, and static and dynamic assessments sit alongside.",
    problem:
      "A generic programme assumes a fully equipped gym and no injuries. Coaches rewrite the same plan for every athlete who trains at home or has a sore shoulder.",
    solution:
      "Model each exercise with its movement pattern, equipment and alternatives, so the plan engine can substitute automatically and explain why. Work offline first, then sync to the cloud so a coach sees the same plan.",
    features: [
      "Role onboarding for coaches and athletes, with sign-in and offline accounts.",
      "Weekly plan engine with equipment-aware substitutions and stated reasons.",
      "Energy target from the Mifflin-St Jeor equation, adjustable within safe limits.",
      "Eating patterns including Mediterranean, intermittent fasting, ketogenic and carb cycling with training and rest days.",
      "Food and recipe catalogue with Iranian and international dishes.",
      "Static and dynamic assessments such as wall sit, plank hold and overhead squat.",
      "Offline storage with background sync to the cloud; English and Persian interface.",
    ],
    architecture: [
      { step: "Profile", detail: "Goal, experience, training days, equipment and limitations are captured during onboarding." },
      { step: "Plan engine", detail: "Each slot starts from a preferred exercise; the engine tries listed alternatives, then any exercise with the same movement pattern." },
      { step: "Nutrition", detail: "Maintenance energy is estimated, a bounded surplus or deficit is applied, and macros follow the chosen eating pattern." },
      { step: "Storage", detail: "Room stores everything locally; a syncer pushes changes to Cloud Firestore when the device is online." },
    ],
    limitations: [
      "The demo runs the offline logic only. Coach and athlete accounts and cloud sync need the Android app.",
      "Calorie changes of 750 kcal or more are flagged for professional review, as in the app.",
    ],
    related: ["varzin", "real-estate-website"],
  },
  {
    slug: "real-estate-website",
    name: "Horizon Properties",
    tagline: "An editorial real-estate platform with a working catalogue",
    summary:
      "A luxury property site with a searchable register, detail pages with galleries, saved favourites and an enquiry flow backed by a small API.",
    filters: ["Web Products"],
    categories: ["Web Development", "Product Design"],
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Node.js", "Express"],
    year: "2026",
    repo: `${gh}/real-estate-website`,
    liveUrl: "https://melikabahmanabadi.github.io/real-estate-website/",
    demoPath: "/demos/real-estate-website",
    demoKind: {
      label: "Working demo",
      disclosure:
        "Search, filters, galleries and favourites run on the repository's real catalogue of ten properties. The enquiry form is simulated and sends nothing.",
      tone: "live",
    },
    overview:
      "Horizon Properties is a complete real-estate product: a React frontend with its own design system and an Express API that serves the property register and records enquiries. The same source publishes two ways, as a full site with its API, or as a static build with the catalogue bundled in.",
    problem:
      "Property listings usually look like databases. Buyers at the top of the market expect the presentation to match the homes, and agents still need a reliable way to capture the leads that follow.",
    solution:
      "Treat the catalogue as editorial content with calm typography and photography first, and keep a real path from browsing to enquiry: search, filters, a detail page per property and a form tied to the listing's agent.",
    features: [
      "Property register with search by name or place and filters for location, type, price, bedrooms and bathrooms.",
      "Sorting by featured, price and size.",
      "Detail pages with a photo gallery, features, amenities and the assigned agent.",
      "Saved favourites that persist in the browser.",
      "Enquiry and newsletter forms stored by the API.",
      "Scroll-driven video hero on the home page.",
      "A static build mode for hosts without a server.",
    ],
    architecture: [
      { step: "Frontend", detail: "React and Vite with a Tailwind design system and typed data contracts." },
      { step: "API", detail: "Express serves /api/properties, records enquiries and serves the built site from one process." },
      { step: "Dual build", detail: "One build ships the full site; a static build bundles the catalogue for hosts with no server." },
      { step: "Hosting", detail: "The public site is the static build; the API build runs in a container." },
    ],
    limitations: [
      "The property register is sample content: the homes, agents and prices are illustrative.",
      "On a static host the enquiry form opens the visitor's mail app instead of saving to the API.",
    ],
    related: ["cafe", "barzin"],
  },
  {
    slug: "cafe",
    name: "Ember & Oak",
    tagline: "A cinematic coffee house site with table requests",
    summary:
      "A specialty coffee website with an interactive menu of 24 items, animated ingredient previews and a multi-step table request validated on the server.",
    filters: ["Web Products"],
    categories: ["Web Development", "Product Design"],
    stack: ["React", "TypeScript", "TanStack Start", "Tailwind CSS", "Zod", "Vitest"],
    year: "2026",
    repo: `${gh}/cafe`,
    demoPath: "/demos/cafe",
    demoKind: {
      label: "Working demo",
      disclosure:
        "The menu, filters and ingredient previews are the site's real content. The table request follows the real validation rules but is simulated and books nothing.",
      tone: "live",
    },
    overview:
      "Ember & Oak is a website for a specialty coffee house: a looping espresso video hero, a menu of drinks and pastries with category filters, a gallery, visit information with an open or closed indicator, and a three-step flow for requesting a table. Requests are validated on the server and saved for the cafe to confirm.",
    problem:
      "A cafe's website has two jobs: make someone want the coffee, and let them ask for a table without a phone call. Most do the first with a PDF menu and the second not at all.",
    solution:
      "Make the menu the centrepiece, with photography, prices and a playful view of what goes into each cup, then keep the request short: when, how many, where, and how to reach you.",
    features: [
      "Interactive menu: 24 drinks and pastries with category filters, descriptions and prices.",
      "\"What's inside\" previews that show each drink's ingredients as layers in a cup, glass or plate.",
      "Multi-step table request: date, time, party size and seating area, then contact details and occasion.",
      "Server-side validation with Zod: half-hour slots from 07:00 to 20:00, parties of 1 to 12, bookings up to 60 days ahead.",
      "Visit information with opening hours and an open or closed indicator.",
      "Interface text in English, Persian and Arabic.",
      "Automated tests for the reservation rules.",
    ],
    architecture: [
      { step: "Presentation", detail: "The cafe page is hand-written HTML, CSS and JavaScript, rendered inside a TanStack Start app." },
      { step: "Menu", detail: "Menu items and ingredient layers are data; filters and previews render from it." },
      { step: "Requests", detail: "The form posts to a server route that validates with Zod and stores the request." },
      { step: "Tests", detail: "Vitest covers the reservation schema and the allowed booking window." },
    ],
    limitations: [
      "Ember & Oak is a concept brand; the address, prices and reviews are sample content.",
      "A table request still needs confirmation by the cafe; the site does not manage availability.",
    ],
    related: ["real-estate-website", "varzin"],
  },
];

export const projectFilters: ProjectFilter[] = ["AI & LLM", "Computer Vision", "Mobile Apps", "Web Products"];

/** Earlier slugs from the previous portfolio, kept working as redirects. */
export const legacySlugs: Record<string, string> = {
  "horizon-properties": "real-estate-website",
  "local-sql-agent": "nlq",
  "license-plate-recognition": "car-plate-detector",
};

export const allProjects: Project[] = [...showcaseProjects, ...archiveProjects];

export function getProject(slug: string): Project | undefined {
  return allProjects.find((project) => project.slug === slug);
}
