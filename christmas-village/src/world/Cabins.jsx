import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { heightAt, ROAD } from './terrain'
import { CABINS, LAMPS } from './layout'
import { U } from '../timeline'
import { makeBulbs, BULB_COLOURS } from '../fx/Bulbs'
import { mat, GEO } from '../characters/parts'

const LOG = mat('#6e4228', 0.9), LOG_DARK = mat('#4a2a18', 0.9), SNOW = mat('#f0f4fc', 0.9), STONE = mat('#6b6670', 0.95)
// windows glow warmer and brighter as night falls
const WINDOW = new THREE.MeshBasicMaterial({ color: new THREE.Color(), toneMapped: false })
const POOL = new THREE.MeshBasicMaterial({ color: '#ffb060', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })
const poolTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g; x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
})()
POOL.map = poolTex

const roof = (() => {
  // gable end: a triangle, extruded through the cabin
  const s = new THREE.Shape(); s.moveTo(-2.6, 0); s.lineTo(2.6, 0); s.lineTo(0, 1.9); s.lineTo(-2.6, 0)
  const g = new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: false }); g.translate(0, 0, -3); g.rotateY(Math.PI / 2)
  return g
})()

function Cabin({ x, z, ry, s }) {
  return (
    <group position={[x, heightAt(x, z) - 0.1, z]} rotation-y={ry} scale={s}>
      {/* log walls: stacked logs, darker corner posts */}
      <mesh geometry={GEO.box} material={LOG} position-y={1.5} scale={[6, 3, 5]} castShadow receiveShadow />
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} geometry={GEO.cyl} material={LOG_DARK} position={[0, 0.2 + i * 0.38, 2.5]} rotation-z={Math.PI / 2} scale={[0.07, 6.1, 0.07]} />
      ))}
      {[[-3, -2.5], [3, -2.5], [-3, 2.5], [3, 2.5]].map(([a, b], i) => <mesh key={i} geometry={GEO.box} material={LOG_DARK} position={[a, 1.5, b]} scale={[0.3, 3.05, 0.3]} castShadow />)}
      <mesh geometry={roof} material={LOG} position-y={3} castShadow />
      {/* snow on the roof */}
      {[1, -1].map((k) => (
        <group key={k} position={[0, 3.95, k * 1.3]} rotation-x={k * 0.63}>
          <mesh geometry={GEO.box} material={LOG_DARK} scale={[6.8, 0.15, 3.35]} position-y={-0.05} castShadow />
          <mesh geometry={GEO.box} material={SNOW} scale={[6.9, 0.3, 3.3]} position-y={0.16} castShadow receiveShadow />
        </group>
      ))}
      {/* chimney */}
      <mesh geometry={GEO.box} material={STONE} position={[1.8, 4.6, -1.0]} scale={[0.6, 2, 0.6]} castShadow />
      <mesh geometry={GEO.box} material={SNOW} position={[1.8, 5.65, -1.0]} scale={[0.72, 0.14, 0.72]} />
      {/* door with a wreath */}
      <mesh geometry={GEO.box} material={LOG_DARK} position={[0, 1.05, 2.52]} scale={[1.0, 2.1, 0.1]} />
      <mesh geometry={GEO.torus} material={mat('#1d5e2c', 0.9)} position={[0, 1.7, 2.6]} scale={[0.26, 0.26, 0.4]} />
      <mesh geometry={GEO.sphere} material={mat('#c8102e', 0.5)} position={[0, 1.48, 2.66]} scale={0.07} />
      {/* windows */}
      {[[-1.8, 2.52, 0], [1.8, 2.52, 0], [3.02, 0, Math.PI / 2], [-3.02, 0, -Math.PI / 2]].map(([wx, wz, r], i) => (
        <group key={i} position={[wx, 1.6, wz]} rotation-y={r}>
          <mesh material={WINDOW}><planeGeometry args={[1.0, 0.9]} /></mesh>
          <mesh geometry={GEO.box} material={LOG_DARK} position-z={0.03} scale={[1.15, 0.08, 0.06]} />
          <mesh geometry={GEO.box} material={LOG_DARK} position-z={0.03} scale={[0.08, 1.0, 0.06]} />
          <mesh geometry={GEO.box} material={SNOW} position={[0, -0.5, 0.08]} scale={[1.2, 0.1, 0.18]} />
        </group>
      ))}
      {/* warm light spilling onto the snow */}
      <mesh material={POOL} rotation-x={-Math.PI / 2} position={[0, 0.15, 4.0]} scale={[7, 4, 1]}><planeGeometry /></mesh>
    </group>
  )
}

