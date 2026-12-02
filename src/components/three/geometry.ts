import * as THREE from 'three';
import { fbm, mulberry32, noise3 } from './noise';

/**
 * Procedural geometry builders for each ingredient. All sizes are in scene units
 * where the bun radius is ~1. Geometries are cached by key and shared between
 * meshes, so stacking ten patties does not allocate ten geometries.
 */
const cache = new Map<string, THREE.BufferGeometry>();

const cached = (key: string, build: () => THREE.BufferGeometry): THREE.BufferGeometry => {
  const hit = cache.get(key);
  if (hit) return hit;
  const geo = build();
  geo.computeBoundingSphere();
  cache.set(key, geo);
  return geo;
};

const color = new THREE.Color();
const applyVertexColors = (
  geo: THREE.BufferGeometry,
  fn: (p: THREE.Vector3, i: number) => THREE.Color,
) => {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const p = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    p.fromBufferAttribute(pos, i);
    const c = fn(p, i);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
};

const mix = (a: string, b: string, t: number) =>
  color.set(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t)));

// ---------------------------------------------------------------- Buns

/** Domed top bun. Base sits at y = 0. */
export const bunTopGeometry = (height: number, style: string, base: string) =>
  cached(`bun-top-${height}-${style}-${base}`, () => {
    const pts: THREE.Vector2[] = [];
    const steps = 28;
    const radius = 1.02;
    pts.push(new THREE.Vector2(0, 0.0));
    pts.push(new THREE.Vector2(radius * 0.92, 0.0));
    pts.push(new THREE.Vector2(radius * 0.99, 0.03 * height));
    for (let i = 0; i <= steps; i += 1) {
      const a = (i / steps) * (Math.PI / 2);
      const x = radius * Math.cos(a) ** 0.62;
      const y = 0.08 * height + height * 0.92 * Math.sin(a) ** 1.25;
      pts.push(new THREE.Vector2(Math.max(0.0001, x), y));
    }
    const geo = new THREE.LatheGeometry(pts, 72);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 1) {
      p.fromBufferAttribute(pos, i);
      const n = fbm(p.x * 1.6 + 3, p.y * 1.6, p.z * 1.6, 3, 5) - 0.5;
      const r = Math.hypot(p.x, p.z);
      if (r > 0.01) {
        const k = 1 + n * 0.035;
        pos.setXYZ(i, p.x * k, p.y + n * 0.02 * height, p.z * k);
      }
    }
    geo.computeVertexNormals();
    const top =
      style === 'brioche'
        ? '#7E3A10'
        : style === 'wheat'
          ? '#6A4122'
          : style === 'potato'
            ? '#C98B3A'
            : '#A85A1C';
    applyVertexColors(geo, (v) => {
      const r = Math.hypot(v.x, v.z);
      if (v.y < 0.02 * height && r < 0.95)
        return mix('#EBCB92', '#E2B877', fbm(v.x * 5, 0, v.z * 5, 2));
      const t = v.y / height;
      const n = fbm(v.x * 4, v.y * 4, v.z * 4, 3, 9);
      if (t < 0.22) return mix('#F0C27A', base, t / 0.22 + (n - 0.5) * 0.3);
      return mix(base, top, (t - 0.22) * 1.15 + (n - 0.5) * 0.4);
    });
    return geo;
  });

