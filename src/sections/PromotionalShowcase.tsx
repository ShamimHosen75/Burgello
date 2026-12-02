import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { gsap, useGsap } from '@/animations/gsap';
import { floatLoop, textReveal } from '@/animations/presets';
import { buttonClass } from '@/components/ui/Button';
import { Eyebrow, Headline } from '@/components/ui/Headline';
import { Img } from '@/components/ui/Img';
import { getProduct } from '@/data/products';

const lineup = ['flamezilla', 'royal-stack', 'smoky-bbq-crunch'].map((id) => getProduct(id)!);

const floaters = [
  {
    src: '/images/ingredients/veg-tomato.webp',
    cls: 'left-[3%] top-[18%] w-20 md:w-28',
    r: '-15deg',
  },
  {
    src: '/images/ingredients/veg-tomato.webp',
    cls: 'right-[6%] top-[12%] w-16 md:w-24',
    r: '25deg',
  },
  {
    src: '/images/ingredients/veg-lettuce.webp',
    cls: 'left-[12%] bottom-[22%] w-24 md:w-32',
    r: '10deg',
  },
  {
    src: '/images/ingredients/veg-tomato.webp',
    cls: 'right-[12%] bottom-[30%] w-14 md:w-20',
    r: '-30deg',
  },
  {
    src: '/images/ingredients/veg-onion.webp',
    cls: 'left-[42%] top-[6%] hidden w-14 md:block',
    r: '0deg',
  },
  {
    src: '/images/ingredients/veg-lettuce.webp',
    cls: 'right-[30%] bottom-[8%] hidden w-20 md:block',
    r: '-12deg',
  },
];

export const PromotionalShowcase = () => {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced, q }) => {
    textReveal(q('[data-line]'), root.current!, reduced, { stagger: 0.12 });
    q('[data-float]').forEach((el, i) =>
      floatLoop(el, reduced, { duration: 2.6 + (i % 3) * 0.8, delay: i * 0.25 }),
    );
    if (reduced) return;
    const burgers = q('[data-burger]');
    gsap.fromTo(
      burgers,
      { yPercent: 70, opacity: 0, scale: 0.85 },
      {
        yPercent: 0,
        opacity: 1,
        scale: 1,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'center 60%', scrub: 0.8 },
      },
    );
    gsap.to(q('[data-float-layer]'), {
      yPercent: -25,
      ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
    });
    gsap.from(q('[data-cta]'), {
      y: 30,
      opacity: 0,
      scrollTrigger: { trigger: q('[data-cta]')[0], start: 'top 92%' },
    });
  });

  return (
    <section
      ref={root}
      className="relative isolate overflow-hidden bg-espresso py-24 md:py-32"
      aria-labelledby="promo-title"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[55%] h-[60vh] w-[110vw] -translate-x-1/2 rounded-[100%] bg-flame/20 blur-[120px]" />
      </div>
      <div data-float-layer aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {floaters.map((f, i) => (
          <img
            key={i}
            data-float
            src={f.src}
            alt=""
            loading="lazy"
            className={`absolute opacity-90 drop-shadow-[0_20px_25px_rgba(0,0,0,0.5)] ${f.cls}`}
            style={{ rotate: f.r }}
          />
        ))}
      </div>

      <div className="container-x text-center">
        <Eyebrow>Made for the moment</Eyebrow>
        <Headline
          id="promo-title"
          className="display-xl mt-5"
          lines={[
            { text: 'Fresh.' },
            { text: 'Bold.' },
            { text: 'Unforgettable.', accent: 'cheese' },
          ]}
        />
        <p className="mx-auto mt-6 max-w-lg text-taupe">
          Big flavour, golden buns and layers stacked with intent. Three signatures, one obsession.
        </p>
      </div>

      <div className="container-x mt-10 flex items-end justify-center md:mt-14">
        {lineup.map((p, i) => (
          <a
            key={p.id}
            href="#signature"
            data-burger
            className={`group relative block transition-transform duration-500 hover:-translate-y-3 ${i === 1 ? 'z-10 w-[46%] md:w-[38%]' : 'w-[32%] md:w-[28%] ' + (i === 0 ? '-mr-[6%]' : '-ml-[6%]')}`}
            aria-label={`See ${p.name}`}
          >
            <Img
              src={p.image}
              alt={p.imageAlt}
              className="w-full drop-shadow-[0_40px_45px_rgba(0,0,0,0.7)]"
            />
            <span className="mt-2 block text-center text-xs font-bold uppercase tracking-[0.2em] text-taupe transition-colors group-hover:text-cheese md:text-sm">
              {p.name}
            </span>
          </a>
        ))}
      </div>

      <div data-cta className="mt-12 flex justify-center">
        <a href="#menu" className={buttonClass('accent', 'lg')}>
          Explore Full Menu <ArrowRight size={18} />
        </a>
      </div>
    </section>
  );
};
