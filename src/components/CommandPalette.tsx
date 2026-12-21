'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Copy,
  Check,
  Sun,
  Moon,
  FolderKanban,
  BookOpen,
  Compass,
  Zap,
} from 'lucide-react';
import {
  GlassSearch,
  type GlassSearchLayer,
  type GlassSearchItem,
} from '@/components/liquid-glass/glass-search';
import { PROJECTS } from '@/data/projects';
import { blogPosts } from '@/data/blogPosts';
import { getEmailAddress } from '@/utils/obfuscate';
import { useTheme } from '@/contexts/ThemeContext';
import styles from './CommandPalette.module.css';

interface PendingHomeEvent {
  eventName: string;
  detail?: Record<string, unknown>;
  scrollTarget?: string;
}

type CapabilityTabTarget = 'capabilities' | 'process' | 'skills';

interface SectionItemConfig {
  id: string;
  title: string;
  subtitle: string;
  hash: string;
  keywords: string[];
  capabilityTab?: CapabilityTabTarget;
}

const SECTION_ITEMS: SectionItemConfig[] = [
  {
    id: 'sec-roles',
    title: 'Active Roles & Volunteering',
    subtitle: 'Current voluntary university & animal welfare stewardship',
    hash: '#roles',
    keywords: ['roles', 'active', 'volunteering', 'coordinator', 'fh swf', 'community', 'stewardship'],
  },
  {
    id: 'sec-work',
    title: 'Selected Work & Case Studies',
    subtitle: '6 interactive case studies',
    hash: '#work',
    keywords: ['projects', 'work', 'portfolio', 'case studies'],
  },
  {
    id: 'sec-services',
    title: 'Core Competencies',
    subtitle: 'Supply chain, BI & IT PM pillars',
    hash: '#services',
    keywords: ['services', 'competencies', 'capabilities', 'skills', 'pillars'],
    capabilityTab: 'capabilities',
  },
  {
    id: 'sec-process',
    title: 'Delivery Process & Traces',
    subtitle: 'Diagnose -> Design -> Implement pipeline',
    hash: '#process',
    keywords: ['process', 'methodology', 'workflow', 'how i work', 'traces'],
    capabilityTab: 'process',
  },
  {
    id: 'sec-skills',
    title: 'Skills Matrix & Radar',
    subtitle: 'Interactive competency proof matrix',
    hash: '#skills',
    keywords: ['skills', 'radar', 'matrix', 'sap', 'power bi', 'sql'],
    capabilityTab: 'skills',
  },
  {
    id: 'sec-about',
    title: 'About & Career Timeline',
    subtitle: 'IMIS background, impact metrics & experience',
    hash: '#about',
    keywords: ['about', 'bio', 'education', 'timeline', 'imis', 'languages'],
  },
  {
    id: 'sec-blog',
    title: 'Insights & Writing',
    subtitle: 'Operational essays & build notes',
    hash: '#blog',
    keywords: ['blog', 'writing', 'essays', 'articles', 'insights'],
  },
  {
    id: 'sec-contact',
    title: 'Contact & Scheduling',
    subtitle: 'Book a call or send a message',
    hash: '#contact',
    keywords: ['contact', 'email', 'hire', 'booking', 'call', 'cal'],
  },
];

