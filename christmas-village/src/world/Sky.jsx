import { useMemo } from 'react'
import * as THREE from 'three'
import { U, DUSK_TOP, NIGHT_TOP } from '../timeline'
import { MOON_DIR } from './terrain'

/** blue hour -> night: stars, a big moon and a soft aurora over the hills */
export function Sky() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { uT: U.uT, uNight: U.uNight, uHor: U.uFog, uTopD: { value: DUSK_TOP }, uTopN: { value: NIGHT_TOP }, uMoon: { value: MOON_DIR } },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){ vDir = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      uniform float uT, uNight; uniform vec3 uHor, uTopD, uTopN, uMoon;
      varying vec3 vDir;
      float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        vec3 d = normalize(vDir);
        float h = max(d.y, 0.0);
        vec3 top = mix(uTopD, uTopN, uNight);
        vec3 col = mix(uHor, top, pow(h, 0.5));
        // a warm last glow low on the horizon at blue hour
        col += vec3(0.5, 0.22, 0.2) * pow(1.0 - h, 10.0) * (1.0 - uNight) * 0.5;
        // stars
        vec3 q = d * 420.0; vec3 id = floor(q); float s = h31(id);
        float star = step(0.9972, s) * smoothstep(0.42, 0.0, length(fract(q) - 0.5));
        float tw = 0.55 + 0.45 * sin(uT * (2.0 + s * 5.0) + s * 500.0);
        col += star * tw * (1.5 + 5.0 * fract(s * 91.0)) * smoothstep(0.02, 0.2, d.y) * smoothstep(0.1, 0.7, uNight);
        // aurora: soft green-teal curtains with fine vertical rays
        float az = atan(d.x, -d.z);
        float y0 = 0.16 + 0.07 * sin(az * 2.3 + uT * 0.12) + 0.04 * sin(az * 5.1 - uT * 0.2);
        float band = exp(-pow((d.y - y0) / 0.07, 2.0)) * smoothstep(0.0, 0.08, d.y - y0 + 0.1);
        float rays = 0.55 + 0.45 * n2(vec2(az * 60.0, uT * 0.35));
        float curtain = band * rays * (0.6 + 0.4 * n2(vec2(az * 4.0 + uT * 0.1, 1.0)));
        col += mix(vec3(0.05, 0.6, 0.35), vec3(0.3, 0.2, 0.6), smoothstep(y0, y0 + 0.12, d.y)) * curtain * 0.5 * smoothstep(0.3, 1.0, uNight);
        // the moon with soft seas on it, and its halo
        float md = dot(d, uMoon);
        vec3 mx = normalize(cross(uMoon, vec3(0, 1, 0))), my = cross(mx, uMoon);
        vec2 mp = vec2(dot(d, mx), dot(d, my)) / 0.034;
        float disc = smoothstep(1.0, 0.96, length(mp));
        float seas = n2(mp * 3.0 + 4.0) * 0.6 + n2(mp * 7.0) * 0.4;
        vec3 moon = vec3(1.0, 0.96, 0.86) * (1.7 - 0.6 * smoothstep(0.45, 0.75, seas));
        col = mix(col, moon, disc);
        col += vec3(0.55, 0.65, 1.0) * (pow(max(md, 0.0), 900.0) * 0.35 + pow(max(md, 0.0), 40.0) * 0.08) * (0.35 + 0.65 * uNight) * (1.0 - disc);
        gl_FragColor = vec4(col, 1.0);
      }`,
  }), [])
  return <mesh material={mat} frustumCulled={false} renderOrder={-1}><sphereGeometry args={[1000, 48, 24]} /></mesh>
}
