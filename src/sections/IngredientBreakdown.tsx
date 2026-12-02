import { lazy, useCallback, useRef, useState } from 'react';
import { Layers, Minus, Plus, RotateCcw, RotateCw } from 'lucide-react';
import { gsap, ScrollTrigger, useGsap } from '@/animations/gsap';
import { SceneCanvas } from '@/components/three/SceneCanvas';
import { IconButton } from '@/components/ui/Button';
import { Eyebrow, Headline } from '@/components/ui/Headline';
import { breakdownLabels } from '@/data/breakdown';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { StackLayer } from '@/utils/stackLayout';

const BreakdownScene = lazy(() => import('@/scenes/BreakdownScene'));

const order = [
  'bun-top',
  'sauce-signature',
  'veg-pickles',
  'veg-onion',
  'veg-tomato',
  'cheese-cheddar',
  'patty-beef',
  'veg-lettuce',
  'bun-bottom',
];

const Fallback = () => (
  <div className="flex h-full items-center justify-center gap-6 px-4">
    <img
      src="/images/hero/breakdown-fallback.webp"
      alt="Exploded view of a Burgello burger showing each layer"
      className="h-full max-h-[70vh] w-auto object-contain"
      loading="lazy"
    />
    <ol className="hidden space-y-3 md:block">
      {order.map((k) => (
        <li key={k} className="text-sm font-bold uppercase tracking-[0.14em] text-cream/85">
          {breakdownLabels[k]?.name}
        </li>
      ))}
    </ol>
  </div>
);

export const IngredientBreakdown = () => {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const fine = useMediaQuery('(pointer: fine)');
  const explodeRef = useRef(reduced ? 1 : 0);
  const riseRef = useRef(reduced ? 1 : 0);
  const [showLabels, setShowLabels] = useState(reduced);
  const [manual, setManual] = useState<null | boolean>(null);
  const [selected, setSelected] = useState<StackLayer | null>(null);
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const manualRef = useRef<null | boolean>(null);
  manualRef.current = manual;

  useGsap(root, ({ reduced: r, q }) => {
    gsap.from(q('[data-line]'), {
      yPercent: 110,
      stagger: 0.08,
      duration: 0.9,
      ease: 'power4.out',
      scrollTrigger: { trigger: root.current, start: 'top 70%' },
    });
    if (r) return;
    const proxy = { explode: 0, rise: 0 };
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root.current,
        start: 'top top',
        end: '+=170%',
        pin: true,
        scrub: 1.2,
        anticipatePin: 1,
        onUpdate: () => {
          if (manualRef.current === null) explodeRef.current = proxy.explode;
          riseRef.current = proxy.rise;
          const visible = (manualRef.current ?? proxy.explode > 0.55) === true;
          setShowLabels((v) => (v === visible ? v : visible));
        },
      },
    });
    // rise → explode → hold for reading → re-assemble (evenly paced, no snap at the end)
    tl.to(proxy, { rise: 1, duration: 0.2, ease: 'sine.out' })
      .to(proxy, { explode: 1, duration: 0.3, ease: 'sine.inOut' })
      .to(proxy, { explode: 1, duration: 0.25 })
      .to(proxy, { explode: 0, duration: 0.25, ease: 'sine.inOut' });
    return () => ScrollTrigger.refresh();
  });

  const toggleManual = () => {
    const next = !(manual ?? showLabels);
    setManual(next);
    explodeRef.current = next ? 1 : 0;
    setShowLabels(next);
  };

  const onSelect = useCallback(
    (layer: StackLayer) => setSelected((s) => (s?.key === layer.key ? null : layer)),
    [],
  );
  const activeKey = hoverKey ?? selected?.key ?? null;
  const info = selected
    ? breakdownLabels[selected.role === 'filling' ? selected.ingredientId : selected.role]
    : null;

  return (
    <section
      ref={root}
      data-labels={showLabels ? 'on' : 'off'}
      className="group/bd relative flex min-h-[100svh] flex-col overflow-hidden bg-espresso pt-20 pb-6"
      aria-labelledby="breakdown-title"
    >
      {activeKey && (
        <style>{`[data-bd-key="${activeKey}"] .bd-dot{background:#FFB52E}[data-bd-key="${activeKey}"] .bd-line{background:#FFB52E}[data-bd-key="${activeKey}"] .bd-name{background:#FFB52E;color:#19110D}`}</style>
      )}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[70vh] w-[70vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-flame/15 blur-[120px]"
      />
      <div className="container-x relative z-10 text-center">
        <Eyebrow>Anatomy of a legend</Eyebrow>
        <Headline
          id="breakdown-title"
          className="display-m mt-3 uppercase md:text-5xl"
          lines={[{ text: 'Every layer.' }, { text: 'A legendary bite.', accent: 'cheese' }]}
        />
      </div>

      <SceneCanvas
        className="relative min-h-0 flex-1"
        label="Interactive exploded view of a burger with labelled ingredients"
        fallback={<Fallback />}
        camera={{ position: [0, 1.4, 11.5], fov: 32 }}
        rootMargin="400px"
      >
        <BreakdownScene
          explodeRef={explodeRef}
          riseRef={riseRef}
          showLabels={showLabels}
          selectedKey={selected?.key ?? null}
          hoverKey={hoverKey}
          onHover={setHoverKey}
          onSelect={onSelect}
          zoom={zoom}
          rotation={rotation}
          resetToken={resetToken}
          interactive={fine}
        />
      </SceneCanvas>

      <div className="container-x relative z-10 flex flex-col items-center gap-3 md:flex-row md:justify-between">
        <div className="min-h-[3.5rem] max-w-md text-center md:text-left" aria-live="polite">
          {info ? (
            <>
              <p className="font-display text-lg font-bold text-cheese">{info.name}</p>
              <p className="text-sm text-taupe">{info.text}</p>
            </>
          ) : (
            <p className="text-sm text-taupe">
              {fine
                ? 'Hover or tap a layer to inspect it. Drag to rotate.'
                : 'Tap a label to inspect a layer.'}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2" role="toolbar" aria-label="Burger view controls">
          <IconButton
            label={showLabels ? 'Assemble burger' : 'Explode burger'}
            onClick={toggleManual}
          >
            <Layers size={17} />
          </IconButton>
          <IconButton label="Rotate left" onClick={() => setRotation((r) => r - Math.PI / 4)}>
            <RotateCcw size={17} />
          </IconButton>
          <IconButton label="Rotate right" onClick={() => setRotation((r) => r + Math.PI / 4)}>
            <RotateCw size={17} />
          </IconButton>
          <IconButton label="Zoom out" onClick={() => setZoom((z) => Math.max(0.7, z - 0.15))}>
            <Minus size={17} />
          </IconButton>
          <IconButton label="Zoom in" onClick={() => setZoom((z) => Math.min(1.6, z + 0.15))}>
            <Plus size={17} />
          </IconButton>
          <button
            type="button"
            className="h-11 rounded-full border border-ember px-4 text-xs font-bold uppercase tracking-wider hover:border-cheese hover:text-cheese"
            onClick={() => {
              setZoom(1);
              setRotation(0);
              setManual(null);
              setSelected(null);
              setResetToken((t) => t + 1);
            }}
          >
            Reset
          </button>
        </div>
      </div>
      <p className="container-x relative z-10 mt-2 text-center text-[0.7rem] text-taupe/70 md:text-left">
        Illustrative 3D visual. Ingredient layers are for presentation and are not nutritional
        information.
      </p>
    </section>
  );
};
