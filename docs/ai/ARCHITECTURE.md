# Portfolio Architecture Reference

Concise structural map of `portfolio-rezaul` (Next.js 16 App Router, React 19, CSS Modules, Hybrid Two-Tier Liquid Glass, Framer Motion).

## 1. Routes & App Entrypoints (`src/app/`)

| Route / File | Role |
|---|---|
| `src/app/layout.tsx` | Root HTML shell, `Inter` + `JetBrains_Mono`, `ThemeProvider`, global `<CommandPalette />`, JSON-LD `Person` schema (`National University, Bangladesh`), `<Analytics />`, pre-paint anti-FOUC theme boot script (`data-theme` + `colorScheme` + `theme-color` meta) |
| `src/app/globals.css` | Tailwind v4 utilities-only (NO Preflight) for verbatim `src/components/liquid-glass/*`, layered base reset (`@layer base`), Obsidian Dark (`:root`) + Porcelain Light (`[data-theme="light"]`) + `--glass-*` tokens, rhythm tokens, `html:not([data-sweep])` circular View Transition fallback rules, `scroll-margin-top` offsets |
| `src/app/page.tsx` | Homepage assembling `<Navbar />`, `<main id="main-content">` (6-chapter flow: `Hero`, `ActiveRoles`, `Projects`, `CapabilitiesStudio`, `About`, `Blog`, `Contact`, each ErrorBoundary-wrapped), `<Footer />`, and `<ScrollToTop />` (`Marquee` retired from homepage) |
| `src/app/blog/page.tsx` + `BlogHubClient.tsx` | `/blog` essay archive with category pills, search/filter, and in-page `CalBookingModal` listener |
| `src/app/blog/[slug]/page.tsx` + `ArticleView.tsx` | Static essay pages (`generateStaticParams`), sticky TOC, reading progress, related case study links (`/?project=<slug>#work`), in-page `CalBookingModal` |
| `src/app/feed.xml/route.ts` | RSS 2.0 XML feed generated from `src/data/blogPosts.ts` |
| `src/app/sitemap.ts` & `src/app/robots.ts` | Dynamic sitemap (`/` + `/blog` + all essay slugs) and crawler rules |
| `src/app/**/opengraph-image.tsx`, `icon.tsx`, `apple-icon.tsx` | Edge/image-response OG cards (`/`, `/blog`, `/blog/[slug]`) and favicons |
| `src/app/error.tsx`, `global-error.tsx`, `not-found.tsx` | Branded recovery pages linking back to `/#work` and `/#contact` |

## 2. Homepage Component Map (`src/components/`)

| Chapter | Component | File | Purpose & Key Dependencies |
|---|---|---|---|
| Nav | `Navbar` | `Navbar.tsx` | Fixed glass nav (`Work`, `Capabilities`, `About`, `Writing`), 2px `useScroll` progress bar, scroll-spy, mobile center chapter pill (`<768px` on scroll), `ThemeToggle`, `Cmd+K` button, focus-trapped mobile drawer |
| 1a | `Hero` | `Hero.tsx` | LCP intro (`bg-primary`), clean portrait with `useTilt`, availability badge (`#contact`), `View Selected Work` (`#work`, tinted `GlassButton`), `Book Call` (clear `GlassButton`), zero-JS CSS ambient backdrop (`.ambientGlow` + `.ambientGrid`) |
| 1b | `ActiveRoles` | `ActiveRoles.tsx` | Front-stage 2-card strip (`#roles`, `bg-secondary`) for active `Present` voluntary roles (FH SWF + Catwaala & Kuttawaala); 2-col desktop / carousel mobile; tapping opens `ProjectCaseStudyDrawer` in place via `portfolio:open-project` |
| 2 | `Projects` | `Projects.tsx` | Selected Work (`#work`, `bg-primary`): 4 domain lenses + 6 case studies in German HR priority order (`src/data/projects.ts`), `ProjectArchitectureVisual`, mobile carousel, `ProjectCaseStudyDrawer` + `?project=<slug>` URL sync |
| 3 | `CapabilitiesStudio` | `CapabilitiesStudio.tsx` | Unified 3-tab studio (`#services`, `bg-secondary`) with `<div id="process">` and `<div id="skills">` sentinels, WebGL2 `GlassLens` pill switcher (`Competencies` -> `<Services embedded />`, `Delivery Process` -> `<HowIWork embedded />`, `Skills Radar` -> `<SkillsRadar embedded />`) |
| 4 | `About` | `About.tsx` | Executive profile (`#about`, `bg-primary`): compact 4-tile impact strip, symmetrical 2-col Row 1 (`Operating Thesis` + collapsible `Career & Education Timeline`), and Row 2 modular 3-card strip (`At a Glance`, `Languages`, `PPT Decision Lens`, slidable on mobile / 3-col bento on desktop) |
| 5 | `Blog` | `Blog.tsx` | Insights & Writing (`#blog`, `bg-secondary`): Lead essay card + compact rows (`src/data/blogPosts.ts`), unified mobile carousel, top-right desktop archive link + mobile-only bottom CTA |
| 6 | `Contact` | `Contact.tsx` | Direct Contact (`#contact`, `bg-primary`): live Europe/Berlin clock (`useSyncExternalStore`), availability pills, `CalBookingModal` host, tinted `Schedule a 30-Min Call` + clear `Send Email` `GlassButton` pair, obfuscated email copy/mailto, LinkedIn/GitHub |
| Global | `Footer`, `ScrollToTop`, `CommandPalette`, `ErrorBoundary` | `Footer.tsx`, `ScrollToTop.tsx`, `CommandPalette.tsx`, `ErrorBoundary.tsx` | Compact footer (`bg-secondary`, hides duplicate Berlin clock on `/`); scroll-direction-aware FAB (`<768px` auto-hides on downward scroll so it never covers carousel `More >`); global `Cmd/Ctrl+K` overlay powered by WebGL2 `GlassSearch` (`Actions`, `Work`, `Writing`, `Sections` droplets, `arrive`, `layersAfter={650}`); per-section React error isolation |

