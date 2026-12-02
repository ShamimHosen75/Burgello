import * as THREE from 'three';
import { jalapenoCapTexture, noiseTexture, pickleCapTexture, tomatoCapTexture } from './textures';

/** Shared PBR materials, cached by key. */
const cache = new Map<string, THREE.Material>();

const repeated = (tex: THREE.Texture, u: number, v: number) => {
  const t = tex.clone();
  t.repeat.set(u, v);
  t.needsUpdate = true;
  return t;
};

const get = <T extends THREE.Material>(key: string, build: () => T): T => {
  const hit = cache.get(key);
  if (hit) return hit as T;
  const m = build();
  cache.set(key, m);
  return m;
};

export const bunMaterial = (style: string) =>
  get(
    `bun-${style}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: style === 'brioche' ? 0.38 : 0.62,
        clearcoat: style === 'brioche' ? 0.55 : 0.12,
        clearcoatRoughness: 0.45,
        sheen: 0.4,
        sheenColor: new THREE.Color('#FFD8A0'),
        bumpMap: noiseTexture(10, 'bun'),
        bumpScale: 0.6,
      }),
  );

export const seedMaterial = (accent: string) =>
  get(`seed-${accent}`, () => new THREE.MeshStandardMaterial({ color: accent, roughness: 0.55 }));

export const pattyMaterial = (style: string) =>
  get(
    `patty-${style}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: style === 'beef' ? 0.72 : 0.82,
        clearcoat: style === 'beef' ? 0.25 : 0.05,
        clearcoatRoughness: 0.6,
        bumpMap: repeated(noiseTexture(style === 'beef' ? 18 : 28, `patty-${style}`), 8, 1),
        bumpScale: style === 'beef' ? 2.4 : 3.2,
      }),
  );

export const cheeseMaterial = (color: string, accent?: string) =>
  get(
    `cheese-${color}-${accent ?? ''}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.32,
        clearcoat: 0.6,
        clearcoatRoughness: 0.3,
        sheen: 0.3,
        side: THREE.DoubleSide,
        bumpMap: accent ? noiseTexture(40, 'flecks') : null,
        bumpScale: 0.4,
      }),
  );

export const lettuceMaterial = () =>
  get(
    'lettuce',
    () =>
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.45,
        clearcoat: 0.35,
        side: THREE.DoubleSide,
      }),
  );

export const tomatoMaterials = () =>
  get(
    'tomato-side',
    () => new THREE.MeshPhysicalMaterial({ color: '#C8231A', roughness: 0.25, clearcoat: 0.8 }),
  );

export const tomatoCapMaterial = () =>
  get(
    'tomato-cap',
    () =>
      new THREE.MeshPhysicalMaterial({
        map: tomatoCapTexture(),
        roughness: 0.3,
        clearcoat: 0.7,
        transmission: 0,
      }),
  );

export const pickleSideMaterial = () =>
  get('pickle-side', () => new THREE.MeshStandardMaterial({ color: '#3F5E1C', roughness: 0.45 }));

export const pickleCapMaterial = () =>
  get(
    'pickle-cap',
    () =>
      new THREE.MeshPhysicalMaterial({
        map: pickleCapTexture(),
        roughness: 0.35,
        clearcoat: 0.5,
        bumpMap: noiseTexture(30, 'pickle'),
        bumpScale: 1,
      }),
  );

export const jalapenoCapMaterial = () =>
  get(
    'jalapeno-cap',
    () =>
      new THREE.MeshPhysicalMaterial({ map: jalapenoCapTexture(), roughness: 0.3, clearcoat: 0.6 }),
  );

export const glossyMaterial = (color: string, roughness = 0.35) =>
  get(
    `glossy-${color}-${roughness}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness,
        clearcoat: 0.6,
        clearcoatRoughness: 0.35,
      }),
  );

export const sauceMaterial = (color: string) =>
  get(
    `sauce-${color}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        side: THREE.DoubleSide,
      }),
  );

export const crispyMaterial = (color: string) =>
  get(
    `crispy-${color}`,
    () =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85,
        bumpMap: noiseTexture(36, 'crispy'),
        bumpScale: 3,
      }),
  );

export const onionMaterial = (color: string) =>
  get(
    `onion-${color}`,
    () =>
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.5, transmission: 0.0 }),
  );

export const matteMaterial = (color: string, roughness = 0.7) =>
  get(`matte-${color}-${roughness}`, () => new THREE.MeshStandardMaterial({ color, roughness }));
