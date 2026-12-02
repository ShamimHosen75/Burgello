/**
 * Dev-only render studio used by `npm run render:products` to produce the
 * product/ingredient images from the same procedural 3D code as the live site.
 * Not part of the production build (only index.html is a build input).
 */
import { Canvas } from '@react-three/fiber';
import { createRoot } from 'react-dom/client';
import { Suspense, useEffect, type ReactElement } from 'react';
import { BurgerStack } from '@/components/three/BurgerStack';
import { FoodStudio } from '@/components/three/FoodStudio';
import { DrinkCup, Fries, Lemonade, OnionRingStack } from '@/components/three/SideModels';
import { IngredientMesh } from '@/components/three/IngredientMesh';
import { recipes } from '@/data/recipes';
import { getIngredient } from '@/data/ingredients';
import type { BuilderConfig } from '@/types';

const params = new URLSearchParams(location.search);
const kind = params.get('kind') ?? 'burger';
const id = params.get('id') ?? 'burgello-classic';
const angle = Number(params.get('angle') ?? '0.32');
const explode = Number(params.get('explode') ?? '0');
const distance = Number(params.get('dist') ?? '6');

const Ready = () => {
  useEffect(() => {
    const t = window.setTimeout(() => document.body.setAttribute('data-ready', '1'), 700);
    return () => window.clearTimeout(t);
  }, []);
  return null;
};

const Subject = () => {
  if (kind === 'burger') {
    const config: BuilderConfig = recipes[id] ?? {
      bunId: 'bun-sesame',
      items: { 'patty-beef': 1 },
    };
    return <BurgerStack config={config} explode={explode} />;
  }
  if (kind === 'ingredient') {
    const ing = getIngredient(id);
    if (!ing) return null;
    const role = ing.category === 'bun' ? 'bun-top' : 'filling';
    return (
      <group position-y={-ing.visual.layerHeight / 2}>
        <IngredientMesh visual={ing.visual} role={role} height={ing.visual.layerHeight} seed={7} />
      </group>
    );
  }
  const map: Record<string, ReactElement> = {
    fries: <Fries />,
    'loaded-fries': <Fries loaded />,
    drink: <DrinkCup />,
    lemonade: <Lemonade />,
    'onion-rings': <OnionRingStack />,
  };
  return <group position-y={-0.9}>{map[id] ?? null}</group>;
};

const camY = Math.sin(angle) * distance;
const camZ = Math.cos(angle) * distance;

createRoot(document.getElementById('root')!).render(
  <Canvas
    gl={{ alpha: true, preserveDrawingBuffer: true, antialias: true }}
    dpr={2}
    camera={{ position: [0, camY, camZ], fov: kind === 'ingredient' ? 26 : 30 }}
    onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
  >
    <Suspense fallback={null}>
      <FoodStudio shadows={kind !== 'ingredient'} shadowY={kind === 'burger' ? -1.0 : -0.92} />
      <Subject />
      <Ready />
    </Suspense>
  </Canvas>,
);
