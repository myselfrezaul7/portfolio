'use client';

import { useSyncExternalStore } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import styles from './ThemeToggle.module.css';

const emptySubscribe = () => () => {};

export default function ThemeToggle() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const { theme, toggleTheme, warmThemeSweep } = useTheme();

  if (!mounted) {
    return (
      <button
        type="button"
        className={`${styles.toggle} ${styles.placeholder}`}
        aria-label="Toggle color theme"
        tabIndex={-1}
        disabled
        suppressHydrationWarning
      />
    );
  }

  const nextLabel = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;

  return (
    <motion.button
      type="button"
      className={styles.toggle}
      onPointerEnter={(e) => warmThemeSweep(e.currentTarget)}
      onFocus={(e) => warmThemeSweep(e.currentTarget)}
      onClick={(e) => toggleTheme(e)}
      whileTap={{ scale: 0.94 }}
      aria-label={nextLabel}
      title={nextLabel}
    >
      <AnimatePresence mode="wait" initial={false}>
        {theme === 'dark' ? (
          <motion.div
            key="sun"
            className={styles.sunIcon}
            initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
            transition={{ type: 'spring', stiffness: 450, damping: 24 }}
          >
            <Sun size={16} />
          </motion.div>
        ) : (
          <motion.div
            key="moon"
            className={styles.moonIcon}
            initial={{ opacity: 0, rotate: 90, scale: 0.7 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: -90, scale: 0.7 }}
            transition={{ type: 'spring', stiffness: 450, damping: 24 }}
          >
            <Moon size={16} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
