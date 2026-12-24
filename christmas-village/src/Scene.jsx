import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { U, reel, applyTime, DUR, RENDER, FIXED_T, FX, QUALITY, EXPLORE, CHUNK } from './timeline'
import { camPose } from './world/camera'
import { TREE, MOON_DIR, chunkOf } from './world/terrain'
import { Ground, Pond, SnowGlitter } from './world/Ground'
import { Sky } from './world/Sky'
import { Forest, BigTree } from './world/Trees'
import Village from './world/Cabins'
import Snowmen from './characters/Snowmen'
import Sleigh from './characters/Sleigh'
import Animals from './characters/Animals'
import Snow from './fx/Snow'
import SkyWriting from './fx/SkyWriting'
import { uScale } from './fx/Bulbs'
import { updateOverlay } from './ui/Overlay'
import { ExploreCamera } from './ui/Explore'

/** the reel clock: plays and loops in the browser; render.py and ?t= drive it frame by frame */
function ReelDriver() {
  const { advance } = useThree()
  useEffect(() => {
    window.setTime = (t) => { applyTime(t); advance(t); updateOverlay(t) }
    window.reelReady = true
    let raf = 0
    if (FIXED_T !== null) {
      const tick = () => { window.setTime(FIXED_T); raf = requestAnimationFrame(tick) }
      raf = requestAnimationFrame(tick)
    } else if (EXPLORE) {
      // explore: it is always just after midnight, the clock keeps running for the animals and lights
      const start = performance.now()
      const loop = () => { window.setTime(DUR + (performance.now() - start) / 1000); raf = requestAnimationFrame(loop) }
      raf = requestAnimationFrame(loop)
    } else if (!RENDER) {
      const start = performance.now()
      const loop = () => { window.setTime(((performance.now() - start) / 1000) % DUR); raf = requestAnimationFrame(loop) }
      raf = requestAnimationFrame(loop)
    }
    return () => { cancelAnimationFrame(raf); delete window.setTime }
  }, [advance])
  return null
}

function ReelCamera() {
  const { camera, size } = useThree()
  const v = useMemo(() => ({ e: new THREE.Vector3(), l: new THREE.Vector3() }), [])
  useFrame((state) => {
    if (!EXPLORE) {
      camPose(reel.t, v.e, v.l)
      camera.position.copy(v.e)
      camera.lookAt(v.l)
    }
    // bulbs, snow and sparkles are sized in metres: pixels per metre at 1 m
    uScale.value = (size.height * state.gl.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))
  })
  return null
}

const SKY_D = new THREE.Color('#9aa6ff'), SKY_N = new THREE.Color('#3a4fa8'), GND_D = new THREE.Color('#e6d8f0'), GND_N = new THREE.Color('#25304d')
const _f = new THREE.Vector3()
function Lights() {
  const hemi = useRef(), moon = useRef(), { scene, camera } = useThree()
  useFrame(() => {
    if (EXPLORE) {
      // the moon's shadows follow you: centred a little ahead, snapped to a grid so they do not shimmer
      camera.getWorldDirection(_f).setY(0).normalize()
      const cx = Math.round((camera.position.x + _f.x * 25) / 2) * 2, cz = Math.round((camera.position.z + _f.z * 25) / 2) * 2
      moon.current.target.position.set(cx, 0, cz); moon.current.target.updateMatrixWorld()
      moon.current.position.set(cx, 0, cz).addScaledVector(MOON_DIR, 90)
    }
    const n = U.uNight.value
    hemi.current.intensity = 1.7 - 0.85 * n
    hemi.current.color.copy(SKY_D).lerp(SKY_N, n)
    hemi.current.groundColor.copy(GND_D).lerp(GND_N, n)
    moon.current.intensity = 2.6 - 0.9 * n
    if (scene.fog) scene.fog.color.copy(U.uFog.value)
  })
  const sz = QUALITY === 'low' ? 1024 : 2048, at = useMemo(() => TREE.clone().add(new THREE.Vector3(0, 0, 10)), [])
  const pos = useMemo(() => at.clone().addScaledVector(MOON_DIR, 90), [at])
  return (
    <>
      <hemisphereLight ref={hemi} />
      {/* a soft cool fill from the camera side, so faces turned away from the moon are not black */}
      <directionalLight color="#8ea2ff" intensity={0.7} position={[20, 30, 90]} />
      <directionalLight ref={moon} color="#a9bcff" position={pos} castShadow shadow-mapSize={[sz, sz]} shadow-bias={-0.0004} shadow-normalBias={0.03}
        shadow-camera-left={-55} shadow-camera-right={55} shadow-camera-top={55} shadow-camera-bottom={-55} shadow-camera-near={1} shadow-camera-far={220}>
        <object3D attach="target" position={at} />
      </directionalLight>
    </>
  )
}

/** everything that belongs to one village */
function VillageChunk() {
  return (
    <>
      <Ground />
      <Pond />
      <SnowGlitter />
      <Forest />
      <BigTree />
      <Village />
      <Snowmen />
      <Animals />
    </>
  )
}

/**
 * Explore: four copies of the village. As you walk, each copy jumps ahead to the next free slot,
 * so there is always village in front of you (two copies ahead, one behind) and the walk never ends.
 */
const SLOTS = 4
function EndlessVillage() {
  const { camera } = useThree()
  const groups = useRef([])
  useFrame(() => {
    const k = chunkOf(camera.position.z)
    groups.current.forEach((g, j) => {
      if (!g) return
      const n = k - 2 + ((((j - (k - 2)) % SLOTS) + SLOTS) % SLOTS)    // the copy in slot j shows village n (k-2 .. k+1)
      g.position.z = n * CHUNK
    })
  })
  return Array.from({ length: SLOTS }, (_, j) => (
    <group key={j} ref={(g) => (groups.current[j] = g)}><VillageChunk /></group>
  ))
}

export default function Scene() {
  const { scene } = useThree()
  useEffect(() => {
    applyTime(FIXED_T ?? (EXPLORE ? DUR : 0))
    scene.fog = new THREE.FogExp2(U.uFog.value.clone(), EXPLORE ? 0.0075 : 0.0085)
  }, [scene])
  return (
    <>
      <ReelDriver />
      <ReelCamera />
      {EXPLORE && <ExploreCamera />}
      <Lights />
      <Sky />
      {EXPLORE ? <EndlessVillage /> : <VillageChunk />}
      <Sleigh explore={EXPLORE} />
      <Snow />
      <SkyWriting />
      {FX && (
        <EffectComposer multisampling={QUALITY === 'low' ? 0 : 4}>
          <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={1.1} radius={0.72} />
          <Vignette offset={0.3} darkness={0.55} />
        </EffectComposer>
      )}
    </>
  )
}
