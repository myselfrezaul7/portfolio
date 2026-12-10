'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Menu, X, ArrowUpRight, Search, Command } from 'lucide-react';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import ThemeToggle from './ThemeToggle';
import styles from './Navbar.module.css';

const navLinks = [
  { name: 'Work', href: '#work' },
  { name: 'Capabilities', href: '#services' },
  { name: 'About', href: '#about' },
  { name: 'Writing', href: '/blog' },
];

const TRACKED_SECTIONS = [
  'hero',
  'roles',
  'work',
  'services',
  'about',
  'blog',
  'contact',
] as const;

const SECTION_TO_NAV: Record<string, string> = {
  hero: '',
  roles: '',
  work: '#work',
  services: '#services',
  about: '#about',
  blog: '/blog',
  contact: '',
};

const SECTION_LABELS: Record<string, string> = {
  roles: 'Active Roles',
  work: 'Selected Work',
  services: 'Capabilities',
  about: 'About',
  blog: 'Writing',
  contact: 'Contact',
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [currentSectionId, setCurrentSectionId] = useState<string>('hero');
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const paletteOpenRafRef = useRef<number | null>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 420,
    damping: 38,
    restDelta: 0.0005,
  });

  // Scroll state & precision scroll-spy across all homepage sections
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let ticking = false;
    let rafId: number | null = null;
    let lastScrolled: boolean | null = null;
    let lastActive: string | null = null;
    let lastSectionId: string | null = null;

    const computeScrollSpy = () => {
      const nextScrolled = window.scrollY > 80;
      if (nextScrolled !== lastScrolled) {
        lastScrolled = nextScrolled;
        setIsScrolled(nextScrolled);
      }

      if (pathname !== '/') return;

      // Clear active pill cleanly when near the top / Hero
      if (window.scrollY < 140) {
        if (lastActive !== '') {
          lastActive = '';
          setActiveSection('');
        }
        if (lastSectionId !== 'hero') {
          lastSectionId = 'hero';
          setCurrentSectionId('hero');
        }
        return;
      }

      const probeY = window.innerHeight * 0.34;
      let matchedId: string = 'hero';

      for (const id of TRACKED_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY * 0.5) {
          matchedId = id;
        }
      }

      // If scrolled to the very bottom of the page, always recognize #contact
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60) {
        if (document.getElementById('contact')) {
          matchedId = 'contact';
        }
      }

      if (matchedId !== lastSectionId) {
        lastSectionId = matchedId;
        setCurrentSectionId(matchedId);
      }

      const mapped = SECTION_TO_NAV[matchedId] ?? '';
      if (mapped !== lastActive) {
        lastActive = mapped;
        setActiveSection(mapped);
      }
    };

    const handleScroll = () => {
      if (!ticking) {
        rafId = window.requestAnimationFrame(() => {
          computeScrollSpy();
          ticking = false;
        });
        ticking = true;
      }
    };

    // IntersectionObserver supplements scroll checks when layout shifts or jumps occur
    const observer =
      pathname === '/'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                handleScroll();
              }
            },
            { rootMargin: '-22% 0px -55% 0px', threshold: 0 }
          )
        : null;

    if (observer) {
      TRACKED_SECTIONS.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [pathname]);

  // Keyboard focus trap & Escape handler for mobile menu
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousActiveElement = document.activeElement as HTMLElement | null;
    const menuEl = mobileMenuRef.current;

    const getFocusableElements = () => {
      const menuItems = menuEl
        ? Array.from(
            menuEl.querySelectorAll<HTMLElement>(
              'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            )
          )
        : [];
      const toggle = document.querySelector<HTMLElement>('[aria-controls="mobile-nav-menu"]');
      return toggle ? [toggle, ...menuItems] : menuItems;
    };

    const focusableElements = getFocusableElements();
    if (focusableElements.length > 1) {
      focusableElements[1].focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsMobileMenuOpen(false);
        return;
      }

      if (e.key === 'Tab') {
        const focusable = getFocusableElements();
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousActiveElement?.focus();
    };
  }, [isMobileMenuOpen]);

  // Close mobile menu on desktop resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Body scroll lock when mobile menu is open (safe against CommandPalette handoff)
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      if (!document.querySelector('[data-scroll-lock="command-palette"]')) {
        document.body.style.overflow = previousOverflow;
      }
    };
  }, [isMobileMenuOpen]);

  // Cancel any queued CommandPalette handoff frame on unmount
  useEffect(() => {
    return () => {
      if (paletteOpenRafRef.current !== null) {
        window.cancelAnimationFrame(paletteOpenRafRef.current);
      }
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setIsMobileMenuOpen(false);

    if (href.startsWith('#')) {
      setActiveSection(href);
      if (pathname === '/') {
        e.preventDefault();
        const element = document.querySelector(href);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
          window.history.pushState(null, '', href);
        }
      }
    } else if (href === '/blog' && pathname === '/') {
      // Allow direct navigation to /blog hub
      setActiveSection('/blog');
    }
  };

  const handleBrandClick = () => {
    setIsMobileMenuOpen(false);
    if (pathname !== '/') {
      router.push('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openCommandPalette = () => {
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
      if (paletteOpenRafRef.current !== null) {
        window.cancelAnimationFrame(paletteOpenRafRef.current);
      }
      paletteOpenRafRef.current = window.requestAnimationFrame(() => {
        paletteOpenRafRef.current = null;
        window.dispatchEvent(new CustomEvent('portfolio:open-command-palette'));
      });
      return;
    }
    window.dispatchEvent(new CustomEvent('portfolio:open-command-palette'));
  };

  const effectiveActive = pathname.startsWith('/blog')
    ? '/blog'
    : pathname === '/'
      ? activeSection
      : '';
  const contactHref = pathname === '/' ? '#contact' : '/#contact';
  const mobileChapterLabel =
    pathname === '/'
      ? SECTION_LABELS[currentSectionId] ?? ''
      : pathname.startsWith('/blog')
        ? 'Writing'
        : '';

  return (
    <>
      {/* 2px Hairline Scroll Progress Bar */}
      <motion.div
        className={styles.scrollProgressBar}
        style={{ scaleX }}
        aria-hidden="true"
      />

      <nav className={styles.navbar} aria-label="Primary navigation">
        <div className={`${styles.navbarInner} ${isScrolled ? styles.navbarInnerScrolled : ''}`}>
          {/* Stabilized Fixed-Width M•K Monogram Slot (Zero horizontal layout shift) */}
          <div className={styles.brandSlot}>
            <button
              type="button"
              onClick={handleBrandClick}
              className={`${styles.brandLogo} ${isScrolled ? styles.brandLogoScrolled : ''}`}
              aria-label={pathname === '/' ? 'Scroll to top' : 'Go to home page'}
            >
              <span>M</span>
              <span className={styles.brandDot} aria-hidden="true">•</span>
              <span>K</span>
            </button>
          </div>

          {/* Mobile Contextual Chapter Pill (visible < 768px once scrolled past Hero) */}
          <div className={styles.mobileChapterSlot}>
            <AnimatePresence mode="wait">
              {isScrolled && mobileChapterLabel && (
                <motion.button
                  key={mobileChapterLabel}
                  type="button"
                  onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                  className={styles.mobileChapterPill}
                  aria-label={`Current section: ${mobileChapterLabel}. Toggle navigation menu`}
                  aria-expanded={isMobileMenuOpen}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  whileTap={{ scale: 0.96 }}
                >
                  <span className={styles.mobileChapterDot} aria-hidden="true" />
                  <span className={styles.mobileChapterText}>{mobileChapterLabel}</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Desktop Navigation */}
          <div className={styles.desktopNav}>
            {navLinks.map((link) => {
              const isActive = effectiveActive === link.href;
              const resolvedHref =
                link.href.startsWith('#') && pathname !== '/' ? `/${link.href}` : link.href;
              return (
                <Link
                  key={link.name}
                  href={resolvedHref}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className={styles.activePill}
                      transition={{ type: 'spring', stiffness: 500, damping: 36, mass: 0.8 }}
                    />
                  )}
                  <span className={styles.navLinkText}>{link.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Desktop Actions */}
          <div className={styles.desktopActions}>
            <button
              type="button"
              onClick={openCommandPalette}
              className={`${styles.cmdTrigger} font-mono`}
              aria-label="Open command palette (Command or Control plus K)"
              title="Command Palette (⌘K)"
            >
              <Command size={12} aria-hidden="true" />
              <span>K</span>
            </button>

            <ThemeToggle />

            <GlassButton
              material="tinted"
              size="md"
              tempo="quick"
              asChild
              icon={<ArrowUpRight size={14} aria-hidden="true" />}
              iconPosition="end"
            >
              <Link
                href={contactHref}
                onClick={(e) => handleNavClick(e, '#contact')}
                className={`${styles.ctaButton} ${effectiveActive === '#contact' ? styles.ctaButtonActive : ''}`}
              >
                Let&apos;s Talk
              </Link>
            </GlassButton>
          </div>

          {/* Mobile Actions */}
          <div className={styles.mobileActions}>
            <button
              type="button"
              onClick={openCommandPalette}
              className={styles.mobileIconBtn}
              aria-label="Open quick search and command palette"
            >
              <Search size={19} aria-hidden="true" />
            </button>
            <ThemeToggle />
            <motion.button
              type="button"
              className={styles.mobileMenuToggle}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-menu"
              whileTap={{ scale: 0.92 }}
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </motion.button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu & Backdrop */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              className={styles.mobileBackdrop}
              onClick={() => setIsMobileMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              aria-hidden="true"
            />
            <motion.div
              id="mobile-nav-menu"
              ref={mobileMenuRef}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              className={styles.mobileMenu}
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className={styles.mobileMenuContent}>
                {navLinks.map((link, index) => {
                  const isActive = effectiveActive === link.href;
                  const resolvedHref =
                    link.href.startsWith('#') && pathname !== '/' ? `/${link.href}` : link.href;
                  return (
                    <motion.div
                      key={link.name}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        href={resolvedHref}
                        onClick={(e) => handleNavClick(e, link.href)}
                        className={`${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`}
                      >
                        <span>{link.name}</span>
                        {isActive && <span className={styles.mobileActiveDot} aria-hidden="true" />}
                      </Link>
                    </motion.div>
                  );
                })}

                <div className={styles.mobileActionsMenu}>
                  <button
                    type="button"
                    onClick={openCommandPalette}
                    className={styles.mobileSearchBtn}
                  >
                    <Search size={16} aria-hidden="true" />
                    <span>Quick Search</span>
                  </button>

                  <Link
                    href={contactHref}
                    className={styles.mobileCta}
                    onClick={(e) => handleNavClick(e, '#contact')}
                  >
                    <span>Let&apos;s Talk</span>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
