import { useMemo } from 'react';
import { useBuilderStore } from '@/stores/builderStore';
import { buildStack } from '@/utils/stackLayout';

const PX_PER_UNIT = 120;

/**
 * 2.5D builder visual used when WebGL is unavailable. Uses pre-rendered side
 * views of each ingredient, stacked from the same layout engine as the 3D view.
 */
export const FallbackStack = () => {
  const config = useBuilderStore((s) => s.config);
  const explode = useBuilderStore((s) => s.explode);
  const layout = useMemo(() => buildStack(config), [config]);
  const layers = [...layout.layers].reverse();
  return (
    <div className="flex h-full flex-col items-center justify-center py-10" aria-hidden>
      {layers.map((layer, i) => {
        const h = Math.max(10, layer.height * PX_PER_UNIT);
        return (
          <div
            key={layer.key}
            className="relative w-[min(72vw,340px)] transition-[height,margin] duration-500 ease-[var(--ease-out-expo)] animate-[fade-up_0.45s_var(--ease-out-expo)]"
            style={{ height: h, marginTop: i === 0 ? 0 : explode * 22, zIndex: layers.length - i }}
          >
            <img
              src={`/images/layers/${layer.ingredientId}.webp`}
              alt=""
              className={`pointer-events-none absolute left-1/2 top-1/2 w-full max-w-none -translate-x-1/2 -translate-y-1/2 ${layer.role === 'bun-bottom' ? '-scale-y-100' : ''}`}
            />
          </div>
        );
      })}
    </div>
  );
};
