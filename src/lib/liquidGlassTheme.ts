'use client';

import { flushSync } from 'react-dom';

export type ThemeMode = 'dark' | 'light';

export const THEME_BAR_COLOR: Record<ThemeMode, string> = {
  dark: '#0a0a0a',
  light: '#fafafa',
};

type SweepModule = typeof import('@/components/liquid-glass/glass-sweep');

/**
 * Band sweep timing and optical tuning for dark/light theme turns.
 * Uses the parabolic luminous band mode with soft alpha dissolve and
 * subtle outer dusk while the page leans toward the toggle control.
 */
const THEME_SWEEP_TUNE = {
  look: 'band' as const,
  gather: 80,
  hold: 1,
  strike: 1,
  snap: 90,
  release: 140,
  run: 950,
  ramp: 80,
  tight: 26,
  curve: 0.12,
  alpha: 1.08,
  brightness: 1.15,
  dim: 1.15,
  swell: 0.15,
  tones: 0,
  soft: 1.0,
  dusk: 0.05,
};

/**
 * Portfolio signature OKLCH-aligned cosine palettes: a + b * cos(2*PI*(c*t + d)).
 * - light (Dark -> Light): Cool Teal / Cyan / Sky / Indigo Dawn.
 * - dark  (Light -> Dark): Warm Amber / Dusk Rose-Violet / Deep Indigo / Ocean Teal Twilight.
 */
const THEME_SWEEP_PALETTE: Record<
  ThemeMode,
  { a: [number, number, number]; b: [number, number, number]; c: [number, number, number]; d: [number, number, number] }
> = {
  light: {
    a: [0.2595, 0.5589, 0.8267],
    b: [0.0191, 0.1753, 0.1617],
    c: [0.5, 0.5, 0.5],
    d: [0.5308, 0.8748, 0.4616],
  },
  dark: {
    a: [0.42, 0.36, 0.48],
    b: [0.38, 0.16, 0.24],
    c: [0.5, 0.5, 0.5],
    d: [0.02, 0.22, 0.52],
  },
};

let cachedSweep: SweepModule | null = null;
let loadingSweep: Promise<SweepModule | null> | null = null;
let moduleWarmed = false;
let warmedWithTrigger = false;
let cancelWarm: (() => void) | null = null;

function loadSweepModule(): Promise<SweepModule | null> {
  if (cachedSweep) return Promise.resolve(cachedSweep);
  if (!loadingSweep) {
    loadingSweep = import('@/components/liquid-glass/glass-sweep')
      .then((mod) => {
        cachedSweep = mod;
        return mod;
      })
      .catch(() => {
        loadingSweep = null;
        return null;
      });
  }
  return loadingSweep;
}

function canPlaySweep(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (document.hidden) return false;
  if (typeof document.startViewTransition !== 'function') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return true;
}

/**
 * Preloads the Liquid Glass sweep module during idle time and primes WebGL
 * shaders/lean snapshot once the toggle control is hovered or focused.
 */
export function warmThemeSweep(triggerEl?: Element | null): void {
  if (!canPlaySweep()) return;
  const hasTrigger = Boolean(triggerEl && triggerEl.isConnected);
  if (warmedWithTrigger) return;
  if (!hasTrigger && moduleWarmed) return;
  if (!hasTrigger) moduleWarmed = true;

  void loadSweepModule().then((mod) => {
    if (!mod) return;
    if (hasTrigger && triggerEl && triggerEl.isConnected) {
      if (warmedWithTrigger) return;
      warmedWithTrigger = true;
      moduleWarmed = true;
      cancelWarm?.();
      cancelWarm = mod.warmSweep(triggerEl, 'center');
      return;
    }
    if (!warmedWithTrigger && !cancelWarm) {
      cancelWarm = mod.warmSweep(undefined, 'center');
    }
  });
}

export interface RunThemeSweepOptions {
  nextTheme: ThemeMode;
  triggerEl?: Element | null;
  origin?: { x: number; y: number };
  applyTheme: () => void;
}

/**
 * Waits for the shared Liquid Glass WebGL2 engine to sample the new theme's
 * settled CSS colors and repaint visible glass canvases before a View Transition
 * captures `::view-transition-new(root)`.
 *
 * Yielding one microtask first ensures `engine.ts`'s MutationObserver queues its
 * requestAnimationFrame callback ahead of ours on every frame. A hard ceiling
 * well below `glass-sweep.ts`'s 200ms FREEZE budget ensures transitions never abort.
 */
export async function waitForGlassRepaint(maxMs = 115, targetMs = 95): Promise<void> {
  if (typeof window === 'undefined') return;
  // Let engine.ts MutationObserver microtask call invalidateAll() -> wake() first
  await Promise.resolve();

  await new Promise<void>((resolve) => {
    const start = performance.now();
    let frames = 0;
    let rafId = 0;
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(capTimer);
      resolve();
    };

    const capTimer = window.setTimeout(finish, maxMs);

    const tick = () => {
      if (done) return;
      frames += 1;
      const elapsed = performance.now() - start;
      // Frame 1 updates clear `data-glass-tone` and begins tinted color convergence;
      // waiting until >= 2 frames and ~95ms converges tinted canvases cleanly (~78-82%).
      if (frames >= 2 && elapsed >= targetMs) {
        finish();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  });
}

function executeSweep(mod: SweepModule, options: RunThemeSweepOptions): boolean {
  const { nextTheme, triggerEl, origin, applyTheme } = options;
  const fallbackPoint = origin ?? {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };

  const anchor =
    triggerEl && triggerEl.isConnected
      ? mod.sweepFrom(triggerEl, 'center')
      : { at: fallbackPoint };

  return mod.sweepPage({
    at: anchor.at,
    keep: 'keep' in anchor ? anchor.keep : undefined,
    above: 'above' in anchor ? anchor.above : undefined,
    from: 'top',
    colors: null,
    tune: {
      ...THEME_SWEEP_TUNE,
      palette: THEME_SWEEP_PALETTE[nextTheme],
    },
    work: Promise.resolve(),
    change: async () => {
      flushSync(() => {
        applyTheme();
      });
      await waitForGlassRepaint(115, 95);
      // Release transition suppression shortly after startViewTransition snapshots the new root
      window.setTimeout(() => {
        document.documentElement.classList.remove('theme-no-transition');
      }, 60);
    },
  });
}

/**
 * Runs the Liquid Glass luminous band theme sweep inside a View Transition.
 * Executes synchronously when the sweep module is already warmed, and returns
 * false cleanly when reduced motion, missing WebGL, or unsupported View Transitions
 * require falling back to the legacy theme transition.
 */
export function runThemeSweep(options: RunThemeSweepOptions): Promise<boolean> {
  if (!canPlaySweep()) {
    return Promise.resolve(false);
  }

  if (cachedSweep) {
    try {
      return Promise.resolve(executeSweep(cachedSweep, options));
    } catch {
      return Promise.resolve(false);
    }
  }

  return loadSweepModule().then((mod) => {
    if (!mod || !canPlaySweep()) return false;
    try {
      return executeSweep(mod, options);
    } catch {
      return false;
    }
  });
}
