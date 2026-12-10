'use client';

import {
  createContext,
  useContext,
  useSyncExternalStore,
  useCallback,
  useEffect,
  ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import {
  THEME_BAR_COLOR,
  runThemeSweep,
  waitForGlassRepaint,
  warmThemeSweep,
  type ThemeMode,
} from '@/lib/liquidGlassTheme';

export { warmThemeSweep };

type Theme = ThemeMode;

interface ThemeToggleOrigin {
  clientX: number;
  clientY: number;
}

interface ThemeContextType {
  theme: Theme;
  toggleTheme: (event?: React.MouseEvent | ThemeToggleOrigin) => void;
  warmThemeSweep: (triggerEl?: Element | null) => void;
}

interface DocumentViewTransition {
  ready: Promise<void>;
  finished: Promise<void>;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {},
  warmThemeSweep: () => {},
});

const themeListeners = new Set<() => void>();
function notifyThemeListeners() {
  themeListeners.forEach((listener) => listener());
}

function subscribe(callback: () => void) {
  themeListeners.add(callback);
  window.addEventListener('storage', callback);
  return () => {
    themeListeners.delete(callback);
    window.removeEventListener('storage', callback);
  };
}

function getSnapshot(): Theme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
  } catch {
    // Fallback for restricted storage environments
  }
  return 'dark';
}

function getServerSnapshot(): Theme {
  return 'dark';
}

let transitionTimer: ReturnType<typeof setTimeout> | null = null;
let noTransitionRaf1 = 0;
let noTransitionRaf2 = 0;

function cancelNoTransitionCleanup() {
  if (noTransitionRaf1) {
    cancelAnimationFrame(noTransitionRaf1);
    noTransitionRaf1 = 0;
  }
  if (noTransitionRaf2) {
    cancelAnimationFrame(noTransitionRaf2);
    noTransitionRaf2 = 0;
  }
}

function scheduleNoTransitionCleanup() {
  cancelNoTransitionCleanup();
  noTransitionRaf1 = requestAnimationFrame(() => {
    noTransitionRaf1 = 0;
    noTransitionRaf2 = requestAnimationFrame(() => {
      noTransitionRaf2 = 0;
      document.documentElement.classList.remove('theme-no-transition');
    });
  });
}

function syncThemeMeta(newTheme: Theme) {
  const color = THEME_BAR_COLOR[newTheme];
  const metas = document.querySelectorAll('meta[name="theme-color"]');
  if (metas.length > 0) {
    metas.forEach((meta) => meta.setAttribute('content', color));
  } else {
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    meta.setAttribute('content', color);
    document.head.appendChild(meta);
  }
}

/**
 * Finishes any already-running CSS transitions on the root so computed colors
 * settle immediately for WebGL2 sampling and View Transition capture.
 */
function finishRunningCssTransitions() {
  if (typeof document.getAnimations !== 'function') return;
  for (const animation of document.getAnimations()) {
    if (typeof CSSTransition !== 'undefined' && animation instanceof CSSTransition) {
      animation.finish();
    }
  }
}

function resolveOrigin(event?: React.MouseEvent | ThemeToggleOrigin): { x: number; y: number } {
  if (typeof window === 'undefined') return { x: 0, y: 0 };

  if (event) {
    const hasCoords =
      typeof event.clientX === 'number' &&
      typeof event.clientY === 'number' &&
      (event.clientX !== 0 || event.clientY !== 0);

    if (hasCoords) {
      return { x: event.clientX, y: event.clientY };
    }

    // Keyboard activation of a button yields (0, 0); radiate from the element center instead
    if ('currentTarget' in event && event.currentTarget instanceof HTMLElement) {
      const rect = event.currentTarget.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }

  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };
}