## 3. Section `#id` Anchor Inventory & Scroll-Spy Contract

| Anchor `#id` | Defined At | Referenced By |
|---|---|---|
| `#main-content` | `page.tsx:18`, `blog/page.tsx:36`, `ArticleView.tsx:403`, `error.tsx:85`, `not-found.tsx:48` | `.skip-nav` links on all routes |
| `#hero` | `page.tsx:19` -> `Hero.tsx:47` | `Navbar.tsx` (`TRACKED_SECTIONS`, fallback) |
| `#roles` | `ActiveRoles.tsx` | `Navbar.tsx` (`TRACKED_SECTIONS`, chapter pill `Active Roles`), `CommandPalette.tsx` (`sec-roles`) |
| `#work` | `Projects.tsx` | `Navbar.tsx`, `Hero.tsx`, `Services.tsx`, `HowIWork.tsx`, `SkillsRadar.tsx`, `About.tsx`, `CommandPalette.tsx`, `ProjectCaseStudyDrawer.tsx`, `ArticleView.tsx`, `error.tsx`, `not-found.tsx` |
| `#services` | `CapabilitiesStudio.tsx` (`<section id="services">`, default Tab 1 `capabilities`) | `Navbar.tsx` (`Capabilities`), `CommandPalette.tsx` (`sec-services`) |
| `#process` | `CapabilitiesStudio.tsx` (`<div id="process">` sentinel -> auto-selects Tab 2 `process`; also handles `#how-i-work` hash alias) | `CommandPalette.tsx` (`sec-process`) |
| `#skills` | `CapabilitiesStudio.tsx` (`<div id="skills">` sentinel -> auto-selects Tab 3 `skills`) | `CommandPalette.tsx` (`sec-skills`) |
| `#about` | `About.tsx` | `Navbar.tsx` (`About`), `ActiveRoles.tsx` (`Full timeline`), `CommandPalette.tsx` (`sec-about`) |
| `#blog` | `Blog.tsx` | `Navbar.tsx` (`TRACKED_SECTIONS`, chapter pill `Writing`), `CommandPalette.tsx` (`sec-blog`) |
| `#contact` | `Contact.tsx` | `Navbar.tsx`, `Hero.tsx`, `About.tsx`, `ProjectCaseStudyDrawer.tsx`, `CommandPalette.tsx`, `ArticleView.tsx`, `error.tsx`, `not-found.tsx` |

**Anchor & Scroll-Spy Invariants:**
- `src/app/globals.css` applies `scroll-margin-top: 84px` (`<768px`) and `100px` (`>=768px`) strictly to `section[id], div[id], article[id]`. Inner alias sentinels (`#process`, `#skills`) MUST be `<div id="...">` (never `<span>`) so the fixed navbar never covers the studio header.
- `Navbar.tsx` `TRACKED_SECTIONS` MUST stay in exact top-to-bottom DOM order: `['hero', 'roles', 'work', 'services', 'about', 'blog', 'contact']` (never list inner sentinels like `process`/`skills` inside `TRACKED_SECTIONS`).

## 4. Custom Window Events (`portfolio:*`)

| Event Name | Payload `detail` | Listener(s) | Dispatcher(s) |
|---|---|---|---|
| `portfolio:open-project` | `{ slug: string }` | `Projects.tsx` (opens drawer + syncs `?project=<slug>`) | `ActiveRoles.tsx`, `HowIWork.tsx`, `SkillsRadar.tsx`, `About.tsx`, `CommandPalette.tsx` (with cross-route queue) |
| `portfolio:filter-projects` | `{ lens: ProjectDomainLens }` | `Projects.tsx` (validates against `PROJECT_DOMAIN_LENSES`) | `Services.tsx` |
| `portfolio:select-capability-tab` | `{ tab: 'capabilities' \| 'process' \| 'skills' }` | `CapabilitiesStudio.tsx` (switches active tab; also synced to `#services`, `#process`, `#how-i-work`, `#skills` hashes) | `CommandPalette.tsx` (`sec-services`, `sec-process`, `sec-skills`) |
| `portfolio:open-booking` | *(none)* | `Contact.tsx`, `BlogHubClient.tsx`, `ArticleView.tsx` | `Hero.tsx`, `CommandPalette.tsx`, `ArticleView.tsx` |
| `portfolio:open-command-palette` | *(none)* | `CommandPalette.tsx` (always mounted via `layout.tsx`) | `Navbar.tsx`, `Footer.tsx` |

