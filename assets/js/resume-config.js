const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
try {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
} catch (e) {}

const TECH =
  "html css javascript typescript react vue angular node php laravel codeigniter python java c# c++ sql mysql postgresql mongodb sqlite git github gitlab rest api json xml bootstrap tailwind wordpress docker linux aws azure firebase figma jquery ajax xampp flask django express swift kotlin flutter excel iot ocr rfid arduino agile scrum testing debugging seo ui ux oop mvc ci cd devops networking cybersecurity".split(
    " ",
  );
const SYN = {
  js: "javascript",
  ts: "typescript",
  "node.js": "node",
  nodejs: "node",
  reactjs: "react",
  vuejs: "vue",
  apis: "api",
  postgres: "postgresql",
  html5: "html",
  css3: "css",
  mysqli: "mysql",
  golang: "go",
};
const STOP = new Set(
  "the and for with you your our will are have from that this their they who what all can more about able work working team experience years year skills ability strong must including related role job position company candidate responsibilities requirements preferred required knowledge etc looking join part time full opportunity business using use new good well".split(
    " ",
  ),
);
const V =
  "built developed designed implemented created managed led collaborated contributed improved optimized integrated deployed tested analyzed maintained configured automated delivered coordinated supported trained resolved reduced increased launched wrote engineered migrated documented assisted organized presented achieved established executed handled operated processed monitored secured streamlined programmed customized installed upgraded diagnosed facilitated mentored ran".split(
    " ",
  );
const GEN = [
  "passionate",
  "motivated",
  "hard-working",
  "hardworking",
  "team player",
  "highly adaptable",
  "fast learner",
  "detail-oriented",
  "dynamic",
  "results-driven",
  "enthusiastic",
  "innovative",
  "organized",
];
const WEAK =
  /\b(responsible for|duties (?:included|include)|worked on|helped (?:with|to)|tasked with|in charge of|various)\b/gi;
