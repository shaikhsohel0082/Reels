import { useMemo } from 'react'
import * as THREE from 'three'
import { heightAt, distToRoad, fbm, rng, TREE } from './terrain'
import { U, QUALITY, EXPLORE, CHUNK } from '../timeline'
import { POND } from './layout'

/** fresh snow: soft blue-white, with sleigh tracks along the road and a frozen pond */
let GROUND = null
function groundGeometry() {
  if (GROUND) return GROUND
  {
    const seg = QUALITY === 'low' ? 160 : 260
    // explore: one 100 m slice, repeated; the reel: the whole valley
    const g = EXPLORE ? new THREE.PlaneGeometry(520, CHUNK, seg, Math.round(seg * CHUNK / 520)) : new THREE.PlaneGeometry(520, 520, seg, seg)
    g.rotateX(-Math.PI / 2)
    if (EXPLORE) g.translate(0, 0, TREE.z)
    const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color()
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i)
      p.setY(i, heightAt(x, z))
      const n = fbm(x * 0.15 + 3, z * 0.15)
      c.setRGB(0.86 + 0.08 * n, 0.9 + 0.07 * n, 0.98)
      const d = distToRoad(x, z)
      if (d < 2.4) {
        // packed snow on the road, two runner tracks in it
        const track = Math.exp(-(((d - 0.8) / 0.18) ** 2)) + Math.exp(-(((d + 0.0) / 0.25) ** 2)) * 0.3
        c.multiplyScalar(0.9 - 0.12 * track * (1 - d / 2.4))
      }
      col.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    // normals straight from the height function, so neighbouring slices match exactly
    const nrm = g.attributes.normal, e = 0.5
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i)
      const v = new THREE.Vector3(heightAt(x - e, z) - heightAt(x + e, z), 2 * e, heightAt(x, z - e) - heightAt(x, z + e)).normalize()
      nrm.setXYZ(i, v.x, v.y, v.z)
    }
    return (GROUND = g)
  }
}

export function Ground() {
  const geo = useMemo(groundGeometry, [])
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.82} metalness={0} />
    </mesh>
  )
}

/** a frozen pond: dark glassy ice that mirrors the moon */
export function Pond() {
  const y = heightAt(POND.x, POND.z) + 0.04
  return (
    <group position={[POND.x, y, POND.z]}>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[POND.r, 48]} />
        <meshStandardMaterial color="#6d8fb8" roughness={0.08} metalness={0.55} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02}>
        <ringGeometry args={[POND.r - 0.1, POND.r + 0.6, 48]} />
        <meshStandardMaterial color="#e6eefb" roughness={0.9} />
      </mesh>
    </group>
  )
}

/** glitter: tiny ice crystals in the snow that catch the light */
export function SnowGlitter() {
  const pts = useMemo(() => {
    const N = QUALITY === 'low' ? 12000 : 30000, R = rng(77)
    const pos = new Float32Array(N * 3), seed = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      const a = R() * Math.PI * 2, r = Math.sqrt(R()) * 48
      const x = TREE.x + Math.cos(a) * r, z = TREE.z + 18 + Math.sin(a) * r
      pos.set([x, heightAt(x, z) + 0.03, z], i * 3); seed[i] = R()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uT: U.uT, uPx: { value: Math.min(window.devicePixelRatio, 2) } },
      vertexShader: /* glsl */ `
        uniform float uT, uPx; attribute float aSeed; varying float vA;
        void main(){
          vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0);
          // each crystal flashes when the view lines up with it
          float ph = dot(normalize(cameraPosition - position), vec3(13.1, 7.7, 11.3)) * 3.0 + aSeed * 60.0 + uT * 0.6;
          vA = pow(max(0.0, sin(ph)), 24.0) * smoothstep(40.0, 4.0, -mv.z);
          gl_PointSize = 2.6 * uPx;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.6, 1.8, 2.4) * vA * smoothstep(0.5, 0.0, d), 1.0); }`,
    })
    const o = new THREE.Points(g, m)
    o.frustumCulled = false
    return o
  }, [])
  return <primitive object={pts} />
}
