import type { CanvasProps } from '@react-three/fiber';
import { Component, Suspense, lazy, useRef, type ErrorInfo, type ReactNode } from 'react';
import { useInView } from '@/hooks/useInView';
import { hasWebGL } from '@/hooks/useWebGLSupport';

const SceneCanvasGL = lazy(() => import('./SceneCanvasGL'));

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('[Burgello] 3D scene failed, showing fallback.', error, info.componentStack);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface SceneCanvasProps extends Omit<CanvasProps, 'children' | 'fallback'> {
  children: ReactNode;
  /** Static content shown without WebGL, while loading, or if the scene crashes. */
  fallback: ReactNode;
  className?: string;
  /** Mount distance before entering the viewport. */
  rootMargin?: string;
  label: string;
}

/**
 * Lazy, resilient WebGL canvas: mounts only near the viewport, stops rendering
 * when off-screen, caps DPR, and never lets a rendering failure break the page.
 */
export const SceneCanvas = ({
  children,
  fallback,
  className = '',
  rootMargin = '300px',
  label,
  ...canvasProps
}: SceneCanvasProps) => {
  const host = useRef<HTMLDivElement>(null);
  const near = useInView(host, rootMargin, true);
  const visible = useInView(host, '100px');
  const webgl = hasWebGL();

  return (
    <div ref={host} className={`relative ${className}`} role="img" aria-label={label}>
      {!webgl || !near ? (
        fallback
      ) : (
        <SceneErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <SceneCanvasGL frameloop={visible ? 'always' : 'never'} {...canvasProps}>
              {children}
            </SceneCanvasGL>
          </Suspense>
        </SceneErrorBoundary>
      )}
    </div>
  );
};
