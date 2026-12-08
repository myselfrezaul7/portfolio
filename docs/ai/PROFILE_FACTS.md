# Profile Facts & Compliance Truth Sheet

Single source of truth for Md Rezaul Karim's verified profile data, project dates, metrics, and student-status compliance guardrails. Never invent metrics, mix up timelines, or weaken Non-Commercial disclosures.

## 1. Identity & Location

| Field | Verified Value |
|---|---|
| Full Name | Md Rezaul Karim |
| Location & Timezone | Soest, Germany (`Europe/Berlin`, CET/CEST) |
| Current Program | M.A. International Management & Information Systems (IMIS), 3rd Semester (`03/2025 - Present`) |
| University | Fachhochschule Südwestfalen (Soest Campus, Germany) |
| Domain Positioning | Data Analytics · Supply Chain Operations · SAP BI · IT Project Management (People, Process, Technology lens) |
| Target Opportunities | Working Student (Werkstudent), Internship, and Master Thesis roles across Germany |

## 2. Verified Roles & Projects Truth Table

Exact confirmed Selected Work order (`src/data/projects.ts`, `id: 1..6`): `1. fh-swf-digital-ops`, `2. renaissance-diagnostic`, `3. sap-bw4hana-edw`, `4. nextep-edu`, `5. petbhai-ecosystem`, `6. community-operations`.

| # | Initiative / Org | Confirmed Dates | Status & Nature | Verified Role | Verified Facts & Metrics (Only Use These) | Case Study / Blog Slug |
|---|---|---|---|---|---|---|
| 1 | **Fachhochschule Südwestfalen** (IMIS Portal & Events) | `03/2026 - Present` | Active · **Voluntary Role** | Web & Project Coordinator (Voluntary) | FirstSpirit CMS administrator privileges for official IMIS News & Alumni pages; Jira Kanban event PMO (2026 IMIS Smart Cricket Championship, Badminton Day; 100% subtasks done). Surfaced in `#roles` (`ActiveRoles.tsx`). | `fh-swf-digital-ops` / *(none)* |
| 2 | **Renaissance Diagnostic Care** (Dhaka) | `02/2023 - 03/2024` | Past · Professional role | Data & Operations Analyst | Daily data entry & evening physical-log reconciliation for 100+ patient samples in Excel/Google Sheets; weekly PowerPoint charts for leadership that uncovered an urban-vs-rural gap and prompted rural outreach; patient-journey mapping cutting average on-site wait time by 25% (40 min -> 30 min). | `renaissance-diagnostic` / `lab-data` |
| 3 | **SAP BW/4HANA EDW** (IMIS Coursework) | `09/2025 - 12/2025` | Completed · Academic project | SAP BI Architect (IMIS Project) | Multi-layer LSA++ Enterprise Data Warehouse in SAP HANA Studio: DataSources, Master Data InfoObjects, ADSOs & DTPs, Star Schema CompositeProviders, and executive BW Queries. | `sap-bw4hana-edw` / *(none)* |
| 4 | **NexTep Edu** | `05/2025 - 03/2026` | Concluded · **Non-Commercial Project** | Voluntary Technical Project Lead | Voluntary, zero-compensation project; mapped student admissions in BPMN 2.0 as the team playbook, shipped bilingual (EN/BN) Next.js site with 17 country study guides, and built a private Supabase email-link `/track` application portal mapped 1:1 to BPMN milestones. | `nextep-edu` / `building-nextep-edu` |
| 5 | **PetBhai** | `07/2025 - 11/2025` | Completed prototype · **Non-Commercial Project** | Creator & Product Architect (Voluntary) | Completed bilingual (EN/BN) Web PWA & native Android systems prototype exploring pet care workflows, 4-state SKU inventory machine (`Available -> In Basket -> Confirmed -> Dispatched`), live community Q&A, adoption listings, and vet clinic workflows supporting street animal welfare. Zero commercial trading or revenue. | `petbhai-ecosystem` / `building-petbhai` |
| 6 | **Catwaala & Kuttawaala** (Animal Welfare Communities) | `2018 - Present` | Active · **Non-Commercial Project** (Voluntary) | Founder & Operations Steward (Voluntary) | Scaled Dog Lovers of Bangladesh & Cat Lovers of Bangladesh to 450,000+ members; delegated daily ops to 5 shift moderators with mandatory clinic-proof fundraising SOPs, automated emergency keyword triage, cross-timezone stewardship from Germany, and a 68-district veterinary directory. Surfaced in `#roles` (`ActiveRoles.tsx`). | `community-operations` / `community-moderators` |

## 3. Education & Languages

