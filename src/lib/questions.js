// Interview question engine.
// 1. analyzeResume() reads any resume text and pulls out skills, roles, projects, achievements.
// 2. localQuestions() builds a varied, resume-specific set with no AI at all.
// 3. aiQuestions() asks the configured provider (Ollama / OpenAI / Anthropic / Gemini / Groq).
// 4. exportQuestions() saves the set as Markdown, plain text, or a Word document.

/* ------------------------------------------------------------------ */
/* Resume analysis                                                     */
/* ------------------------------------------------------------------ */

const TECH = [
  "JavaScript", "TypeScript", "React", "Next.js", "Vue", "Angular", "Svelte", "Redux", "Node.js", "Express",
  "NestJS", "HTML", "CSS", "Tailwind CSS", "Sass", "Bootstrap", "Webpack", "Vite", "jQuery", "GraphQL",
  "REST APIs", "REST", "gRPC", "WebSockets", "Python", "Django", "Flask", "FastAPI", "Pandas", "NumPy",
  "scikit-learn", "TensorFlow", "PyTorch", "Keras", "OpenCV", "NLP", "Machine Learning", "Deep Learning",
  "Computer Vision", "LLM", "LangChain", "Data Analysis", "Data Visualization", "Power BI", "Tableau",
  "Excel", "Java", "Spring Boot", "Spring", "Hibernate", "Kotlin", "Android", "Swift", "iOS", "Flutter",
  "Dart", "React Native", "C++", "C#", ".NET", "ASP.NET", "Go", "Golang", "Rust", "Ruby", "Rails", "PHP",
  "Laravel", "Scala", "R", "MATLAB", "SQL", "MySQL", "PostgreSQL", "SQLite", "MongoDB", "Redis",
  "Firebase", "Supabase", "Oracle", "DynamoDB", "Cassandra", "Elasticsearch", "Kafka", "RabbitMQ",
  "Spark", "Hadoop", "Airflow", "Snowflake", "BigQuery", "AWS", "Azure", "GCP", "Docker", "Kubernetes",
  "Terraform", "Jenkins", "GitHub Actions", "CI/CD", "Linux", "Bash", "Git", "Jira", "Figma", "Jest",
  "Cypress", "Playwright", "Selenium", "Unit Testing", "Testing", "Microservices", "System Design",
  "Data Structures", "Algorithms", "OOP", "DBMS", "Operating Systems", "Computer Networks",
  "Accessibility", "Design Systems", "Performance", "Security", "Agile", "Scrum", "SEO", "Salesforce",
  "SAP", "AutoCAD", "SolidWorks", "Embedded C", "Arduino", "Raspberry Pi", "IoT", "Blockchain",
  "Solidity", "Unity", "PDF generation",
  "Photoshop", "Illustrator", "InDesign", "Canva", "Adobe XD", "After Effects", "Premiere Pro", "Lightroom",
  "Sketch", "Blender", "Typography", "Branding", "UI Design", "UX Design", "Prototyping", "Wireframing",
];

const HEADINGS = {
  summary: /^(professional\s+)?(summary|profile|objective|about( me)?|career objective):?\s*$/i,
  experience: /^(work\s+|professional\s+)?(experience|employment( history)?|work history|internships?):?\s*$/i,
  projects: /^(academic\s+|personal\s+|key\s+|my\s+|selected\s+|notable\s+|major\s+|side\s+)?(projects?|work|portfolio|case studies|work samples)( (&|and) \w+)?:?\s*$/i,
  skills: /^(technical\s+|key\s+|core\s+)?(skills|competencies|technologies|tech stack|tools)( & tools| and tools)?:?\s*$/i,
  education: /^education|academic (details|qualifications?)?:?\s*$/i,
  achievements: /^(achievements|awards|accomplishments|honou?rs|certifications?|certificates|extra[- ]?curricular.*|positions? of responsibility|leadership|activities|volunteering):?\s*$/i,
};

const ROLE_WORDS =
  /\b(intern|engineer|developer|analyst|manager|lead|consultant|designer|associate|assistant|scientist|architect|specialist|coordinator|contributor|trainee|fellow|volunteer|head|president|member|officer|executive|administrator|tester|researcher)\b/i;