const SEC = {
  summary: ["summary", "profile", "objective", "about me"],
  experience: [
    "experience",
    "employment",
    "work history",
    "internship",
    "immersion",
  ],
  education: ["education", "academic"],
  skills: ["skills", "expertise", "technologies", "competencies", "tech stack"],
  projects: ["projects", "portfolio"],
  certs: ["certification", "certificate", "training", "seminar"],
  languages: ["languages"],
};
const STD = [
  "summary",
  "professional summary",
  "profile",
  "work experience",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
];
const BUL = /^[•▪●◦·‣\-–*]\s*/;
const tok = (s) =>
  (s.toLowerCase().match(/[a-z0-9+#.]+/g) || [])
    .map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter(Boolean)
    .map((t) => SYN[t] || t);



const col = (s) =>
  s >= 80 ? "var(--ok)" : s >= 60 ? "var(--mid)" : "var(--bad)";
const lab = (s) => (s >= 80 ? "Strong" : s >= 60 ? "Fair" : "Needs work");
const sevc = {
  Critical: "var(--bad)",
  Important: "var(--mid)",
  Minor: "var(--mut)",
};
const CATS = [
  [
    "fmt",
    "Format and structure",
    "Can a system open and read your file, and can people reach you? This covers readable text, layout, length, and contact details.",
  ],
  [
    "sec",
    "Section organization",
    "ATS software sorts your resume into standard sections. This checks that the ones recruiters expect are present, clearly named, and filled in.",
  ],
  [
    "con",
    "Content quality",
    "This is what recruiters actually read: what you did, the impact it had, and how clearly your skills and summary say it.",
  ],
  [
    "tech",
    "Technical elements",
    "Small consistency details such as dates, symbols, spelling, and contact formats. They are quick to fix and make the resume look careful.",
  ],
];
const DET = [
  [
    /Almost no readable text/,
    "ATS software reads text, not pictures. If your resume was saved from a scan, or from a design tool that turns text into images, the system sees a blank page and your application can be dropped before anyone reads it. Export a text-based PDF or a DOCX, then try selecting the text with your mouse. If you can select it, an ATS can read it.",
  ],
  [
    /pages long/,
    "Recruiters spend only seconds on a first pass. Past two pages, your strongest points get buried. Cut older or less relevant items and keep the best proof for the role on page one.",
  ],
  [
    /columns or tables/,
    "Many ATS read a page line by line from left to right. In a two-column or table layout, text from both columns can get mixed together, so a job title may end up attached to the wrong dates or heading. A single column with each heading above its content is read in the order you wrote it.",
  ],
  [
    /No email/,
    "A recruiter or ATS needs a way to reach you, and parsers often skip headers and footers. Put your email in the main body at the top, as plain text.",
  ],
  [
    /No phone/,
    "Many recruiters call or text first. Put a phone number next to your email in the main body, not in a header or footer.",
  ],
  [
    /No portfolio/,
    "Add a link to your portfolio to demonstrate your work and projects. If you write code, include your GitHub profile to showcase your code and open-source contributions. A recruiter can then check your work in one click instead of taking your word for it.",
  ],
  [
    /No Experience or Projects/,
    "Recruiters look for proof that you have done the work. If you have little paid experience, use internships, school projects, and personal builds. A section that shows what you built and how says far more than an empty space.",
  ],
  [
    /No Education/,
    "Many roles filter on degree or field of study, and the parser looks for this section by name. Add your degree, school, and years.",
  ],
  [
    /No Skills/,
    "Your skills section should give a snapshot of what you actually bring to the table. Aim for at least 5 relevant, role-specific skills to show you are ready to contribute from day one. Recruiters also search their database by these exact keywords.",
  ],
  [
    /No summary/,
    "A strong 2 to 3 line summary helps recruiters instantly understand who you are. Mention your role, how long you have been doing it (or studying it), and what you are best at. It is not about buzzwords; it is about giving them a reason to keep reading.",
  ],
  [
    /No Projects/,
    "Projects are proof, and for students and early-career applicants they carry almost the same weight as jobs. For each one, name it, list the tools used, say what it does, and add a result or a link.",
  ],
  [
    /headings are less common/,
    "Parsers match headings against a list of familiar names. A creative or unusual heading can leave that section unrecognized, so its content may be ignored. Plain names are safest.",
  ],
  [
    /achievement bullet/,
    "Your work experience needs more than job titles and dates. What did you actually do? What impact did you have? Use bullet points to show tasks, and back them up with results. Without this, your resume reads like a placeholder, not a pitch.",
  ],
  [
    /bullets in total/,
    "More detail gives recruiters and keyword searches more to work with. For each role or project, show the task, the tools you used, and what came out of it.",
  ],
  [
    /action verb/,
    "Bullets that open with a strong verb (Built, Designed, Reduced) read as things you did. Openings like “Responsible for” or a noun hide your part in the work. Rewrite each flagged bullet so its first word is what you did.",
  ],
  [
    /number or measurable result/,
    "Saying you “led a project” is fine, but saying you “led a project that increased retention by 24%” is far better. Numbers give your achievements weight and credibility. Without them, your impact is just guesswork. If you lack exact figures, use honest measures such as users, records, hours saved, or team size.",
  ],
  [
    /very long/,
    "Long bullets are skimmed or skipped. Split them, and keep the action and the result.",
  ],
  [
    /too short/,
    "A very short bullet rarely shows impact. Add what you used and what it achieved.",
  ],
  [
    /Weak phrases/,
    "Phrases like “responsible for” describe a job description, not your results. They use space without proving anything. Swap them for what you did and what changed.",
  ],
  [
    /generic adjectives/,
    "Words like “motivated” and “passionate” are claims anyone can make, and recruiters skim past them. Show it instead with your role, the tools you use, and one concrete result.",
  ],
  [
    /specific skill keywords/,
    "Your skills section should give a snapshot of what you actually bring to the table. Listing only 2 or 3 makes it seem like you are underqualified, or worse, not trying. Aim for at least 5 relevant, role-specific skills, and also use them inside your bullets so they appear in context.",
  ],
  [
    /Mixed date formats/,
    "Switching between “Jan 2021,” “01/21,” and “Present” looks sloppy and distracts from your actual experience. Use a consistent format throughout your resume to keep it clean, professional, and easy to follow.",
  ],
  [
    /current role/,
    "Using “Present” in one place and “Current” in another makes the dates look inconsistent, and some parsers only recognize one of them.",
  ],
  [
    /ends before it starts/,
    "An impossible date range can confuse the parser and makes recruiters doubt the rest of the details. Check the months and years.",
  ],
  [
    /bullet symbols/,
    "Mixed symbols look unpolished and can break list detection. Use one style.",
  ],
  [
    /Repeated words/,
    "Small typos signal carelessness. Read the resume aloud once, or run a spell check.",
  ],
  [
    /phone number looks/,
    "If the digits are wrong or oddly formatted, a recruiter cannot reach you and a parser may not store it. Use a format like 0917 123 4567.",
  ],
];
