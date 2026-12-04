// Everything the site says lives here. Edit this file, not the components.

export const profile = {
  name: "Arpit Goyal",
  firstName: "Arpit",
  lastName: "Goyal",
  role: "Software Developer",
  location: "Agra, India",
  timezone: "Asia/Kolkata",
  email: "arpitgoyal841@gmail.com",
  resume: "/arpit-goyal-resume.pdf",
  coverLetter: "/arpit-goyal-cover-letter.pdf",
  // Fill these in — links with an empty string are hidden on the site.
  linkedin: "",
  github: "",
};

export const intro =
  "I'm a software developer at HomeLane. For the last two and a half years I've built the screens people use to plan their homes — the forms, the flows, the pages that load before anyone decides to stay. I care about the boring numbers: drop-off, load time, cost per lead. Those are the ones that move.";

// The four colour tiles in the About section.
export const facts = [
  { small: "Based in", big: "Agra" },
  { small: "B.Tech, CSE", big: "Class of '24" },
  { small: "Also builds for", big: "Android" },
  { small: "Side projects", big: "2 live" },
];

export const numbers = [
  {
    value: 75,
    prefix: "₹",
    suffix: "L",
    label: "Ad spend saved",
    note: "By swapping one form field — PIN code out, city dropdown in.",
  },
  {
    value: 90,
    start: 40,
    suffix: "+",
    label: "Lighthouse score",
    note: "homelane.com, up from 40. WebP, lazy loading, code splitting, CLS fixes.",
  },
  {
    value: 30,
    suffix: "+",
    label: "Landing pages retired",
    note: "Unbounce pages folded into one Strapi template — and no more Unbounce bill.",
  },
  {
    value: 1,
    prefix: "₹",
    suffix: "Cr+",
    label: "Closed in one quarter",
    note: "MakeMyBath, where I built the UI and the end-to-end payment flow.",
  },
];

export type Project = {
  index: string;
  name: string;
  kind: string;
  role: string;
  summary: string;
  detail: string[];
  stack: string[];
  visual: "orbit" | "plan" | "gauge" | "tiles" | "phone";
  tone: string;
  href?: string;
};

export const projects: Project[] = [
  {
    index: "01",
    name: "Supernova",
    kind: "Guided requirements platform",
    role: "Frontend owner",
    summary:
      "A homeowner answers a few questions about their space. Supernova turns those answers into a personalised design summary — and quietly drives a steady flow of qualified leads and design appointments.",
    detail: [
      "Developed and own the complete frontend",
      "Multi-step forms with Redux state + OTP verification",
      "A/B tests on its pages, WebEngage and Clarity across the funnel",
    ],
    stack: ["Next.js", "Redux", "REST", "WebEngage", "Clarity"],
    visual: "orbit",
    tone: "#ff2d95",
    href: "https://supernova.homelane.com",
  },
  {
    index: "02",
    name: "HomeLane Vastu",
    kind: "AI floor-plan reader",
    role: "Frontend lead",
    summary:
      "Upload a floor plan, the AI scans it, and you get a Vastu plan written for your actual home. I led the frontend — upload, scanning states, and the result.",
    detail: [
      "Led the frontend end to end",
      "Upload → scan → personalised plan flow",
      "First-touch traffic attribution for every lead",
    ],
    stack: ["React", "Next.js", "Redux", "OTP", "Analytics"],
    visual: "plan",
    tone: "#007ba7",
    href: "https://www.homelane.com/vastu",
  },
  {
    index: "03",
    name: "homelane.com",
    kind: "The main website",
    role: "Performance + CMS",
    summary:
      "Took Lighthouse from 40 to 90+, redesigned the pre-appointment flow, then moved marketing off code: 30+ Unbounce pages became one dynamic Strapi template, and 10+ page types now edit without a deploy.",
    detail: [
      "WebP, lazy loading, code splitting, CLS fixes",
      "Redesigned UI of the complete pre-appointment flow",
      "Strapi templates — the company no longer pays for Unbounce",
    ],
    stack: ["Next.js", "Strapi", "Core Web Vitals", "Sass"],
    visual: "gauge",
    tone: "#151515",
    href: "https://www.homelane.com",
  },
  {
    index: "04",
    name: "MakeMyBath",
    kind: "Group brand storefront",
    role: "UI + payments",
    summary:
      "The UI and the end-to-end payment gateway flow for a HomeLane group brand that closed ₹1 Cr+ in a single quarter.",
    detail: [
      "UI build and frontend integrations",
      "Payment gateway, end to end",
      "Fixed a third-party gateway hiding the payment CTA",
    ],
    stack: ["Next.js", "Payments", "Tailwind", "REST APIs"],
    visual: "tiles",
    tone: "#f4f1ec",
    href: "https://www.makemybath.com",
  },
  {
    index: "05",
    name: "Echo",
    kind: "Android app for sales teams",
    role: "Built it",
    summary:
      "A Kotlin app for sales champs and project managers. It fetches customer call recordings, uploads them to the backend and shows the whole conversation as an in-app transcript — so designers know what the customer needs before they meet.",
    detail: [
      "Kotlin, built AI-assisted with Claude",
      "In-person recording for face-to-face meetings",
      "WebEngage events wired in",
    ],
    stack: ["Kotlin", "Android", "REST APIs", "WebEngage"],
    visual: "phone",
    tone: "#007ba7",
  },
];

