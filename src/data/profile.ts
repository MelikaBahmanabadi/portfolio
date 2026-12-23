/**
 * Single source of truth for profile content.
 *
 * Verified sources: the GitHub profile, repository READMEs and source code, and
 * two arXiv papers. Employment dates and degree titles are not published
 * anywhere public, so they are left out rather than invented. Add them here and
 * the timeline, résumé page and PDF pick them up.
 */

export const socialLinks = {
  github: "https://github.com/MelikaBahmanabadi",
  linkedin: "https://www.linkedin.com/in/melikabahmanabadi/",
} as const;

export const profile = {
  name: "Melika Bahmanabadi",
  shortName: "Melika",
  monogram: "MB",
  role: "AI Engineer",
  /** No public email is listed on GitHub. Set one here to show it site-wide. */
  email: null as string | null,
  location: "Tehran, Iran",
  company: "Iran Mercantile Exchange (IME)",
  companyUrl: "https://www.ime.co.ir/",
  positioning:
    "I engineer intelligent solutions and transform complex ideas into real-world AI-powered products.",
  heroSupport:
    "I turn complex challenges into intelligent, scalable products. From AI agents and data-driven systems to complete software solutions, I build technology that makes ideas real.",
  currently: "AI Engineer at Iran Mercantile Exchange",
} as const;

export const about = {
  lead: "Most AI projects fail in the gap between a model that works and a product someone can rely on. That gap is where I work.",
  paragraphs: [
    "I'm an AI Engineer at the Iran Mercantile Exchange, where I build applied AI for finance, oil and petrochemicals: language-model applications, SQL agents, speech analytics and computer vision.",
    "My work sits where research meets operations: turning Persian call-centre recordings into structured evidence, making operational databases answerable in plain language, and designing pipelines a team can trust in production.",
    "Before that, my research explored AI-assisted learning and large-scale data archival, which still shapes how I think about retrieval, evaluation and the person on the other side of a model.",
  ],
  principles: [
    {
      title: "Understand the problem first",
      body: "I start from the decision someone needs to make, then work backwards to the data, the model and the interface.",
    },
    {
      title: "Guardrails are part of the design",
      body: "A SQL agent that validates every query against an allowlist is more useful than a cleverer one nobody is allowed to run.",
    },
    {
      title: "Honest about what is measured",
      body: "Confidence thresholds, evaluation sets and clear labels on anything simulated. If a number is shown, it came from somewhere.",
    },
    {
      title: "Ship the whole thing",
      body: "Model, API, interface and deployment. An idea is only real once someone else can use it.",
    },
  ],
  facts: [
    { value: "2", label: "Peer-reviewed papers on arXiv" },
    { value: "6", label: "Projects you can try on this site" },
    { value: "2", label: "Languages my systems answer in: Persian and English" },
  ],
} as const;

export type ExpertiseArea = {
  id: string;
  title: string;
  summary: string;
  technologies: string[];
  /** Where on GitHub this is demonstrated. */
  evidence: string;
};

