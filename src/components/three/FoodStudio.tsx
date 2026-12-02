import { ContactShadows, Environment, Lightformer } from '@react-three/drei';

interface FoodStudioProps {
  shadows?: boolean;
  shadowY?: number;
  intensity?: number;
}

/**
 * Cinematic studio lighting built entirely from local light formers
 * (no HDRI download): warm key, flame-orange rim, cool fill.
 */
export const FoodStudio = ({ shadows = true, shadowY = -1.2, intensity = 1 }: FoodStudioProps) => (
  <>
    <ambientLight intensity={0.12 * intensity} color="#FFE2C0" />
    <directionalLight
      position={[3.5, 5, 4]}
      intensity={3.2 * intensity}
      color="#FFE7C7"
      castShadow={false}
    />
    <directionalLight position={[-4, 2, -3]} intensity={2.2 * intensity} color="#F4511E" />
    <directionalLight position={[4, 1, -4]} intensity={1.4 * intensity} color="#FFB52E" />
    <pointLight
      position={[-2.5, -0.5, 3]}
      intensity={6 * intensity}
      distance={10}
      color="#9FB7FF"
    />
    <Environment resolution={128} frames={1}>
      <Lightformer
        form="rect"
        intensity={2.2}
        color="#FFE6C4"
        position={[0, 4, 3]}
        scale={[6, 3, 1]}
      />
      <Lightformer
        form="rect"
        intensity={3}
        color="#F4511E"
        position={[-5, 1, -2]}
        rotation-y={Math.PI / 2}
        scale={[4, 6, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.6}
        color="#FFB52E"
        position={[5, 0.5, -1]}
        rotation-y={-Math.PI / 2}
        scale={[4, 5, 1]}
      />
      <Lightformer form="circle" intensity={1.2} color="#ffffff" position={[0, -4, 2]} scale={4} />
    </Environment>
    {shadows && (
      <ContactShadows
        position={[0, shadowY, 0]}
        opacity={0.55}
        scale={6}
        blur={2.6}
        far={3}
        resolution={512}
        color="#000000"
        frames={1}
      />
    )}
  </>
);
