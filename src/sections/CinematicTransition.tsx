import { useRef } from 'react';
import { gsap, useGsap } from '@/animations/gsap';

const first = [
  { w: 'Where', a: false },
  { w: 'flame', a: true },
];
const second = [
  { w: 'meets', a: false },
  { w: 'flavour.', a: true },
];

/** Large word-by-word typography bridging the story into the builder. */
export const CinematicTransition = () => {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced, q }) => {
    if (reduced) return;
    const words = q('[data-word]');
    gsap.set(words, { opacity: 0.12, yPercent: 30 });
    gsap.to(words, {
      opacity: 1,
      yPercent: 0,
      stagger: 0.18,
      ease: 'power2.out',
      scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'center 45%', scrub: 0.6 },
    });
    gsap.fromTo(
      q('[data-glow]'),
      { scale: 0.6, opacity: 0.2 },
      {
        scale: 1.2,
        opacity: 0.9,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      },
    );
    gsap.from(q('[data-next]'), {
      y: 50,
      opacity: 0,
      scrollTrigger: { trigger: q('[data-next]')[0], start: 'top 90%', end: 'top 60%', scrub: 0.6 },
    });
  });

  const render = (words: typeof first) =>
    words.map(({ w, a }) => (
      <span
        key={w}
        data-word
        className={`mr-[0.25em] inline-block ${a ? 'bg-gradient-to-r from-flame to-cheese bg-clip-text text-transparent' : ''}`}
      >
        {w}
      </span>
    ));

  return (
    <section
      ref={root}
      className="relative overflow-hidden bg-espresso py-28 md:py-40"
      aria-label="Where flame meets flavour"
    >
      <div
        data-glow
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[60vh] w-[60vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-flame/25 blur-[140px]"
      />
      <div className="container-x relative text-center">
        <p className="eyebrow">The ritual of the grill</p>
        <h2 className="mx-auto mt-6 max-w-5xl font-wide text-[clamp(2.6rem,9vw,8rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.03em]">
          <span className="block">{render(first)}</span>
          <span className="block">{render(second)}</span>
        </h2>
        <div data-next className="mx-auto mt-20 max-w-xl md:mt-28">
          <p className="eyebrow text-taupe">Your turn</p>
          <p className="mt-4 font-display text-[clamp(2rem,5vw,3.8rem)] font-extrabold uppercase leading-[0.95]">
            Stack it <span className="text-cheese">your way.</span>
          </p>
          <p className="mt-4 text-taupe">
            Pick a bun, stack your layers and watch your burger assemble in real time.
          </p>
        </div>
      </div>
    </section>
  );
};
