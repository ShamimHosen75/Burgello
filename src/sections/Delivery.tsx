import { CheckCircle2, MessageCircle, Wallet } from 'lucide-react';
import { useRef } from 'react';
import { gsap, useGsap } from '@/animations/gsap';
import { slideUp, textReveal } from '@/animations/presets';
import { Eyebrow, Headline } from '@/components/ui/Headline';
import { storeConfig } from '@/config/store';

const Skyline = () => (
  <g fill="#2B1B14">
    {[
      [0, 60, 40],
      [44, 90, 36],
      [84, 40, 50],
      [138, 110, 30],
      [172, 70, 46],
      [222, 50, 34],
      [260, 120, 42],
      [306, 80, 38],
      [348, 55, 52],
      [404, 100, 34],
      [442, 65, 44],
      [490, 130, 36],
      [530, 75, 48],
      [582, 45, 30],
      [616, 95, 42],
      [662, 60, 50],
      [716, 115, 36],
      [756, 70, 40],
      [800, 50, 46],
      [850, 105, 38],
      [892, 80, 44],
      [940, 60, 34],
      [978, 125, 40],
      [1022, 70, 48],
      [1074, 90, 36],
      [1114, 55, 44],
      [1162, 100, 38],
    ].map(([x, h, w], i) => (
      <g key={i}>
        <rect x={x} y={170 - h!} width={w} height={h} rx={2} />
        {h! > 80 && (
          <rect
            x={x! + w! / 2 - 3}
            y={170 - h! + 12}
            width={6}
            height={6}
            fill="#FFB52E"
            opacity={0.35}
          />
        )}
      </g>
    ))}
  </g>
);

const Scooter = () => (
  <g fill="none" stroke="#FFF0D5" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    {/* delivery box */}
    <rect x={-6} y={-62} width={40} height={34} rx={5} fill="#F4511E" stroke="#FFF0D5" />
    <path d="M2 -48 h24" stroke="#FFB52E" />
    <circle cx={14} cy={-40} r={0} />
    {/* body */}
    <path d="M-4 -26 h48 l14 -18 h14" />
    <path d="M38 -26 q8 22 30 22" />
    <path d="M-10 -8 q20 -18 48 -10" />
    {/* rider */}
    <circle cx={50} cy={-74} r={9} fill="#19110D" />
    <path d="M44 -66 l-6 26 h20 l8 16" />
    <path d="M48 -60 l20 12" />
    {/* wheels */}
    {[0, 72].map((cx) => (
      <g key={cx} transform={`translate(${cx} 0)`}>
        <circle r={13} fill="#19110D" />
        <g className="wheel-spin">
          <path d="M-13 0 h26 M0 -13 v26" strokeWidth={2} opacity={0.6} />
        </g>
      </g>
    ))}
  </g>
);

const steps = [
  {
    icon: MessageCircle,
    title: 'Order on WhatsApp',
    text: 'Send your prepared order message to Burgello.',
  },
  {
    icon: CheckCircle2,
    title: 'We confirm',
    text: 'Availability, final price and delivery are confirmed by our team.',
  },
  { icon: Wallet, title: 'Cash on Delivery', text: 'Pay when your burgers arrive at your door.' },
];