export const shipped = [
  {
    what: "Swapped the PIN code field for a city dropdown",
    result: "Fewer drop-offs, more leads, ₹75L saved in ad spend",
  },
  {
    what: "Rebuilt how homelane.com loads",
    result: "Lighthouse 40 → 90+",
  },
  {
    what: "Redesigned the complete pre-appointment flow",
    result: "A significant increase in leads",
  },
  {
    what: "Moved 30+ Unbounce pages into one Strapi template",
    result: "Marketing edits without code — and no more Unbounce bill",
  },
  {
    what: "Built Echo, a Kotlin Android app for sales teams",
    result: "Call recordings and in-person meetings as in-app transcripts",
  },
  {
    what: "Added first-touch tracking across 3 web products",
    result: "Every lead knows where it came from",
  },
  {
    what: "Fixed a gateway hiding the pay button and a stuck OTP screen",
    result: "Payments and leads kept flowing",
  },
];

// Live links only — no source-code links on the site.
export type SideProject = {
  name: string;
  kind: string;
  url: string;
  host: string;
  stack: string[];
  line: string;
  points: string[];
  demo: "vitals" | "form";
};

export const sideProjects: SideProject[] = [
  {
    name: "VitalsWatch",
    kind: "Website performance monitor",
    url: "https://vitalswatch-coral.vercel.app/",
    host: "vitalswatch-coral.vercel.app",
    stack: ["Next.js", "TypeScript", "PostgreSQL (Neon)", "Vercel Cron", "PageSpeed Insights API"],
    line: "Runs daily Lighthouse audits and tracks real-user Core Web Vitals (LCP, INP, CLS) — then points at the release that made your site slow.",
    points: [
      "Links each slowdown to its release and sends email alerts",
      "Suggests copy-paste fixes for what Lighthouse finds",
      "37 unit + 16 E2E tests",
    ],
    demo: "vitals",
  },
  {
    name: "FormFlow",
    kind: "Multi-step form builder",
    url: "https://formflow-app-six.vercel.app/",
    host: "formflow-app-six.vercel.app",
    stack: ["Next.js", "TypeScript", "PostgreSQL (Neon)", "Drizzle ORM", "Better Auth", "Vitest", "Playwright"],
    line: "Drag-and-drop form builder with undo/redo, autosave and a shared branching engine — plus drop-off funnels to see where people quit.",
    points: [
      "Drop-off funnels and UTM attribution",
      "A one-line embed script for any website",
      "53 unit + 26 E2E/accessibility tests in CI",
    ],
    demo: "form",
  },
];

// Same groups as the résumé's Skills section.
export const stack = [
  {
    group: "Languages",
    items: ["JavaScript (ES6+)", "TypeScript", "Python"],
  },
  {
    group: "Frontend",
    items: ["Next.js (SSR/SSG)", "React.js", "Redux", "HTML5 / CSS3", "Tailwind CSS", "Sass", "Bootstrap", "Responsive design"],
  },
  {
    group: "Backend",
    items: ["Node.js", "Express.js", "REST APIs", "Strapi (headless CMS)", "Payment gateways", "OTP auth"],
  },
  {
    group: "Databases",
    items: ["PostgreSQL", "MongoDB", "SQL", "Redis", "Drizzle ORM"],
  },
  {
    group: "Testing & DevOps",
    items: ["Vitest", "Playwright", "Unit & E2E testing", "A/B testing", "Git", "GitHub Actions (CI/CD)"],
  },
  {
    group: "Tools",
    items: ["Lighthouse", "Core Web Vitals", "WebEngage", "Microsoft Clarity", "Vercel"],
  },
];

export const aiTools = ["Cursor", "Claude", "Google Antigravity"];

export const tickerWords = [
  "React",
  "Next.js",
  "TypeScript",
  "Redux",
  "Strapi",
  "Tailwind",
  "Core Web Vitals",
  "PostgreSQL",
  "Lead funnels",
  "Kotlin",
];

export const career = [
  {
    place: "HomeLane",
    role: "Software Developer",
    when: "Apr 2024 — Now",
  },
  {
    place: "HomeLane",
    role: "Software Developer (Intern)",
    when: "Feb — Apr 2024",
    note: "Designed an internal pricing dashboard for SpaceCraft with multi-field filters.",
  },
  {
    place: "Uttarakhand Technical University, Dehradun",
    role: "B.Tech, Computer Science",
    when: "2020 — 2024",
  },
];
