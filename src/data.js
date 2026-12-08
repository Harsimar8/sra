export const candidate = {
  name: "Ananya Sharma",
  headline: "Software Engineer",
  email: "ananya.sharma@email.com",
  phone: "+91 98765 43210",
  location: "Chandigarh, India",
  links: "linkedin.com/in/ananyasharma · github.com/ananya",
};

export const initialSections = [
  {
    id: "summary",
    title: "Summary",
    body: "Software engineer who ships reliable web products. Comfortable across React interfaces, Python services, and the small details that make a resume readable by both people and applicant tracking systems.",
  },
  {
    id: "experience",
    title: "Experience",
    body: "Software Engineering Intern — Northwind Labs, Mohali (Jun 2025 – Aug 2025)\nBuilt a dashboard for internal hiring reviews. Cut report preparation time by structuring candidate data into reusable sections and exportable PDFs.\n\nProject Contributor — Campus Placement Cell (Jan 2025 – May 2025)\nMaintained a shared tracker for applications, interviews, and offer status used by the final-year batch.",
  },
  {
    id: "projects",
    title: "Projects",
    body: "Smart Resume Analyzer — Next.js, FastAPI, SQLite\nMaster resume, job-specific tailoring, ATS score, parse check, cover letter, and interview preparation in one workspace.\n\nQueueboard — React, local storage\nA small board for tracking application stages without losing notes between sessions.",
  },
  {
    id: "skills",
    title: "Skills",
    body: "React, TypeScript, Next.js, Python, FastAPI, SQL, SQLite, Git, REST APIs, Tailwind CSS, PDF generation",
  },
  {
    id: "education",
    title: "Education",
    body: "B.E. Computer Science and Engineering — Chitkara University, Punjab\nBatch 2023 · Semester VII",
  },
];

export const tailored = [
  {
    id: "rzp",
    role: "Frontend Engineer",
    company: "Razorpay",
    score: 86,
    status: "Ready",
    updated: "Today, 2:10 pm",
  },
  {
    id: "atl",
    role: "Backend Intern",
    company: "Atlassian",
    score: 74,
    status: "Needs keywords",
    updated: "Yesterday",
  },
  {
    id: "amz",
    role: "SDE I",
    company: "Amazon",
    score: 69,
    status: "Draft",
    updated: "12 Nov",
  },
];

export const atsParts = [
  { label: "Keyword match", score: 28, max: 35, note: "Role language appears in summary and skills." },
  { label: "Skills coverage", score: 22, max: 25, note: "React, TypeScript, and REST are present." },
  { label: "Job-title match", score: 12, max: 15, note: "Headline is close to Frontend Engineer." },
  { label: "Section completeness", score: 14, max: 15, note: "Experience, skills, and education are all present." },
  { label: "Date consistency", score: 10, max: 10, note: "Dates read in a single, chronological order." },
];

export const matchedKeywords = [
  "React",
  "TypeScript",
  "REST",
  "dashboard",
  "Git",
  "SQL",
  "frontend",
  "APIs",
];

export const missingKeywords = [
  "accessibility",
  "design systems",
  "testing",
  "performance",
];

export const masterKeywords = ["React", "TypeScript", "Python", "FastAPI", "SQL", "Git"];

export const parseChecks = [
  { label: "Text can be extracted", detail: "pdfminer read 612 words from the exported PDF.", state: "pass" },
  { label: "Reading order", detail: "Name, contact, summary, experience, projects, skills, education.", state: "pass" },
  { label: "Contact details", detail: "Email and phone were found in the header.", state: "pass" },
  { label: "Section headings", detail: "Five headings detected. “Projects” is slightly light in the Aurora template.", state: "warn" },
  { label: "Columns and graphics", detail: "Single text flow. No text trapped inside images.", state: "pass" },
];

