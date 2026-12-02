import { gsap } from './gsap';

/** Reusable animation presets. All are no-ops (instant end state) under reduced motion. */

type Targets = gsap.TweenTarget;
const st = (trigger: Element | string, start = 'top 82%') => ({
  trigger,
  start,
  toggleActions: 'play none none reverse' as const,
});

export const fadeIn = (
  targets: Targets,
  trigger: Element,
  reduced: boolean,
  vars: gsap.TweenVars = {},
) =>
  reduced
    ? gsap.set(targets, { opacity: 1 })
    : gsap.from(targets, { opacity: 0, duration: 0.8, scrollTrigger: st(trigger), ...vars });

export const slideUp = (
  targets: Targets,
  trigger: Element,
  reduced: boolean,
  vars: gsap.TweenVars = {},
) =>
  reduced
    ? gsap.set(targets, { opacity: 1, y: 0 })
    : gsap.from(targets, { y: 60, opacity: 0, stagger: 0.08, scrollTrigger: st(trigger), ...vars });

export const scaleIn = (
  targets: Targets,
  trigger: Element,
  reduced: boolean,
  vars: gsap.TweenVars = {},
) =>
  reduced
    ? gsap.set(targets, { opacity: 1, scale: 1 })
    : gsap.from(targets, {
        scale: 0.85,
        opacity: 0,
        duration: 0.9,
        scrollTrigger: st(trigger),
        ...vars,
      });

/** Word/line reveal: targets are inner spans of `.line-mask` wrappers. */
export const textReveal = (
  targets: Targets,
  trigger: Element,
  reduced: boolean,
  vars: gsap.TweenVars = {},
) =>
  reduced
    ? gsap.set(targets, { yPercent: 0 })
    : gsap.from(targets, {
        yPercent: 110,
        duration: 0.9,
        stagger: 0.07,
        ease: 'power4.out',
        scrollTrigger: st(trigger, 'top 85%'),
        ...vars,
      });

export const parallax = (target: Targets, trigger: Element, reduced: boolean, amount = 12) =>
  reduced
    ? null
    : gsap.fromTo(
        target,
        { yPercent: -amount / 2 },
        {
          yPercent: amount / 2,
          ease: 'none',
          scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );

export const floatLoop = (target: Targets, reduced: boolean, vars: gsap.TweenVars = {}) =>
  reduced
    ? null
    : gsap.to(target, {
        y: '-=18',
        rotation: '+=10',
        duration: 3.2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        ...vars,
      });