const DATE = /\b((jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s*\d{2,4}|\d{1,2}\/\d{4}|(19|20)\d{2})\b/i;
const ACTION =
  /^(built|led|designed|developed|created|implemented|improved|reduced|increased|cut|launched|shipped|automated|optimi[sz]ed|migrated|maintained|managed|organi[sz]ed|wrote|analy[sz]ed|deployed|integrated|refactored|mentored|coordinated|researched|trained|achieved|won|delivered|collaborated|owned|established|streamlined)\b/i;

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function clean(line) {
  return line.replace(/^[\s•●▪◦■\-*–·>]+/, "").replace(/\s+/g, " ").trim();
}

function splitSections(text) {
  const lines = text.split("\n").map(clean);
  const sections = { header: [] };
  let current = "header";
  for (const line of lines) {
    if (!line) continue;
    const bare = line.replace(/[:|]+$/, "").trim();
    const key = Object.keys(HEADINGS).find((k) => HEADINGS[k].test(bare));
    if (key) {
      current = key;
      sections[key] = sections[key] || [];
      continue;
    }
    (sections[current] = sections[current] || []).push(line);
  }
  return sections;
}

function findSkills(text) {
  const found = [];
  for (const skill of TECH) {
    const re = new RegExp(`(^|[^A-Za-z0-9+#.])${escapeRe(skill)}(?![A-Za-z0-9+#])`, skill.length <= 2 ? "" : "i");
    if (re.test(text)) found.push(skill);
  }
  // Drop generic duplicates when a more specific one exists.
  return found.filter(
    (s) =>
      !(s === "REST" && found.includes("REST APIs")) &&
      !(s === "CSS" && found.includes("Tailwind CSS") && !/(^|[^a-z])CSS/i.test(text.replace(/tailwind\s+css/gi, ""))) &&
      !(s === "Spring" && found.includes("Spring Boot")) &&
      !(s === "Go" && found.includes("Golang")) &&
      !(s === "Testing" && found.includes("Unit Testing"))
  );
}

function titleOf(line) {
  return line.split(/\s[—–|-]\s|\s\|\s|:\s/)[0].replace(/\(.*?\)/g, "").trim();
}

export function analyzeResume(text = "") {
  const sections = splitSections(text);
  const all = text.split("\n").map(clean).filter(Boolean);

  // Roles: lines with a role word and (a date or a separator), from experience first.
  const roleSource = sections.experience?.length ? sections.experience : all;
  const roles = [];
  for (const line of roleSource) {
    if (line.length > 140 || ACTION.test(line)) continue;
    if (ROLE_WORDS.test(line) && (DATE.test(line) || /\s[—–|-]\s|,| at /.test(line))) {
      const parts = line.replace(/\(.*?\)/g, "").split(/\s[—–|]\s|\s-\s|\s\|\s| at |,\s+/i);
      const title = parts[0].trim();
      const org = (parts[1] || "").split(/,|\d/)[0].trim();
      if (title.length > 2 && !roles.some((r) => r.title === title && r.org === org)) {
        roles.push({ title, org, line });
      }
    }
  }

  // Projects: short title lines in the projects section.
  const projects = [];
  for (const line of sections.projects || []) {
    if (ACTION.test(line) || line.length > 110) continue;
    const name = titleOf(line);
    if (name.length < 3 || name.split(" ").length > 8 || /^(tech|stack|tools|link)/i.test(name)) continue;
    const tech = line.includes("—") || line.includes("|") || line.includes(":") ? line.slice(name.length).replace(/^[\s—–|:-]+/, "") : "";
    if (!projects.some((p) => p.name === name)) projects.push({ name, tech, line });
  }

  // No projects section means no project questions. (Guessing from random short lines produced
  // "projects" like the candidate's name, website and job titles.)

  // Achievements: sentences starting with an action verb, or with a number.
  const achievements = [];
  for (const line of all) {
    if (line.length < 25 || line.length > 260) continue;
    if (ACTION.test(line) || /\d+\s?(%|x|\+|k\b|users|hours|days|ms|seconds|lakh|crore|people|students)/i.test(line)) {
      achievements.push(line.replace(/\.$/, ""));
    }
  }
  // Also split paragraphs under experience/projects into sentences.
  for (const line of [...(sections.experience || []), ...(sections.projects || [])]) {
    for (const sentence of line.split(/(?<=\.)\s+/)) {
      const s = sentence.replace(/\.$/, "").trim();
      if (s.length > 30 && ACTION.test(s) && !achievements.includes(s)) achievements.push(s);
    }
  }

  const DATES_G = new RegExp(DATE.source, "gi");
  const metrics = achievements.filter((a) => /\d/.test(a.replace(DATES_G, "")));
  const education = (sections.education || [])[0] || "";
  const name = (sections.header || [])[0] || "";
  const summary = (sections.summary || []).join(" ");
  const extras = (sections.achievements || []).filter((l) => l.length > 12).slice(0, 6);

  return {
    name,
    summary,
    skills: findSkills(text),
    roles: roles.slice(0, 6),
    projects: projects.slice(0, 6),
    achievements: achievements.slice(0, 12),
    metrics: metrics.slice(0, 6),
    education,
    extras,
    wordCount: text.split(/\s+/).filter(Boolean).length,
  };
}

/* ------------------------------------------------------------------ */
/* Local (no-AI) generator                                             */
/* ------------------------------------------------------------------ */

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function short(s, n = 90) {
  return s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, "")}…` : s;
}

function roleLabel(r) {
  return r.org ? `${r.title} at ${r.org}` : r.title;
}

export const CATEGORIES = ["Project", "Experience", "Technical", "Behavioural", "Role fit"];

function buildPool(profile, job, level) {
  const pool = [];
  const add = (category, q, a, point) => pool.push({ category, q, a, point });
  const jobRole = job?.role || "this role";
  const company = job?.company || "our company";
  const jobSkills = job?.text ? findSkills(job.text) : [];
  const overlap = jobSkills.filter((s) => profile.skills.includes(s));
  const gaps = jobSkills.filter((s) => !profile.skills.includes(s));

  // Projects
  for (const p of profile.projects) {
    const stack = p.tech ? ` (${short(p.tech, 60)})` : "";
    add("Project", `Walk me through ${p.name}${stack}. What problem did it solve, and what was your part?`,
      `Open with the user and the problem behind ${p.name}. Then cover the design you chose${p.tech ? `, why ${short(p.tech, 50)} fit` : ""}, the hardest part you built yourself, and what you would measure to know it works.`,
      "Problem → your decisions → result. Say “I”, not “we”.");
    add("Project", `What was the hardest technical bug or decision in ${p.name}, and how did you resolve it?`,
      `Pick one concrete issue from ${p.name}. Describe the symptom, how you narrowed it down, the fix, and what you changed so it would not happen again.`,
      "One specific story beats a list of features.");
    add("Project", `If you rebuilt ${p.name} today, what would you change and why?`,
      `Name one or two real limits of the current version (scale, testing, structure, UX) and the trade-off you accepted at the time. Show you learned something, not that it was bad.`,
      "Honest trade-offs show maturity.");
    add("Project", `How did you test ${p.name}, and how did you know it was working for users?`,
      `Explain what you tested (manual, unit, integration), any feedback you got from real users, and one thing that changed because of that feedback.`,
      "Mention evidence, not just effort.");
  }

  // Experience
  for (const r of profile.roles) {
    add("Experience", `As ${roleLabel(r)}, what were you responsible for day to day?`,
      `Describe the team, what you owned, the tools you used, and one result you can point to from that period.`,
      "Scope → ownership → outcome.");
    add("Experience", `Tell me about something you delivered as ${roleLabel(r)} that you are proud of.`,
      `Use STAR: the situation at ${r.org || "that role"}, your task, the specific actions you took, and the measurable or visible result.`,
      "Quantify the result if your resume does.");
    add("Experience", `What did you learn in your time as ${roleLabel(r)} that you would bring to ${company}?`,
      `Link one skill or habit from that role directly to the ${jobRole} job description.`,
      "Connect the past role to this one.");
  }

  // Achievement and metric lines
  for (const line of profile.metrics) {
    add("Experience", `Your resume says: “${short(line, 120)}”. How did you measure that, and what was your exact contribution?`,
      `Explain the baseline, how the number was measured, what you personally did, and anything that helped beyond your work. Be ready to defend the figure.`,
      "Interviewers always probe numbers on a resume.");
  }
  for (const line of profile.achievements.filter((a) => !profile.metrics.includes(a))) {
    add("Experience", `Tell me more about this line on your resume: “${short(line, 120)}”.`,
      `Give the context, why it was needed, how you did it, and what changed afterwards.`,
      "Every resume line should have a 60-second story.");
  }

  // Technical, per skill
  const skillQs = {
    React: ["How do you decide where state should live in a React app?", "Explain how React re-renders and how you would find and fix an unnecessary re-render."],
    TypeScript: ["What does TypeScript catch for you that JavaScript does not? Give an example from your own code.", "When would you use a generic or a union type in TypeScript?"],
    JavaScript: ["Explain closures and the event loop with an example you have run into.", "What is the difference between == and ===, and between let, const and var?"],
    "Next.js": ["When do you choose server rendering, static generation, or client rendering in Next.js?"],
    "Node.js": ["How does Node.js handle many concurrent requests on a single thread?"],
    Python: ["How do you structure a Python project so it stays testable?", "Explain lists vs tuples vs sets, and when you use generators."],
    FastAPI: ["How does FastAPI use type hints for validation, and how did you structure your endpoints?"],
    Django: ["Explain Django's request flow from URL to response, and how the ORM avoids N+1 queries."],
    Flask: ["How would you structure a Flask app that is growing beyond one file?"],
    Java: ["Explain the difference between an interface and an abstract class in Java.", "How does garbage collection work in Java, at a high level?"],
    "Spring Boot": ["How does dependency injection work in Spring Boot, and why is it useful?"],
    "C++": ["Explain RAII and smart pointers in C++.", "What is the difference between a pointer and a reference?"],
    SQL: ["Write or explain a query to find the second-highest value in a table.", "When would you add an index, and what does it cost?"],
    MySQL: ["How would you diagnose a slow MySQL query?"],
    PostgreSQL: ["What are transactions and isolation levels, and when do they matter?"],
    SQLite: ["Why did you pick SQLite, and when would you move to a server database?"],
    MongoDB: ["When would you choose MongoDB over a relational database, and what do you give up?"],
    "REST APIs": ["How do you design a clean REST API? Cover naming, status codes, and versioning."],
    REST: ["How do you design a clean REST API? Cover naming, status codes, and versioning."],
    GraphQL: ["What problems does GraphQL solve compared to REST, and what new ones does it create?"],
    Git: ["Explain your Git workflow. How do you handle a merge conflict?", "What is the difference between merge and rebase?"],
    Docker: ["What is the difference between a Docker image and a container? How did you use Docker?"],
    Kubernetes: ["Explain pods, deployments, and services in Kubernetes."],
    AWS: ["Which AWS services have you used, and how did you keep costs and access under control?"],
    "Machine Learning": ["How do you detect and handle overfitting?", "Walk me through how you would evaluate a classification model."],
    "Deep Learning": ["Explain how backpropagation works in simple terms."],
    "Data Analysis": ["Walk me through how you clean a messy dataset before analysing it."],
    Pandas: ["How would you handle missing values and duplicates in a Pandas DataFrame?"],
    "Data Structures": ["Which data structure would you use for an LRU cache, and why?"],
    Algorithms: ["Explain the time complexity of an algorithm you wrote recently."],
    OOP: ["Explain the four pillars of OOP with examples from your own code."],
    DBMS: ["Explain normalization and when you might denormalize."],
    "Operating Systems": ["What is the difference between a process and a thread? What is a deadlock?"],
    "Computer Networks": ["What happens when you type a URL into the browser and press Enter?"],
    "Tailwind CSS": ["What are the trade-offs of utility-first CSS like Tailwind?"],
    CSS: ["Explain the CSS box model and how you choose between flexbox and grid."],
    HTML: ["What makes HTML semantic, and why does it matter?"],
    Accessibility: ["How do you make a web interface accessible to keyboard and screen-reader users?"],
    Testing: ["What do you unit test, what do you integration test, and what do you leave out?"],
    "Unit Testing": ["How do you write a good unit test, and how do you handle dependencies?"],
    Performance: ["How would you find and fix a slow page or endpoint?"],
    "System Design": ["Design a URL shortener. Start with requirements, then data model and scaling."],
    Linux: ["Which Linux commands do you use most to debug a problem on a server?"],
    "CI/CD": ["Describe a CI/CD pipeline you have set up or used. What does each stage protect against?"],
    Figma: ["How do you work with designers when a design is hard to build?"],
  };
  for (const skill of profile.skills) {
    const qs = skillQs[skill] || [
      `How have you used ${skill} in your own work? Give a concrete example from your resume.`,
      `What is one thing about ${skill} that took you a while to understand, and how did it click?`,
    ];
    const where =
      profile.projects.find((p) => p.line.toLowerCase().includes(skill.toLowerCase())) ||
      profile.roles.find((r) => r.line.toLowerCase().includes(skill.toLowerCase()));
    for (const q of qs) {
      add("Technical", q,
        `Answer the concept briefly, then ground it in your own work${where ? ` — ${where.name || roleLabel(where)} is the natural example` : ""}. Finish with a trade-off or a mistake you learned from.`,
        `${skill} is on your resume, so expect follow-ups.`);
    }
  }

  // Role fit with the job description
  for (const s of overlap.slice(0, 4)) {
    add("Role fit", `The ${jobRole} role at ${company} relies on ${s}. What is the most complex thing you have built with it?`,
      `Choose the strongest example on your resume that uses ${s}, explain its scope, and connect it to what the job description asks for.`,
      "Match their words to your evidence.");
  }
  for (const s of gaps.slice(0, 3)) {
    add("Role fit", `This role uses ${s}, which is not on your resume. How would you get productive with it?`,
      `Be honest that you have not used ${s} in production. Name the closest skill you do have, how you learn new tools (docs, small project, pairing), and a realistic timeline.`,
      "Never claim a skill you do not have.");
  }
  add("Role fit", `Why do you want to work as a ${jobRole} at ${company}?`,
    `Mention one thing specific to ${company} (product, users, engineering culture), one thing in the role that matches your experience, and what you want to learn there.`,
    "Specific beats flattering.");
  add("Role fit", `Looking at your resume, which experience makes you most ready for ${jobRole}?`,
    `Pick one role or project and map it to two or three requirements from the job description.`,
    "Lead with your single best piece of evidence.");
  add("Role fit", "Where do you see yourself in the next two to three years?",
    `Tie your growth to skills the ${jobRole} role builds. Keep it realistic and connected to this job.`,
    "Show ambition that fits the role.");

  // Behavioural (always relevant)
  const anyStory = profile.projects[0]?.name || (profile.roles[0] && roleLabel(profile.roles[0])) || "a recent project";
  const behaviour = [
    ["Tell me about yourself.", `Two minutes: who you are now${profile.education ? ` (${short(profile.education, 60)})` : ""}, your strongest experience (${anyStory}), and why this role is the next step.`, "Present → past → future."],
    ["Tell me about a time you had a disagreement with a teammate. How did you handle it?", "Describe the disagreement neutrally, how you listened and used facts, and how it ended. Show what you learned.", "Do not blame the other person."],
    ["Describe a time you missed a deadline or made a mistake.", `Pick a real but recoverable mistake (for example from ${anyStory}). Own it, explain the fix, and what you changed afterwards.`, "Ownership + learning."],
    ["How do you prioritise when you have several tasks due at once?", "Explain how you judge impact and urgency, how you communicate trade-offs, and give one real example.", "Show a method, then an example."],
    ["Tell me about a time you learned a new technology quickly.", `Use a skill from your resume (${profile.skills.slice(0, 3).join(", ") || "a recent tool"}). Explain how you learned it and what you shipped with it.`, "Learning speed matters for early-career roles."],
    ["Tell me about a time you took ownership of something outside your responsibilities.", "Describe what you noticed, why you stepped in, what you did, and the result.", "Initiative with a clear outcome."],
    ["What is your biggest weakness?", "Name a real, non-critical weakness, give an example, and describe what you are actively doing about it.", "Real weakness + active fix."],
    ["Tell me about a time you received critical feedback.", "Say what the feedback was, how you reacted, and what you changed because of it.", "Show you are coachable."],
    ["Describe a situation where requirements were unclear. What did you do?", "Explain the questions you asked, the assumptions you wrote down, and how you checked them early.", "Clarify before building."],
  ];
  for (const [q, a, point] of behaviour) add("Behavioural", q, a, point);
  const byLevel = {
    Student: [
      ["Which subject or course has been most useful for your projects, and why?", "Name the course, one concept from it, and exactly where you used it in a project on your resume.", "Connect theory to something you built."],
      ["How do you learn something that is not taught in your classes?", "Give a real example: what you wanted to learn, the resources you used, and what you built with it.", "Self-learning is the key signal for students."],
      ["Tell me about a group project. What was your part?", "Describe the team, the split of work, what you owned, and how you handled someone who was not contributing.", "Be clear about what *you* did."],
    ],
    Fresher: [
      ["What did your internship or final-year project teach you about working on real software?", `Compare college work with real work (for example ${anyStory}): code reviews, deadlines, users. Give one concrete lesson.`, "Show you understand professional work."],
      ["Why should we hire a fresher like you over someone with experience?", "Mention how fast you learn, one strong project, and your fit with this role. Do not criticise experienced people.", "Confidence without arrogance."],
      ["What do you expect from your first 90 days here?", `Talk about learning the codebase, shipping a small fix early, and asking good questions as a ${jobRole}.`, "Realistic and eager."],
    ],
    Experienced: [
      ["Tell me about a technical decision you made that affected the whole team.", "Explain the options, how you decided, how you got buy-in, and how it turned out — including what you would change.", "Show judgement and influence."],
      ["How have you mentored or helped a junior teammate?", "Give one specific person and situation, what you did, and how they improved.", "Leadership without the title."],
      ["Describe a production incident you handled. What did you change afterwards?", "Cover detection, the fix under pressure, communication, and the follow-up so it would not happen again.", "Calm under pressure + prevention."],
      ["How do you balance shipping quickly with keeping code quality high?", "Give your rule of thumb and a real example where you chose one over the other and why.", "Trade-offs, not absolutes."],
    ],
  };
  for (const [q, a, point] of byLevel[level] || byLevel.Fresher) add("Behavioural", q, a, point);

  for (const line of profile.extras.slice(0, 3)) {
    add("Behavioural", `You list “${short(line, 100)}”. What did that teach you about working with people?`,
      "Explain your role, one challenge involving other people, and a skill that carries into a job.", "Extracurriculars are evidence of soft skills.");
  }

  // Unique by question text.
  const seen = new Set();
  return pool.filter((item) => (seen.has(item.q) ? false : seen.add(item.q)));
}

export function localQuestions(text, job, { count = 10, exclude = [], categories = CATEGORIES, level } = {}) {
  const profile = analyzeResume(text);
  const excluded = new Set(exclude);
  let pool = buildPool(profile, job, level).filter((i) => categories.includes(i.category));
  let fresh = pool.filter((i) => !excluded.has(i.q));
  if (fresh.length < Math.min(count, pool.length)) fresh = pool; // all used: start over
  // Round-robin across categories so every set is balanced.
  const byCat = {};
  for (const item of shuffle(fresh)) (byCat[item.category] = byCat[item.category] || []).push(item);
  const order = shuffle(Object.keys(byCat));
  const out = [];
  while (out.length < count && order.some((c) => byCat[c].length)) {
    for (const c of order) {
      if (out.length >= count) break;
      const next = byCat[c].shift();
      if (next) out.push(next);
    }
  }
  // Start with an opener if one was selected.
  const opener = out.findIndex((i) => i.q === "Tell me about yourself.");
  if (opener > 0) out.unshift(out.splice(opener, 1)[0]);
  return { questions: out, profile };
}

/* ------------------------------------------------------------------ */
/* AI generator                                                        */
/* ------------------------------------------------------------------ */

export const DEFAULT_MODELS = {
  ollama: "llama3.1",
  openai: "gpt-4o-mini",
  anthropic: "claude-sonnet-5-5",
  gemini: "gemini-3.1-flash-lite", // fastest: ~5s for 10 questions (3.5-flash took ~45s)
  groq: "llama-3.3-70b-versatile",
};

function buildPrompt(text, job, { count, exclude, categories, language, level }) {
  return `You are an experienced technical interviewer. Write ${count} interview questions for the candidate below.

