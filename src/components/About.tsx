'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  GraduationCap,
  Briefcase,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Compass,
} from 'lucide-react';
import { useMobileCarousel } from '@/hooks/useMobileCarousel';
import ScrollReveal from './animations/ScrollReveal';
import MobileCarouselControls from './ui/MobileCarouselControls';
import styles from './About.module.css';

const impactTiles = [
  {
    value: '450K+',
    label: 'Community Members',
    sub: 'Scaled across 2 platforms',
  },
  {
    value: '-25%',
    label: 'Clinical Wait-Time Cut',
    sub: '40 min -> 30 min redesign',
  },
  {
    value: '17',
    label: 'Study Guides & Tracker',
    sub: 'Bilingual Next.js + Supabase',
  },
  {
    value: '3',
    label: 'Bridged Domains',
    sub: 'PMO · SAP/BI · Web/App',
  },
];

interface TimelineEntry {
  id: string;
  period: string;
  role: string;
  org: string;
  type: 'work' | 'education';
  summary: string;
  projectSlug?: string;
}

const timelineEntries: TimelineEntry[] = [
  {
    id: 'fh-swf-coord',
    period: '03/2026 - Present',
    role: 'Web & Project Coordinator (Voluntary)',
    org: 'Fachhochschule Südwestfalen',
    type: 'work',
    summary:
      'Administer the official IMIS university portal with FirstSpirit CMS privileges and coordinate cross-functional campus events and web releases on Jira Kanban boards.',
    projectSlug: 'fh-swf-digital-ops',
  },
  {
    id: 'nextep-edu',
    period: '05/2025 - 03/2026',
    role: 'Technical Project Lead (Non-Commercial Project)',
    org: 'NexTep Edu',
    type: 'work',
    summary:
      'Voluntary, non-commercial technical project: mapped end-to-end student admissions in BPMN 2.0, deployed the bilingual 17-country Next.js platform, and shipped a private Supabase self-service application tracker.',
    projectSlug: 'nextep-edu',
  },
  {
    id: 'ma-imis',
    period: '03/2025 - Present',
    role: 'M.A. International Management & Information Systems (IMIS)',
    org: 'Fachhochschule Südwestfalen · Soest, Germany',
    type: 'education',
    summary:
      'Graduate specialization in SAP BW/4HANA data warehousing, BPMN 2.0 process management, enterprise information systems, and digital transformation.',
    projectSlug: 'sap-bw4hana-edw',
  },
  {
    id: 'renaissance',
    period: '02/2023 - 03/2024',
    role: 'Data & Operations Analyst',
    org: 'Renaissance Diagnostic Care',
    type: 'work',
    summary:
      'Mapped clinical patient flows to cut average on-site wait times by 25% (40 to 30 min) and ran daily ETL demographic & reagent analytics across 100+ patient samples.',
    projectSlug: 'renaissance-diagnostic',
  },
  {
    id: 'bba',
    period: '10/2016 - 05/2022',
    role: 'B.B.A. in Management (Grade: 2.1)',
    org: 'National University, Bangladesh',
    type: 'education',
    summary:
      'Built core foundations in Business Statistics, Operations & Supply Chain Management, Information Technology, and Financial Management.',
  },
];

const quickFacts = [
  { icon: MapPin, label: 'Location', value: 'Soest, Germany (CET/CEST)' },
  { icon: GraduationCap, label: 'Degree', value: 'M.A. IMIS · 3rd Semester' },
  { icon: Briefcase, label: 'Target Roles', value: 'Working Student · PMO · SAP/BI' },
];

const languages = [
  { name: 'Bengali', level: 'Native', dots: 5 },
  { name: 'English', level: 'C1 · IELTS 7.0', dots: 4 },
  { name: 'German', level: 'A2 · Elementary', dots: 2 },
];

const pptPillars = [
  {
    step: '01',
    title: 'People',
    desc: 'Align owners, teams, and daily incentives first.',
  },
  {
    step: '02',
    title: 'Process',
    desc: 'Map BPMN 2.0 flows and strip handoff drag.',
  },
  {
    step: '03',
    title: 'Technology',
    desc: 'Ship lean SAP, BI, and web tools teams adopt.',
  },
];

