'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import styles from './ScrollToTop.module.css';

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const lastScrollYRef = useRef(0);
  const lastVisibleRef = useRef<boolean | null>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 500,
    damping: 35,
    restDelta: 0.0005,
  });

  useEffect(() => {
    let ticking = false;
    let rafId: number | null = null;
    lastScrollYRef.current = window.scrollY;

    const evaluateVisibility = () => {
      const scrollY = window.scrollY;
      const isMobile = window.innerWidth < 768;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = scrollY / maxScroll;

      let nextVisible = lastVisibleRef.current ?? false;

      if (!isMobile) {
        nextVisible = scrollY > 300;
      } else if (scrollY <= 300) {
        nextVisible = false;
      } else if (progress > 0.85) {
        nextVisible = true;
      } else {
        const delta = scrollY - lastScrollYRef.current;
        if (delta > 8) {
          nextVisible = false;
        } else if (delta < -8 && scrollY > 360) {
          nextVisible = true;
        }
      }

      if (!isMobile || scrollY <= 300 || Math.abs(scrollY - lastScrollYRef.current) > 8) {
        lastScrollYRef.current = scrollY;
      }

      if (nextVisible !== lastVisibleRef.current) {
        lastVisibleRef.current = nextVisible;
        setIsVisible(nextVisible);
      }
    };

    const scheduleCheck = () => {
      if (!ticking) {
        rafId = window.requestAnimationFrame(() => {
          evaluateVisibility();
          ticking = false;
        });
        ticking = true;
      }
    };

    evaluateVisibility();

    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });
    return () => {
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          type="button"
          className={styles.scrollToTop}
          onClick={scrollToTop}
          initial={{ opacity: 0, scale: 0.7, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.7, y: 16 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Scroll to top"
        >
          <svg
            className={styles.progressRing}
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <circle cx="24" cy="24" r="21" className={styles.progressRingBg} />
            <motion.circle
              cx="24"
              cy="24"
              r="21"
              className={styles.progressRingIndicator}
              style={{ pathLength: smoothProgress }}
            />
          </svg>
          <span className={styles.iconWrapper}>
            <ArrowUp size={17} />
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
