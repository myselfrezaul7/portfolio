# Portfolio Design System & Polish Contract

Single source of truth for styling, tokens, responsive layout, mobile carousels, and 120Hz motion in `portfolio-rezaul`.

## 1. Styling Architecture
- **Stack**: Next.js 16 App Router + **CSS Modules** (`*.module.css`) + `src/app/globals.css`. Do NOT use Tailwind utility classes in JSX.
- **Themes**: Dark mode is default (`:root`, `html[data-theme="dark"]`). Light mode ("Porcelain / Alabaster") overrides tokens under `[data-theme="light"]`, managed by `src/contexts/ThemeContext.tsx` (View Transition API circular clip-path reveal + CSS fallback + pre-paint theme script in `src/app/layout.tsx`).
- **Module Scoping**: Write light-theme overrides inside CSS Modules as `:global([data-theme="light"]) .selector`.
- **Fonts**: `Inter` (`--font-sans`) for UI/copy; `JetBrains Mono` (`--font-mono`, `.mono-label`) for eyebrows, metrics, counters, and telemetry.

## 2. Core CSS Custom Properties (`src/app/globals.css`)
| Token | Dark (`:root`) | Light (`[data-theme="light"]`) | Usage |
|---|---|---|---|
| `--bg-primary` | `#0a0a0a` | `#fafafa` | Base page canvas |
| `--bg-secondary` | `#111111` | `#f4f5f7` | Alternating sections, recessed containers |
| `--bg-tertiary` | `#1a1a1a` | `#eaedf1` | Tags, pills, subtle interactive surfaces |
| `--bg-card` | `#161616` | `#ffffff` | Primary card surface |
| `--bg-card-hover` | `#1e1e1e` | `#f7f8fa` | Interactive card hover fill |
| `--text-primary` | `#ffffff` | `#111317` | Headings, high-contrast foreground |
| `--text-secondary` | `#a3a3a3` | `#3b414c` | Paragraphs, descriptions |
| `--text-tertiary` | `#8a8a8a` | `#5d6574` | Metadata, timestamps, subtle captions |
| `--accent` / `--accent-hover` | `#4a9b9b` / `#5fb3b3` | `#0f766e` / `#0d5e58` | Teal brand accent & hover state |
| `--border` / `--border-hover` | `#262626` / `#404040` | `#e2e6ec` / `#c5cdd8` | Hairline borders & active outlines |
| `--transition-fast` | `150ms cubic-bezier(0.22, 1, 0.36, 1)` | same | Micro-interactions, button feedback |
| `--transition-normal` | `280ms cubic-bezier(0.22, 1, 0.36, 1)` | same | Card hover, theme surface transitions |
| `--transition-slow` | `480ms cubic-bezier(0.22, 1, 0.36, 1)` | same | Image scale, deliberate reveals |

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
- **Canvas Physics (`SupplyChainCanvas.tsx`)**: Use clamped delta-time (`dt`) stepping and zero per-frame object allocations so motion matches 60Hz, 120Hz, and 144Hz displays identically.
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
  (Automated check enforced across 11 content CSS modules via `npm run verify:rules`.)
- **Headings & Numbers**: Apply `text-wrap: balance` on headings and `font-variant-numeric: tabular-nums` on live metrics, clocks, and carousel counters.
- **Visual Restraint**: Favor crisp `1px` hairlines and subtle teal ambiance over heavy neon box-shadow glows. Keep the Hero portrait completely clean (zero overlaid text badges). Do NOT reintroduce a Role-Guided Quick Composer in `Contact` or any public CV download/preview UI.