export default function About() {
  const [activeTimelineId, setActiveTimelineId] = useState<string | null>(
    timelineEntries[0].id
  );

  const {
    trackRef: profileCardsTrackRef,
    activeIndex: profileCardIndex,
    canScrollPrev: canScrollProfilePrev,
    canScrollNext: canScrollProfileNext,
    scrollToIndex: scrollToProfileCard,
    step: stepProfileCards,
  } = useMobileCarousel({ itemCount: 3 });

  const handleOpenProjectCaseStudy = (e: React.MouseEvent, slug: string) => {
    e.stopPropagation();
    window.dispatchEvent(
      new CustomEvent('portfolio:open-project', { detail: { slug } })
    );
  };

  const handleScrollToContact = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const contactSection = document.getElementById('contact');
    contactSection?.scrollIntoView({ behavior: 'smooth' });
    window.history.pushState(null, '', '#contact');
  };

  return (
    <section id="about" className={styles.about} aria-label="About Md Rezaul Karim">
      <div className={styles.container}>
        <ScrollReveal>
          <div className={styles.header}>
            <span className={styles.eyebrow}>Executive Profile</span>
            <h2 className={styles.sectionTitle}>People · Process · Technology</h2>
          </div>
        </ScrollReveal>

        {/* 4-Tile Compact Impact Strip */}
        <ScrollReveal delay={0.05}>
          <div className={styles.impactStrip} aria-label="Quantified career highlights">
            {impactTiles.map((tile, idx) => (
              <motion.div
                key={tile.label}
                className={styles.impactTile}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.36, delay: idx * 0.06 }}
              >
                <span className={styles.impactValue}>{tile.value}</span>
                <span className={styles.impactLabel}>{tile.label}</span>
                <span className={styles.impactSub}>{tile.sub}</span>
              </motion.div>
            ))}
          </div>
        </ScrollReveal>

        {/* Row 1: Symmetrical Operating Thesis + Career & Education Timeline */}
        <div className={styles.bentoGrid}>
          <ScrollReveal delay={0.08} className={styles.gridRevealSlot}>
            <div className={`${styles.bentoCard} ${styles.thesisCard}`}>
              <span className={styles.cardLabel}>
                <Compass size={14} aria-hidden="true" />
                Operating Thesis
              </span>
              <h3 className={styles.thesisHeadline}>
                Making organizations run measurably smarter where operational rigor meets applied engineering.
              </h3>
              <p className={styles.bio}>
                I am a 3rd-semester M.A. candidate in{' '}
                <strong>International Management and Information Systems (IMIS)</strong> at
                Fachhochschule Südwestfalen specializing in SAP BW/4HANA, BPMN 2.0 process
                design, and Agile IT PMO. Across my voluntary{' '}
                <strong>FH Südwestfalen</strong> coordinator role, clinical analytics at{' '}
                <strong>Renaissance Diagnostic Care</strong> (<strong>-25% wait times</strong>),
                completed <strong>Non-Commercial Project</strong> builds (
                <strong>NexTep Edu</strong> and <strong>PetBhai</strong>), and voluntary
                stewardship of <strong>450,000+ animal-welfare community members</strong>, I
                apply <strong>People, Process, and Technology</strong> to align stakeholders,
                strip workflow drag, and deliver practical systems teams adopt.
              </p>

              <div className={styles.contactCtaRow}>
                <a
                  href="#contact"
                  onClick={handleScrollToContact}
                  className={styles.getInTouchBtn}
                >
                  <span>Let&apos;s Connect</span>
                  <ArrowRight
                    size={15}
                    className={styles.getInTouchArrow}
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.12} className={styles.gridRevealSlot}>
            <div className={`${styles.bentoCard} ${styles.timelineCard}`}>
              <div className={styles.timelineHeader}>
                <h3 className={styles.timelineTitle}>Career &amp; Education Timeline</h3>
                <span className={styles.timelineHint}>Tap to inspect</span>
              </div>

              <div className={styles.timelineList} role="list">
                {timelineEntries.map((entry) => {
                  const isActive = activeTimelineId === entry.id;
                  const Icon = entry.type === 'education' ? GraduationCap : Briefcase;

                  return (
                    <div
                      key={entry.id}
                      role="listitem"
                      className={`${styles.timelineItem} ${
                        isActive ? styles.timelineItemActive : ''
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isActive}
                        onClick={() =>
                          setActiveTimelineId((prev) =>
                            prev === entry.id ? null : entry.id
                          )
                        }
                        className={styles.timelineTrigger}
                      >
                        <div className={styles.timelineTop}>
                          <span className={styles.timelineDot} aria-hidden="true">
                            <Icon size={14} />
                          </span>
                          <div className={styles.timelineTitleWrap}>
                            <span className={styles.timelineRole}>{entry.role}</span>
                            <span className={styles.timelineOrg}>{entry.org}</span>
                          </div>
                          <span className={styles.timelinePeriod}>{entry.period}</span>
                          <ChevronDown
                            size={15}
                            className={`${styles.timelineChevron} ${
                              isActive ? styles.timelineChevronOpen : ''
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            style={{ overflow: 'hidden' }}
                          >
                            <div className={styles.timelineDetails}>
                              <p className={styles.timelineSummary}>{entry.summary}</p>
                              {entry.projectSlug && (
                                <button
                                  type="button"
                                  onClick={(e) =>
                                    handleOpenProjectCaseStudy(e, entry.projectSlug!)
                                  }
                                  className={styles.timelineCaseLink}
                                >
                                  <span>Inspect related case study</span>
                                  <ArrowUpRight size={14} aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Row 2: 3 Standalone Modular Profile Cards (Desktop 3-Col Bento / Mobile Carousel) */}
        <ScrollReveal delay={0.14}>
          <div className={styles.profileCardsSection}>
            <div className={styles.carouselViewport}>
              <div
                ref={profileCardsTrackRef}
                className={styles.profileCardsTrack}
                aria-label="Profile overview, languages, and PPT decision lens"
              >
                {/* Card 01: At a Glance */}
                <article className={styles.profileCard}>
                  <div className={styles.profileCardHeader}>
                    <span className={styles.profileCardIndex}>01</span>
                    <h3 className={styles.profileCardHeading}>At a Glance</h3>
                  </div>
                  <div className={styles.factsList}>
                    {quickFacts.map((fact) => (
                      <div key={fact.label} className={styles.factRow}>
                        <div className={styles.factIcon} aria-hidden="true">
                          <fact.icon size={16} strokeWidth={1.75} />
                        </div>
                        <div className={styles.factText}>
                          <span className={styles.infoLabel}>{fact.label}</span>
                          <span className={styles.infoValue}>{fact.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>

                {/* Card 02: Languages */}
                <article className={styles.profileCard}>
                  <div className={styles.profileCardHeader}>
                    <span className={styles.profileCardIndex}>02</span>
                    <h3 className={styles.profileCardHeading}>Languages</h3>
                  </div>
                  <div className={styles.languagesList}>
                    {languages.map((lang) => (
                      <div
                        key={lang.name}
                        className={styles.languageRow}
                        aria-label={`${lang.name}: ${lang.level}`}
                      >
                        <div className={styles.languageMeta}>
                          <span className={styles.languageName}>{lang.name}</span>
                          <span className={styles.languageLevel}>{lang.level}</span>
                        </div>
                        <div className={styles.langDots} aria-hidden="true">
                          {[1, 2, 3, 4, 5].map((dot) => (
                            <span
                              key={dot}
                              className={`${styles.langDot} ${
                                dot <= lang.dots ? styles.langDotFilled : ''
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </article>

                {/* Card 03: PPT Decision Lens */}
                <article className={styles.profileCard}>
                  <div className={styles.profileCardHeader}>
                    <span className={styles.profileCardIndex}>03</span>
                    <h3 className={styles.profileCardHeading}>PPT Decision Lens</h3>
                  </div>
                  <div className={styles.pptList}>
                    {pptPillars.map((pillar) => (
                      <div key={pillar.title} className={styles.pptRow}>
                        <span className={styles.pptBadge}>{pillar.step}</span>
                        <div className={styles.pptCopy}>
                          <span className={styles.pptKey}>{pillar.title}</span>
                          <p className={styles.pptDesc}>{pillar.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              </div>

              <div
                className={`${styles.peekFade} ${
                  !canScrollProfileNext ? styles.peekFadeHidden : ''
                }`}
                aria-hidden="true"
              />
            </div>

            <MobileCarouselControls
              count={3}
              activeIndex={profileCardIndex}
              canScrollPrev={canScrollProfilePrev}
              canScrollNext={canScrollProfileNext}
              onSelect={scrollToProfileCard}
              onStep={stepProfileCards}
              label="profile card"
            />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
