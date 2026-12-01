// All site copy lives here. Keep it short: one line beats a paragraph.

export const SITE_URL = "https://arnavbhomia.github.io";

export const profile = {
  name: "Arnav Bhomia",
  role: "Associate Product Manager",
  status: "Open to APM / PM roles",
  email: "aierienie@gmail.com",
  linkedin: "https://www.linkedin.com/in/arnavbhomia",
  github: "https://github.com/ArnavBhomia",
  resume: "Arnav_Bhomia_APM_Resume.pdf",
  location: "New Delhi, India",
  typewriter: ["user experience.", "data-driven insights.", "AI workflows.", "business strategy."],
};

export const sections = [
  { id: "top", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

export const about = {
  lines: ["Engineering taught me how to cross the river.", "Product told me where people need a bridge."],
  blurb:
    "Electrical engineer turned product manager. I find where people lose time, then ship the simplest fix the data can defend.",
  process: ["Discover", "Define", "Ship", "Measure"],
  education: {
    school: "Manipal Institute of Technology",
    degree: "B.Tech, Electrical & Electronics Engineering",
    minor: "Minor in Python Programming",
    place: "Manipal, India",
    years: "2022 – 2026",
  },
  certifications: [
    { name: "Google Data Analytics Professional Certificate", icon: "google.svg", bg: false },
    { name: "SQL (Advanced) Certificate, HackerRank", icon: "hackerrank.svg", bg: false },
    { name: "Become a Solutions Architect (BeSA), AWS Community", icon: "besa.svg", bg: true },
  ],
};

export const experience = {
  company: "Delhivery",
  logo: "delhivery.svg",
  role: "Product Management Intern · MidMile",
  place: "Gurugram, India",
  dates: "Feb – Aug 2026",
  product: "DEFCOM",
  pitch: "Rebuilt an 11-year-old B2B expense platform used by 4,000+ facilities.",
  stats: [
    { prefix: "₹", value: 3.6, decimals: 1, suffix: " Cr", label: "Projected annual savings" },
    { prefix: "", value: 87.5, decimals: 1, suffix: "%", label: "Less user friction" },
    { prefix: "", value: 0, decimals: 0, suffix: " days", label: "Approval wait, down from 7.2" },
    { prefix: "", value: 1062, decimals: 0, suffix: "", label: "Ops hours saved / month" },
  ],
  steps: ["Upload", "AI auto-fill", "Submit"],
  tags: ["AI-powered OCR", "5-layer duplicate check", "Real-time compliance engine", "Auto-approvals", "72% of billing value"],
};

export const projects = [
  {
    title: "Zomato Data Analysis & Predictive Modeling",
    stat: "4 clusters",
    line: "Found what drives ratings across 9,500 restaurants and turned it into a table-booking retention roadmap.",
    tags: ["Python", "Regression", "K-Means"],
    date: "Oct – Nov 2025",
    href: "https://github.com/ArnavBhomia/zomato_data_analysis",
    wide: true,
  },
  {
    title: "Consumer Growth Analytics",
    stat: "2.7×",
    line: "Non-subscribers out-spend subscribers. Turned $233K of revenue data into retention ideas.",
    tags: ["PostgreSQL", "Cohorts", "Power BI"],
    date: "Sep – Oct 2025",
    href: "https://github.com/ArnavBhomia/consumer_growth_analytics",
    wide: false,
  },
  {
    title: "SarpBhasha",
    stat: "7 languages",
    line: "Desktop translator with text-to-speech. Earned my Minor in Python.",
    tags: ["Python", "CustomTkinter"],
    date: "Minor project",
    href: "https://github.com/ArnavBhomia/sarpbhasha",
    wide: false,
  },
];

// x / y are percentages inside the skill field.
export const tools = [
  { name: "Python", src: "python.svg", x: 38, y: 16 },
  { name: "AWS", src: "aws.svg", x: 62, y: 16 },
  { name: "PostgreSQL", src: "postgresql.svg", x: 26, y: 33 },
  { name: "Figma", src: "figma.svg", x: 50, y: 33 },
  { name: "GitHub", src: "github.svg", x: 74, y: 33 },
  { name: "Google Analytics", src: "google-analytics.svg", x: 14, y: 50 },
  { name: "Azure DevOps", src: "azure-azure-devops.svg", x: 38, y: 50 },
  { name: "Lovable", src: "lovable.svg", x: 62, y: 50 },
  { name: "Excel", src: "microsoft-excel.svg", x: 86, y: 50 },
  { name: "Postman", src: "postman.svg", x: 26, y: 67 },
  { name: "Google Colab", src: "colab-google.svg", x: 50, y: 67 },
  { name: "Git", src: "git.svg", x: 74, y: 67 },
  { name: "Gemini", src: "gemini.svg", x: 38, y: 84 },
  { name: "Codespaces", src: "githubcodespaces.svg", x: 62, y: 84 },
];

export const skills = [
  "Product Strategy", "Roadmapping", "PRDs", "User Discovery", "Wireframing", "Agile / Scrum",
  "Stakeholder Management", "Root Cause Analysis", "A/B Testing", "KPI Definition",
  "SQL", "Cohort Analysis", "System Design", "API Specifications", "Amazon Kiro", "AWS QuickSight",
];
