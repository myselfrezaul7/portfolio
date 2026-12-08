# Portfolio Worklog & Resolved Pitfalls

Chronological record of major architectural commits and hard-won fixes so future agents do not regress solved issues.

## 1. Key Commit History

| Commit | Date | Milestone Summary |
|---|---|---|
| `6075f17` | 2026-10-09 | Security hardening (`COOP`, `CORP`, `Permissions-Policy`, `X-Permitted-Cross-Domain-Policies`), RFC 9116 `public/.well-known/security.txt`, and client-only email obfuscation (`src/utils/obfuscate.ts`). |
| `dd4dd08` | 2026-10-13 | Dedicated `/blog/[slug]` static article routes (`ArticleView.tsx`), dynamic sitemap integration, and grounded essay narratives. |
| `48f54fc` | 2026-10-23 | Added NexTep Edu essay (`building-nextep-edu`), tightened subtle UI surfaces, and refreshed footer metadata. |
| `2f785f0` | 2026-11-15 | 120Hz+ display smoothness pass: delta-time (`dt`) physics in `SupplyChainCanvas`, compositor-only transitions, and touch-friendly hover guards. |
| `3a52f83` | 2026-11-24 | Executive UX overhaul: interactive `SupplyChainCanvas`, global `Cmd+K` `CommandPalette`, `ProjectCaseStudyDrawer` with `?project=<slug>` deep-links, `CalBookingModal`, interactive `SkillsRadar`, and edge OG cards. |
| `59b3def` | 2026-11-24 | Mobile carousel overhaul (`useMobileCarousel` + `MobileCarouselControls` across 5 sections), clean Hero portrait, removed Contact Quick Composer, fixed Cal.eu iframe/CSP blank box, added explicit `"Non-Commercial Project"` disclosures, and completely removed public CV PDFs and `CvPreviewModal`. |
| *(uncommitted)* | 2026-12-08 | 6-chapter homepage IA & craft overhaul + AI context harness: added `AGENTS.md`, `docs/ai/*`, and `scripts/verify-portfolio.mjs`; retired `Marquee`; added front-stage `ActiveRoles` (`#roles`); unified `Services` + `HowIWork` + `SkillsRadar` into 3-tab `CapabilitiesStudio` (`#services` + `#process`/`#skills` sentinels + `portfolio:select-capability-tab`); refactored `About` into 2-col Row 1 + 3 slidable profile cards; reordered `Projects` to German HR priority + confirmed PetBhai dates (`07/2025 - 11/2025`) + fixed `layout.tsx` `alumniOf` + removed `Selective Consulting`; added mobile `Navbar` contextual chapter pill, scroll-direction-aware `ScrollToTop` FAB, calmer `36px` `MobileCarouselControls`, and crisper `ScrollReveal` (`y: 16`, `0.42s`). |

## 2. Resolved Pitfalls (Do Not Repeat)

- **Turbopack / PostCSS CSS Syntax Strictness**: Stray braces or malformed media queries fail the Next.js 16 production build (fixed previously in `e87b3de`). Always validate every `.css` file via `npm run verify:rules` (`postcss.parse`) before `npm run build`.
- **Cal.eu Blank Iframe Box**: Using `https://cal.eu/myself-karim/30min/embed` renders an empty frame because Cal's `/embed` route waits for `embed.js` postMessage before unhiding `<body>`, AND `cal.eu` redirects to `app.eu.cal.com` which strict CSP blocks unless `*.cal.com` is whitelisted. Keep `CAL_EMBED_URL = 'https://app.eu.cal.com/myself-karim/30min'` with `?embed=true&layout=month_view&theme=...` and keep `*.cal.eu` + `*.cal.com` in `next.config.ts` `frame-src`.
- **`useTilt` Coarse-Pointer GPU Layer Bloat**: Promoting every card to `will-change: transform` and `preserve-3d` on touch phones burns memory and causes scroll jank. `useTilt` gates activation behind `(hover: hover) and (pointer: fine)` and clears layer hints after `handleLeave`.
- **`Navbar` Mobile Menu -> `CommandPalette` Scroll-Lock Race**: Opening `CommandPalette` from inside the mobile menu caused `Navbar`'s cleanup effect to reset `document.body.style.overflow` after the palette locked it. Fixed via `data-scroll-lock="command-palette"` check in `Navbar.tsx` and `requestAnimationFrame` handoff.
- **Invisible Cards Inside Horizontal Mobile Carousels**: Putting Framer Motion `<ScrollReveal>` (`whileInView`) on individual horizontal slides leaves off-screen slides stuck at `opacity: 0`, and Framer `layout` projection glitches horizontal scroll-snap on `<768px`. Wrap only the outer carousel container in `<ScrollReveal>` and skip `layout` animations on mobile viewports.
- **Mobile `ScrollToTop` FAB vs Carousel `More >` Overlap**: A permanently visible bottom-right FAB on `<768px` physically blocks right-aligned carousel `More >` controls. `ScrollToTop` now auto-hides during downward scroll on `<768px` (below 85% progress) and reveals on upward scroll intent or near page bottom (`40x40px` at `14px` inset).
- **Anchor Sentinel `scroll-margin-top` Selector**: `globals.css` applies `scroll-margin-top` to `section[id], div[id], article[id]` (not `<span>`). Keep `#process` and `#skills` sentinels inside `CapabilitiesStudio` as `<div id="...">` and keep `Navbar` `TRACKED_SECTIONS` in exact top-to-bottom DOM order without inner sentinels.
- **Typography & Compliance Drift**: Automated guard `npm run verify:rules` enforces zero em/en dashes, zero named AI brands, zero CV remnants, required `"Non-Commercial Project"` markers, and `text-align: justify` across all 13 content CSS modules.

## 3. Next Verification & Release Gate

- Run `npm run verify:rules`, `npx tsc --noEmit`, `npm run build`, and live 375px + 1440px browser QA on the uncommitted 6-chapter homepage overhaul before requesting commit/push approval from the user.
