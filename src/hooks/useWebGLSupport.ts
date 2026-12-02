let cached: boolean | null = null;

/** Detects WebGL once. `?nowebgl` in the URL forces the fallback (useful for QA). */
export const hasWebGL = (): boolean => {
  if (cached !== null) return cached;
  if (typeof window === 'undefined') return false;
  if (new URLSearchParams(window.location.search).has('nowebgl')) return (cached = false);
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    cached = Boolean(gl);
  } catch {
    cached = false;
  }
  return cached;
};

export const useWebGLSupport = (): boolean => hasWebGL();
