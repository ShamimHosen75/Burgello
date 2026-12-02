import { create } from 'zustand';
import { track } from '@/services/analytics';
import { addIngredient, emptyConfig, removeIngredient, sanitizeConfig } from '@/utils/builderRules';
import type { BuilderConfig } from '@/types';

export type ViewMode = 'assembled' | 'exploded' | 'orbit';

interface BuilderState {
  config: BuilderConfig;
  history: BuilderConfig[];
  quantity: number;
  /** Cart key of the custom burger being edited, if any. */
  editingKey: string | null;
  /** Last ingredient touched (drives highlight + price delta). */
  lastChange: { id: string; delta: number; at: number } | null;
  viewMode: ViewMode;
  /** 0 = assembled, 1 = fully exploded. */
  explode: number;
  autoRotate: boolean;
  resetViewToken: number;
  add: (id: string) => void;
  remove: (id: string) => void;
  undo: () => void;
  reset: () => void;
  load: (
    config: BuilderConfig,
    options?: { editingKey?: string | null; quantity?: number },
  ) => void;
  setQuantity: (q: number) => void;
  setViewMode: (mode: ViewMode) => void;
  setExplode: (value: number) => void;
  setAutoRotate: (value: boolean) => void;
  resetView: () => void;
  stopEditing: () => void;
}

const HISTORY_LIMIT = 40;

export const useBuilderStore = create<BuilderState>()((set, get) => ({
  config: emptyConfig(),
  history: [],
  quantity: 1,
  editingKey: null,
  lastChange: null,
  viewMode: 'assembled',
  explode: 0,
  autoRotate: true,
  resetViewToken: 0,
  add: (id) => {
    const { config, history } = get();
    const next = addIngredient(config, id);
    if (next === config) return;
    track('ingredient_select', { ingredient: id });
    set({
      config: next,
      history: [...history, config].slice(-HISTORY_LIMIT),
      lastChange: { id, delta: 1, at: Date.now() },
    });
  },
  remove: (id) => {
    const { config, history } = get();
    const next = removeIngredient(config, id);
    if (next === config) return;
    set({
      config: next,
      history: [...history, config].slice(-HISTORY_LIMIT),
      lastChange: { id, delta: -1, at: Date.now() },
    });
  },
  undo: () => {
    const { history } = get();
    const previous = history[history.length - 1];
    if (!previous) return;
    set({ config: previous, history: history.slice(0, -1), lastChange: null });
  },
  reset: () => {
    const { config, history } = get();
    set({
      config: emptyConfig(),
      history: [...history, config].slice(-HISTORY_LIMIT),
      quantity: 1,
      lastChange: null,
      editingKey: null,
    });
  },
  load: (config, options = {}) =>
    set({
      config: sanitizeConfig(config),
      history: [],
      quantity: options.quantity ?? 1,
      editingKey: options.editingKey ?? null,
      lastChange: null,
    }),
  setQuantity: (q) => set({ quantity: Math.min(20, Math.max(1, Math.floor(q))) }),
  setViewMode: (mode) =>
    set({
      viewMode: mode,
      explode: mode === 'exploded' ? 1 : mode === 'assembled' ? 0 : get().explode,
    }),
  setExplode: (value) => set({ explode: Math.min(1, Math.max(0, value)) }),
  setAutoRotate: (value) => set({ autoRotate: value }),
  resetView: () =>
    set({ viewMode: 'assembled', explode: 0, resetViewToken: get().resetViewToken + 1 }),
  stopEditing: () => set({ editingKey: null }),
}));
