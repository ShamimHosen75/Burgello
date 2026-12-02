import { lazy, useRef } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { gsap, ScrollTrigger, useGsap } from '@/animations/gsap';
import { SceneCanvas } from '@/components/three/SceneCanvas';
import { buttonClass } from '@/components/ui/Button';
import { Eyebrow, Headline } from '@/components/ui/Headline';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { track } from '@/services/analytics';

const HeroScene = lazy(() => import('@/scenes/HeroScene'));

const HeroFallback = () => (
  <div className="absolute inset-0 flex items-center justify-center md:justify-end md:pr-[6vw]">
    <img
      src="/images/hero/hero-fallback.webp"
      alt="A towering Burgello burger with sesame bun, two beef patties, melted cheddar and fresh vegetables"
      width={1000}
      height={1200}
      fetchPriority="high"
      className="h-[44svh] w-auto object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.6)] md:h-[80svh]"
    />
  </div>
);

export const Hero = () => {
  const root = useRef<HTMLElement>(null);
  const scrollRef = useRef(0);
  const reduced = useReducedMotion();
  const mobile = useMediaQuery('(max-width: 767px)');

  useGsap(root, ({ reduced: r, q }) => {
    if (!r) {
      gsap.from(q('[data-line]'), {
        yPercent: 115,
        duration: 1.1,
        stagger: 0.09,
        ease: 'power4.out',
        delay: 0.35,
      });
      gsap.from(q('[data-hero-fade]'), {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        delay: 0.75,
      });
    }
    ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => {
        scrollRef.current = self.progress;
      },
    });
    if (!r) {
      gsap.to(q('[data-hero-copy]'), {
        yPercent: -18,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    }
  });

  return (
    <section
      id="home"
      ref={root}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-espresso md:flex-row md:items-center"
      aria-labelledby="hero-title"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute right-[-10%] top-[10%] h-[80vh] w-[80vh] rounded-full bg-flame/20 blur-[120px] md:right-[5%]" />
        <div className="absolute bottom-[-20%] left-[20%] h-[50vh] w-[70vw] rounded-full bg-cheese/10 blur-[120px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-charcoal to-transparent" />
      </div>

      <SceneCanvas
        className="order-2 h-[48svh] w-full md:!absolute md:inset-0 md:order-none md:h-auto"
        label="Animated 3D burger assembling from floating ingredients"
        fallback={<HeroFallback />}
        camera={{ position: [0, 1.2, 11], fov: 30 }}
        rootMargin="0px"
        style={{ pointerEvents: 'none' }}
      >
        <HeroScene scrollRef={scrollRef} reduced={reduced} mobile={mobile} />
      </SceneCanvas>

      <div className="container-x relative z-10 order-1 flex flex-col pt-24 md:min-h-[100svh] md:justify-center md:pt-24 md:pb-16">
        <div data-hero-copy className="max-w-[640px]">
          <div data-hero-fade>
            <Eyebrow>The Art of Burgers</Eyebrow>
          </div>
          <Headline
            as="h1"
            id="hero-title"
            className="display-xl mt-5"
            lines={[
              { text: 'Bold flavour.' },
              { text: 'Perfectly', accent: 'cheese' },
              { text: 'stacked.', accent: 'cheese' },
            ]}
          />
          <p
            data-hero-fade
            className="mt-6 max-w-md text-base leading-relaxed text-taupe md:text-lg"
          >
            Discover bold flavours, flame-inspired creations, and unforgettable burger experiences
            crafted for every craving.
          </p>
          <div data-hero-fade className="mt-8 flex flex-wrap gap-3">
            <a
              href="#signature"
              className={buttonClass('primary', 'lg')}
              onClick={() => track('product_select', { source: 'hero' })}
            >
              Explore Our Burgers <ArrowRight size={18} />
            </a>
            <a
              href="#build"
              className={buttonClass('ghost', 'lg')}
              onClick={() => track('builder_open', { source: 'hero' })}
            >
              Build Your Own
            </a>
          </div>
        </div>
      </div>

      <a
        href="#signature"
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] font-bold uppercase tracking-[0.3em] text-taupe md:flex"
        aria-label="Scroll to signature burgers"
      >
        Scroll
        <ArrowDown size={16} className="animate-bounce" />
      </a>
    </section>
  );
};