| Type | Details | Period |
|---|---|---|
| Graduate Degree | M.A. International Management & Information Systems (IMIS), Fachhochschule Südwestfalen, Soest, Germany | `03/2025 - Present` |
| Undergraduate Degree | B.B.A. in Management (Grade: 2.1), National University, Bangladesh | `10/2016 - 05/2022` |
| Languages | Bengali (Native, 5/5) · English (C1 · IELTS 7.0, 4/5) · German (A2 · Elementary, 2/5) | Current |

## 4. Verified Impact Strip Numbers (`About.tsx`)

- `450K+`: Community members scaled across 2 animal-welfare platforms (`Catwaala` & `Kuttawaala`).
- `-25%`: Clinical on-site wait-time cut (`40 min -> 30 min`) at Renaissance Diagnostic Care.
- `17`: Bilingual (EN/BN) study-abroad country guides + private Supabase self-service tracker (`NexTep Edu`).
- `3`: Bridged domains (`PMO · SAP/BI · Web/App`).

## 5. Strict Compliance & Anti-Hallucination Guardrails

1. **German student-status compliance (Non-Commercial framing)**:
   - NEVER describe **PetBhai** or **NexTep Edu** as active commercial businesses, revenue-generating startups, or paid freelance work.
   - ALWAYS retain explicit `Non-Commercial Project` disclosures (zero commercial revenue, trading, or financial compensation) across `src/data/projects.ts`, `src/data/blogPosts.ts`, `src/components/About.tsx`, and `src/components/HowIWork.tsx`.
2. **Zero invented metrics or revived fiction**:
   - NEVER fabricate statistics, team sizes, or automation claims.
   - Specifically NEVER revive previously removed unverified claims such as `"40% faster onboarding"`, `"automated document verification pipelines"`, or `"2 am reagent"` anecdotes.
   - NexTep Edu's BPMN 2.0 diagrams serve as a visual operational playbook (not an automated workflow engine).
3. **Zero public CV files or download UI**:
   - Public CV PDFs (`resume.pdf`, `resume-karim-en.pdf`) and `CvPreviewModal` were intentionally removed.
   - Use strictly `Full CV available upon request` (as in `About.tsx` and `Contact.tsx`).
4. **Copy hygiene**:
   - Zero em dashes (U+2014) or en dashes (U+2013) anywhere.
   - Zero named AI tool brands in copy.
   - Preserve `text-align: justify; hyphens: auto; -webkit-hyphens: auto;` on content paragraphs.

## 6. Confirmed & Applied Compliance Syncs

| Item | Repo Location | Applied State |
|---|---|---|
| Active Roles front band | `src/components/ActiveRoles.tsx` (`#roles`) | Surfaces the 2 genuinely active (`Present`) voluntary roles (`fh-swf-digital-ops`, `community-operations`) right below Hero. |
| Selected Work HR order | `src/data/projects.ts` (`id: 1..6`) | Ordered: FH SWF -> Renaissance -> SAP BW/4HANA -> NexTep Edu -> PetBhai -> Community Ops. |
| PetBhai confirmed dates | `src/data/projects.ts` (`petbhai-ecosystem`) | Synced to `07/2025 - 11/2025` as completed Non-Commercial prototype (kept out of `#roles`). |
| Voluntary & Non-Commercial badges | `src/data/projects.ts`, `src/components/About.tsx` | Added `Voluntary Role` on `fh-swf-digital-ops` (`Web & Project Coordinator (Voluntary)`) and `Non-Commercial Project` on `community-operations` (`Founder & Operations Steward (Voluntary)`). |
| `"Selective Consulting"` removal | `Hero.tsx`, `Contact.tsx`, `Footer.tsx` | Confirmed and removed across Hero availability badge, Contact pills/copy, and Footer tagline. |
| `alumniOf` & student SEO sync | `src/app/layout.tsx` | JSON-LD `alumniOf` aligned to `National University, Bangladesh` and SEO metadata updated to student/IMIS positioning (removed commercial-sounding `"Founder"`). |

## 7. Verified External Links & Contact Channels

| Channel | Verified URL / Rule |
|---|---|
| Portfolio Production URL | `https://mdkarim.vercel.app` |
| Cal.eu Booking Page | `https://cal.eu/myself-karim/30min` |
| Cal.eu Direct Iframe Embed | `https://app.eu.cal.com/myself-karim/30min?embed=true&layout=month_view&theme={theme}` (never `/30min/embed`) |
| LinkedIn | `https://www.linkedin.com/in/myselfkarim` |
| GitHub | `https://github.com/myselfrezaul7` |
| Live Project URLs | `https://www.fh-swf.de/en/karriere/alumni/ehemalige/imis_alumni/index.php` · `https://www.petbhai.com` · `https://www.nextepedu.com` · `https://catwaala.com` |
| Direct Email (Anti-Scrape) | Constructed client-side only via `src/utils/obfuscate.ts` (`getEmailAddress`, `openMailClient`, `getObfuscatedEmailLabel`). NEVER hardcode plaintext email or SSR `mailto:` attributes. |