export default function CommandPalette() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeLayer, setActiveLayer] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const pendingEventRef = useRef<PendingHomeEvent | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queryRef = useRef('');
  const layerRef = useRef<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const resetSearchState = useCallback(() => {
    queryRef.current = '';
    layerRef.current = null;
    setQuery('');
    setActiveLayer(null);
  }, []);

  const closePalette = useCallback(() => {
    setIsOpen(false);
    resetSearchState();
  }, [resetSearchState]);

  const openPalette = useCallback(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    resetSearchState();
    setIsOpen(true);
  }, [resetSearchState]);

  const handleQueryChange = useCallback((next: string) => {
    queryRef.current = next;
    setQuery(next);
  }, []);

  const handleLayerChange = useCallback((next: string | null) => {
    layerRef.current = next;
    setActiveLayer(next);
  }, []);

  // Flush queued home-page events after navigating back from /blog routes
  useEffect(() => {
    if (pathname === '/' && pendingEventRef.current) {
      const timer = setTimeout(() => {
        const pending = pendingEventRef.current;
        if (!pending) return;
        pendingEventRef.current = null;
        if (pending.scrollTarget) {
          const el = document.querySelector(pending.scrollTarget);
          el?.scrollIntoView({ behavior: 'smooth' });
        }
        window.dispatchEvent(
          new CustomEvent(pending.eventName, { detail: pending.detail })
        );
      }, 160);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  const dispatchOrNavigateHome = useCallback(
    (
      eventName: string,
      options?: { detail?: Record<string, unknown>; hash?: string; queryParam?: string }
    ) => {
      closePalette();
      if (pathname === '/') {
        if (options?.hash) {
          const el = document.querySelector(options.hash);
          el?.scrollIntoView({ behavior: 'smooth' });
        }
        window.dispatchEvent(new CustomEvent(eventName, { detail: options?.detail }));
      } else {
        pendingEventRef.current = {
          eventName,
          detail: options?.detail,
          scrollTarget: options?.hash,
        };
        const targetUrl = `/${options?.queryParam ? `?${options.queryParam}` : ''}${options?.hash || ''}`;
        router.push(targetUrl);
      }
    },
    [closePalette, pathname, router]
  );

  const jumpToSection = useCallback(
    (hash: string) => {
      closePalette();
      if (pathname === '/') {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          window.history.pushState(null, '', hash);
        }
      } else {
        router.push(`/${hash}`);
      }
    },
    [closePalette, pathname, router]
  );

  const handleCopyEmail = useCallback(async () => {
    const email = getEmailAddress();
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      showToast(`Copied ${email}`);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = email;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast(`Copied ${email}`);
      } catch {
        showToast('Could not access clipboard');
      }
    } finally {
      closePalette();
    }
  }, [closePalette, showToast]);

  const { layers, runners } = useMemo(() => {
    const runnerMap = new Map<string, () => unknown>();

    const actionItems: GlassSearchItem[] = [
      {
        value: 'action-book',
        label: 'Book a 30-Min Call',
        description: 'Open in-page Cal.eu scheduling drawer',
        icon: <Calendar />,
        keywords: ['book', 'call', 'schedule', 'meeting', 'calendar', '30 min', 'talk', 'cal.eu'],
      },
      {
        value: 'action-copy-email',
        label: 'Copy Email Address',
        description: 'Copy direct contact email to clipboard',
        icon: <Copy />,
        keywords: ['copy', 'email', 'mail', 'contact', 'address', 'clipboard', 'reach'],
      },
      {
        value: 'action-theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        description: 'Run obsidian / porcelain Liquid Glass theme sweep',
        icon: theme === 'dark' ? <Sun /> : <Moon />,
        keywords: ['toggle', 'theme', 'dark', 'light', 'mode', 'appearance', 'sweep'],
      },
    ];

    runnerMap.set('actions:action-book', () => {
      const hasInPageBooking =
        pathname === '/' ||
        pathname === '/blog' ||
        blogPosts.some((p) => `/blog/${p.slug}` === pathname);

      if (hasInPageBooking) {
        closePalette();
        window.dispatchEvent(new CustomEvent('portfolio:open-booking'));
      } else {
        dispatchOrNavigateHome('portfolio:open-booking', { hash: '#contact' });
      }
    });

    runnerMap.set('actions:action-copy-email', () => handleCopyEmail());

    runnerMap.set('actions:action-theme', () => {
      closePalette();
      toggleTheme();
    });

    const workItems: GlassSearchItem[] = PROJECTS.map((project) => {
      const itemValue = `project-${project.slug}`;
      runnerMap.set(`work:${itemValue}`, () =>
        dispatchOrNavigateHome('portfolio:open-project', {
          detail: { slug: project.slug },
          hash: '#work',
          queryParam: `project=${encodeURIComponent(project.slug)}`,
        })
      );
      return {
        value: itemValue,
        label: project.title,
        description: `${project.category} · ${project.headlineMetric}`,
        keywords: [
          project.category,
          project.headlineMetric,
          ...project.domainLenses,
          project.slug,
        ],
      };
    });

    const writingItems: GlassSearchItem[] = blogPosts.map((post) => {
      const itemValue = `blog-${post.slug}`;
      runnerMap.set(`writing:${itemValue}`, () => {
        closePalette();
        router.push(`/blog/${post.slug}`);
      });
      return {
        value: itemValue,
        label: post.title,
        description: `${post.category} · ${post.readTime}`,
        keywords: [post.category, post.slug, 'blog', 'essay', 'article', 'writing'],
      };
    });

    const sectionItems: GlassSearchItem[] = SECTION_ITEMS.map((sec) => {
      runnerMap.set(`sections:${sec.id}`, () => {
        if (sec.capabilityTab) {
          dispatchOrNavigateHome('portfolio:select-capability-tab', {
            detail: { tab: sec.capabilityTab },
            hash: '#services',
          });
          if (pathname === '/' && typeof window !== 'undefined') {
            window.history.pushState(null, '', sec.hash);
          }
        } else {
          jumpToSection(sec.hash);
        }
      });
      return {
        value: sec.id,
        label: sec.title,
        description: `${sec.subtitle} · ${sec.hash}`,
        keywords: sec.keywords,
      };
    });

    const builtLayers: GlassSearchLayer[] = [
      {
        value: 'actions',
        label: 'Actions',
        icon: <Zap />,
        items: actionItems,
      },
      {
        value: 'work',
        label: 'Work',
        icon: <FolderKanban />,
        items: workItems,
      },
      {
        value: 'writing',
        label: 'Writing',
        icon: <BookOpen />,
        items: writingItems,
      },
      {
        value: 'sections',
        label: 'Sections',
        icon: <Compass />,
        items: sectionItems,
      },
    ];

    return { layers: builtLayers, runners: runnerMap };
  }, [
    pathname,
    theme,
    toggleTheme,
    closePalette,
    dispatchOrNavigateHome,
    handleCopyEmail,
    jumpToSection,
    router,
  ]);

  const handleAction = useCallback(
    (item: GlassSearchItem, layer: GlassSearchLayer) => {
      return runners.get(`${layer.value}:${item.value}`)?.();
    },
    [runners]
  );

  // Global keyboard shortcut (Cmd/Ctrl+K) and custom window trigger
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => {
          if (!prev) {
            previousFocusRef.current =
              document.activeElement instanceof HTMLElement ? document.activeElement : null;
            resetSearchState();
          } else {
            resetSearchState();
          }
          return !prev;
        });
      }
    };

    const handleCustomOpen = () => {
      openPalette();
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    window.addEventListener('portfolio:open-command-palette', handleCustomOpen);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      window.removeEventListener('portfolio:open-command-palette', handleCustomOpen);
    };
  }, [openPalette, resetSearchState]);

  // Focus input, lock scroll, wire Escape close at rest, and restore focus without scrolling
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      const inputEl = stageRef.current?.querySelector<HTMLInputElement>(
        'input[role="combobox"], input'
      );
      inputEl?.focus({ preventScroll: true });
    });

    const handleEscapeWhenIdle = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (queryRef.current === '' && layerRef.current === null) {
        e.preventDefault();
        closePalette();
      }
    };

    window.addEventListener('keydown', handleEscapeWhenIdle, true);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('keydown', handleEscapeWhenIdle, true);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen, closePalette]);

  const showIdleHints = query === '' && activeLayer === null;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div className={styles.portalRoot} data-scroll-lock="command-palette">
            <motion.div
              className={styles.backdrop}
              onClick={closePalette}
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
            />

            <div
              ref={stageRef}
              role="dialog"
              aria-modal="true"
              aria-label="Portfolio Search"
              className={styles.stage}
            >
              <div className={styles.searchSlot}>
                <GlassSearch
                  label="Search portfolio"
                  placeholder="Search work, writing, actions, or sections..."
                  layers={layers}
                  onAction={handleAction}
                  onQueryChange={handleQueryChange}
                  onLayerChange={handleLayerChange}
                  layersAfter={650}
                  arrive
                  tempo="default"
                  limit={8}
                  material="clear"
                  empty="No matching work, essays, or actions"
                  className={styles.glassSearchHost}
                />
              </div>

              {showIdleHints && (
                <div className={`${styles.hintRow} font-mono`}>
                  <div className={styles.legend}>
                    <span>
                      <kbd>Tab</kbd> Complete
                    </span>
                    <span>
                      <kbd>↑</kbd>
                      <kbd>↓</kbd> Navigate
                    </span>
                    <span>4 layer droplets</span>
                  </div>
                  <button
                    type="button"
                    onClick={closePalette}
                    className={`${styles.escPill} font-mono`}
                    aria-label="Close search overlay"
                  >
                    ESC
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Accessible Feedback Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            className={styles.toast}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <Check size={15} className={styles.toastIcon} aria-hidden="true" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