function resolveTriggerElement(event?: React.MouseEvent | ThemeToggleOrigin): Element | null {
  if (event && 'currentTarget' in event && event.currentTarget instanceof Element) {
    return event.currentTarget;
  }
  return null;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Lazily prime the Liquid Glass sweep bundle during idle time after mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let idleId = 0;
    let timerId = 0;
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(() => warmThemeSweep(), { timeout: 2500 });
    } else {
      timerId = window.setTimeout(() => warmThemeSweep(), 1500);
    }

    return () => {
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  const applyTheme = useCallback(
    (
      newTheme: Theme,
      options?: { suppressTransitions?: boolean; keepNoTransition?: boolean }
    ) => {
      const suppressTransitions = options?.suppressTransitions ?? true;
      const keepNoTransition = options?.keepNoTransition ?? false;

      if (suppressTransitions) {
        cancelNoTransitionCleanup();
        document.documentElement.classList.add('theme-no-transition');
      }

      try {
        localStorage.setItem('theme', newTheme);
      } catch {
        // Storage quota fallback
      }
      document.documentElement.setAttribute('data-theme', newTheme);
      document.documentElement.style.colorScheme = newTheme;
      syncThemeMeta(newTheme);

      if (suppressTransitions) {
        // Force synchronous style recalc while transitions are suppressed so body and
        // GlassButton computed colors settle before engine.ts MutationObserver samples
        void document.documentElement.offsetHeight;
        void getComputedStyle(document.body).backgroundColor;
        finishRunningCssTransitions();
      }

      notifyThemeListeners();
      window.dispatchEvent(
        new CustomEvent('portfolio:theme-snap', { detail: { theme: newTheme } })
      );

      if (suppressTransitions && !keepNoTransition) {
        scheduleNoTransitionCleanup();
      }
    },
    []
  );

  const runFallbackTransition = useCallback(
    (nextTheme: Theme, event?: React.MouseEvent | ThemeToggleOrigin) => {
      const doc = document as Document & {
        startViewTransition?: (updateCallback: () => void | Promise<void>) => DocumentViewTransition;
      };

      if (typeof doc.startViewTransition === 'function') {
        const { x, y } = resolveOrigin(event);
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );

        cancelNoTransitionCleanup();
        document.documentElement.classList.add('theme-no-transition');

        try {
          const transition = doc.startViewTransition(async () => {
            flushSync(() => {
              applyTheme(nextTheme, { suppressTransitions: true, keepNoTransition: true });
            });
            await waitForGlassRepaint(145, 125);
          });

          transition.ready
            .then(() => {
              document.documentElement.animate(
                {
                  clipPath: [
                    `circle(0px at ${x}px ${y}px)`,
                    `circle(${endRadius}px at ${x}px ${y}px)`,
                  ],
                },
                {
                  duration: 450,
                  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  pseudoElement: '::view-transition-new(root)',
                }
              );
            })
            .catch(() => {
              // Ignore aborted transitions
            });

          transition.finished
            .catch(() => {
              // Ignore aborted transitions
            })
            .finally(() => {
              document.documentElement.classList.remove('theme-no-transition');
            });
        } catch {
          document.documentElement.classList.remove('theme-no-transition');
          applyTheme(nextTheme);
        }
        return;
      }

      document.documentElement.classList.add('theme-transitioning');
      applyTheme(nextTheme, { suppressTransitions: false });
      if (transitionTimer) {
        clearTimeout(transitionTimer);
      }
      transitionTimer = setTimeout(() => {
        document.documentElement.classList.remove('theme-transitioning');
        transitionTimer = null;
      }, 400);
    },
    [applyTheme]
  );

  const toggleTheme = useCallback(
    (event?: React.MouseEvent | ThemeToggleOrigin) => {
      const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';

      if (typeof document === 'undefined' || typeof window === 'undefined') {
        applyTheme(nextTheme);
        return;
      }

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        applyTheme(nextTheme);
        return;
      }

      // Avoid starting a competing transition while an active Liquid Glass sweep owns the root
      if (document.documentElement.hasAttribute('data-sweep')) {
        return;
      }

      const triggerEl = resolveTriggerElement(event);
      const origin = resolveOrigin(event);

      void runThemeSweep({
        nextTheme,
        triggerEl,
        origin,
        applyTheme: () =>
          applyTheme(nextTheme, { suppressTransitions: true, keepNoTransition: true }),
      }).then((played) => {
        if (!played && !document.documentElement.hasAttribute('data-sweep')) {
          runFallbackTransition(nextTheme, event);
        }
      });
    },
    [theme, applyTheme, runFallbackTransition]
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, warmThemeSweep }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
