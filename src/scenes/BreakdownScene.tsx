import { Html, OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { BurgerStack } from '@/components/three/BurgerStack';
import { FoodStudio } from '@/components/three/FoodStudio';
import { breakdownLabels } from '@/data/breakdown';
import { recipes } from '@/data/recipes';
import type { StackLayer } from '@/utils/stackLayout';

export const labelKeyFor = (layer: StackLayer) =>
  layer.role === 'filling' ? layer.ingredientId : layer.role;

interface BreakdownSceneProps {
  explodeRef: RefObject<number>;
  /** 0 → 1 as the burger rises into view. */
  riseRef: RefObject<number>;
  showLabels: boolean;
  selectedKey: string | null;
  hoverKey: string | null;
  onHover: (key: string | null) => void;
  onSelect: (layer: StackLayer) => void;
  zoom: number;
  rotation: number;
  resetToken: number;
  interactive: boolean;
}

const Rig = (props: BreakdownSceneProps) => {
  const { riseRef, zoom, rotation, resetToken, interactive } = props;
  const group = useRef<THREE.Group>(null);
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const portrait = size.height > size.width;

  useEffect(() => {
    controls.current?.reset();
  }, [resetToken]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const rise = riseRef.current ?? 1;
    const g = group.current;
    if (g) {
      g.position.y = THREE.MathUtils.damp(g.position.y, -4 * (1 - rise), 8, dt);
      g.rotation.y = THREE.MathUtils.damp(
        g.rotation.y,
        rotation + state.clock.elapsedTime * 0.08,
        4,
        dt,
      );
    }
    const baseZ = portrait ? 15 : 11.5;
    const cam = camera as THREE.PerspectiveCamera;
    const e = props.explodeRef.current ?? 0;
    cam.zoom = THREE.MathUtils.damp(cam.zoom, zoom * (1.7 - 0.7 * e), 6, dt);
    cam.updateProjectionMatrix();
    if (!interactive) camera.position.z = THREE.MathUtils.damp(camera.position.z, baseZ, 4, dt);
  });

  return (
    <>
      <group ref={group}>
        <BreakdownBurger {...props} />
      </group>
      {interactive && (
        <OrbitControls
          ref={controls}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
          rotateSpeed={0.6}
        />
      )}
    </>
  );
};

const BreakdownBurger = (p: BreakdownSceneProps) => {
  const { size } = useThree();
  const narrow = size.width < 640;
  return (
    <BurgerStack
      config={recipes.showcase!}
      explodeRef={p.explodeRef}
      gap={narrow ? 0.34 : 0.42}
      highlightKey={p.hoverKey ?? p.selectedKey}
      onHover={(layer) => p.onHover(layer ? layer.key : null)}
      onSelect={p.onSelect}
      renderLabel={(layer) => {
        const info = breakdownLabels[labelKeyFor(layer)];
        if (!info) return null;
        const left = layer.index % 2 === 0;
        const delay = { transitionDelay: `${layer.index * 70}ms` };
        // Visibility and highlight are driven by CSS on the section (data attributes),
        // so labels react instantly without re-rendering the Html portals.
        return (
          <Html
            position={[left ? -1.15 : 1.15, layer.height / 2, 0]}
            center={false}
            zIndexRange={[20, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div
              data-bd-key={layer.key}
              className={`bd-label pointer-events-auto flex items-center gap-2 whitespace-nowrap opacity-0 transition-opacity duration-500 group-data-[labels=on]/bd:opacity-100 ${left ? '-translate-x-full flex-row-reverse' : ''} -translate-y-1/2`}
              style={delay}
            >
              <span className="bd-dot h-2 w-2 shrink-0 rounded-full bg-cream" />
              <span
                className={`bd-line block h-px w-0 bg-cream/50 transition-all duration-700 ${narrow ? 'group-data-[labels=on]/bd:w-6' : 'group-data-[labels=on]/bd:w-16'}`}
                style={delay}
              />
              <button
                type="button"
                className="bd-name rounded-full px-2 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-cream/90 transition-colors hover:text-cheese md:text-xs"
                onMouseEnter={() => p.onHover(layer.key)}
                onMouseLeave={() => p.onHover(null)}
                onClick={() => p.onSelect(layer)}
              >
                {info.name}
              </button>
            </div>
          </Html>
        );
      }}
    />
  );
};

export const BreakdownScene = (props: BreakdownSceneProps) => (
  <>
    <FoodStudio shadows={false} intensity={1.15} />
    <Rig {...props} />
  </>
);

export default BreakdownScene;
