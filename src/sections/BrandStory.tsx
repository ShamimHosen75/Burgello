import { Flame, HeartHandshake, Leaf, Sparkles } from 'lucide-react';
import { useRef } from 'react';
import { gsap, useGsap } from '@/animations/gsap';
import { parallax, slideUp, textReveal } from '@/animations/presets';
import { Eyebrow, Headline } from '@/components/ui/Headline';
import { photos, photoUrl } from '@/data/photos';
import { Img } from '@/components/ui/Img';
import { brand } from '@/config/brand';

/** Brand pillars — editable copy, no operational or sourcing claims. */
const pillars = [
  {
    icon: Flame,
    title: 'Bold Flavours',
    text: 'Flame-inspired recipes with confident, layered taste.',
  },
  {
    icon: Sparkles,
    title: 'Signature Recipes',
    text: 'Five icons built around our house sauce and golden buns.',
  },
  {
    icon: Leaf,
    title: 'Thoughtful Ingredients',
    text: 'Every layer is chosen to earn its place in the stack.',
  },
  {
    icon: HeartHandshake,
    title: 'Made for Every Craving',
    text: 'Beef, chicken, veg, or entirely your own creation.',
  },
];

export const BrandStory = () => {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced, q }) => {
    textReveal(q('[data-line]'), root.current!, reduced);
    slideUp(q('[data-pillar]'), q('[data-pillars]')[0]!, reduced);
    parallax(q('[data-story-img]'), root.current!, reduced, 14);
    if (!reduced)
      gsap.from(q('[data-story-card]'), {
        x: -60,
        opacity: 0,
        duration: 1,
        scrollTrigger: { trigger: q('[data-story-card]')[0], start: 'top 80%' },
      });
  });

  return (
    <section
      id="story"
      ref={root}
      className="relative overflow-hidden bg-charcoal py-24 md:py-32"
      aria-labelledby="story-title"
    >
      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow>Our story</Eyebrow>
          <Headline
            id="story-title"
            className="display-l mt-4"
            lines={[{ text: 'Born from fire.' }, { text: 'Built for flavour.', accent: 'cheese' }]}
          />
          <p className="mx-auto mt-6 max-w-xl text-taupe">
            At Burgello, every layer has a purpose. From golden buns to rich sauces and carefully
            selected toppings, our burger experience celebrates bold flavour, creative combinations,
            and the joy of the perfect bite.
          </p>
        </div>

        <div className="mt-16 grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div
            data-story-card
            className="relative overflow-hidden rounded-[28px] border border-ember bg-gradient-to-b from-grill to-espresso"
          >
            <div data-story-img className="relative">
              <Img
                src={photoUrl(photos.royal, 1000, 1000)}
                alt="Photo of a double cheeseburger with pickles on a dark surface"
                sizes="(min-width: 1024px) 560px, 92vw"
                className="aspect-square w-full object-cover"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/80 via-transparent to-transparent"
              />
            </div>
            <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-ember bg-espresso/85 px-4 py-3 backdrop-blur">
              <img src={brand.logo.mark} alt="" className="h-8 w-auto" />
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-taupe">
                  Signature
                </p>
                <p className="text-sm font-bold">The Royal Stack</p>
              </div>
            </div>
          </div>

          <div>
            <Eyebrow>The essence of Burgello</Eyebrow>
            <Headline
              className="display-m mt-4 md:text-5xl"
              lines={[
                { text: 'Not just a burger.' },
                { text: 'A legendary bite.', accent: 'flame' },
              ]}
            />
            <p className="mt-5 text-taupe">
              Burgello is a contemporary burger brand built on one simple idea: a burger should feel
              like an event. Bold, energetic and stacked with confidence, it is made to be shared,
              photographed and devoured.
            </p>
            <div data-pillars className="mt-8 grid gap-3 sm:grid-cols-2">
              {pillars.map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  data-pillar
                  className="card p-5 transition-colors hover:border-cheese/50"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-flame/15 text-flame">
                    <Icon size={19} />
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold">{title}</h3>
                  <p className="mt-1 text-sm text-taupe">{text}</p>
                </div>
              ))}
            </div>
            <blockquote className="mt-6 border-l-2 border-cheese pl-4 font-display text-xl font-bold text-cream/90">
              “{brand.tagline}”
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
};
