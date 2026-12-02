import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { IngredientVisual } from '@/types';
import {
  bumpySphereGeometry,
  bunBottomGeometry,
  bunTopGeometry,
  cheeseGeometry,
  crispyTorusGeometry,
  eggWhiteGeometry,
  lettuceGeometry,
  mushroomSliceGeometry,
  pattyGeometry,
  sauceGeometry,
  scatter,
  seedTransforms,
} from './geometry';
import {
  bunMaterial,
  cheeseMaterial,
  crispyMaterial,
  glossyMaterial,
  jalapenoCapMaterial,
  lettuceMaterial,
  matteMaterial,
  onionMaterial,
  pattyMaterial,
  pickleCapMaterial,
  pickleSideMaterial,
  sauceMaterial,
  seedMaterial,
  tomatoCapMaterial,
  tomatoMaterials,
} from './materials';

export interface IngredientMeshProps {
  visual: IngredientVisual;
  role: 'bun-bottom' | 'bun-top' | 'filling';
  /** Layer height actually allotted by the stacking engine. */
  height: number;
  seed: number;
}

const tomatoGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.085, 40);
const pickleGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.04, 28);
const seedGeo = new THREE.SphereGeometry(1, 8, 6);
const onionRingGeo = new THREE.TorusGeometry(1, 0.045, 10, 48).rotateX(Math.PI / 2);
const jalapenoRingGeo = new THREE.TorusGeometry(0.13, 0.035, 8, 24).rotateX(Math.PI / 2);
const jalapenoCapGeo = new THREE.CircleGeometry(0.12, 20).rotateX(-Math.PI / 2);
const yolkGeo = new THREE.SphereGeometry(0.3, 32, 16);
const caramelArcGeo = new THREE.TorusGeometry(0.22, 0.03, 8, 20, Math.PI * 1.2).rotateX(
  Math.PI / 2,
);

