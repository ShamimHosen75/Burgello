import Lenis from 'lenis';
import { useEffect } from 'react';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, ScrollTrigger } from './gsap';

let lenis: Lenis | null = null;

/**
 * Smooth (inertial) mouse-wheel scrolling on desktop. Touch devices keep native
 * scrolling, and it is never enabled for reduced motion. Lenis is driven from the
 * GSAP ticker so ScrollTrigger scrubs and the scroll position stay in lockstep.
 */
export const useSmoothScroll = () => {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const instance = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      // sections already carry scroll-margin-top for the fixed navbar, which Lenis honours
      anchors: true,
      autoRaf: false,
    });
    lenis = instance;
    instance.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      lenis = null;
    };
  }, []);
};

/** Scroll to an element, through Lenis when it is active. */
export const scrollToElement = (el: HTMLElement | null) => {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.2, force: true });
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
};

/** Pause and resume wheel scrolling while a dialog is open. */
let locks = 0;
export const lockScroll = (locked: boolean) => {
  locks = Math.max(0, locks + (locked ? 1 : -1));
  if (!lenis) return;
  if (locks > 0) lenis.stop();
  else lenis.start();
};
