import { useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { U, QUALITY } from '../timeline'
import { rng } from '../world/terrain'
import { uScale } from './Bulbs'

/** falling snow in a box that travels with the camera: every flake is a function of time, so frames are repeatable */
export default function Snow() {
  const { camera } = useThree()
  const pts = useMemo(() => {
    const N = QUALITY === 'low' ? 9000 : QUALITY === 'medium' ? 16000 : 26000, R = rng(3)
    const seed = new Float32Array(N * 4)
    for (let i = 0; i < N; i++) seed.set([R(), R(), R(), R()], i * 4)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uT: U.uT, uNight: U.uNight, uCam: { value: new THREE.Vector3() }, uScale, uFog: U.uFog },
      vertexShader: /* glsl */ `
        uniform float uT, uScale; uniform vec3 uCam;
        attribute vec4 aSeed; varying float vA;
        const vec3 B = vec3(64.0, 34.0, 64.0);
        void main(){
          float speed = 0.7 + aSeed.w * 0.9;
          vec3 p = aSeed.xyz * B;
          p.y -= uT * speed;
          p.x += uT * 0.55 + sin(uT * (0.6 + aSeed.w) + aSeed.y * 40.0) * 0.5;
          p.z += cos(uT * (0.5 + aSeed.x) + aSeed.z * 30.0) * 0.45;
          p = mod(p - uCam + B * 0.5, B) + uCam - B * 0.5;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float d = -mv.z;
          vec3 e = abs(p - uCam) / (B * 0.5);
          vA = smoothstep(1.0, 0.8, max(e.x, max(e.y, e.z))) * smoothstep(0.25, 1.2, d);
          gl_PointSize = clamp((0.045 + aSeed.w * 0.06) * uScale / d, 1.0, 26.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uNight; varying float vA;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.15, d) * vA;
          gl_FragColor = vec4(mix(vec3(0.95, 0.96, 1.0), vec3(0.72, 0.78, 0.95), uNight), a * 0.9);
        }`,
    })
    const o = new THREE.Points(g, m)
    o.frustumCulled = false
    o.renderOrder = 5
    return o
  }, [])
  useFrame(() => pts.material.uniforms.uCam.value.copy(camera.position))
  return <primitive object={pts} />
}
