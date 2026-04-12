// templates/r3f-canvas-setup.js

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, useGLTF } from '@react-three/drei';

function Model(props) {
  // useGLTF takes advantage of Suspense
  // Replace with actual model path
  const { scene } = useGLTF('/model.gltf'); 
  return <primitive object={scene} {...props} />
}

export default function SceneViewer() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas 
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 2]} // Handle High-DPI screens securely (limit max dpr to 2 for performance)
        shadows
      >
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} shadow-mapSize={[1024, 1024]} castShadow />
        
        <Suspense fallback={null /* Or a 3D loader */}>
          <Model position={[0, -1, 0]} />
          {/* Environment maps for realistic lighting and reflections */}
          <Environment preset="city" /> 
        </Suspense>

        <ContactShadows position={[0, -1, 0]} opacity={0.5} scale={10} blur={2} far={4} />
        <OrbitControls makeDefault enableZoom={true} enablePan={false} />
      </Canvas>
    </div>
  );
}

// Preload the model
useGLTF.preload('/model.gltf');
