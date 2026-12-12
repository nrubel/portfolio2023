// All resume content lives here. Edit this file to update the site.

export const profile = {
  name: "Mohammad Nasir Uddin",
  shortName: "Nasir",
  title: "Senior Software Engineer",
  subtitle: "Frontend · Mobile · Travel-Tech · AI-assisted",
  location: "Dhaka, Bangladesh",
  email: "nasir.rubel99@gmail.com",
  // Shown only on the printed / PDF resume. Delete this line to leave it off.
  phone: "+880 1626-065474",
  website: "https://nasiruddin.dev",
  // Shown in the intro's HUD readout (live local clock + coordinates).
  timeZone: "Asia/Dhaka",
  coords: "23.81° N · 90.41° E",
  tagline: "Frontend, mobile & travel-tech engineer, building with AI.",
  intro:
    "I build booking platforms that sell air tickets straight to travellers: from the Figma file to the React, Flutter and Node.js code running in production, with AI as my pair programmer.",
  summary: [
    "Senior software engineer with 10+ years of shipping for the web, most of them in travel-tech. I build booking platforms that sell air tickets directly to travellers: white-label React and Next.js frontends, Flutter apps, and the Node.js services behind them.",
    "I like owning a feature from the Figma file to production, leading small frontend teams, and working closely with backend engineers and product planners to deliver on tight schedules. I care about clean, maintainable code, pixel-accurate UI, and learning whatever the next problem needs.",
    "These days I build and debug alongside AI: GitHub Copilot in the editor, ChatGPT and Claude for planning features, writing code and tracking down bugs. It lets me ship faster, and I still review and test every line that merges.",
  ],
  stats: [
    { value: "10+", label: "Years building" },
    { value: "4", label: "Travel-tech companies" },
    { value: "60+", label: "HTML templates shipped" },
  ],
};

export const skills = [
  {
    group: "Languages",
    desc: "Typed, modern JavaScript first; Dart when the product goes mobile.",
    items: ["TypeScript", "JavaScript", "Dart", "HTML5", "CSS3"],
  },
  {
    group: "Frontend",
    desc: "Pixel-accurate, white-label React and Next.js interfaces that scale across brands.",
    items: ["React", "Next.js", "Redux", "Tailwind CSS", "Material UI"],
  },
  {
    group: "Mobile",
    desc: "Cross-platform Flutter apps that ship to both stores from one codebase.",
    items: ["Flutter", "Cross-platform apps"],
  },
  {
    group: "Backend",
    desc: "Node.js services, realtime sockets, scrapers and schedulers behind the UI.",
    items: ["Node.js", "Express", "Socket.IO", "MongoDB", "REST & GraphQL APIs", "Puppeteer", "Node-Cron"],
  },
  {
    group: "AI-assisted",
    desc: "AI pair programmers for building features and fixing bugs faster, with every change reviewed and tested by me.",
    items: ["Claude", "ChatGPT", "GitHub Copilot", "AI pair programming", "AI debugging", "Prompting"],
  },
];

export type Job = {
  role: string;
  company: string;
  url?: string;
  period: string;
  summary: string;
  highlights: string[];
  stack: string[];
  links?: { label: string; url: string }[];
};