/** Flat bottom bun with a pale cut face on top. */
export const bunBottomGeometry = (height: number, base: string) =>
  cached(`bun-bottom-${height}-${base}`, () => {
    const pts: THREE.Vector2[] = [];
    const r = 1.0;
    const steps = 10;
    pts.push(new THREE.Vector2(0, 0));
    for (let i = 0; i <= steps; i += 1) {
      const a = -Math.PI / 2 + (i / steps) * (Math.PI / 2);
      pts.push(
        new THREE.Vector2(
          r * 0.86 + Math.cos(a) * r * 0.14,
          height * 0.45 + Math.sin(a) * height * 0.45,
        ),
      );
    }
    pts.push(new THREE.Vector2(r * 1.0, height * 0.92));
    pts.push(new THREE.Vector2(r * 0.97, height));
    pts.push(new THREE.Vector2(0, height));
    const geo = new THREE.LatheGeometry(pts, 72);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 1) {
      p.fromBufferAttribute(pos, i);
      const n = noise3(p.x * 2.2, 0, p.z * 2.2, 3) - 0.5;
      const rr = Math.hypot(p.x, p.z);
      if (rr > 0.01) pos.setXYZ(i, p.x * (1 + n * 0.03), p.y, p.z * (1 + n * 0.03));
    }
    geo.computeVertexNormals();
    applyVertexColors(geo, (v) => {
      const rr = Math.hypot(v.x, v.z);
      if (v.y > height * 0.97 && rr < 0.96)
        return mix('#F1D6A2', '#E3BC7C', fbm(v.x * 6, 1, v.z * 6, 3) + rr * 0.3);
      return mix(base, '#E7B567', 0.15 + fbm(v.x * 4, v.y * 4, v.z * 4, 3) * 0.3);
    });
    return geo;
  });

/** Positions + quaternions for seeds scattered on the top bun dome. */
export const seedTransforms = (height: number, count: number, seed: number) => {
  const rand = mulberry32(seed);
  const out: { position: THREE.Vector3; quaternion: THREE.Quaternion; scale: number }[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < count; i += 1) {
    const a = rand() * Math.PI * 2;
    const t = Math.sqrt(rand()) * 0.86;
    const ang = Math.acos(Math.min(1, t));
    const x = 1.02 * Math.cos(ang) ** 0.62;
    const y = 0.08 * height + height * 0.92 * Math.sin(ang) ** 1.25;
    const position = new THREE.Vector3(Math.cos(a) * x, y + 0.006, Math.sin(a) * x);
    const normal = new THREE.Vector3(
      Math.cos(a) * x * 0.6,
      height * 1.2,
      Math.sin(a) * x * 0.6,
    ).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(up, normal);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(up, rand() * Math.PI));
    out.push({ position, quaternion: q, scale: 0.8 + rand() * 0.4 });
  }
  return out;
};

// ---------------------------------------------------------------- Patty

export const pattyGeometry = (height: number, style: string, base: string) =>
  cached(`patty-${height}-${style}-${base}`, () => {
    const crispy = style !== 'beef';
    const geo = new THREE.CylinderGeometry(1.04, 1.02, height, 96, 8, false);
    geo.translate(0, height / 2, 0);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 1) {
      p.fromBufferAttribute(pos, i);
      const a = Math.atan2(p.z, p.x);
      const r = Math.hypot(p.x, p.z);
      const freq = crispy ? 5.5 : 3.2;
      const n = fbm(p.x * freq + 4, p.y * freq * 1.5, p.z * freq, 4, crispy ? 21 : 13) - 0.5;
      void a;
      const edge = r > 0.98 ? 1 : r / 1.06;
      const radial = 1 + n * (crispy ? 0.12 : 0.07) * edge;
      // round the edges: pinch top and bottom rims
      const yn = p.y / height;
      const pinch = r > 0.98 ? 1 - 0.07 * (Math.abs(yn - 0.5) * 2) ** 3 : 1;
      const bump = (fbm(p.x * 6, p.y * 6, p.z * 6, 3, 2) - 0.5) * (crispy ? 0.05 : 0.025);
      pos.setXYZ(
        i,
        p.x * radial * pinch,
        p.y + (r < 0.98 ? bump : bump * 0.4),
        p.z * radial * pinch,
      );
    }
    geo.computeVertexNormals();
    const dark =
      style === 'beef'
        ? '#24100A'
        : style === 'veg'
          ? '#3A3A16'
          : style === 'spicy-chicken'
            ? '#6E2410'
            : '#8A4E18';
    const light =
      style === 'beef'
        ? '#6B3A22'
        : style === 'veg'
          ? '#8C8A3C'
          : style === 'spicy-chicken'
            ? '#D9642A'
            : '#E8A548';
    applyVertexColors(geo, (v) => {
      const n = fbm(v.x * 7, v.y * 7, v.z * 7, 4, 31);
      return mix(base, n > 0.55 ? light : dark, Math.abs(n - 0.5) * 2.4);
    });
    return geo;
  });

