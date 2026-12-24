import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import Scene from './Scene'
import { CODE, EXPLORE, SCENE_H, QUALITY } from './timeline'
import { CodeEditor } from './ui/CodeEditor'
import { ReelOverlay } from './ui/Overlay'
import { ExploreHUD } from './ui/Explore'

export default function App() {
  return (
    <>
      <div style={CODE ? { position: 'fixed', left: 0, top: 0, width: '100%', height: SCENE_H } : { position: 'fixed', inset: 0 }}>
        <Canvas
          frameloop="never"
          shadows
          dpr={[1, QUALITY === 'low' ? 1.25 : 1.75]}
          gl={{ preserveDrawingBuffer: true, antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
          camera={{ fov: CODE ? 48 : EXPLORE ? 58 : 52, near: 0.1, far: 2500, position: EXPLORE ? [4, 40, 34] : [78, 58, 112] }}
        >
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Canvas>
      </div>
      {CODE && <><style>{'html,body,#root{background:#000 !important}'}</style><CodeEditor /></>}
      {EXPLORE ? <ExploreHUD /> : <ReelOverlay />}
    </>
  )
}