/** Every technology below appears in one of the public repositories. */
export const expertise: ExpertiseArea[] = [
  {
    id: "ml",
    title: "Artificial Intelligence & Machine Learning",
    summary:
      "Training, evaluating and serving models: classification, detection and regression pipelines that leave the notebook.",
    technologies: ["PyTorch", "Ultralytics YOLO", "scikit-learn", "Model evaluation", "Streamlit"],
    evidence: "car-plate-detector, Classification-Deploy, mlops-house-price",
  },
  {
    id: "llm",
    title: "LLM Applications & AI Agents",
    summary:
      "Retrieval-grounded assistants and tool-using agents that answer in plain language over real business data, on-premise when the data requires it.",
    technologies: ["RAG", "SQL agents", "Local LLMs via Ollama", "OpenAI-compatible APIs", "Prompt design", "FastAPI"],
    evidence: "nlq, InstagramChatBot, asr",
  },
  {
    id: "ds",
    title: "Data Science & Statistical Modeling",
    summary:
      "Making dense data legible: similarity search, tensor decomposition and evaluation metrics chosen for the question at hand.",
    technologies: ["Pandas", "NumPy", "MinHash / LSH", "HOSVD", "WER / CER scoring", "MATLAB"],
    evidence: "LSH-MinHashing, Matlab, asr",
  },
  {
    id: "cv",
    title: "Computer Vision",
    summary:
      "Two-stage detection and recognition for real camera input, including Persian licence plates in day and night scenes.",
    technologies: ["YOLO detection", "OpenCV", "Character recognition", "Pillow", "Dataset curation"],
    evidence: "car-plate-detector",
  },
  {
    id: "de",
    title: "Data Engineering & Analytics",
    summary:
      "Warehouses, schemas and exports that analysts can query, plus the visualisations that make the result readable.",
    technologies: ["SQL Server / T-SQL", "SQLite", "Parquet", "D3.js", "Excel / CSV export"],
    evidence: "nlq, asr, BreastCancer",
  },
  {
    id: "be",
    title: "Backend & Software Engineering",
    summary:
      "APIs and services with typed contracts, validation and a deployment path: the parts that keep a model running after launch.",
    technologies: ["Python", "FastAPI", "Django", "Node.js / Express", "Kotlin", "Docker"],
    evidence: "car-plate-detector, real-estate-website, SubtitleEnrichment, barzin",
  },
  {
    id: "fe",
    title: "Frontend & Product Development",
    summary:
      "Complete interfaces on web and mobile, from editorial marketing sites to offline-first apps.",
    technologies: ["React", "TypeScript", "Vite", "Tailwind CSS", "Jetpack Compose", "Progressive Web Apps"],
    evidence: "real-estate-website, cafe, varzin, barzin",
  },
  {
    id: "auto",
    title: "Intelligent Automation",
    summary:
      "Pipelines that replace repetitive manual work: transcribing calls, answering customer messages, reading plates from a camera feed.",
    technologies: ["Whisper speech-to-text", "Structured extraction", "Camera capture loops", "Chat automation"],
    evidence: "asr, InstagramChatBot, car-plate-detector",
  },
];

export type Service = {
  id: string;
  title: string;
  value: string;
  useCases: string[];
};

export const services: Service[] = [
  {
    id: "custom-ai",
    title: "Custom AI Applications",
    value: "A complete product around a model: the interface, the API and the guardrails, so your team can use it on day one.",
    useCases: ["Internal tools that answer questions over your own data", "Customer-facing features powered by a model", "Prototypes that grow into production systems"],
  },
  {
    id: "agents",
    title: "AI Agents & Intelligent Assistants",
    value: "Assistants that take action through defined tools and stay inside the limits you set.",
    useCases: ["Support assistants grounded in your catalogue", "Analyst copilots that query a database", "Message handling for social and chat channels"],
  },
  {
    id: "rag",
    title: "LLM Integration & RAG Systems",
    value: "Answers that cite your documents and data instead of guessing, with retrieval tuned to how your people ask.",
    useCases: ["Search over policies, manuals and reports", "Bilingual question answering", "On-premise deployments where data cannot leave"],
  },
  {
    id: "ml",
    title: "Machine Learning Solutions",
    value: "Models trained on your data, evaluated against a clear target and deployed where they are needed.",
    useCases: ["Classification and scoring", "Forecasting", "Model evaluation and retraining workflows"],
  },
  {
    id: "cv",
    title: "Computer Vision Applications",
    value: "Cameras that produce structured data: what was seen, where, and how confident the system is.",
    useCases: ["Licence plate and vehicle recognition", "Visual inspection", "Access control and parking"],
  },
  {
    id: "ds",
    title: "Data Science & Predictive Analytics",
    value: "Clear answers from messy data, with the method and its limits explained in plain terms.",
    useCases: ["Exploratory analysis and reporting", "Similarity and duplicate detection", "Dashboards for decision makers"],
  },
  {
    id: "automation",
    title: "Business Process Automation",
    value: "Hours of repetitive review turned into a pipeline, with a person only where judgement is needed.",
    useCases: ["Call transcription and quality scoring", "Document and message triage", "Scheduled data collection"],
  },
  {
    id: "de",
    title: "Data Engineering",
    value: "Reliable pipelines and schemas, so the data your models and analysts depend on is correct and current.",
    useCases: ["Warehouse modelling", "Batch pipelines and exports", "Data quality checks"],
  },
  {
    id: "web",
    title: "Custom Web Applications",
    value: "Fast, well-designed web products with a real backend, built to be maintained.",
    useCases: ["Marketing sites with booking or enquiry flows", "Catalogues with search and filters", "Offline-first web apps"],
  },
];

