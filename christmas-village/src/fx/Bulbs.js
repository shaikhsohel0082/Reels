// Every little light in the village is one glowing point: tree lights, roof lights, lanterns.
import * as THREE from 'three'
import { U } from '../timeline'

export const uScale = { value: 800 }      // pixels per metre at 1 m distance (set from the camera each frame)

/**
 * list: [{ p: [x,y,z], c: [r,g,b], size (m), gate (0..1 = turns on when the tree's light wave reaches it, -1 = on at night), tw (twinkle 0..1) }]
 */
export function makeBulbs(list) {
  const n = list.length
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), info = new Float32Array(n * 4)
  list.forEach((b, i) => {
    pos.set(b.p, i * 3); col.set(b.c, i * 3)
    info.set([Math.random() * 10, b.size ?? 0.3, b.gate ?? -1, b.tw ?? 0.4], i * 4)
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
  g.setAttribute('aInfo', new THREE.BufferAttribute(info, 4))
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: U.uT, uNight: U.uNight, uLights: U.uLights, uScale },
    vertexShader: /* glsl */ `
      uniform float uT, uNight, uLights, uScale;
      attribute vec3 aColor; attribute vec4 aInfo;
      varying vec3 vCol; varying float vA;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float front = uLights * 1.12 - 0.06;
        float on = aInfo.z < 0.0 ? 0.35 + 0.65 * smoothstep(0.0, 0.6, uNight) : smoothstep(aInfo.z - 0.05, aInfo.z, front);
        float flash = aInfo.z < 0.0 ? 0.0 : exp(-pow((front - aInfo.z) / 0.06, 2.0)) * 1.8 * step(uLights, 0.999);
        float tw = 1.0 - aInfo.w * 0.5 * (1.0 + sin(uT * (1.4 + fract(aInfo.x * 7.31) * 2.6) + aInfo.x * 40.0));
        vA = on * tw + flash;
        vCol = aColor;
        gl_PointSize = clamp(aInfo.y * uScale / -mv.z, 0.0, 90.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vCol; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float core = smoothstep(0.32, 0.0, d), halo = pow(max(0.0, 1.0 - d), 2.2);
        gl_FragColor = vec4(vCol * vA * (core * 5.0 + halo * 0.7), 1.0);
      }`,
  })
  const o = new THREE.Points(g, m)
  o.frustumCulled = false
  return o
}

export const BULB_COLOURS = [[3.2, 2.3, 1.1], [3.6, 0.5, 0.35], [0.5, 2.6, 0.8], [0.6, 1.2, 3.6], [3.4, 2.2, 0.3], [3.0, 0.6, 2.2]]
