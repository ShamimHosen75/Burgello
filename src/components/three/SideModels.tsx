import { useMemo } from 'react';
import * as THREE from 'three';
import { mulberry32 } from './noise';
import { bumpySphereGeometry, crispyTorusGeometry } from './geometry';
import { crispyMaterial, glossyMaterial, matteMaterial, sauceMaterial } from './materials';

/** Simple procedural models for sides and drinks (used for menu image renders). */

const Carton = ({ color = '#F4511E' }: { color?: string }) => (
  <mesh position-y={0.55}>
    <cylinderGeometry args={[0.62, 0.45, 1.1, 4, 1, true]} />
    <meshStandardMaterial color={color} roughness={0.6} side={THREE.DoubleSide} />
  </mesh>
);

export const Fries = ({ loaded = false }: { loaded?: boolean }) => {
  const sticks = useMemo(() => {
    const r = mulberry32(42);
    return Array.from({ length: 34 }, () => ({
      x: (r() - 0.5) * 0.7,
      z: (r() - 0.5) * 0.7,
      h: 0.9 + r() * 0.6,
      rx: (r() - 0.5) * 0.4,
      rz: (r() - 0.5) * 0.4,
    }));
  }, []);
  return (
    <group rotation-y={Math.PI / 4}>
      <Carton />
      {sticks.map((s, i) => (
        <mesh
          key={i}
          position={[s.x, 0.6 + s.h / 2, s.z]}
          rotation={[s.rx, 0, s.rz]}
          material={crispyMaterial(i % 3 ? '#E8B04A' : '#D99A30')}
        >
          <boxGeometry args={[0.09, s.h, 0.09]} />
        </mesh>
      ))}
      {loaded && (
        <group position-y={1.45}>
          {[0, 1, 2, 3].map((i) => (
            <mesh
              key={i}
              position={[Math.cos(i * 1.6) * 0.2, i * 0.04, Math.sin(i * 1.6) * 0.2]}
              scale={[0.35, 0.12, 0.35]}
              geometry={bumpySphereGeometry(i, 0.1)}
              material={sauceMaterial('#F2A51F')}
            />
          ))}
        </group>
      )}
    </group>
  );
};

export const DrinkCup = ({ color = '#F4511E' }: { color?: string }) => (
  <group>
    <mesh position-y={0.8} material={glossyMaterial(color, 0.4)}>
      <cylinderGeometry args={[0.55, 0.42, 1.6, 48]} />
    </mesh>
    <mesh position-y={0.85} material={matteMaterial('#FFF0D5', 0.5)}>
      <cylinderGeometry args={[0.553, 0.5, 0.35, 48]} />
    </mesh>
    <mesh position-y={1.64} material={matteMaterial('#FFF0D5', 0.4)}>
      <cylinderGeometry args={[0.6, 0.58, 0.1, 48]} />
    </mesh>
    <mesh position={[0.12, 2.0, 0]} rotation-z={-0.15} material={glossyMaterial('#FFB52E', 0.3)}>
      <cylinderGeometry args={[0.04, 0.04, 0.9, 12]} />
    </mesh>
  </group>
);

export const Lemonade = () => {
  const ice = useMemo(() => {
    const r = mulberry32(7);
    return Array.from({ length: 6 }, () => ({
      x: (r() - 0.5) * 0.4,
      y: 0.6 + r() * 0.7,
      z: (r() - 0.5) * 0.4,
      r: r() * 3,
    }));
  }, []);
  return (
    <group>
      <mesh position-y={0.75}>
        <cylinderGeometry args={[0.52, 0.46, 1.5, 48, 1, true]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={0.92}
          roughness={0.05}
          thickness={0.2}
          transparent
          opacity={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position-y={0.66}>
        <cylinderGeometry args={[0.49, 0.44, 1.25, 48]} />
        <meshPhysicalMaterial
          color="#F6D54A"
          transmission={0.4}
          roughness={0.15}
          transparent
          opacity={0.85}
        />
      </mesh>
      {ice.map((c, i) => (
        <mesh key={i} position={[c.x, c.y, c.z]} rotation={[c.r, c.r, 0]}>
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshPhysicalMaterial
            color="#F7FBFF"
            transmission={0.7}
            roughness={0.1}
            transparent
            opacity={0.6}
          />
        </mesh>
      ))}
      <mesh position={[0.42, 1.45, 0]} rotation={[0, 0, Math.PI / 2.4]}>
        <cylinderGeometry args={[0.3, 0.3, 0.05, 32]} />
        <meshStandardMaterial color="#F2E04A" roughness={0.4} />
      </mesh>
    </group>
  );
};

export const OnionRingStack = () => (
  <group>
    <mesh position-y={0.04} material={matteMaterial('#2B1B14', 0.8)}>
      <cylinderGeometry args={[1.1, 1.05, 0.08, 48]} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh
        key={i}
        position={[
          Math.cos(i * 2.1) * (i ? 0.4 : 0),
          0.18 + i * 0.12,
          Math.sin(i * 2.1) * (i ? 0.4 : 0),
        ]}
        rotation={[0.2 * (i % 2 ? 1 : -1), i, 0.15]}
        scale={1.15}
        geometry={crispyTorusGeometry(i)}
        material={crispyMaterial('#D99A3A')}
      />
    ))}
  </group>
);
