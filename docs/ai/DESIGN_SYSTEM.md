# Portfolio Design System & Polish Contract

Single source of truth for styling, tokens, responsive layout, mobile carousels, and 120Hz motion in `portfolio-rezaul`.

## 1. Styling Architecture & Hybrid Two-Tier Liquid Glass
- **Stack**: Next.js 16 App Router + **CSS Modules** (`*.module.css`) + `src/app/globals.css`. Do NOT use Tailwind utility classes in portfolio JSX.
- **Tailwind v4 Utilities-Only Cascade (`globals.css`)**: Loads `@layer theme, base, components, utilities;` + `@import "tailwindcss/theme.css" layer(theme);` + `@import "tailwindcss/utilities.css" layer(utilities);` (NO Preflight) + `@custom-variant dark` strictly so the verbatim MIT WebGL2 kit in `src/components/liquid-glass/*` renders pixel-identically. Base resets (`*`, `html`, `body`, `a, button`) live in `@layer base`, while all portfolio CSS Modules remain unlayered (highest specificity).
- **Two-Tier Liquid Glass System**:
  - **Tier 1 (Flagship WebGL2 Refractive Controls)**: Verbatim `src/components/liquid-glass/*` (`GlassButton`, `GlassTabs`/`GlassLens`, `GlassSwap`, `sweepPage` via `src/lib/liquidGlassTheme.ts` + `.agents/skills/liquid-glass`). NEVER edit vendor files inside `src/components/liquid-glass/`. Keep `overflow: visible` on immediate wrappers, `>= 12px` gaps between adjacent `GlassButton`s, and solid RGB `backgroundColor` (never `linear-gradient` or `!important`) on tinted `GlassButton` hosts.
  - **Tier 2 (Calibrated Obsidian/Porcelain CSS Modules)**: Shared `--glass-*` tokens drive floating chrome (`Navbar`, `ThemeToggle`, `ScrollToTop`, `MobileCarouselControls`, `CommandPalette`, `CalBookingModal` header, `ProjectCaseStudyDrawer` sticky bars), filter chips, segmented switchers, icon tiles, and secondary pills across dark and light modes.
- **Themes**: Dark mode ("Obsidian") is default (`:root`, `color-scheme: dark`). Light mode ("Porcelain / Alabaster") overrides tokens under `[data-theme="light"]` (`color-scheme: light`), driven by `ThemeContext.tsx` + `src/lib/liquidGlassTheme.ts` (`sweepPage` WebGL2 luminous band wave -> circular View Transition fallback -> 300ms CSS fade -> instant reduced-motion swap) + pre-paint boot script in `src/app/layout.tsx`.
- **Module Scoping**: Write light-theme overrides inside CSS Modules as `:global([data-theme="light"]) .selector`.
- **Fonts**: `Inter` (`--font-sans`) for UI/copy; `JetBrains Mono` (`--font-mono`, `.mono-label`) for eyebrows, metrics, counters, and telemetry.

## 2. Core & Liquid Glass CSS Custom Properties (`src/app/globals.css`)
| Token | Obsidian Dark (`:root`) | Porcelain Light (`[data-theme="light"]`) | Usage |
|---|---|---|---|
| `--bg-primary` | `#0a0a0a` | `#fafafa` | Base page canvas |
| `--bg-secondary` | `#111111` | `#f4f5f7` | Alternating sections, recessed containers |
| `--bg-tertiary` | `#1a1a1a` | `#eaedf1` | Tags, subtle recessed pills |
| `--bg-card` | `#161616` | `#ffffff` | Primary solid readable card surface |
| `--bg-card-hover` | `#1e1e1e` | `#f7f8fa` | Interactive card hover fill |
| `--text-primary` | `#ffffff` | `#111317` | Headings, high-contrast foreground |
| `--text-secondary` | `#a3a3a3` | `#3b414c` | Paragraphs, descriptions |
| `--text-tertiary` | `#8a8a8a` | `#5d6574` | Metadata, timestamps, captions |
| `--accent` / `--accent-hover` | `#4a9b9b` / `#5fb3b3` | `#0f766e` / `#0d5e58` | Teal brand accent & high-contrast hover/label state |
| `--border` / `--border-hover` | `#262626` / `#404040` | `#e2e6ec` / `#c5cdd8` | Hairline borders & active outlines |
| `--glass-bg` / `--glass-bg-hover` | `rgba(20, 22, 26, 0.62)` / `rgba(30, 34, 40, 0.74)` | `rgba(255, 255, 255, 0.74)` / `rgba(255, 255, 255, 0.88)` | Standard & hovered glass surface fill |
| `--glass-bg-strong` | `rgba(14, 16, 20, 0.78)` | `rgba(255, 255, 255, 0.86)` | Floating chrome, FABs, dialogs, sticky modal bars |
| `--glass-border` / `--glass-border-hover` | `rgba(255, 255, 255, 0.16)` / `rgba(255, 255, 255, 0.28)` | `rgba(15, 23, 42, 0.10)` / `rgba(15, 23, 42, 0.18)` | Crisp glass perimeter stroke |
| `--glass-rim-top` / `--glass-rim-bottom` | `rgba(255, 255, 255, 0.34)` / `rgba(255, 236, 220, 0.10)` | `rgba(255, 255, 255, 0.95)` / `rgba(15, 23, 42, 0.06)` | Asymmetric inner specular top & bottom caustic bevel |
| `--glass-outer-outline` | `rgba(0, 0, 0, 0.45)` | `rgba(15, 23, 42, 0.07)` | 0.5px outer silhouette separation ring |
| `--glass-shadow` / `--glass-shadow-hover` | Deep obsidian contact + ambient | Soft slate contact + ambient | Floating glass elevation shadows |
| `--glass-accent-bg` / `--glass-accent-border` / `--glass-accent-rim` | Teal dark translucent tint (`0.20` / `0.42` / `0.50`) | Teal light translucent tint (`0.12` / `0.30` / white `0.85`) | Brand-tinted interactive glass pills & CTAs |
| `--glass-blur` / `--glass-sat` / `--glass-press-flash` | `14px` / `1.5` / `0.16` | `14px` / `1.5` / `0.30` | Calibrated backdrop blur, saturation & press flash |
| `--transition-fast` / `normal` / `slow` | `150ms` / `280ms` / `480ms` `cubic-bezier(0.22, 1, 0.36, 1)` | same | Explicit compositor-only motion curves |