const SeedLayer = ({
  height,
  accent,
  style,
  seed,
}: {
  height: number;
  accent: string;
  style: string;
  seed: number;
}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const transforms = useMemo(
    () => seedTransforms(height, style === 'wheat' ? 130 : 110, seed),
    [height, style, seed],
  );
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const scale =
      style === 'wheat'
        ? new THREE.Vector3(0.05, 0.008, 0.028)
        : new THREE.Vector3(0.034, 0.012, 0.019);
    transforms.forEach((t, i) => {
      m.compose(t.position, t.quaternion, scale.clone().multiplyScalar(t.scale));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [transforms, style]);
  return (
    <instancedMesh ref={ref} args={[seedGeo, seedMaterial(accent), transforms.length]} castShadow />
  );
};

const Bun = ({ visual, role, height, seed }: IngredientMeshProps) => {
  const style = visual.bunStyle ?? 'sesame';
  const base = visual.color ?? '#D88A2E';
  if (role === 'bun-bottom') {
    return (
      <mesh
        geometry={bunBottomGeometry(height, base)}
        material={bunMaterial(style)}
        castShadow
        receiveShadow
      />
    );
  }
  return (
    <group>
      <mesh
        geometry={bunTopGeometry(height, style, base)}
        material={bunMaterial(style)}
        castShadow
        receiveShadow
      />
      {(style === 'sesame' || style === 'wheat') && (
        <SeedLayer height={height} accent={visual.accent ?? '#F6E3B4'} style={style} seed={seed} />
      )}
    </group>
  );
};

const Filling = ({ visual, height, seed }: IngredientMeshProps) => {
  const color = visual.color ?? '#ffffff';
  switch (visual.kind) {
    case 'patty':
      return (
        <mesh
          geometry={pattyGeometry(height, visual.pattyStyle ?? 'beef', color)}
          material={pattyMaterial(visual.pattyStyle ?? 'beef')}
          castShadow
          receiveShadow
        />
      );
    case 'cheese':
      return (
        <mesh
          position-y={height * 0.6}
          geometry={cheeseGeometry(seed % 9)}
          material={cheeseMaterial(color, visual.accent)}
          castShadow
          receiveShadow
        />
      );
    case 'lettuce':
      return (
        <group>
          <mesh
            geometry={lettuceGeometry(seed % 5)}
            material={lettuceMaterial()}
            castShadow
            receiveShadow
          />
          <mesh
            position-y={0.025}
            rotation-y={1.3}
            scale={0.96}
            geometry={lettuceGeometry((seed + 2) % 5)}
            material={lettuceMaterial()}
            castShadow
          />
        </group>
      );
    case 'tomato':
      return (
        <group>
          {scatter(3, 0.5, seed).map((s, i) => (
            <mesh
              key={i}
              position={[s.x, 0.045 + i * 0.006, s.z]}
              rotation={[s.tilt, s.rot, s.tilt]}
              geometry={tomatoGeo}
              material={[tomatoMaterials(), tomatoCapMaterial(), tomatoCapMaterial()]}
              castShadow
              receiveShadow
            />
          ))}
        </group>
      );
    case 'onion':
      return (
        <group>
          {scatter(5, 0.45, seed).map((s, i) => (
            <mesh
              key={i}
              position={[s.x, 0.03 + s.y * 0.015, s.z]}
              rotation={[s.tilt, 0, s.tilt]}
              scale={[0.22 + s.y * 0.3, 1, 0.22 + s.y * 0.3]}
              geometry={onionRingGeo}
              material={onionMaterial(i % 2 ? '#B05C88' : color)}
              castShadow
            />
          ))}
        </group>
      );
    case 'pickles':
      return (
        <group>
          {scatter(5, 0.55, seed).map((s, i) => (
            <mesh
              key={i}
              position={[s.x, 0.02 + s.y * 0.01, s.z]}
              rotation={[s.tilt, s.rot, s.tilt]}
              geometry={pickleGeo}
              material={[pickleSideMaterial(), pickleCapMaterial(), pickleCapMaterial()]}
              castShadow
            />
          ))}
        </group>
      );
    case 'jalapeno':
      return (
        <group>
          {scatter(8, 0.6, seed).map((s, i) => (
            <group key={i} position={[s.x, 0.025, s.z]} rotation={[s.tilt, s.rot, s.tilt]}>
              <mesh geometry={jalapenoRingGeo} material={glossyMaterial(color, 0.3)} castShadow />
              <mesh position-y={0.01} geometry={jalapenoCapGeo} material={jalapenoCapMaterial()} />
            </group>
          ))}
        </group>
      );
    case 'mushroom':
      return (
        <group>
          {scatter(7, 0.6, seed).map((s, i) => (
            <mesh
              key={i}
              position={[s.x, 0.03 + s.y * 0.02, s.z]}
              rotation={[0, s.rot, s.tilt]}
              scale={s.s * 1.1}
              geometry={mushroomSliceGeometry()}
              material={glossyMaterial(i % 2 ? '#7A5A3C' : color, 0.5)}
              castShadow
            />
          ))}
        </group>
      );
    case 'sauce':
      return (
        <mesh geometry={sauceGeometry(seed % 6)} material={sauceMaterial(color)} receiveShadow />
      );
    case 'egg':
      return (
        <group>
          <mesh
            geometry={eggWhiteGeometry(seed % 4)}
            material={glossyMaterial(color, 0.3)}
            castShadow
            receiveShadow
          />
          <mesh
            position={[0.1, 0.08, -0.05]}
            scale={[1, 0.5, 1]}
            geometry={yolkGeo}
            material={glossyMaterial(visual.accent ?? '#FFB21E', 0.15)}
            castShadow
          />
        </group>
      );
    case 'caramelized-onion':
      return (
        <group>
          {scatter(16, 0.7, seed).map((s, i) => (
            <mesh
              key={i}
              position={[s.x, 0.03 + s.y * 0.03, s.z]}
              rotation={[s.tilt, s.rot, s.tilt]}
              scale={0.7 + s.y * 0.6}
              geometry={caramelArcGeo}
              material={glossyMaterial(i % 3 ? color : '#C07A30', 0.25)}
              castShadow
            />
          ))}
        </group>
      );
    case 'onion-rings':
      return (
        <group>
          {scatter(3, 0.42, seed).map((s, i) => (
            <mesh
              key={i}
              position={[s.x, 0.065 + i * 0.01, s.z]}
              rotation={[s.tilt, s.rot, s.tilt]}
              geometry={crispyTorusGeometry(i)}
              material={crispyMaterial(color)}
              castShadow
            />
          ))}
        </group>
      );
    case 'crispy-mushroom':
      return (
        <group>
          {scatter(7, 0.6, seed).map((s, i) => (
            <mesh
              key={i}
              position={[s.x, 0.05, s.z]}
              rotation={[0, s.rot, 0]}
              scale={[0.17 * s.s, 0.08, 0.15 * s.s]}
              geometry={bumpySphereGeometry(i % 3, 0.2)}
              material={crispyMaterial(color)}
              castShadow
            />
          ))}
        </group>
      );
    default:
      return <mesh geometry={pickleGeo} material={matteMaterial(color)} />;
  }
};

/** Renders one ingredient layer with its base at y = 0. */
export const IngredientMesh = memo((props: IngredientMeshProps) =>
  props.visual.kind === 'bun' ? <Bun {...props} /> : <Filling {...props} />,
);
IngredientMesh.displayName = 'IngredientMesh';