export const process = [
  { step: "01", title: "Discovery", body: "We define the problem, who it is for and what a good result looks like. I ask about your data early." },
  { step: "02", title: "Research & Architecture", body: "I test what is feasible with a small experiment, then choose models, data flow and guardrails." },
  { step: "03", title: "Design & Development", body: "Interface, API and model are built together, with working versions you can try along the way." },
  { step: "04", title: "Testing & Validation", body: "Evaluation against real examples, edge cases and failure modes, with results you can read." },
  { step: "05", title: "Deployment", body: "Shipped to your environment, cloud or on-premise, with documentation and a handover." },
  { step: "06", title: "Continuous Improvement", body: "Monitoring, feedback and retraining keep the system accurate as your data changes." },
] as const;

export type Experience = {
  role: string;
  company: string;
  companyUrl?: string;
  period: string;
  location?: string;
  summary: string;
  highlights: string[];
};

export const experience: Experience[] = [
  {
    role: "AI Engineer",
    company: "Iran Mercantile Exchange (IME)",
    companyUrl: "https://www.ime.co.ir/",
    period: "Present",
    location: "Tehran, Iran",
    summary:
      "Building applied AI for a commodity exchange: language models, SQL agents, speech analytics and computer vision.",
    highlights: [
      "Designed a Persian speech pipeline that transcribes call-centre recordings, corrects transcripts with local LLMs and extracts agent ratings, customer problems and topics as structured data.",
      "Work on local LLM and SQL agents that let teams query operational databases in plain language without sending data to an external provider.",
      "Apply computer vision and data intelligence to finance, oil and petrochemical use cases.",
    ],
  },
  {
    role: "Researcher, AI & Large-Scale Data Systems",
    company: "Shahed University",
    companyUrl: "https://arxiv.org/abs/2309.08924",
    period: "2022 to 2023",
    location: "Tehran, Iran",
    summary: "Co-authored two papers on AI-assisted learning and tempo-spatial data archival.",
    highlights: [
      "AI-EVL: an AI-annotated recommendation layer for visual learning environments, evaluated on Google 2020 trend data.",
      "TS-CDN: a hash-based tempo-spatial content delivery network for archiving and exploring large-scale social data.",
    ],
  },
];

export const education = [
  {
    school: "Shahed University",
    location: "Tehran, Iran",
    detail: "Research in AI, NLP and large-scale data systems",
  },
];

export type Publication = {
  title: string;
  venue: string;
  year: string;
  authors: string;
  href: string;
  summary: string;
};

export const publications: Publication[] = [
  {
    title:
      "AI Annotated Recommendations in an Efficient Visual Learning Environment with Emphasis on YouTube (AI-EVL)",
    venue: "arXiv preprint",
    year: "2022",
    authors: "F. Gholamrezaie, M. Bahman-Abadi, M. B. Ghaznavi-Ghoushchi",
    href: "https://arxiv.org/abs/2203.11157",
    summary:
      "An annotated learning system that recommends relevant video material, cutting bandwidth while enriching online curricula.",
  },
  {
    title:
      "Analysis and Extraction of Tempo-Spatial Events in an Efficient Archival CDN with Emphasis on Telegram",
    venue: "arXiv preprint",
    year: "2023",
    authors: "M. Bahman-Abadi, M. B. Ghaznavi-Ghoushchi",
    href: "https://arxiv.org/abs/2309.08924",
    summary:
      "TS-CDN: a hash-based archival framework for tracking and exploring large-scale tempo-spatial social data.",
  },
];

export const resumeSkills: { label: string; items: string[] }[] = [
  { label: "Languages", items: ["Python", "TypeScript", "SQL", "Kotlin", "MATLAB"] },
  { label: "AI & ML", items: ["LLM applications", "RAG", "AI agents", "YOLO detection", "Whisper ASR", "scikit-learn", "OpenCV"] },
  { label: "Data", items: ["Pandas", "NumPy", "SQL Server", "Parquet", "D3.js", "MinHash / LSH"] },
  { label: "Engineering", items: ["FastAPI", "Django", "React", "Docker", "Git"] },
];
