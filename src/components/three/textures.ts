import * as THREE from 'three';
import { fbm, mulberry32 } from './noise';

/** Procedurally drawn canvas textures, cached per key. Disposed only on full page unload. */
const cache = new Map<string, THREE.Texture>();

const canvasTexture = (
  key: string,
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  color = true,
) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  cache.set(key, tex);
  return tex;
};

/** Grayscale fractal noise for bump maps. */
export const noiseTexture = (scale = 8, key = 'default') =>
  canvasTexture(
    `noise-${scale}-${key}`,
    256,
    (ctx, s) => {
      const img = ctx.createImageData(s, s);
      for (let y = 0; y < s; y += 1) {
        for (let x = 0; x < s; x += 1) {
          // tileable by sampling on a torus
          const a = (x / s) * Math.PI * 2;
          const b = (y / s) * Math.PI * 2;
          const v = fbm(
            Math.cos(a) * scale * 0.3 + 10,
            Math.sin(a) * scale * 0.3,
            Math.cos(b) * scale * 0.3 + Math.sin(b) * 2,
            4,
            7,
          );
          const c = Math.floor(v * 255);
          const i = (y * s + x) * 4;
          img.data[i] = c;
          img.data[i + 1] = c;
          img.data[i + 2] = c;
          img.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    false,
  );

const radial = (ctx: CanvasRenderingContext2D, s: number, stops: [number, string][]) => {
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  for (const [o, c] of stops) g.addColorStop(o, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
};

export const tomatoCapTexture = () =>
  canvasTexture('tomato-cap', 256, (ctx, s) => {
    const r = mulberry32(11);
    radial(ctx, s, [
      [0, '#F4785F'],
      [0.55, '#E2442C'],
      [0.82, '#C72A1A'],
      [0.9, '#9E1B10'],
      [1, '#9E1B10'],
    ]);
    ctx.save();
    ctx.translate(s / 2, s / 2);
    for (let i = 0; i < 5; i += 1) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.fillStyle = 'rgba(255, 170, 120, 0.55)';
      ctx.beginPath();
      ctx.ellipse(s * 0.22, 0, s * 0.13, s * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let k = 0; k < 6; k += 1) {
        ctx.fillStyle = '#FBE7A6';
        ctx.beginPath();
        ctx.ellipse(
          s * (0.15 + r() * 0.14),
          (r() - 0.5) * s * 0.1,
          4,
          2.4,
          r() * 3,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,200,170,0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.4, 0, Math.PI * 2);
    ctx.stroke();
  });

export const pickleCapTexture = () =>
  canvasTexture('pickle-cap', 128, (ctx, s) => {
    const r = mulberry32(5);
    radial(ctx, s, [
      [0, '#C9D27A'],
      [0.6, '#9CB04C'],
      [0.85, '#6E8A2C'],
      [1, '#3E5A1A'],
    ]);
    for (let i = 0; i < 9; i += 1) {
      const a = r() * Math.PI * 2;
      const d = s * (0.08 + r() * 0.18);
      ctx.fillStyle = '#EAE3B0';
      ctx.beginPath();
      ctx.ellipse(s / 2 + Math.cos(a) * d, s / 2 + Math.sin(a) * d, 3.5, 2, a, 0, Math.PI * 2);
      ctx.fill();
    }
  });

export const jalapenoCapTexture = () =>
  canvasTexture('jalapeno-cap', 128, (ctx, s) => {
    const r = mulberry32(9);
    ctx.fillStyle = '#2F7A22';
    ctx.fillRect(0, 0, s, s);
    radial(ctx, s, [
      [0, '#E8EDB8'],
      [0.42, '#CFDB8A'],
      [0.62, '#5EA43A'],
      [0.75, '#2F7A22'],
      [1, '#1F5A14'],
    ]);
    for (let i = 0; i < 7; i += 1) {
      const a = r() * Math.PI * 2;
      ctx.fillStyle = '#F7F1D0';
      ctx.beginPath();
      ctx.ellipse(
        s / 2 + Math.cos(a) * s * 0.12,
        s / 2 + Math.sin(a) * s * 0.12,
        4,
        2.5,
        a,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  });

/** Grill marks for beef patties (used as an extra darkening map). */
export const grillTexture = () =>
  canvasTexture('grill', 256, (ctx, s) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(40, 18, 8, 0.55)';
    ctx.lineWidth = s * 0.035;
    ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(s * 0.1, s * 0.5 + i * s * 0.12 - s * 0.2);
      ctx.lineTo(s * 0.9, s * 0.5 + i * s * 0.12 + s * 0.2);
      ctx.stroke();
    }
  });

/** Soft round sprite used for steam, glow and particles. */
export const softDotTexture = () =>
  canvasTexture('soft-dot', 128, (ctx, s) => {
    radial(ctx, s, [
      [0, 'rgba(255,255,255,1)'],
      [0.35, 'rgba(255,255,255,0.45)'],
      [1, 'rgba(255,255,255,0)'],
    ]);
  });

export const smokeTexture = () =>
  canvasTexture('smoke', 256, (ctx, s) => {
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y += 1) {
      for (let x = 0; x < s; x += 1) {
        const dx = x / s - 0.5;
        const dy = y / s - 0.5;
        const d = Math.sqrt(dx * dx + dy * dy) * 2;
        const n = fbm(x / 40, y / 40, 0.5, 4, 3);
        const a = Math.max(0, 1 - d) ** 1.6 * (0.4 + n * 0.9);
        const i = (y * s + x) * 4;
        img.data[i] = 255;
        img.data[i + 1] = 240;
        img.data[i + 2] = 225;
        img.data[i + 3] = Math.min(255, a * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
  });
