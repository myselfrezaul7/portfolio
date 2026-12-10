# AGENTS.md - Portfolio Agent Router

Md Rezaul Karim's portfolio (`mdkarim.vercel.app`): Next.js 16 App Router, React 19, TypeScript, CSS Modules + Hybrid Two-Tier Liquid Glass (`src/components/liquid-glass/*` verbatim WebGL2 vendor kit + Obsidian/Porcelain `--glass-*` CSS Modules), Framer Motion, Three.js, deployed on Vercel.
Dev shell is Windows PowerShell 5.1: chain commands with `;` (never `&&` or `||`) and use PowerShell cmdlets instead of POSIX flags.

## Non-Negotiable House Rules

- **Zero em/en dashes**: NEVER use U+2014 or U+2013 in copy, code, comments, docs, or commits. Use commas, periods, colons, or ASCII `-`.
- **Zero named AI tools**: NEVER name AI tool brands in copy or metadata. Keep references generic (`AI-Assisted Workflows`, `Prompt Engineering`).
- **Justified prose**: Keep `text-align: justify; hyphens: auto; -webkit-hyphens: auto;` on all content paragraphs.
- **No public CV**: NEVER add CV PDFs (`public/resume*.pdf`) or CV preview/download UI. Use `"Full CV available upon request"` only.
- **Student compliance & facts**: Keep `"Non-Commercial Project"` disclosures on voluntary/student projects (NexTep Edu, PetBhai, etc.). Never invent metrics, dates, or roles.
- **Styling & Liquid Glass**: Portfolio JSX uses CSS Modules + `src/app/globals.css` tokens (Obsidian dark default + `[data-theme="light"]` Porcelain + `--glass-*` tokens; NO Tailwind utility classes in portfolio JSX). `globals.css` loads Tailwind v4 utilities-only (NO Preflight) strictly for the verbatim MIT `src/components/liquid-glass/*` WebGL2 kit (paired with `.agents/skills/liquid-glass`); NEVER edit vendor files inside `src/components/liquid-glass/`. Verify 375px + 1440px, guard hovers with `@media (hover: hover) and (pointer: fine)`, and keep `whileTap` touch feedback.
- **Git safety**: NEVER `git commit` or `git push` without an explicit user command. Run verification + build before committing, and ALWAYS state commit/push status in every final reply.
- **Scoped edits**: Read before editing/deleting; modify only requested files; do not add unrequested sections or routes.

## Smart Token-Conscious Workflow

- Handle targeted 1-2 file lookups/edits directly.
- Spawn parallel subagents/swarms only when work genuinely splits across independent files/domains or needs independent QA.
- For structural or multi-file changes, draft `implementation_plan.md` first and wait for user approval before editing.

## Fast Verification Commands

```powershell
npm run verify:rules   # <1s (scripts/verify-portfolio.mjs): PostCSS, dashes, AI brands (vendor liquid-glass/ exempt from Checks 2-3 only), CV, Non-Commercial, justify (13 modules), Cal.eu/CSP
npx tsc --noEmit       # Strict TypeScript check
npm run build          # Full Next.js 16 production build
```

## Progressive-Disclosure Index

Read **ONLY** the doc matching your task before scanning `src/`:

- `docs/ai/ARCHITECTURE.md` -> Routes, component map, `#id` anchors, `portfolio:*` events, hooks, mobile carousel API, Cal.eu/CSP invariants.
- `docs/ai/PROFILE_FACTS.md` -> Verified career/volunteer/project/education facts, dates, metrics, and student-visa compliance guardrails.
- `docs/ai/DESIGN_SYSTEM.md` -> CSS tokens, dark/light themes, breakpoints, mobile carousel pattern, 120Hz motion & touch-hover contract.
- `docs/ai/WORKLOG.md` -> Key commits, resolved pitfalls (do not regress), and active planned roadmap.
