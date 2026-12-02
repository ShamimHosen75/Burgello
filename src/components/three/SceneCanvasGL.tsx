import { Canvas, type CanvasProps } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';

/** The WebGL canvas itself, split out so three.js only downloads when a scene is near. */
const SceneCanvasGL = ({ children, ...props }: CanvasProps) => (
  <Canvas
    dpr={[1, 1.75]}
    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    {...props}
  >
    <AdaptiveDpr pixelated={false} />
    {children}
  </Canvas>
);

export default SceneCanvasGL;