// ---------------------------------------------------------------- Cheese

export const cheeseGeometry = (seed: number) =>
  cached(`cheese-${seed}`, () => {
    const size = 1.82;
    const geo = new THREE.PlaneGeometry(size, size, 48, 48);
    geo.rotateX(-Math.PI / 2);
    geo.rotateY(Math.PI / 4 + (seed % 7) * 0.08);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const p = new THREE.Vector3();
    const rand = mulberry32(seed);
    const drips = Array.from({ length: 4 }, () => ({
      a: rand() * Math.PI * 2,
      len: 0.03 + rand() * 0.07,
      w: 0.14 + rand() * 0.12,
    }));
    for (let i = 0; i < pos.count; i += 1) {
      p.fromBufferAttribute(pos, i);
      const r = Math.hypot(p.x, p.z);
      const a = Math.atan2(p.z, p.x);
      let y = 0;
      let k = 1;
      if (r > 0.9) {
        const over = r - 0.9;
        y -= over * over * 0.8;
        for (const d of drips) {
          const da = Math.atan2(Math.sin(a - d.a), Math.cos(a - d.a));
          if (Math.abs(da) < d.w) {
            const w = 0.5 + 0.5 * Math.cos((da / d.w) * Math.PI);
            y -= d.len * w * Math.min(1, over * 5);
          }
        }
      }
      if (r > 1.0) {
        // fold over the patty edge: clamp radius and slide down the side
        const beyond = r - 1.0;
        k = (1.07 + beyond * 0.12) / r;
        y -= beyond * 0.6;
      }
      y += (noise3(p.x * 3, 0, p.z * 3, seed) - 0.5) * 0.02;
      const pull = k;
      pos.setXYZ(i, p.x * pull, y, p.z * pull);
    }
    geo.computeVertexNormals();
    return geo;
  });

// ---------------------------------------------------------------- Lettuce

