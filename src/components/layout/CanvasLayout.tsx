import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Preload, AdaptiveDpr } from '@react-three/drei';
import * as THREE from 'three';

interface CanvasLayoutProps {
  children: React.ReactNode;
}

export const CanvasLayout: React.FC<CanvasLayoutProps> = ({ children }) => {
  return (
    <div className="relative w-full h-full min-h-[400px] flex-1 bg-slate-950 rounded-2xl border border-slate-850 overflow-hidden shadow-2xl">
      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{ position: [0, 0.2, 4.8], fov: 50 }}
        gl={{ 
          antialias: true, 
          alpha: true,
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
        dpr={[1, 2]}
      >
        {/* Hemisphere Fill Light */}
        <hemisphereLight 
          args={['#ffffff', '#cfd3d8', 0.65]} 
          name="HemisphereFill" 
        />

        {/* Ambient Fill Light */}
        <ambientLight 
          intensity={0.28} 
          color="#ffffff" 
          name="AmbientFill" 
        />

        {/* Key Directional Light (Casts soft shadows) */}
        <directionalLight
          position={[3.2, 4.4, 2.6]}
          intensity={2.4}
          color="#ffffff"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0006}
          shadow-camera-near={0.5}
          shadow-camera-far={12}
          shadow-camera-left={-2.5}
          shadow-camera-right={2.5}
          shadow-camera-top={2.5}
          shadow-camera-bottom={-2.5}
          name="KeyLight"
        />

        {/* Rim Light (Adds depth highlighted edges) */}
        <directionalLight 
          position={[-3.4, 2.2, -3.0]} 
          intensity={0.9} 
          color="#cfe0ff" 
          name="RimLight" 
        />

        {/* Bounce Fill Light */}
        <directionalLight 
          position={[-1.5, -0.5, 2.5]} 
          intensity={0.4} 
          color="#ffffff" 
          name="BounceFill" 
        />

        {/* Shadow Catcher Disc (Catches shadows on floor without blocking view) */}
        <mesh 
          rotation={[-Math.PI / 2, 0, 0]} 
          position={[0, -0.75, 0]} 
          receiveShadow 
          name="ShadowCatcher"
        >
          <circleGeometry args={[4, 64]} />
          <shadowMaterial opacity={0.22} />
        </mesh>
        
        <Suspense fallback={null}>
          {children}
          <Preload all />
        </Suspense>
        <AdaptiveDpr pixelated />
      </Canvas>

      {/* HTML Overlay for metadata / status */}
      <div className="absolute top-4 left-4 pointer-events-none select-none z-10">
        <div className="bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-[10px] uppercase tracking-wider font-semibold font-mono text-indigo-400">
          Studio Viewport
        </div>
      </div>
    </div>
  );
};