export const experience: Job[] = [
  {
    role: "Senior Software Engineer",
    company: "bdfare",
    url: "https://bdfare.com",
    period: "May 2024 — Present",
    summary:
      "Building bdfare's travel booking products across web and mobile.",
    highlights: [
      "Develop features end to end across the web platform and the Flutter mobile app.",
      "Write Node.js services and APIs backed by MongoDB that power the booking flow.",
      "Work across the stack with the team to ship and maintain production travel products.",
      "Build and fix with AI: GitHub Copilot in the editor, ChatGPT and Claude for scaffolding features and tracking down production bugs, with every change reviewed and tested before release.",
    ],
    stack: ["Node.js", "MongoDB", "Flutter", "GitHub Copilot", "ChatGPT", "Claude"],
  },
  {
    role: "Frontend Developer (Team Lead)",
    company: "Staffasia",
    url: "https://staffasia.org",
    period: "Feb 2023 — Apr 2024",
    summary:
      "Led frontend development for the company's in-house education platform.",
    highlights: [
      "Led the technology team's frontend: planned work, reviewed code and kept delivery on schedule.",
      "Turned product plans into working features in close collaboration with the senior backend engineer and project planners.",
      "Built and extended the platform's web app from the ground up (details under NDA).",
    ],
    stack: [],
  },
  {
    role: "Software Engineer · Sr. Frontend, B2C",
    company: "FlyHub",
    url: "https://flyhub.com",
    period: "May 2020 — Jun 2023",
    summary:
      "Built FlyHub's white-label B2C platform for selling air tickets directly to travellers.",
    highlights: [
      "Built a configuration-driven white-label system: a travel agency enters its brand, content and settings, and the platform generates a fully themed booking website.",
      "Maintained and rolled out the platform for multiple white-label clients, including Fly Chisty and Fly World Touch.",
      "Contributed features to the FlyHub B2C mobile app built with Flutter.",
    ],
    stack: ["React", "Redux", "JavaScript", "Flutter", "Dart"],
    links: [
      { label: "Fly Chisty", url: "https://www.flychisty.com/" },
      { label: "Fly World Touch", url: "https://www.flyworldt.com/" },
    ],
  },
  {
    role: "Software Engineer · Frontend Lead, B2C",
    company: "Hal Travel Services (Haltrip)",
    url: "https://haltrip.com",
    period: "Sep 2018 — Apr 2020",
    summary:
      "Led the B2C frontend team building Haltrip's white-label air-ticketing platform.",
    highlights: [
      "Led frontend for a white-label booking platform that let travel agencies launch their own branded ticketing sites from a single codebase.",
      "Delivered and maintained client sites including Fly Ticket and My Air Ticket.",
      "Moved into mobile in my last months, building features for the Haltrip app with Flutter and Dart.",
    ],
    stack: ["React", "Redux", "JavaScript", "Flutter", "Dart"],
    links: [
      { label: "Fly Ticket", url: "https://www.flyticket.com.bd/" },
      { label: "My Air Ticket", url: "https://www.my-air-ticket.com/" },
    ],
  },
  {
    role: "Software Engineer",
    company: "Ticket Chai Ltd.",
    url: "https://ticketchai.com",
    period: "Nov 2017 — Jul 2018",
    summary:
      "Turned Sketch designs into pixel-accurate products across Ticket Chai's family of sites.",
    highlights: [
      "Built the air-ticket booking frontend in React from Sketch designs.",
      "Delivered the Tours & Events, Blog and Shop sites on WordPress, and the Careers site on Ghost.",
    ],
    stack: ["React", "CSS3", "WordPress", "Ghost"],
  },
  {
    role: "Frontend Developer",
    company: "Beatnik",
    period: "Oct 2016 — Nov 2017",
    summary:
      "Lead frontend developer in the IT team of a Dhaka digital agency.",
    highlights: [
      "Converted designs into responsive, cross-browser sites for brands including Burger King Bangladesh, Berger Paints, Bengal Meat and Zurhem.",
      "Built e-commerce with WooCommerce (Bengal Meat and its Eid-ul-Adha Qurbani store) and campaign sites for IPDC Finance.",
      "Led delivery on projects such as Axis while mentoring junior developers.",
    ],
    stack: ["JavaScript", "jQuery", "WordPress", "WooCommerce", "Bootstrap", "Laravel"],
  },
  {
    role: "Freelance Web Developer",
    company: "Independent",
    period: "May 2013 — Present",
    summary:
      "Where it all started: templates, themes and sites for clients and ThemeForest authors.",
    highlights: [
      "Shipped 60+ HTML templates, 15+ WordPress themes and 12+ email templates for clients worldwide.",
      "Built templates for ThemeForest authors such as Themexy and Surjithctly, alongside my own ThemeForest portfolio.",
      "Built a React site from scratch for Codemagic, a Singapore-based design and development agency.",
    ],
    stack: ["React", "HTML5", "CSS3", "WordPress"],
  },
  {
    role: "Freelance Internet Researcher",
    company: "oDesk",
    period: "Jul 2011 — Apr 2013",
    summary: "Where my career online began: independent research and data mining for clients.",
    highlights: ["Searched, collected and structured data from the web to each client's specification."],
    stack: [],
  },
];

export const projects: {
  name: string;
  kind: string;
  description: string;
  stack: string[];
  live: string;
  source?: string;
}[] = [
  {
    name: "i2G Solutions",
    kind: "AI-assisted build",
    description:
      "Website for i2gs.com, a travel-tech company in the UAE and Bangladesh: its booking products, flight API gateway and services. Built with Claude, ChatGPT and Copilot alongside me.",
    stack: ["Next.js", "React", "Claude", "ChatGPT", "GitHub Copilot"],
    live: "https://i2gs.com",
  },
  {
    name: "Word Scrapper",
    kind: "Side project",
    description:
      "Look up meanings, synonyms and definitions in one place. Serverless functions scrape several dictionary sites with Puppeteer and merge the results.",
    stack: ["TypeScript", "Node.js", "Puppeteer", "Firebase Functions"],
    live: "https://wordscrapper.web.app",
    source: "https://github.com/nrubel/words_scrapper",
  },
];

export const education = [
  {
    degree: "BSc in Computer Science & Engineering",
    school: "City University, Dhaka",
    period: "2011 — 2015",
    note: "CGPA 3.40",
  },
];

