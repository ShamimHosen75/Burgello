import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, type DependencyList, type RefObject } from 'react';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 0.7 });

export { gsap, ScrollTrigger };

/**
 * Runs GSAP code scoped to `scope` inside a gsap.context, so every tween and
 * ScrollTrigger created is reverted when the component unmounts. One controller
 * per scene: each section owns exactly one of these.
 */
export const useGsap = (
  scope: RefObject<HTMLElement | null>,
  setup: (ctx: { reduced: boolean; q: (sel: string) => Element[] }) => void | (() => void),
  deps: DependencyList = [],
) => {
  useLayoutEffect(() => {
    const el = scope.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
    let cleanup: void | (() => void);
    const ctx = gsap.context(() => {
      cleanup = setup({ reduced, q: (sel) => gsap.utils.toArray<Element>(sel, el) });
    }, el);
    return () => {
      cleanup?.();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};
