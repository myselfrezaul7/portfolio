'use client';

import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useMobileCarousel } from '@/hooks/useMobileCarousel';
import ScrollReveal from './animations/ScrollReveal';
import MobileCarouselControls from './ui/MobileCarouselControls';
import styles from './ActiveRoles.module.css';

interface ActiveRoleItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  statusBadge: string;
  metric: string;
  projectSlug: string;
  summary: string;
  icon: LucideIcon;
}

const ACTIVE_ROLES: ActiveRoleItem[] = [
  {
    id: 'fh-swf',
    role: 'Web & Project Coordinator',
    organization: 'Fachhochschule Südwestfalen',
    period: '03/2026 - Present',
    statusBadge: 'Active · Voluntary',
    metric: 'CMS Admin · Jira',
    projectSlug: 'fh-swf-digital-ops',
    summary:
      'Administer official IMIS News and Alumni pages in FirstSpirit CMS and run Agile Jira Kanban coordination across cross-functional campus events.',
    icon: Building2,
  },
  {
    id: 'community-ops',
    role: 'Operations Steward',
    organization: 'Catwaala & Kuttawaala (450K+ Communities)',
    period: '2018 - Present',
    statusBadge: 'Active · Voluntary · Non-Commercial',
    metric: '450K+ Members',
    projectSlug: 'community-operations',
    summary:
      'Direct remote cross-timezone governance across 5 delegated moderators with verified clinic-proof SOPs, automated emergency triage, and a 68-district clinic directory.',
    icon: Users,
  },
];

export default function ActiveRoles() {
  const shouldReduceMotion = useReducedMotion();
  const {
    trackRef,
    activeIndex,
    canScrollPrev,
    canScrollNext,
    scrollToIndex,
    step,
  } = useMobileCarousel({ itemCount: ACTIVE_ROLES.length });

  const handleOpenCaseStudy = (slug: string) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('portfolio:open-project', { detail: { slug } })
      );
    }
  };

  const handleCardKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>,
    slug: string
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleOpenCaseStudy(slug);
    }
  };

  const handleJumpToTimeline = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      aboutEl.scrollIntoView({ behavior: 'smooth' });
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '#about');
      }
    }
  };

  return (
    <section
      id="roles"
      className={styles.section}
      aria-label="Active roles and volunteering"
    >
      <div className={styles.container}>
        <ScrollReveal>
          <div className={styles.headerRow}>
            <div className={styles.headerLeft}>
              <div className={styles.eyebrowRow}>
                <span className={styles.liveDotWrap} aria-hidden="true">
                  <span className={styles.liveDotRipple} />
                  <span className={styles.liveDot} />
                </span>
                <span className={styles.eyebrow}>Currently Active</span>
              </div>
              <h2 className={styles.heading}>Active Roles &amp; Volunteering</h2>
            </div>

            <a
              href="#about"
              onClick={handleJumpToTimeline}
              className={styles.timelineLink}
            >
              <span>Full timeline</span>
              <ArrowRight
                size={14}
                className={styles.timelineLinkArrow}
                aria-hidden="true"
              />
            </a>
          </div>

          <div className={styles.carouselViewport}>
            <div ref={trackRef} className={styles.track}>
              {ACTIVE_ROLES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.id} className={styles.slide}>
                    <motion.div
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect case study for ${item.role} at ${item.organization}`}
                      className={styles.card}
                      onClick={() => handleOpenCaseStudy(item.projectSlug)}
                      onKeyDown={(e) => handleCardKeyDown(e, item.projectSlug)}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
                    >
                      <div className={styles.topMeta}>
                        <span className={styles.statusBadge}>
                          <span className={styles.badgeDot} aria-hidden="true" />
                          <span>{item.statusBadge}</span>
                        </span>
                        <span className={styles.period}>{item.period}</span>
                      </div>

                      <div className={styles.identityRow}>
                        <span className={styles.iconBox} aria-hidden="true">
                          <Icon size={18} strokeWidth={1.8} />
                        </span>
                        <div className={styles.titleWrap}>
                          <h3 className={styles.roleTitle}>{item.role}</h3>
                          <p className={styles.orgName}>{item.organization}</p>
                        </div>
                      </div>

                      <p className={styles.summary}>{item.summary}</p>

                      <div className={styles.cardFooter}>
                        <span className={styles.metricPill}>{item.metric}</span>
                        <span className={styles.inspectCta}>
                          <span>Inspect Case Study</span>
                          <ArrowUpRight
                            size={14}
                            className={styles.ctaArrow}
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </div>

            <div
              className={`${styles.peekFade} ${
                !canScrollNext ? styles.peekFadeHidden : ''
              }`}
              aria-hidden="true"
            />
          </div>

          <MobileCarouselControls
            compact
            count={ACTIVE_ROLES.length}
            activeIndex={activeIndex}
            canScrollPrev={canScrollPrev}
            canScrollNext={canScrollNext}
            onSelect={scrollToIndex}
            onStep={step}
            label="active role"
          />
        </ScrollReveal>
      </div>
    </section>
  );
}
