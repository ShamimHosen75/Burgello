import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import * as THREE from 'three';
import { getIngredient } from '@/data/ingredients';
import { buildStack, type StackLayer } from '@/utils/stackLayout';
import type { BuilderConfig } from '@/types';
import { IngredientMesh } from './IngredientMesh';
import { hashString } from './noise';

export interface BurgerStackProps {
  config: BuilderConfig;
  /** 0 = assembled, 1 = fully exploded. Use `explodeRef` for per-frame (scroll) control. */
  explode?: number;
  explodeRef?: RefObject<number>;
  /** Vertical gap per layer at explode = 1. */
  gap?: number;
  /** Keep the stack vertically centred on the origin (default) or sitting on y = 0. */
  anchor?: 'center' | 'bottom';
  /** Gentle bobbing of separated layers. */
  float?: boolean;
  /** Animate layers dropping in on first mount. */
  dropOnMount?: boolean;
  highlightKey?: string | null;
  onHover?: (layer: StackLayer | null) => void;
  onSelect?: (layer: StackLayer) => void;
  renderLabel?: (layer: StackLayer) => ReactNode;
}

interface Motion {
  y: number;
  x: number;
  scale: number;
  spin: number;
}

const ENTER_OFFSET = 1.8;
const EXIT_MS = 520;

/**
 * State-driven burger assembly engine. The layer list is derived purely from the
 * builder config (`buildStack`), and every frame each layer is damped toward its
 * target transform — so rapid add/remove never jumps, and the visual stack can
 * never drift out of sync with the configuration.
 */
export const BurgerStack = ({
  config,
  explode = 0,
  explodeRef,
  gap = 0.42,
  anchor = 'center',
  float = false,
  dropOnMount = false,
  highlightKey = null,
  onHover,
  onSelect,
  renderLabel,
}: BurgerStackProps) => {
  const layout = useMemo(() => buildStack(config), [config]);
  const [exiting, setExiting] = useState<StackLayer[]>([]);
  const previous = useRef(layout);
  const timers = useRef<number[]>([]);
  const motions = useRef(new Map<string, Motion>());
  const groups = useRef(new Map<string, THREE.Group>());
  const root = useRef<THREE.Group>(null);
  const mounted = useRef(false);
  const rootReady = useRef(false);

  useEffect(() => {
    const current = new Set(layout.layers.map((l) => l.key));
    const removed = previous.current.layers.filter((l) => !current.has(l.key));
    previous.current = layout;
    setExiting((list) => [...list.filter((l) => !current.has(l.key)), ...removed]);
    if (removed.length === 0) return;
    const id = window.setTimeout(() => {
      setExiting((list) => list.filter((l) => !removed.some((r) => r.key === l.key)));
      removed.forEach((r) => {
        if (!current.has(r.key)) motions.current.delete(r.key);
      });
    }, EXIT_MS);
    timers.current.push(id);
  }, [layout]);

  useEffect(() => {
    mounted.current = true;
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  const exitingKeys = useMemo(() => new Set(exiting.map((l) => l.key)), [exiting]);
  const rendered = useMemo(() => [...layout.layers, ...exiting], [layout, exiting]);

  const motionFor = (layer: StackLayer, targetY: number): Motion => {
    let m = motions.current.get(layer.key);
    if (!m) {
      const animate = mounted.current || dropOnMount;
      const preset = getIngredient(layer.ingredientId)?.animationPreset ?? 'drop';
      m = {
        y: animate ? targetY + (preset === 'pop' ? 0.35 : ENTER_OFFSET) : targetY,
        x: 0,
        scale: animate ? (preset === 'pop' ? 0.2 : 0.75) : 1,
        spin: animate ? (preset === 'drop' ? 0.6 : 0) : 0,
      };
      motions.current.set(layer.key, m);
    }
    return m;
  };

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const e = explodeRef?.current ?? explode;
    const t = state.clock.elapsedTime;
    const count = layout.layers.length;
    for (const layer of rendered) {
      const group = groups.current.get(layer.key);
      if (!group) continue;
      const isExiting = exitingKeys.has(layer.key);
      const bob = float && e > 0.05 ? Math.sin(t * 1.1 + layer.index * 0.9) * 0.04 * e : 0;
      const targetY = layer.y + layer.index * gap * e + bob;
      const m = motionFor(layer, targetY);
      if (isExiting) {
        m.y += dt * 4.2;
        m.scale = THREE.MathUtils.damp(m.scale, 0, 9, dt);
      } else {
        m.y = THREE.MathUtils.damp(m.y, targetY, 7, dt);
        m.scale = THREE.MathUtils.damp(m.scale, layer.key === highlightKey ? 1.06 : 1, 8, dt);
        m.x = THREE.MathUtils.damp(m.x, layer.key === highlightKey ? 0.14 : 0, 6, dt);
      }
      m.spin = THREE.MathUtils.damp(m.spin, 0, 4.5, dt);
      group.position.set(m.x, m.y, 0);
      group.rotation.y = m.spin;
      group.scale.setScalar(Math.max(0.0001, m.scale));
    }
    if (root.current && anchor === 'center') {
      const total = layout.height + Math.max(0, count - 1) * gap * e;
      const first = !rootReady.current;
      rootReady.current = true;
      root.current.position.y = first
        ? -total / 2
        : THREE.MathUtils.damp(root.current.position.y, -total / 2, 4.5, dt);
    }
  });

  return (
    <group ref={root}>
      {rendered.map((layer) => (
        <group
          key={layer.key}
          ref={(g) => {
            if (g) groups.current.set(layer.key, g);
            else groups.current.delete(layer.key);
          }}
          onPointerOver={onHover ? (ev) => (ev.stopPropagation(), onHover(layer)) : undefined}
          onPointerOut={onHover ? () => onHover(null) : undefined}
          onClick={onSelect ? (ev) => (ev.stopPropagation(), onSelect(layer)) : undefined}
        >
          <IngredientMesh
            visual={layer.visual}
            role={layer.role}
            height={layer.height}
            seed={hashString(layer.key)}
          />
          {renderLabel && !exitingKeys.has(layer.key) ? renderLabel(layer) : null}
        </group>
      ))}
    </group>
  );
};