*Invariant*: Keep `Contact` mounted unconditionally on `/` so `portfolio:open-booking` always opens `CalBookingModal` from Hero and `Cmd+K`.

## 5. Shared Hooks, Utilities & UI Primitives

- **`src/hooks/useMobileCarousel.ts`**: Tracks horizontal scroll-snap container (`trackRef`), computes `activeIndex`, `canScrollPrev`, `canScrollNext` via passive `scroll` + `ResizeObserver` + `rAF`, exposes `scrollToIndex(i)` and `step(-1 | 1)`, and resets scroll position on `resetKey`.
- **`src/components/ui/MobileCarouselControls.tsx`**: Renders pagination dots (`36px` tap height), `01 / N` counter, prev button (`36x36px`), and `More >` next button below mobile carousels (`display: none` at `>=768px`). Only the chevron nudges subtly (`2px`, `3.2s`) while `canScrollNext && activeIndex === 0`.
- **`src/components/animations/ScrollReveal.tsx`**: 120Hz entrance reveal (`y: 16px`, `0.42s`, `cubic-bezier(0.22, 1, 0.36, 1)`). Wrap outer carousel tracks only, never individual horizontal slides.
- **`src/hooks/useTilt.ts`**: 120Hz specular 3D card tilt via CSS custom properties (`--glare-x`, `--glare-y`, `--glare-opacity`). Strictly no-ops on coarse pointers and reduced motion, and clears `willChange`/`transformStyle` after leave.
- **`src/utils/obfuscate.ts`**: Offset char-code email reconstruction (`getEmailAddress`, `getObfuscatedEmailLabel`, `openMailClient`). Call ONLY in client handlers or post-hydration state; never emit raw `mailto:` in SSR HTML.
- **`src/contexts/ThemeContext.tsx`**: Persists `dark`/`light` preference in `localStorage`, updates `colorScheme` + `theme-color`, finishes running CSS transitions via one-shot anti-smear pattern, and runs `runThemeSweep()` with graceful fallback to circular View Transition (`360ms`) or `300ms` CSS fade (instant under `prefers-reduced-motion`).
- **`src/lib/liquidGlassTheme.ts`**: Portfolio-authored WebGL2 theme sweep controller exporting `warmThemeSweep` (two-stage idle module preload + toggle-triggered lean pre-warm) and `runThemeSweep` wrapping verbatim `sweepPage` (`look: 'band'`, `from: 'top'`, `sweepFrom(triggerEl, 'center')`, snappy `gather: 80ms`, `snap: 90ms`, `release: 140ms`, `run: 950ms`, `waitForGlassRepaint(115, 95)`) with Portfolio Signature OKLCH Cosine Palettes.
- **`src/components/liquid-glass/*` (MIT Vendor Kit - DO NOT EDIT)**: Verbatim WebGL2 Liquid Glass registry primitives (`GlassButton`, `GlassTabs`, `GlassLens`, `GlassSwap`, `GlassSearch`, `GlassLayer`, `sweepPage`, `engine.ts`, `dom-snapshot.ts`, `glass-wave-renderer.ts`) paired with `@ui-sdk/core@0.1.0-beta.13`, `@ui-sdk/react@0.1.0-beta.13`, and local skill `.agents/skills/liquid-glass`. Ignored in ESLint and exempt from `verify-portfolio.mjs` Checks 2 and 3 only.

## 6. Security Headers & Cal.eu Invariants

- **`next.config.ts` Security Headers**: Enforces `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `COOP: same-origin`, `CORP: same-origin`, `HSTS` preload, strict `Permissions-Policy`, and `Content-Security-Policy`.
- **Cal.eu CSP + Embed URL Invariant**:
  - `next.config.ts:66` `frame-src` MUST include BOTH `https://cal.eu https://*.cal.eu` AND `https://cal.com https://*.cal.com` (Cal.eu embeds redirect to `app.eu.cal.com`).
  - `CalBookingModal.tsx:11,34` MUST point the iframe to `https://app.eu.cal.com/myself-karim/30min?embed=true&layout=month_view&theme=${theme}`. NEVER switch back to `/30min/embed`, which hides `<body>` waiting for `embed.js` postMessage and renders a blank box.
- **Zero SSR `mailto:` & Zero CV Routes**: Never render `<a href="mailto:...">` during SSR, and never expose `public/resume*.pdf` or CV preview modals.
