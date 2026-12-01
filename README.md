# arnavbhomia.github.io

Personal portfolio of Arnav Bhomia. Next.js (static export) + Tailwind CSS 4 + Framer Motion, deployed to GitHub Pages on every push to `main`.

## Edit content
All copy, numbers, projects and skills live in [`src/lib/content.ts`](src/lib/content.ts). Replace the résumé at `public/Arnav_Bhomia_APM_Resume.pdf`.

## Design system
Colour tokens, the type scale (`t-display`, `t-section`, `t-h2`, `t-h3`, `t-stat`, `t-lead`, `t-body`, `t-meta`, `t-eyebrow`) and surfaces (`glass`, `tile`, `chip`) are defined once in [`src/app/globals.css`](src/app/globals.css). Use only these.

Fonts are self-hosted Inter. Outlined words use a static, overlap-free cut (`Inter Outline`) so the stroke renders cleanly on Safari, iPad and Linux.

## Run locally
```bash
npm ci
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
```

## Analytics (optional)
Set repository variables `GA_ID` (GA4 measurement ID) and `CLARITY_ID` (Microsoft Clarity project ID). Without them, no tracking script loads.
