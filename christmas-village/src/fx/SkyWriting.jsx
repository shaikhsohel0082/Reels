import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { U, WRITE_T0, WRITE_T1, CODE, EXPLORE } from '../timeline'
import { rng, sleighPos, sleighS, flyingAt, END_EYE, WRITE_CENTRE } from '../world/terrain'
import { uScale } from './Bulbs'
import '@fontsource/great-vibes/400.css'

const MAX_TEXT = 7000, TRAIL = 5000

/**
 * Santa's sleigh leaves a trail: snow spray on the ground, golden sparkles in the air.
 * At the end the sparkles gather and write the words in the sky.
 */
export default function SkyWriting({ text = 'Merry Christmas' }) {
  const { points, geo } = useMemo(() => {
    const N = MAX_TEXT + TRAIL
    const g = new THREE.BufferGeometry()
    for (const [n, k] of [['position', 3], ['aTarget', 3], ['aTime', 4], ['aSeed', 4]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(N * k), k))
    g.setDrawRange(0, 0)
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uT: U.uT, uScale },
      vertexShader: /* glsl */ `
        uniform float uT, uScale;
        attribute vec3 aTarget; attribute vec4 aTime, aSeed;   // aTime: birth, life, gather (-1 = trail only), kind (0 snow spray, 1 gold)
        varying float vA; varying vec3 vCol;
        void main(){
          float age = uT - aTime.x;
          vec3 s = aSeed.xyz - 0.5;
          vec3 p;
          if (aTime.w < 0.5) {           // snow thrown up by the runners
            p = position + vec3(s.x * 1.6, 1.4 + aSeed.y * 1.6, s.z * 1.6) * age + vec3(0.0, -4.5, 0.0) * age * age;
            vA = step(0.0, age) * (1.0 - smoothstep(0.0, aTime.y, age)) * 0.9;
            vCol = vec3(0.9, 0.95, 1.1);
          } else {                        // golden sparkle drifting down behind the sleigh
            p = position + s * age * 0.9 + vec3(0.0, -0.45, 0.0) * age;
            float tw = 0.6 + 0.4 * sin(uT * 13.0 + aSeed.w * 80.0);
            vA = step(0.0, age) * tw * (aTime.z < 0.0 ? 1.0 - smoothstep(0.0, aTime.y, age) : 1.0);
            vCol = mix(vec3(3.2, 2.2, 0.8), vec3(3.4, 3.2, 2.6), aSeed.w);
            if (aTime.z > 0.0) {         // ...then it flies, curling, to its place in the letters
              float g = smoothstep(0.0, 1.0, (uT - aTime.z) / 1.15);
              vec3 tgt = aTarget + vec3(sin(uT * 2.0 + aSeed.x * 40.0), sin(uT * 1.7 + aSeed.y * 40.0), 0.0) * 0.03;
              float ang = aSeed.z * 6.2832 + g * 5.0;
              vec3 curl = vec3(cos(ang), sin(ang), 0.0) * sin(g * 3.1416) * (1.5 + aSeed.x * 2.5);
              p = mix(p, tgt, g) + curl;
              vA = step(0.0, age) * mix(tw * 0.8, 0.75 + 0.25 * sin(uT * 3.0 + aSeed.w * 30.0), g);
            }
          }
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = clamp((aTime.w < 0.5 ? 0.09 : 0.16) * uScale / -mv.z, 1.5, 22.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vA; varying vec3 vCol;
        void main(){
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float c = smoothstep(1.0, 0.0, d); c *= c;
          gl_FragColor = vec4(vCol * c * vA, 1.0);
        }`,
    })
    const o = new THREE.Points(g, m)
    o.frustumCulled = false
    o.renderOrder = 6
    return { points: o, geo: g }
  }, [])

  useEffect(() => {
    let dead = false
    ;(async () => {
      await document.fonts.load('200px "Great Vibes"')
      if (dead) return
      // the words face the final camera
      const C = WRITE_CENTRE.clone()
      const back = END_EYE.clone().sub(C).normalize()
      const Rv = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), back).normalize()
      const Uv = new THREE.Vector3().crossVectors(back, Rv)
      const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 460
      const cx = cv.getContext('2d')
      cx.font = '200px "Great Vibes"'; cx.textAlign = 'center'; cx.fillStyle = '#fff'
      cx.fillText(text, 800, 290)
      const w = cx.measureText(text).width, scale = (CODE ? 22 : 18) / w
      const img = cx.getImageData(0, 0, cv.width, cv.height).data
      const R = rng(2025), pts = []
      for (let y = 0; y < cv.height; y += 3) for (let x = 0; x < cv.width; x += 3) if (img[(y * cv.width + x) * 4 + 3] > 140) pts.push([x + (R() - 0.5) * 2, y + (R() - 0.5) * 2])
      while (pts.length > MAX_TEXT) pts.splice(Math.floor(R() * pts.length), 1)

      const A = (n) => geo.attributes[n].array
      const P = A('position'), T = A('aTarget'), Ti = A('aTime'), S = A('aSeed')
      const v3 = new THREE.Vector3()
      let i = 0
      const put = (pos, tgt, birth, life, gather, kind) => {
        P.set([pos.x, pos.y, pos.z], i * 3); T.set([tgt.x, tgt.y, tgt.z], i * 3)
        Ti.set([birth, life, gather, kind], i * 4); S.set([R(), R(), R(), R()], i * 4); i++
      }
      // letters: written left to right, each sparkle born on the trail a little earlier
      for (const [x, y] of pts) {
        const k = (x - 800 + w / 2) / w
        const tgt = C.clone().addScaledVector(Rv, (x - 800) * scale).addScaledVector(Uv, -(y - 215) * scale)
        const gather = WRITE_T0 + k * (WRITE_T1 - WRITE_T0 - 0.6) + R() * 0.3
        const birth = 13.8 + R() * (gather - 14.0)
        sleighPos(birth, v3).add(new THREE.Vector3((R() - 0.5) * 1.2, 0.6 + R() * 0.8, (R() - 0.5) * 1.2))
        put(v3, tgt, birth, 0, gather, 1)
      }
      // the trail: snow spray while on the ground, sparkles once flying
      for (let j = 0; j < TRAIL; j++) {
        const birth = 6.0 + (j / TRAIL) * 14
        const fly = flyingAt(sleighS(birth))
        sleighPos(birth, v3).add(new THREE.Vector3((R() - 0.5) * 1.4, 0.1 + fly * (0.5 + R()), (R() - 0.5) * 1.4))
        if (fly < 0.5) put(v3, v3, birth, 0.5 + R() * 0.5, -1, 0)
        else put(v3, v3, birth, 1.2 + R() * 1.6, -1, 1)
      }
      for (const n of ['position', 'aTarget', 'aTime', 'aSeed']) geo.attributes[n].needsUpdate = true
      geo.setDrawRange(0, i)
      window.__writingReady = true
    })()
    return () => { dead = true }
  }, [geo, text])

  const { camera } = useThree()
  useFrame(() => { if (EXPLORE) points.position.copy(camera.position).sub(END_EYE) })
  return <primitive object={points} />
}