export const Delivery = () => {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced, q }) => {
    textReveal(q('[data-line]'), root.current!, reduced);
    slideUp(q('[data-step]'), q('[data-steps]')[0]!, reduced);
    if (reduced) return;
    const scooter = q('[data-scooter]')[0]!;
    const tl = gsap.timeline({
      repeat: -1,
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        toggleActions: 'play pause resume pause',
      },
    });
    tl.set(scooter, { x: -120, opacity: 1 })
      .to(scooter, { x: 905, duration: 6, ease: 'power1.inOut' })
      .to(
        q('[data-pin]'),
        { y: -10, duration: 0.3, yoyo: true, repeat: 3, ease: 'sine.inOut' },
        '>-0.2',
      )
      .to(scooter, { opacity: 0, duration: 0.4 }, '+=0.4');
    gsap.to(q('[data-dashes]'), {
      attr: { 'stroke-dashoffset': -96 },
      duration: 1.2,
      repeat: -1,
      ease: 'none',
    });
    gsap.to(q('[data-skyline]'), {
      x: -40,
      ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
    });
    gsap.to(q('[data-bob]'), { y: -3, duration: 0.25, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });

  return (
    <section
      id="delivery"
      ref={root}
      className="relative overflow-hidden bg-espresso pt-24 md:pt-32"
      aria-labelledby="delivery-title"
    >
      <div className="container-x">
        <div className="grid items-end gap-6 md:grid-cols-2">
          <div>
            <Eyebrow>Delivery</Eyebrow>
            <Headline
              id="delivery-title"
              className="display-l mt-4"
              lines={[{ text: 'From our grill' }, { text: 'to your door.', accent: 'cheese' }]}
            />
          </div>
          <p className="max-w-md text-taupe md:justify-self-end">
            Build your bag, send your order on WhatsApp and pay with cash when it arrives. Delivery
            areas and charges are confirmed by Burgello with every order.
          </p>
        </div>
      </div>

      {/* On narrow screens the street overflows to the left, so the house and the
          scooter's arrival stay in view instead of being cropped off the right. */}
      <div className="relative mt-10 flex justify-end md:mt-14" aria-hidden>
        <svg
          viewBox="0 0 1200 260"
          className="h-auto w-full min-w-[600px] shrink-0 md:min-w-0"
          preserveAspectRatio="xMidYMax meet"
        >
          <defs>
            <linearGradient id="road-glow" x1="0" x2="1">
              <stop offset="0" stopColor="#F4511E" stopOpacity="0" />
              <stop offset="0.5" stopColor="#F4511E" stopOpacity="0.35" />
              <stop offset="1" stopColor="#F4511E" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g data-skyline opacity={0.9}>
            <Skyline />
          </g>
          <rect x={0} y={170} width={1200} height={90} fill="#100B08" />
          <rect x={0} y={170} width={1200} height={2} fill="url(#road-glow)" />
          <line
            x1={0}
            y1={215}
            x2={1200}
            y2={215}
            stroke="#483126"
            strokeWidth={3}
            strokeDasharray="56 40"
            data-dashes
            strokeDashoffset={0}
          />
          {/* destination */}
          <g transform="translate(1080 120)">
            <path
              d="M0 50 V18 L28 -4 L56 18 V50 Z"
              fill="#2B1B14"
              stroke="#FFF0D5"
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <rect x={20} y={28} width={16} height={22} fill="#FFB52E" opacity={0.85} />
            <g data-pin transform="translate(28 -38)">
              <path d="M0 22 C-14 6 -12 -10 0 -10 C12 -10 14 6 0 22 Z" fill="#F4511E" />
              <circle cx={0} cy={-1} r={4} fill="#FFF0D5" />
            </g>
          </g>
          <g data-scooter transform="translate(0 0)">
            <g transform="translate(60 202)" data-bob>
              <Scooter />
            </g>
          </g>
        </svg>
        <p className="sr-only">
          Illustration of a Burgello delivery scooter riding to a customer's home. This is a
          promotional illustration, not live tracking.
        </p>
      </div>

      <div className="container-x pb-20 pt-12 md:pb-24">
        <div data-steps className="grid gap-4 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} data-step className="card flex gap-4 p-5 md:flex-col lg:flex-row">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cheese/15 text-cheese">
                <Icon size={20} />
              </span>
              <div>
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-taupe">
                  Step {i + 1}
                </p>
                <h3 className="font-display text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm text-taupe">{text}</p>
              </div>
            </div>
          ))}
        </div>
        <details className="mt-6 rounded-2xl border border-ember p-5 text-sm">
          <summary className="cursor-pointer font-bold">How ordering works</summary>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-taupe">
            {storeConfig.orderingInstructions.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </details>
      </div>
    </section>
  );
};
