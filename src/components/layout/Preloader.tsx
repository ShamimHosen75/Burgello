import { useEffect, useState } from 'react';
import { brand } from '@/config/brand';
import { photos, photoUrl } from '@/data/photos';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';

const MAX_WAIT_MS = 3000;

/** Loads only what the first screen needs and reports real progress. */
const tasks: (() => Promise<unknown>)[] = [
  () => document.fonts?.ready ?? Promise.resolve(),
  () =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = img.onerror = resolve;
      img.src = photoUrl(photos.hero, 1400, 1400);
    }),
];

/**
 * Short branded intro. No artificial delay: it disappears as soon as fonts,
 * and the hero photo are ready (or after 3 s at most, so a
 * slow asset can never block the site).
 */
export const Preloader = () => {
  const [done, setDone] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let alive = true;
    tasks.forEach((task) =>
      task()
        .catch(() => undefined)
        .finally(() => alive && setDone((d) => d + 1)),
    );
    const cap = window.setTimeout(() => alive && setHidden(true), MAX_WAIT_MS);
    return () => {
      alive = false;
      window.clearTimeout(cap);
    };
  }, []);

  useEffect(() => {
    if (done >= tasks.length) setHidden(true);
  }, [done]);

  useEffect(() => {
    if (!hidden) return;
    const t = window.setTimeout(() => setGone(true), prefersReducedMotion() ? 0 : 750);
    return () => window.clearTimeout(t);
  }, [hidden]);

  if (gone) return null;
  const pct = Math.round((done / tasks.length) * 100);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-espresso transition-[opacity,visibility] duration-700 ${hidden ? 'invisible opacity-0' : 'opacity-100'}`}
      role="status"
      aria-live="polite"
      data-testid="preloader"
    >
      <div className="absolute inset-0 glow-bg opacity-80" aria-hidden />
      <div className="relative">
        <span
          aria-hidden
          className="absolute -inset-10 rounded-full bg-flame/25 blur-3xl animate-pulse"
        />
        <img
          src={brand.logo.mark}
          alt=""
          width={256}
          height={296}
          className="relative w-24 animate-[preload-in_1s_var(--ease-out-expo)_both] md:w-28"
        />
      </div>
      <p className="relative mt-8 eyebrow text-taupe">The art of burgers</p>
      <div className="relative mt-5 h-[3px] w-44 overflow-hidden rounded-full bg-ember" aria-hidden>
        <div
          className="h-full bg-gradient-to-r from-flame to-cheese transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="sr-only">Loading Burgello… {pct}%</span>
    </div>
  );
};