export const lettuceGeometry = (seed: number) =>
  cached(`lettuce-${seed}`, () => {
    const radial = 10;
    const segments = 160;
    const positions: number[] = [];
    const indices: number[] = [];
    const rand = mulberry32(seed);
    const phase = rand() * 10;
    for (let ri = 0; ri <= radial; ri += 1) {
      const t = ri / radial;
      for (let si = 0; si <= segments; si += 1) {
        const a = (si / segments) * Math.PI * 2;
        const wobble =
          1.16 +
          Math.sin(a * 7 + phase) * 0.05 +
          (noise3(Math.cos(a) * 3, Math.sin(a) * 3, phase, seed) - 0.5) * 0.14;
        const r = t * wobble;
        const ruffle =
          Math.sin(a * 23 + phase) * 0.035 * t ** 3 + Math.sin(a * 9 + t * 4) * 0.025 * t ** 2;
        const droop = t > 0.82 ? -((t - 0.82) ** 2) * 1.6 : 0;
        positions.push(Math.cos(a) * r, ruffle + droop + 0.03, Math.sin(a) * r);
      }
    }
    const row = segments + 1;
    for (let ri = 0; ri < radial; ri += 1) {
      for (let si = 0; si < segments; si += 1) {
        const a = ri * row + si;
        const b = a + row;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    applyVertexColors(geo, (v) => {
      const r = Math.hypot(v.x, v.z);
      const vein = Math.abs(Math.sin(Math.atan2(v.z, v.x) * 14)) < 0.08 ? 0.35 : 0;
      return mix('#215A0E', '#6FAE30', r * 0.7 + vein + (fbm(v.x * 5, 0, v.z * 5, 2) - 0.5) * 0.35);
    });
    return geo;
  });

// ---------------------------------------------------------------- Sauce

export const sauceGeometry = (seed: number) =>
  cached(`sauce-${seed}`, () => {
    const radial = 8;
    const segments = 120;
    const positions: number[] = [];
    const indices: number[] = [];
    const rand = mulberry32(seed);
    const drips = Array.from({ length: 7 }, () => ({
      a: rand() * Math.PI * 2,
      len: 0.08 + rand() * 0.2,
      w: 0.06 + rand() * 0.08,
    }));
    for (let ri = 0; ri <= radial; ri += 1) {
      const t = ri / radial;
      for (let si = 0; si <= segments; si += 1) {
        const a = (si / segments) * Math.PI * 2;
        let edge = 0.98 + (noise3(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 1, seed) - 0.5) * 0.16;
        let drop = 0;
        for (const d of drips) {
          const da = Math.abs(Math.atan2(Math.sin(a - d.a), Math.cos(a - d.a)));
          if (da < d.w) {
            const k = 1 - da / d.w;
            edge += 0.06 * k;
            drop = Math.max(drop, d.len * k * k);
          }
        }
        const r = t * edge;
        const y =
          0.012 + (t > 0.9 ? -drop * ((t - 0.9) / 0.1) : 0) + Math.sin(a * 5 + t * 6) * 0.004;
        positions.push(Math.cos(a) * r, y, Math.sin(a) * r);
      }
    }
    const row = segments + 1;
    for (let ri = 0; ri < radial; ri += 1) {
      for (let si = 0; si < segments; si += 1) {
        const a = ri * row + si;
        const b = a + row;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  });

// ---------------------------------------------------------------- Egg

export const eggWhiteGeometry = (seed: number) =>
  cached(`egg-${seed}`, () => {
    const geo = new THREE.SphereGeometry(1, 64, 16);
    geo.scale(1, 0.05, 1);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 1) {
      p.fromBufferAttribute(pos, i);
      const a = Math.atan2(p.z, p.x);
      const k = 0.98 + (noise3(Math.cos(a) * 2, Math.sin(a) * 2, 0, seed) - 0.5) * 0.35;
      pos.setXYZ(i, p.x * k, p.y + 0.05, p.z * k);
    }
    geo.computeVertexNormals();
    return geo;
  });

// ---------------------------------------------------------------- Bumpy blobs (crispy coatings)

export const bumpySphereGeometry = (seed: number, amount = 0.18) =>
  cached(`bumpy-${seed}-${amount}`, () => {
    const geo = new THREE.IcosahedronGeometry(1, 4);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 1) {
      p.fromBufferAttribute(pos, i);
      const n = fbm(p.x * 3 + seed, p.y * 3, p.z * 3, 3, seed) - 0.5;
      p.multiplyScalar(1 + n * amount * 2);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    geo.computeVertexNormals();
    return geo;
  });

export const crispyTorusGeometry = (seed: number) =>
  cached(`crispy-torus-${seed}`, () => {
    const geo = new THREE.TorusGeometry(0.42, 0.1, 18, 64);
    geo.rotateX(Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 1) {
      p.fromBufferAttribute(pos, i);
      const n = fbm(p.x * 9, p.y * 9, p.z * 9, 3, seed) - 0.5;
      p.multiplyScalar(1 + n * 0.06);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    geo.computeVertexNormals();
    return geo;
  });

// ---------------------------------------------------------------- Mushroom slice

export const mushroomSliceGeometry = () =>
  cached('mushroom-slice', () => {
    const s = new THREE.Shape();
    s.moveTo(-0.08, -0.22);
    s.lineTo(-0.08, 0.0);
    s.bezierCurveTo(-0.32, 0.0, -0.34, 0.24, -0.12, 0.28);
    s.bezierCurveTo(0.0, 0.31, 0.0, 0.31, 0.12, 0.28);
    s.bezierCurveTo(0.34, 0.24, 0.32, 0.0, 0.08, 0.0);
    s.lineTo(0.08, -0.22);
    s.quadraticCurveTo(0, -0.26, -0.08, -0.22);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 16,
    });
    geo.rotateX(-Math.PI / 2);
    geo.center();
    return geo;
  });

/** Deterministic scatter of N items inside a disc, used for slices and rings. */
export const scatter = (count: number, radius: number, seed: number) => {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + rand() * 0.6;
    const r = count === 1 ? 0 : radius * (0.55 + rand() * 0.45);
    return {
      x: Math.cos(a) * r,
      z: Math.sin(a) * r,
      rot: rand() * Math.PI * 2,
      tilt: (rand() - 0.5) * 0.12,
      s: 0.9 + rand() * 0.2,
      y: rand(),
    };
  });
};
