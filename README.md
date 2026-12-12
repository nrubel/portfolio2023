# Nasir's resume site

Next.js (App Router) + Motion. Dark "void" theme: Instrument Serif + Geist, cyan→iris→rose accents.

- `npm run dev`: local dev at http://localhost:3000
- `npm run build && npm start`: production build

**Edit content in `data/resume.ts`**: every section reads from it.

The "Save PDF" button prints a separate, light, two-page resume (components/PrintResume.tsx) built from the same data. Phone, HSC/SSC and the tools list appear only in print.
Animations are switched off for visitors who set "reduce motion" in their OS.

Deploy: push to GitHub and import into Vercel (zero config).
