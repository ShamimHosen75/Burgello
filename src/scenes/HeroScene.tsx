import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { BurgerStack } from '@/components/three/BurgerStack';
import { FoodStudio } from '@/components/three/FoodStudio';
import { mulberry32 } from '@/components/three/noise';
import { smokeTexture, softDotTexture } from '@/components/three/textures';
import { recipes } from '@/data/recipes';
import { useUiStore } from '@/stores/uiStore';

interface HeroSceneProps {
  /** 0 → 1 as the hero scrolls out of view (written by GSAP). */
  scrollRef: RefObject<number>;
  reduced: boolean;
  mobile: boolean;
  /** Copy on the left, burger on the right (landscape tablets and desktops). */
  sideBySide: boolean;
}

const START_EXPLODE = 1;
/** Seconds the layers float apart before assembling (reference holds ~1.5 s). */
const HOLD = 1.5;
/** Seconds for the layers to close up: slow and cinematic, like the reference. */
const ASSEMBLE = 3.4;
/** Quintic-ish ease: soft start, long glide into place, no hard stop. */
const easeInOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
const BURST_LIFE = 2.4;
const BURST_GRAVITY = 3.2;

/** Instanced sesame seeds and crumbs drifting down through the frame. */
const FallingSeeds = ({ count, reduced }: { count: number; reduced: boolean }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => {
    const r = mulberry32(3);
    return Array.from({ length: count }, () => ({
      x: (r() - 0.5) * 7,
      y: (r() - 0.5) * 7,
      z: (r() - 0.5) * 3 - 0.5,
      speed: 0.15 + r() * 0.35,
      spin: r() * 4,
      crumb: r() > 0.7,
    }));
  }, [count]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const colored = useRef(false);

  useFrame((state, dt) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    data.forEach((d, i) => {
      if (!reduced) d.y -= d.speed * Math.min(dt, 0.05);
      if (d.y < -3.6) d.y = 3.6;
      e.set(t * d.spin * 0.3, t * d.spin * 0.5, 0);
      q.setFromEuler(e);
      const s = d.crumb ? 0.035 : 0.03;
      m.compose(
        new THREE.Vector3(d.x + Math.sin(t * 0.5 + i) * 0.1, d.y, d.z),
        q,
        new THREE.Vector3(s, d.crumb ? s : s * 0.36, d.crumb ? s : s * 0.55),
      );
      mesh.setMatrixAt(i, m);
      if (!colored.current) mesh.setColorAt(i, color.set(d.crumb ? '#B8742C' : '#F6E3B4'));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (!colored.current && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    colored.current = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial roughness={0.6} />
    </instancedMesh>
  );
};

/** One-shot sauce/cheese droplet burst fired when the layers close up. */
const SauceBurst = ({ fireRef, count }: { fireRef: RefObject<number>; count: number }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const particles = useMemo(() => {
    const r = mulberry32(17);
    return Array.from({ length: count }, () => {
      const a = r() * Math.PI * 2;
      const sp = 1.6 + r() * 2.8;
      return {
        vx: Math.cos(a) * sp,
        vy: 0.6 + r() * 2.6,
        vz: Math.sin(a) * sp * 0.6,
        size: 0.03 + r() * 0.07,
        y0: (r() - 0.5) * 0.5,
      };
    });
  }, [count]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const zero = useMemo(() => new THREE.Matrix4().makeScale(0, 0, 0), []);

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const fired = fireRef.current ?? -1;
    const age = fired < 0 ? -1 : state.clock.elapsedTime - fired;
    particles.forEach((p, i) => {
      if (age < 0 || age > BURST_LIFE) {
        mesh.setMatrixAt(i, zero);
        return;
      }
      const x = p.vx * age;
      const y = p.y0 + p.vy * age - BURST_GRAVITY * age * age;
      const z = p.vz * age;
      const s = p.size * Math.max(0, 1 - age / BURST_LIFE);
      const stretch = 1 + Math.min(2, Math.hypot(p.vx, p.vy - 2 * BURST_GRAVITY * age) * 0.12);
      m.makeScale(s, s * stretch, s).setPosition(x, y, z);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshPhysicalMaterial color="#F7A21B" roughness={0.15} clearcoat={1} />
    </instancedMesh>
  );
};

/** Soft steam/smoke sprites rising behind and around the burger. */
const Steam = ({ count, opacityRef }: { count: number; opacityRef: RefObject<number> }) => {
  const sprites = useRef<THREE.Sprite[]>([]);
  const data = useMemo(() => {
    const r = mulberry32(29);
    return Array.from({ length: count }, (_, i) => ({
      x: (r() - 0.5) * 2.4,
      phase: i / count,
      scale: 1.4 + r() * 1.8,
      drift: (r() - 0.5) * 0.4,
      z: -0.8 - r(),
    }));
  }, [count]);
  const material = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: smokeTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0,
        color: '#FFE3C4',
      }),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.08;
    const base = opacityRef.current ?? 0;
    sprites.current.forEach((s, i) => {
      const d = data[i];
      if (!s || !d) return;
      const life = (t + d.phase) % 1;
      s.position.set(d.x + d.drift * life * 3, -1.1 + life * 3.6, d.z);
      s.scale.setScalar(d.scale * (0.6 + life));
      (s.material as THREE.SpriteMaterial).opacity = base * Math.sin(life * Math.PI) * 0.22;
      s.material.rotation = life * 1.5 + i;
    });
  });

  return (
    <group>
      {data.map((_, i) => (
        <sprite
          key={i}
          ref={(s) => {
            if (s) sprites.current[i] = s;
          }}
          material={material.clone()}
        />
      ))}
    </group>
  );
};

/** Warm ember points drifting upward. */
const Embers = ({ count }: { count: number }) => {
  const ref = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const r = mulberry32(51);
    const p = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      p[i * 3] = (r() - 0.5) * 8;
      p[i * 3 + 1] = (r() - 0.5) * 6;
      p[i * 3 + 2] = (r() - 0.5) * 4 - 1;
      s[i] = 0.1 + r() * 0.3;
    }
    return { positions: p, speeds: s };
  }, [count]);
  useFrame((_, dt) => {
    const pts = ref.current;
    if (!pts) return;
    const attr = pts.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i += 1) {
      let y = attr.getY(i) + (speeds[i] ?? 0.2) * Math.min(dt, 0.05);
      if (y > 3.2) y = -3.2;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={softDotTexture()}
        size={0.09}
        color="#FF8A3D"
        transparent
        opacity={0.8}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
};

/**
 * Hero: the burger starts as an exploded stack, assembles, fires a sauce burst,
 * then idles with steam, seeds and embers. Scroll progress lifts and turns it.
 */
export const HeroScene = ({ scrollRef, reduced, mobile, sideBySide }: HeroSceneProps) => {
  const explodeRef = useRef(reduced ? 0 : START_EXPLODE);
  const burstAt = useRef(-1);
  const steamOpacity = useRef(reduced ? 1 : 0);
  const rig = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { viewport, camera } = useThree();

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const landscape = sideBySide;

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    // the assembly clock starts once the preloader has gone, so it plays in view
    if (start.current === null && useUiStore.getState().introDone)
      start.current = state.clock.elapsedTime;
    const t = start.current === null ? 0 : state.clock.elapsedTime - start.current;
    if (!reduced) {
      const k = Math.min(1, Math.max(0, (t - HOLD) / ASSEMBLE));
      explodeRef.current = START_EXPLODE * (1 - easeInOut(k));
      if (k > 0.88 && burstAt.current < 0) burstAt.current = state.clock.elapsedTime;
      steamOpacity.current = THREE.MathUtils.damp(steamOpacity.current, k >= 0.95 ? 1 : 0, 0.6, dt);
    }
    const scroll = scrollRef.current ?? 0;
    const g = rig.current;
    if (g) {
      const baseX = landscape ? viewport.width * 0.17 : 0;
      const baseY = landscape ? -0.1 : 0;
      g.position.x = THREE.MathUtils.damp(g.position.x, baseX, 3, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, baseY + scroll * 1.2, 4, dt);
      const idle = reduced ? 0 : t * 0.18;
      g.rotation.y = THREE.MathUtils.damp(
        g.rotation.y,
        -0.5 + idle * 0.4 + pointer.current.x * 0.35 + scroll * 1.6,
        2.2,
        dt,
      );
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.08 + pointer.current.y * 0.08, 2.2, dt);
    }
    // camera dolly-in as the burger assembles
    const assembled = 1 - explodeRef.current / START_EXPLODE;
    const targetZ = (landscape ? 10.8 : 11.5) - assembled * (landscape ? 2.2 : 3.2);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 1.6, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.1 + assembled * 0.4, 1.6, dt);
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <FoodStudio shadows={false} intensity={1.1} />
      <group ref={rig} scale={landscape ? 1 : 0.95}>
        <BurgerStack config={recipes.showcase!} explodeRef={explodeRef} gap={0.36} float />
        {!reduced && <SauceBurst fireRef={burstAt} count={mobile ? 40 : 90} />}
        <Steam count={mobile ? 6 : 12} opacityRef={steamOpacity} />
      </group>
      {!reduced && <FallingSeeds count={mobile ? 24 : 60} reduced={reduced} />}
      {!reduced && <Embers count={mobile ? 30 : 80} />}
    </>
  );
};

export default HeroScene;