Candidate level: ${level || "Fresher"}. Pitch the difficulty to this level (Student: projects, coursework, fundamentals; Fresher: projects, internships, fundamentals; Experienced: ownership, impact, system design, leading others).

Rules:
- Every question must be grounded in THIS resume: name their actual projects, roles, tools and achievements. Use the job description to choose what to focus on.
- Mix these categories: ${categories.join(", ")}.
- For each question give "a": a short model answer or answer outline built ONLY from facts in the resume (never invent employers, tools or numbers), and "point": a one-line interviewer tip.
- Do not repeat any of these earlier questions: ${exclude.length ? exclude.slice(-40).map((q) => `"${q}"`).join("; ") : "none"}.
- Write in ${language || "English"}.
- Reply with JSON only, exactly: {"questions":[{"category":"...","q":"...","a":"...","point":"..."}]}

Job: ${job?.role || "Not given"} at ${job?.company || "Not given"}
Job description:
${(job?.text || "Not given").slice(0, 3000)}

Resume:
${text.slice(0, 12000)}`;
}

function parseJson(raw) {
  const body = raw.replace(/```(json)?/g, "");
  const start = body.search(/[[{]/);
  const end = Math.max(body.lastIndexOf("}"), body.lastIndexOf("]"));
  if (start < 0 || end < start) throw new Error("The model did not return JSON.");
  const data = JSON.parse(body.slice(start, end + 1));
  const list = Array.isArray(data) ? data : data.questions;
  if (!Array.isArray(list) || !list.length) throw new Error("The model returned no questions.");
  return list
    .filter((i) => i && (i.q || i.question))
    .map((i) => ({
      category: i.category || "General",
      q: String(i.q || i.question).trim(),
      a: String(i.a || i.answer || "").trim(),
      point: String(i.point || i.tip || "").trim(),
    }));
}

// The key for a provider: the one saved in Settings, or (Gemini only) the VITE_GEMINI_API_KEY in .env.
export function keyFor(settings) {
  const { provider } = settings;
  return settings.apiKeys?.[provider]?.trim() || (provider === "gemini" ? import.meta.env.VITE_GEMINI_API_KEY || "" : "");
}

export function aiReady(settings) {
  return settings.provider === "ollama" || Boolean(keyFor(settings));
}

// Tiny real request used by the Settings "Test connection" button. Returns { seconds, model }.
export async function testConnection(settings) {
  const started = Date.now();
  let model = "";
  const sample = ["Test Candidate", "Projects", "Demo App — React, Node.js", "Built a small demo app."].join("\n");
  await aiQuestions(sample, { role: "Developer", company: "Test" }, settings, {
    count: 1, exclude: [], categories: ["Project"], language: "English", level: "Fresher", onModel: (m) => { model = m; },
  });
  return { seconds: (Date.now() - started) / 1000, model };
}

export async function aiQuestions(text, job, settings, opts) {
  const { provider } = settings;
  const model = settings.model || DEFAULT_MODELS[provider];
  const key = keyFor(settings);
  if (provider !== "ollama" && !key) throw new Error("No API key for " + provider + ". Add one in Settings.");
  const prompt = buildPrompt(text, job, opts);
  let res;
  let raw;
  let used = model; // the model that actually answered (Gemini may fall back to another)

  if (provider === "ollama") {
    const base = (settings.ollamaUrl || "http://localhost:11434").replace(/\/$/, "");
    res = await fetch(`${base}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, stream: false, format: "json", messages: [{ role: "user", content: prompt }] }),
    });
    if (!res.ok) throw new Error(`Ollama: ${res.status} ${await res.text()}`);
    raw = (await res.json()).message?.content;
  } else if (provider === "openai" || provider === "groq") {
    const url = provider === "openai" ? "https://api.openai.com/v1/chat/completions" : "https://api.groq.com/openai/v1/chat/completions";
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, temperature: 0.9, response_format: { type: "json_object" }, messages: [{ role: "user", content: prompt }] }),
    });
    if (!res.ok) throw new Error(`${provider}: ${res.status} ${await res.text()}`);
    raw = (await res.json()).choices?.[0]?.message?.content;
  } else if (provider === "anthropic") {
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({ model, max_tokens: 4096, messages: [{ role: "user", content: prompt }] }),
    });
    if (!res.ok) throw new Error(`Anthropic: ${res.status} ${await res.text()}`);
    raw = (await res.json()).content?.map((b) => b.text || "").join("");
  } else if (provider === "gemini") {
    // Gemini returns 503 ("high demand") / 429 often, so retry, then fall back to a second model.
    const models = [...new Set([model, "gemini-3.5-flash-lite", "gemini-3.5-flash"])];
    let lastError;
    for (const [i, m] of models.entries()) {
      console.debug("[ai] trying", m);
      for (let attempt = 0; attempt < 2 && !raw; attempt += 1) {
        try {
          res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(key)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              signal: AbortSignal.timeout(i === 0 ? 15000 : 30000), // a stuck model moves on to the next one
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                // Minimal thinking: question writing does not need reasoning, and thinking is slow.
                generationConfig: { temperature: 0.9, responseMimeType: "application/json", thinkingConfig: { thinkingLevel: "minimal" } },
              }),
            }
          );
        } catch (err) {
          lastError = new Error(`Gemini ${m}: ${err.name === "TimeoutError" ? `no answer in ${i === 0 ? 15 : 30}s` : err.message}`);
          break; // timed out or network error: next model
        }
        if (res.ok) {
          raw = (await res.json()).candidates?.[0]?.content?.parts?.map((p) => p.text).join("");
          used = m;
          break;
        }
        lastError = new Error(`Gemini ${m}: ${res.status} ${(await res.text()).slice(0, 200)}`);
        if ([400, 401, 403].includes(res.status)) throw new Error(`Gemini rejected the API key or this account has no access (HTTP ${res.status}). Check the key in Settings.`); // bad key / no access: other models will not help
        if (![429, 500, 503].includes(res.status)) break; // e.g. 404 unknown model: try the next model
        await new Promise((r) => setTimeout(r, 1000));
      }
      if (raw) break;
    }
    if (!raw) throw lastError || new Error("Gemini returned nothing.");
  } else {
    throw new Error(`Unknown provider ${provider}`);
  }
  opts.onModel?.(used);
  return parseJson(raw || "").slice(0, opts.count);
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */

function slug(s) {
  return (s || "interview").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function escapeHtml(s) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

export function exportQuestions(format, { questions, job, source, candidate }) {
  const title = `Interview questions — ${job?.role || "Role"}${job?.company ? ` at ${job.company}` : ""}`;
  const date = new Date().toLocaleString();
  let body;
  let type;
  let ext;

  if (format === "md") {
    body = [`# ${title}`, "", `*${candidate ? `${candidate} · ` : ""}Source: ${source} · ${date}*`, "",
      ...questions.flatMap((item, i) => [
        `## ${i + 1}. ${item.q}`, "", `**Category:** ${item.category}`, "", item.a ? `**Answer:** ${item.a}` : "",
        "", item.point ? `> Tip: ${item.point}` : "", "",
      ])].join("\n");
    type = "text/markdown";
    ext = "md";
  } else if (format === "doc") {
    body = `<html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title></head>
<body style="font-family:Calibri,Arial,sans-serif;line-height:1.45">
<h1>${escapeHtml(title)}</h1><p><i>${escapeHtml(`${candidate ? `${candidate} · ` : ""}Source: ${source} · ${date}`)}</i></p>
${questions.map((item, i) => `<h3>${i + 1}. ${escapeHtml(item.q)}</h3>
<p><b>Category:</b> ${escapeHtml(item.category)}</p>
${item.a ? `<p><b>Answer:</b> ${escapeHtml(item.a)}</p>` : ""}
${item.point ? `<p style="color:#0e6b62"><b>Tip:</b> ${escapeHtml(item.point)}</p>` : ""}`).join("\n")}
</body></html>`;
    type = "application/msword";
    ext = "doc";
  } else {
    body = [title, `${candidate ? `${candidate} · ` : ""}Source: ${source} · ${date}`, "=".repeat(60), "",
      ...questions.flatMap((item, i) => [
        `${i + 1}. [${item.category}] ${item.q}`, item.a ? `   Answer: ${item.a}` : "", item.point ? `   Tip: ${item.point}` : "", "",
      ])].join("\n");
    type = "text/plain";
    ext = "txt";
  }

  const blob = new Blob([body], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug(`interview-${job?.role || ""}-${job?.company || ""}`)}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
