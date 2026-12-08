'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Layers, GitBranch, Radar, type LucideIcon } from 'lucide-react';
import ScrollReveal from './animations/ScrollReveal';
import Services from './Services';
import HowIWork from './HowIWork';
import SkillsRadar from './SkillsRadar';
import styles from './CapabilitiesStudio.module.css';

export type CapabilityTab = 'capabilities' | 'process' | 'skills';

interface StudioTabItem {
  id: CapabilityTab;
  label: string;
  compactLabel: string;
  icon: LucideIcon;
}

const STUDIO_TABS: StudioTabItem[] = [
  {
    id: 'capabilities',
    label: 'Competencies',
    compactLabel: 'Competencies',
    icon: Layers,
  },
  {
    id: 'process',
    label: 'Delivery Process',
    compactLabel: 'Process',
    icon: GitBranch,
  },
  {
    id: 'skills',
    label: 'Skills Radar',
    compactLabel: 'Skills Radar',
    icon: Radar,
  },
];

function resolveTabFromHash(hash: string): CapabilityTab | null {
  const normalized = hash.trim().toLowerCase();
  if (normalized === '#services') return 'capabilities';
  if (normalized === '#process' || normalized === '#how-i-work') return 'process';
  if (normalized === '#skills') return 'skills';
  return null;
}

function isCapabilityTab(value: unknown): value is CapabilityTab {
  return value === 'capabilities' || value === 'process' || value === 'skills';
}

export default function CapabilitiesStudio() {
  const [activeTab, setActiveTab] = useState<CapabilityTab>('capabilities');
  const shouldReduceMotion = useReducedMotion();
  const tabRefs = useRef<Partial<Record<CapabilityTab, HTMLButtonElement | null>>>({});

  useEffect(() => {
    const syncFromHash = () => {
      const mapped = resolveTabFromHash(window.location.hash);
      if (mapped) {
        setActiveTab(mapped);
      }
    };

    const initialFrame = window.requestAnimationFrame(syncFromHash);

    const handleHashChange = () => {
      syncFromHash();
    };

    const handleSelectTabEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{ tab?: CapabilityTab }>;
      const requestedTab = customEvent.detail?.tab;
      if (isCapabilityTab(requestedTab)) {
        setActiveTab(requestedTab);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('portfolio:select-capability-tab', handleSelectTabEvent);

    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('portfolio:select-capability-tab', handleSelectTabEvent);
    };
  }, []);

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % STUDIO_TABS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + STUDIO_TABS.length) % STUDIO_TABS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = STUDIO_TABS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = STUDIO_TABS[nextIndex].id;
      setActiveTab(nextTab);
      tabRefs.current[nextTab]?.focus();
    }
  };

  return (
    <section
      id="services"
      className={styles.studio}
      aria-label="Capabilities, delivery process, and skills"
    >
      {/* Backwards-compatible div anchor sentinels respecting globals.css scroll-margin-top */}
      <div id="process" className={styles.anchorSentinel} aria-hidden="true" />
      <div id="skills" className={styles.anchorSentinel} aria-hidden="true" />

      <div className={styles.container}>
        <ScrollReveal>
          <div className={styles.headerRow}>
            <div className={styles.headerCopy}>
              <span className={styles.eyebrow}>CAPABILITIES STUDIO</span>
              <h2 className={styles.sectionTitle}>How I Create Value</h2>
              <p className={styles.sectionDescription}>
                Inspect core competencies, my three-stage execution loop, and a proof-linked skills radar in one unified studio.
              </p>
            </div>

            <div
              className={styles.tabList}
              role="tablist"
              aria-label="Capabilities studio views"
            >
              {STUDIO_TABS.map((tab, index) => {
                const isActive = activeTab === tab.id;
                const Icon = tab.icon;

                return (
                  <motion.button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    id={`capability-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`capability-panel-${tab.id}`}
                    aria-label={tab.label}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                    className={`${styles.tabButton} ${
                      isActive ? styles.tabButtonActive : ''
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="capabilityStudioTabPill"
                        className={styles.tabPillBg}
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 500, damping: 36 }
                        }
                        aria-hidden="true"
                      />
                    )}
                    <span className={styles.tabInner}>
                      <Icon size={15} strokeWidth={1.9} className={styles.tabIcon} aria-hidden="true" />
                      <span className={styles.tabLabelFull}>{tab.label}</span>
                      <span className={styles.tabLabelCompact}>{tab.compactLabel}</span>
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        <div className={styles.panelStage}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              id={`capability-panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`capability-tab-${activeTab}`}
              className={styles.tabPanel}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
              }
            >
              {activeTab === 'capabilities' && <Services embedded />}
              {activeTab === 'process' && <HowIWork embedded />}
              {activeTab === 'skills' && <SkillsRadar embedded />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