export const coverLetter = `Dear Hiring Team,

I am writing for the Frontend Engineer role. My recent work has been on interfaces that stay clear when the data behind them is messy: a hiring dashboard at Northwind Labs, and Smart Resume Analyzer, where a master resume becomes a job-specific document without inventing experience.

I work in React and TypeScript, and I care about whether a document can actually be read — by a person and by the systems that screen it first. I would like to bring that care to the product surfaces your team ships.

Thank you for your time.
Ananya Sharma`;

export const interview = [
  {
    q: "Tell us about a product you shipped.",
    a: "At Northwind Labs I built an internal hiring dashboard. I grouped candidate notes into reusable sections and made the export a real PDF, which cut the time reviewers spent rebuilding the same report.",
    point: "Name the user, the constraint, and the result.",
  },
  {
    q: "How do you keep generated content truthful?",
    a: "Smart Resume Analyzer treats the master resume as the only source of facts. Tailoring can reorder and rephrase what is already there. It does not add tools, employers, or metrics.",
    point: "Mention the master-resume rule.",
  },
  {
    q: "How would you explain an ATS score?",
    a: "The score is rule-based, out of 100: keyword match, skills coverage, job-title match, section completeness, and date consistency. Missing keywords are shown next to skills already on the master resume.",
    point: "Keep the five factors in order.",
  },
  {
    q: "What would you improve in your current resume?",
    a: "The parse check flagged a light heading in one template. I would strengthen heading contrast and add testing and accessibility only if I can point to real work, not as filler keywords.",
    point: "Show you will not invent keywords.",
  },
];

export const queueSeed = [
  { id: "q1", role: "Frontend Engineer", company: "Razorpay", ref: "JD-1842", status: "Done" },
  { id: "q2", role: "Backend Intern", company: "Atlassian", ref: "JD-1901", status: "Tailoring" },
  { id: "q3", role: "SDE I", company: "Amazon", ref: "JD-1766", status: "Queued" },
  { id: "q4", role: "Full Stack Engineer", company: "Postman", ref: "JD-2014", status: "Queued" },
];

export const templates = [
  {
    id: "grove",
    name: "Grove",
    blurb: "Warm paper, a teal spine, and quiet section labels.",
    accent: "#0e6b62",
  },
  {
    id: "ledger",
    name: "Ledger",
    blurb: "Dense single column for one-page engineering resumes.",
    accent: "#1d3a5f",
  },
  {
    id: "aurora",
    name: "Aurora",
    blurb: "Soft contrast with a copper rule under the name.",
    accent: "#c56a3a",
  },
  {
    id: "signal",
    name: "Signal",
    blurb: "Two-column contact rail and a wide experience column.",
    accent: "#3d4a2a",
  },
];

export const providers = [
  { id: "gemini", name: "Google Gemini", note: "Cloud. Fast and has a free tier. Needs an API key from aistudio.google.com.",
    models: ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3.5-flash"], keyUrl: "https://aistudio.google.com/apikey" },
  { id: "ollama", name: "Ollama", note: "Runs on this computer. Your resume never leaves it. No key needed, but Ollama must be installed and running.",
    models: ["llama3.1", "llama3.2", "qwen2.5", "mistral"], keyUrl: "" },
  { id: "openai", name: "OpenAI", note: "Cloud. Needs an API key.",
    models: ["gpt-4o-mini", "gpt-4o"], keyUrl: "https://platform.openai.com/api-keys" },
  { id: "anthropic", name: "Anthropic (Claude)", note: "Cloud. Needs an API key.",
    models: ["claude-sonnet-5-5", "claude-haiku-5-5"], keyUrl: "https://console.anthropic.com/settings/keys" },
  { id: "groq", name: "Groq", note: "Cloud. Very fast open models. Needs an API key.",
    models: ["llama-3.3-70b-versatile"], keyUrl: "https://console.groq.com/keys" },
];

export const languages =["English", "Hindi", "Español", "中文", "Português"];
