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

/**
 * Side-view delivery scooter with rider, drawn facing right. Origin is the rear
 * wheel's centre; the front wheel sits at x = 84 and the tyres touch y = 13.
 * Wheels stay on the road while the body (`data-bob`) rides the suspension, and
 * each wheel's spokes (`data-spokes`) are turned in step with the distance travelled.
 */
const Scooter = () => (
  <g>
    <defs>
      <linearGradient id="dlv-beam" x1="0" x2="1">
        <stop offset="0" stopColor="#FFE7A8" stopOpacity="0.32" />
        <stop offset="1" stopColor="#FFE7A8" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="dlv-bodyShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FF6A3A" />
        <stop offset="1" stopColor="#C73A12" />
      </linearGradient>
      <linearGradient id="dlv-boxShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFC94F" />
        <stop offset="1" stopColor="#E39A16" />
      </linearGradient>
    </defs>
    <ellipse cx="41" cy="14" rx="58" ry="3.5" fill="#000" opacity="0.45" />
    {/* headlight beam */}
    <path d="M84 -50 L170 -74 L170 -22 Z" fill="url(#dlv-beam)" />
    {/* exhaust */}
    <path d="M-18 -2 L18 -2" stroke="#8C7B6B" strokeWidth="4" strokeLinecap="round" />
    {/* rear wheel */}
    <g transform="translate(0 0)">
      <circle r="13" fill="#0E0907" stroke="#3B2A21" strokeWidth="2" />
      <circle r="7.5" fill="#2B1B14" stroke="#CDBFAE" strokeWidth="2" />
      <g data-spokes stroke="#CDBFAE" strokeWidth="1.4">
        <path d="M0 -7 V7 M-6 -3.5 L6 3.5 M-6 3.5 L6 -3.5" />
      </g>
      <circle r="2.2" fill="#CDBFAE" />
    </g>
    {/* front wheel */}
    <g transform="translate(84 0)">
      <circle r="13" fill="#0E0907" stroke="#3B2A21" strokeWidth="2" />
      <circle r="7.5" fill="#2B1B14" stroke="#CDBFAE" strokeWidth="2" />
      <g data-spokes stroke="#CDBFAE" strokeWidth="1.4">
        <path d="M0 -7 V7 M-6 -3.5 L6 3.5 M-6 3.5 L6 -3.5" />
      </g>
      <circle r="2.2" fill="#CDBFAE" />
    </g>
    <g data-bob>
      {/* fork */}
      <path d="M77 -52 L84 0" stroke="#3B2A21" strokeWidth="4" strokeLinecap="round" />
      {/* rear cowl */}
      <path
        d="M-24 -8 C-26 -26 -8 -36 16 -34 L46 -32 C52 -31 54 -25 51 -19 L47 -6 L30 -6 C26 -16 14 -21 3 -19 C-7 -17 -13 -12 -14 -6 Z"
        fill="url(#dlv-bodyShade)"
      />
      <path
        d="M-20 -22 C-12 -30 4 -31 20 -30"
        stroke="#FFF0D5"
        strokeWidth="2"
        fill="none"
        opacity="0.55"
        strokeLinecap="round"
      />
      <path d="M-23 -14 L-25 -8" stroke="#FF2E2E" strokeWidth="4" strokeLinecap="round" />
      {/* floorboard */}
      <path d="M28 -9 L66 -9 L68 -3 L30 -3 Z" fill="#3B2A21" />
      {/* leg shield + steering column */}
      <path
        d="M60 -6 C64 -26 68 -46 72 -60 L82 -60 C79 -44 77 -24 80 -6 Z"
        fill="url(#dlv-bodyShade)"
      />
      {/* front fender */}
      <path
        d="M70 -4 C72 -18 96 -18 99 -4 L95 -4 C91 -12 77 -12 74 -4 Z"
        fill="url(#dlv-bodyShade)"
      />
      {/* seat */}
      <path d="M6 -33 C8 -41 40 -42 47 -33 Z" fill="#2B1B14" />
      {/* delivery box on rack */}
      <path d="M-22 -36 L10 -36" stroke="#3B2A21" strokeWidth="3" strokeLinecap="round" />
      <rect x="-24" y="-70" width="34" height="33" rx="4" fill="url(#dlv-boxShade)" />
      <rect x="-24" y="-58" width="34" height="6" fill="#C73A12" />
      <path d="M-24 -66 H10" stroke="#19110D" strokeOpacity="0.2" />
      <path d="M-12.5 -46 C-12.5 -51 -1.5 -51 -1.5 -46 Z" fill="#19110D" opacity="0.85" />
      <rect x="-12.5" y="-45" width="11" height="2.4" rx="1.2" fill="#19110D" opacity="0.85" />
      <path
        d="M-12.5 -41.5 H-1.5"
        stroke="#19110D"
        strokeOpacity="0.85"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect
        x="-24"
        y="-70"
        width="34"
        height="33"
        rx="4"
        fill="none"
        stroke="#19110D"
        strokeOpacity="0.25"
      />
      {/* rider: back leg (far side, darker) */}
      <path
        d="M30 -40 L50 -38 L56 -12"
        stroke="#4A3328"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* torso */}
      <path
        d="M22 -40 C20 -54 26 -70 37 -77 C43 -80 49 -76 47 -69 C44 -60 42 -50 42 -40 Z"
        fill="#3E5A7A"
      />
      <path
        d="M26 -44 C26 -56 30 -66 36 -72"
        stroke="#FFB52E"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* near leg */}
      <path
        d="M32 -38 L53 -35 L60 -11"
        stroke="#5A4034"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M56 -9 L66 -9" stroke="#19110D" strokeWidth="5" strokeLinecap="round" />
      {/* arm */}
      <path
        d="M42 -70 L56 -58 L68 -63"
        stroke="#3E5A7A"
        strokeWidth="6.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="69" cy="-63" r="3.2" fill="#C68A5E" />
      {/* handlebar */}
      <path d="M74 -60 L66 -66" stroke="#19110D" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M74 -60 L79 -60" stroke="#3B2A21" strokeWidth="3" strokeLinecap="round" />
      {/* headlight */}
      <circle cx="82" cy="-52" r="3.6" fill="#FFE7A8" />
      {/* neck + helmet */}
      <path d="M42 -74 L45 -78" stroke="#C68A5E" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M34 -84 C34 -96 52 -98 55 -86 L56 -80 L36 -78 C34 -80 34 -82 34 -84 Z"
        fill="#FFF0D5"
      />
      <path d="M47 -88 C52 -89 55 -86 56 -81 L48 -81 Z" fill="#19110D" />
      <path d="M50 -87 L53 -85" stroke="#FFB52E" strokeWidth="1.2" strokeLinecap="round" />
      <path
        d="M35 -86 C38 -92 46 -95 51 -92"
        stroke="#F4511E"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  </g>
);

