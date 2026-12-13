// Everything the site says lives here. Edit this file, not the components.

export const profile = {
  name: "Arpit Goyal",
  role: "Software Developer",
  email: "arpitgoyal841@gmail.com",
  resume: "/arpit-goyal-resume.pdf",
  coverLetter: "/arpit-goyal-cover-letter.pdf",
  // Links with an empty string are hidden on the site.
  linkedin: "https://www.linkedin.com/in/arpit-goyal-04487b226/",
  github: "https://github.com/arpitgoyal-stack",
};

export const tagline =
  "I build the parts of a website that decide whether someone stays — pages that load fast, forms people actually finish, and the tracking that proves it.";

export const intro =
  "I'm a software developer at HomeLane. I build fast, conversion-focused web products — lead funnels, payment flows, AI tools, even an Android app. I care about the boring numbers: drop-off, load time, cost per lead. One form field cut ₹75 lakh of ad spend; a rebuild took homelane.com from 40 to 90+ on Lighthouse.";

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
      "Client answers → personalised design summary + qualified leads",
      "Ran A/B tests on its pages",
    ],
    stack: ["Next.js", "Redux", "REST", "WebEngage", "Clarity"],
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
      "WebEngage + Clarity tracking with first-touch attribution",
    ],
    stack: ["React", "Next.js", "Redux", "OTP", "Analytics"],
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
    href: "https://www.homelane.com",
  },
  {
    index: "04",
    name: "MakeMyBath",
    kind: "Bathroom storefront",
    role: "UI + payments",
    summary:
      "I delivered the UI and the end-to-end payment gateway flow for MakeMyBath — and it closed ₹1 Cr+ in a single quarter.",
    detail: [
      "UI build and frontend integrations",
      "Payment gateway, end to end",
      "Fixed a third-party gateway hiding the payment CTA",
    ],
    stack: ["Next.js", "Payments", "Tailwind", "REST APIs"],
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
  },
];

// Live links only — no source-code links on the site.
export type SideProject = {
  name: string;
  kind: string;
  url: string;
  stack: string[];
  line: string;
};

export const sideProjects: SideProject[] = [
  {
    name: "VitalsWatch",
    kind: "Website performance monitor",
    url: "https://vitalswatch-coral.vercel.app/",
    stack: ["Next.js", "TypeScript", "PostgreSQL (Neon)", "Vercel Cron", "PageSpeed Insights API"],
    line: "Runs daily Lighthouse audits and tracks real-user Core Web Vitals (LCP, INP, CLS) — then points at the release that made your site slow.",
  },
  {
    name: "FormFlow",
    kind: "Multi-step form builder",
    url: "https://formflow-app-six.vercel.app/",
    stack: ["Next.js", "TypeScript", "PostgreSQL (Neon)", "Drizzle ORM", "Better Auth", "Vitest", "Playwright"],
    line: "Drag-and-drop form builder with undo/redo, autosave and a shared branching engine — plus drop-off funnels to see where people quit.",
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
    items: ["Lighthouse", "Core Web Vitals", "WebEngage", "Clarity", "Cursor", "Claude", "Antigravity", "Vercel"],
  },
];

export const aiTools = ["Cursor", "Claude", "Google Antigravity"];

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