/** chimney smoke: soft puffs rising and drifting with the wind */
function Smoke() {
  const pts = useMemo(() => {
    const per = 26, list = []
    CABINS.forEach(([x, z, ry, s], ci) => {
      const cx = x + (1.8 * Math.cos(ry) + -1.0 * Math.sin(ry)) * s, cz = z + (-1.8 * Math.sin(ry) + -1.0 * Math.cos(ry)) * s
      for (let i = 0; i < per; i++) list.push([cx, heightAt(x, z) + 5.8 * s, cz, i / per + ci * 0.37])
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(list.flatMap((l) => l.slice(0, 3))), 3))
    g.setAttribute('aPh', new THREE.BufferAttribute(new Float32Array(list.map((l) => l[3])), 1))
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uT: U.uT, uNight: U.uNight, uPx: { value: Math.min(window.devicePixelRatio, 2) * 700 } },
      vertexShader: /* glsl */ `
        uniform float uT, uPx; attribute float aPh; varying float vA;
        void main(){
          float k = fract(uT * 0.09 + aPh);
          vec3 p = position + vec3(k * 5.0 + sin(k * 6.0 + aPh * 30.0) * 0.6, k * 9.0, sin(k * 4.0 + aPh * 20.0) * 0.8);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vA = smoothstep(0.0, 0.12, k) * (1.0 - k) * 0.32;
          gl_PointSize = (0.8 + k * 3.5) * uPx / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uNight; varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(mix(vec3(0.62, 0.62, 0.72), vec3(0.18, 0.2, 0.28), uNight), vA * smoothstep(0.5, 0.1, d)); }`,
    })
    const o = new THREE.Points(g, m); o.frustumCulled = false
    return o
  }, [])
  return <primitive object={pts} />
}

/** coloured lights along the eaves, and lanterns along the road */
function NightLights() {
  const pts = useMemo(() => {
    const list = []
    CABINS.forEach(([x, z, ry, s], ci) => {
      const y0 = heightAt(x, z) - 0.1, c = Math.cos(ry), sn = Math.sin(ry)
      for (const side of [1, -1]) for (let i = 0; i <= 24; i++) {
        const lx = -3.3 + (i / 24) * 6.6, lz = side * 2.7, ly = 3.05 + Math.sin(i * 0.9) * 0.05
        list.push({ p: [x + (lx * c + lz * sn) * s, y0 + ly * s, z + (-lx * sn + lz * c) * s], c: BULB_COLOURS[(i + ci) % 6], size: 0.3, tw: 0.35 })
      }
    })
    const pt = new THREE.Vector3(), tan = new THREE.Vector3()
    const L = ROAD.getLength()
    for (const [d, side] of LAMPS) {
      ROAD.getPointAt(d / L, pt); ROAD.getTangentAt(d / L, tan)
      const x = pt.x - tan.z * side * 2.8, z = pt.z + tan.x * side * 2.8
      list.push({ p: [x, heightAt(x, z) + 2.75, z], c: [3.4, 2.0, 0.8], size: 1.6, tw: 0.05 })
    }
    return makeBulbs(list)
  }, [])
  return <primitive object={pts} />
}

function Lamps() {
  const list = useMemo(() => {
    const pt = new THREE.Vector3(), tan = new THREE.Vector3(), L = ROAD.getLength()
    return LAMPS.map(([d, side]) => {
      ROAD.getPointAt(d / L, pt); ROAD.getTangentAt(d / L, tan)
      const x = pt.x - tan.z * side * 2.8, z = pt.z + tan.x * side * 2.8
      return [x, heightAt(x, z), z]
    })
  }, [])
  const IRON = mat('#1c1c22', 0.5, 0.6), LANTERN = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(4, 2.4, 1), toneMapped: false }), [])
  return list.map(([x, y, z], i) => (
    <group key={i} position={[x, y, z]}>
      <mesh geometry={GEO.cyl} material={IRON} position-y={1.3} scale={[0.06, 2.6, 0.06]} castShadow />
      <mesh geometry={GEO.box} material={LANTERN} position-y={2.75} scale={[0.26, 0.34, 0.26]} />
      <mesh geometry={GEO.cone} material={IRON} position-y={3.02} scale={[0.24, 0.2, 0.24]} />
      <mesh material={POOL} rotation-x={-Math.PI / 2} position-y={0.12} scale={[5, 5, 1]}><planeGeometry /></mesh>
    </group>
  ))
}

export default function Village() {
  useFrame(() => {
    const n = U.uNight.value
    WINDOW.color.setRGB(0.9 + 3.2 * n, 0.55 + 1.7 * n, 0.22 + 0.5 * n)
    POOL.opacity = 0.05 + 0.3 * n
  })
  return (
    <>
      {CABINS.map(([x, z, ry, s], i) => <Cabin key={i} x={x} z={z} ry={ry} s={s} />)}
      <Smoke />
      <NightLights />
      <Lamps />
    </>
  )
}