/** Ride path in street units (the SVG is 1200 wide); the stop is just before the house. */
const RIDE_START = -220;
const RIDE_STOP = 900;
const CRUISE_SPEED = 95;
const WHEEL_RADIUS = 13;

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
    const body = q('[data-bob]')[0]!;
    const spokes = q('[data-spokes]');
    // Slow, realistic ride: pull away, cruise at a steady speed, brake to a stop at
    // the door. Each phase hands over at the same speed, so there is no jerk.
    const ride = { x: RIDE_START, lean: 0 };
    let lastX = ride.x;
    let lastT = 0;
    const render = (t: number) => {
      const dt = t - lastT;
      const speed = dt > 0 ? Math.abs(ride.x - lastX) / dt : 0;
      lastX = ride.x;
      lastT = t;
      const k = Math.min(1, speed / CRUISE_SPEED);
      const bob = Math.sin(t * 15) * 1.1 * k;
      const spin = ((ride.x - RIDE_START) / WHEEL_RADIUS) * (180 / Math.PI);
      scooter.setAttribute('transform', `translate(${ride.x.toFixed(2)} 0)`);
      body.setAttribute(
        'transform',
        `translate(0 ${bob.toFixed(2)}) rotate(${ride.lean.toFixed(2)} 42 10)`,
      );
      spokes.forEach((el) => el.setAttribute('transform', `rotate(${spin.toFixed(1)})`));
    };
    render(0);
    const accel = 3;
    const brake = 3.2;
    const accelDist = (CRUISE_SPEED * accel) / 2;
    const brakeDist = (CRUISE_SPEED * brake) / 2;
    const cruiseEnd = RIDE_STOP - brakeDist;
    const cruise = (cruiseEnd - (RIDE_START + accelDist)) / CRUISE_SPEED;
    const tl = gsap.timeline({
      repeat: -1,
      onUpdate: () => render(tl.time()),
      onRepeat: () => {
        lastX = RIDE_START;
        lastT = 0;
      },
      scrollTrigger: {
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        toggleActions: 'play pause resume pause',
      },
    });
    tl.set(scooter, { opacity: 1 })
      .set(ride, { x: RIDE_START, lean: 0 })
      .to(ride, { x: RIDE_START + accelDist, duration: accel, ease: 'power1.in' })
      .to(ride, { lean: -1.6, duration: 0.8, ease: 'sine.out' }, '<')
      .to(ride, { lean: 0, duration: 1.4, ease: 'sine.inOut' }, '<+1.2')
      .to(ride, { x: cruiseEnd, duration: cruise, ease: 'none' }, accel)
      .to(ride, { x: RIDE_STOP, duration: brake, ease: 'power1.out' })
      .to(ride, { lean: 1.3, duration: 1.4, ease: 'sine.out' }, '<+0.6')
      .to(ride, { lean: 0, duration: 0.9, ease: 'sine.inOut' })
      .to(
        q('[data-pin]'),
        { y: -10, duration: 0.45, yoyo: true, repeat: 3, ease: 'sine.inOut' },
        '<-0.3',
      )
      .to(scooter, { opacity: 0, duration: 0.8, ease: 'sine.in' }, '+=1.6')
      .to({}, { duration: 0.8 });
    gsap.to(q('[data-skyline]'), {
      x: -40,
      ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
    });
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
          {/* parked at the door by default (reduced motion); the ride starts off-screen */}
          <g data-scooter transform={`translate(${RIDE_STOP} 0)`}>
            <g transform="translate(60 202)">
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