// Secondary schooling: printed resume only.
export const schooling = [
  { degree: "HSC", school: "Saheed Ramizuddin Cantonment College", period: "2010", note: "GPA 3.20" },
  { degree: "SSC", school: "Kamarpara School & College", period: "2008", note: "GPA 4.50" },
];

// Extra detail for the printed resume's "Technology Skills" block.
export const tools = [
  { group: "Applications", items: "Android Studio, VS Code, WebStorm, PhpStorm, Figma, pnpm, npm, CLI (Bash, iTerm)" },
  { group: "Operating Systems", items: "macOS, Windows" },
  { group: "Version Control", items: "Git with git flow, on GitHub, GitLab and Bitbucket" },
];
export const cms = "WordPress, WooCommerce & Ghost";

export const links = [
  { label: "GitHub", url: "https://github.com/nrubel" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/nasir-uddin/" },
  { label: "Stack Overflow", url: "https://stackoverflow.com/users/4237038/nasir-uddin" },
  { label: "X / Twitter", url: "https://www.twitter.com/nrubel" },
  { label: "HackerRank", url: "https://www.hackerrank.com/nasir_rubel99" },
  { label: "Facebook", url: "https://www.facebook.com/Kishor001/" },
];

export const interests = [
  "Anime: Naruto, Boruto, My Hero Academia, Haikyu!!",
  "Korean, Telugu & Tamil cinema",
  "Scooter trips with no fixed destination",
];

// Search engines & social previews. Edit these to change how the site appears in Google, Bing, LinkedIn, X, etc.
export const seo = {
  // ~50–60 characters: shown as the blue link in search results.
  title: "Mohammad Nasir Uddin · Senior Software Engineer, Dhaka",
  // ~150–160 characters: the grey snippet under the link.
  description:
    "Mohammad Nasir Uddin, senior software engineer in Dhaka, Bangladesh. 10+ years building travel-tech booking platforms with React, Next.js, Flutter, Node.js and AI.",
  // Other names people might search for you by.
  aliases: ["Nasir Uddin", "Md Nasir Uddin", "Nasir Rubel"],
  keywords: [
    "Mohammad Nasir Uddin",
    "Nasir Uddin",
    "Nasir Uddin software engineer",
    "senior software engineer Bangladesh",
    "software engineer Dhaka",
    "frontend developer Bangladesh",
    "React developer Bangladesh",
    "Next.js developer",
    "Flutter developer Bangladesh",
    "Node.js developer",
    "travel-tech engineer",
    "flight booking engine developer",
    "white-label travel booking platform",
    "OTA developer",
    "AI-assisted software engineer",
    "bdfare",
  ],
};

// Last chapter of the scroll-driven intro, after the skill chapters.
export const voyage = {
  travel: {
    eyebrow: "Domain",
    title: "Made for *travel-tech.*",
    text: "Booking engines, white-label agency platforms and the apps that sell air tickets straight to travellers.",
  },
};

// Short copy for each section heading. The word in *asterisks* is set in the italic gradient serif.
export const sections = {
  about: { eyebrow: "About", title: "Hi, I'm *Nasir.*" },
  skills: { eyebrow: "What I do", title: "The whole frontend, *and then some.*", lead: "Web, mobile and the services behind them, owned end to end." },
  experience: { eyebrow: "Track record", title: "A decade of *shipping.*", lead: "Mostly travel-tech: booking engines, white-label platforms and the apps around them." },
  process: { eyebrow: "How I work", title: "Figma to *production.*", lead: "A small, repeatable loop that keeps features honest and deadlines met." },
  lab: { eyebrow: "Lab & education", title: "Side quests & *foundations.*" },
  contact: { eyebrow: "Contact", title: "Let's build something that *lasts.*", lead: "Building something in travel-tech, or need a frontend or Flutter engineer who ships? Let's talk." },
};

export const process = [
  { step: "Understand", text: "Read the design and the business rule behind it, and ask the awkward questions early." },
  { step: "Plan", text: "Break the feature down with backend and product so everyone agrees on the contract." },
  { step: "Build", text: "Pixel-accurate UI on clean, typed, reusable components, with AI pair programmers taking the routine work." },
  { step: "Review", text: "Code review, cross-browser and device checks before anything merges. AI-written code gets the same scrutiny." },
  { step: "Ship & run", text: "Release, watch it in production, and keep improving it." },
];

export const principle = {
  title: "Pixel-accurate. *Built to last.*",
  text: "I care about clean, maintainable code and interfaces that match the design to the pixel, because the next engineer to open the file, and the traveller booking a flight at midnight, both deserve it.",
};

// Section index used by the menu and the footer.
export const navItems = [
  ["top", "Intro"],
  ["about", "About"],
  ["skills", "What I do"],
  ["experience", "Track record"],
  ["process", "How I work"],
  ["lab", "Lab & education"],
  ["contact", "Contact"],
] as const;
