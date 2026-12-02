import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { BurgerStack } from '@/components/three/BurgerStack';
import { FoodStudio } from '@/components/three/FoodStudio';
import { useBuilderStore } from '@/stores/builderStore';
import { buildStack } from '@/utils/stackLayout';

const GAP = 0.4;

/**
 * Real-time builder scene. Reads the builder store directly so the 3D stack is
 * always derived from the same state as the price and summary.
 */
export const BuilderScene = ({ interactive }: { interactive: boolean }) => {
  const config = useBuilderStore((s) => s.config);
  const explode = useBuilderStore((s) => s.explode);
  const autoRotate = useBuilderStore((s) => s.autoRotate);
  const viewMode = useBuilderStore((s) => s.viewMode);
  const resetToken = useBuilderStore((s) => s.resetViewToken);
  const controls = useRef<OrbitControlsImpl>(null);
  const interacting = useRef(false);
  const lastEnd = useRef<number | null>(0);
  const { camera, size } = useThree();
  const layout = useMemo(() => buildStack(config), [config]);
  const portrait = size.height > size.width * 1.1;

  useEffect(() => {
    controls.current?.reset();
  }, [resetToken]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    // Reframe: keep the whole (possibly exploded) stack in view.
    const total = layout.height + Math.max(0, layout.layers.length - 1) * GAP * explode;
    const cam = camera as THREE.PerspectiveCamera;
    const fitHeight = Math.max(2.6, total + 1.1);
    const fitWidth = 3.1 / cam.aspect;
    const needed =
      Math.max(fitHeight, fitWidth) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
    // narrow canvases (phones) also leave room for the view controls overlaid at the bottom
    const narrow = size.width < 560;
    const target = THREE.MathUtils.clamp(needed, 5.5, 24) * (narrow ? 1.45 : portrait ? 1.05 : 1);
    const ctl = controls.current;
    if (ctl) {
      const dir = camera.position.clone().sub(ctl.target).normalize();
      const dist = camera.position.distanceTo(ctl.target);
      const next = THREE.MathUtils.damp(dist, target, 3, dt);
      camera.position.copy(ctl.target).add(dir.multiplyScalar(next));
      if (lastEnd.current === null) lastEnd.current = state.clock.elapsedTime;
      const idle = !interacting.current && state.clock.elapsedTime - lastEnd.current > 2.5;
      ctl.autoRotate = autoRotate && (idle || viewMode === 'orbit');
      ctl.autoRotateSpeed = viewMode === 'orbit' ? 2.2 : 1.1;
      ctl.update();
    } else {
      camera.position.z = THREE.MathUtils.damp(camera.position.z, target, 3, dt);
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <>
      <FoodStudio shadowY={-1.6} />
      <BurgerStack config={config} explode={explode} gap={GAP} />
      <OrbitControls
        ref={controls}
        makeDefault
        enabled={interactive}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.85}
        onStart={() => {
          interacting.current = true;
        }}
        onEnd={() => {
          interacting.current = false;
          lastEnd.current = null;
        }}
      />
    </>
  );
};

export default BuilderScene;