## 3. Responsive Breakpoints & Layout Contract
- **Key Viewports**: `375px` (mobile QA baseline), `640px` (compact grid wrap), `768px` (mobile carousel -> desktop grid inflection), `1024px` (multi-column desktop bento), `1440px` (desktop QA baseline; `--container-max: 1200px`).
- **Container Padding**: `0 20px` (`< 768px`), `0 48px` (`>= 768px`), `0 64px` (`>= 1024px`). Keep `20px` consistent across all mobile sections.
- **Section Spacing**: `52px 0` (`< 768px`), `88px 0` (`>= 768px`; `.section` utility uses `100px 0`).
- **Overflow Safety**: Use `overflow-x: clip` on `html`, `body`, and full-bleed carousel sections (avoids breaking `sticky` or `fixed` overlays while blocking horizontal page bleed).
- **Anchor Offset (`globals.css`)**: `section[id], div[id], article[id]` enforce `scroll-margin-top: 84px` (`< 768px`) and `100px` (`>= 768px`) so the fixed floating `Navbar` never clips jumped headings.

## 4. Mobile Carousel Standard (`< 768px`)
- **Primitives**: Pair `useMobileCarousel` (`src/hooks/useMobileCarousel.ts`) with `<MobileCarouselControls>` (`src/components/ui/MobileCarouselControls.tsx`) rendered directly beneath the track (`display: none` at `>= 768px`).
- **Track CSS**:
  ```css
  display: flex;
  flex-direction: row;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  margin-inline: -20px;
  padding-inline: 20px;
  scroll-padding-inline: 20px;
  gap: 14px;
  align-items: stretch;
  ```
- **Slide Geometry**: `flex: 0 0 84vw` to `86vw` (`max-width: 330px-345px`, `scroll-snap-align: start; scroll-snap-stop: always;`) to expose a clear right-edge peek of the next card.
- **Reveal & Layout Guardrails**:
  - Wrap the outer track once in `<ScrollReveal>`; NEVER nest per-card `whileInView` inside a horizontal scroll track (off-screen cards stay invisible).
  - Do NOT apply Framer Motion `layout` projection to slides below `768px` (render plain divs on mobile like `Projects.tsx` `isMobileViewport` so snap scrolling stays native and jitter-free).
  - Keep `trackRef` mounted across tab/filter switches and pass `resetKey` to `useMobileCarousel` so listeners persist cleanly.

## 5. 120Hz+ Performance & Touch Polish Rules
- **Ambient Hero Backdrop (`Hero.module.css`)**: Zero-JS dual-lobe radial spotlight plus softly masked 28px architectural dot pattern (`.ambientStage`) replaces the retired Three.js canvas, eliminating competing WebGL contexts on first paint while giving Hero `GlassButton`s subtle luminance depth to refract.
- **Compositor-Only Transitions**: Specify explicit properties (`transform`, `opacity`, `background-color`, `border-color`, `color`, `box-shadow`). NEVER use `transition: all`.
- **Hover Guard**: Gate all hover transforms, lifts, and glow rules behind `@media (hover: hover) and (pointer: fine)` so touch taps never leave sticky hover states.
- **3D Tilt Guard (`useTilt.ts`)**: Remains completely idle (`IDLE_STYLE = {}`, no permanent `will-change` layer promotion) on coarse pointers or when `prefers-reduced-motion: reduce` is active.
- **Touch & Viewport Safety**:
  - Minimum `16px` font size on form inputs under `< 768px` to prevent iOS Safari auto-zoom.
  - Use `dvh` (`100dvh` / `92dvh`) and `env(safe-area-inset-bottom)` on modals, bottom sheets, drawers, and mobile menus.
  - Respect `@media (prefers-reduced-motion: reduce)` across all CSS keyframes, `Marquee`, `ScrollReveal`, `ThemeContext`, and `useMobileCarousel`.

## 6. Typography, Copy & Visual Restraint
- **Paragraph Justification**: ALL narrative content paragraphs MUST keep:
  ```css
  text-align: justify;
  hyphens: auto;
  -webkit-hyphens: auto;
  ```
  (Automated check enforced across 13 content CSS modules via `npm run verify:rules`.)
- **Headings & Numbers**: Apply `text-wrap: balance` on headings and `font-variant-numeric: tabular-nums` on live metrics, clocks, and carousel counters.
- **Visual Restraint**: Reserve Liquid Glass refraction and `backdrop-filter` for interactive controls, segmented tabs, and floating chrome. Keep long-form justified prose containers, `CalBookingModal` iframe host, and scrolling mobile carousel card bodies solid and crisp (subtle `1px` top specular hairline only). Keep the Hero portrait completely clean (zero overlaid text badges). Do NOT reintroduce a Role-Guided Quick Composer in `Contact` or any public CV download/preview UI.
