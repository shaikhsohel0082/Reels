// The first scene: sunlight through a jaali screen, two hands that never touch, and a ring for each.
// Units are centimetres. The hand meshes are the MIT-licensed WebXR generic hands (see assets/HANDS-LICENSE.md).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mehndi, skin, creases, jaali, dial, brocade } from './drawings.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const AREA = { x0: -9, x1: 9, y0: -8, y1: 14.5 };           // the part of the hand that the skin and mehndi drawings cover

// Loop subdivision: turns the light hand mesh into a smooth one
function smooth(P, F) {
  const n = P.length / 3, E = new Map(), near = Array.from({ length: n }, () => new Set()), out = Array.from(P), T = [];
  const key = (a, b) => a < b ? a * 1e6 + b : b * 1e6 + a;
  for (let i = 0; i < F.length; i += 3) for (let k = 0; k < 3; k++) { const a = F[i + k], b = F[i + (k + 1) % 3], c = F[i + (k + 2) % 3]; near[a].add(b); near[b].add(a); const q = key(a, b), e = E.get(q); if (e) e.opp.push(c); else E.set(q, { a, b, opp: [c] }); }
  for (const e of E.values()) { e.id = out.length / 3; for (let k = 0; k < 3; k++) out.push(e.opp.length === 2 ? .375 * (P[e.a * 3 + k] + P[e.b * 3 + k]) + .125 * (P[e.opp[0] * 3 + k] + P[e.opp[1] * 3 + k]) : .5 * (P[e.a * 3 + k] + P[e.b * 3 + k])); }
  for (let i = 0; i < n; i++) { const m = near[i].size, b = m === 3 ? 3 / 16 : 3 / (8 * m); for (let k = 0; k < 3; k++) { let s = 0; for (const j of near[i]) s += P[j * 3 + k]; out[i * 3 + k] = P[i * 3 + k] * (1 - m * b) + s * b; } }
  for (let i = 0; i < F.length; i += 3) { const [a, b, c] = [F[i], F[i + 1], F[i + 2]], x = E.get(key(a, b)).id, y = E.get(key(b, c)).id, z = E.get(key(c, a)).id; T.push(a, x, z, b, y, x, c, z, y, x, y, z); }
  return [out, T];
}

async function loadHand(url, side) {
  const g = await new GLTFLoader().loadAsync(url), s = side === 'left' ? -1 : 1, J = {}; let mesh;
  g.scene.updateMatrixWorld(true);
  const turn = (v) => V(s * v.z, -v.y, s * v.x).multiplyScalar(100);      // fingers up, back of the hand towards us
  g.scene.traverse((o) => { if (o.isMesh) mesh = o; else if (/finger|thumb|wrist/.test(o.name)) J[o.name] = turn(o.getWorldPosition(V())); });
  const pos = mesh.geometry.attributes.position, idx = mesh.geometry.index.array, seen = new Map(), map = []; let P = [], F = [];
  for (let i = 0; i < pos.count; i++) { const v = turn(V().fromBufferAttribute(pos, i)), k = [v.x, v.y, v.z].map((q) => q.toFixed(3)).join(); if (!seen.has(k)) { seen.set(k, P.length / 3); if (v.y < -5) { v.y = -5 + (v.y + 5) * 6; } P.push(v.x, v.y, v.z); } map.push(seen.get(k)); }   // the wrist is drawn out into a forearm
  for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [map[idx[i]], map[idx[i + 1]], map[idx[i + 2]]]; if (a !== b && b !== c && a !== c) F.push(a, b, c); }
  for (let i = 0; i < 2; i++) [P, F] = smooth(P, F);
  const geo = new THREE.BufferGeometry(), uv = []; for (let i = 0; i < P.length; i += 3) uv.push((P[i] - AREA.x0) / (AREA.x1 - AREA.x0), (P[i + 1] - AREA.y0) / (AREA.y1 - AREA.y0));
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(F); geo.computeVertexNormals();
  // the ring finger: a path from above the tip down to where the ring rests, and the size of the finger there
  const f = (n) => J['ring-finger-' + n], base = f('phalanx-proximal'), mid = f('phalanx-intermediate'), seat = base.clone().lerp(mid, .66), axis = mid.clone().sub(base).normalize();
  let hits = []; for (let i = 0; i < P.length; i += 3) { const d = V(P[i], P[i + 1], P[i + 2]).sub(seat), h = d.dot(axis); d.addScaledVector(axis, -h); if (Math.abs(h) < .25 && d.length() < 1.25) hits.push(d); }
  const c = hits.reduce((a, b) => a.add(b), V()).divideScalar(hits.length || 1); seat.add(c); const r = hits.length ? hits.reduce((a, b) => a + b.sub(c).length(), 0) / hits.length : .85;
  const tip = f('tip'), path = [tip.clone().add(tip.clone().sub(f('phalanx-distal')).normalize().multiplyScalar(4.5)), tip.clone(), f('phalanx-distal'), mid.clone(), seat].map((v, i) => i > 0 && i < 4 ? v.add(c.clone().multiplyScalar(i / 4)) : v);
  const wr = []; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i + 1] + 7.6) < .8) wr.push([P[i], P[i + 2]]); const ex = (k) => [Math.min(...wr.map((q) => q[k])), Math.max(...wr.map((q) => q[k]))], [x0, x1] = ex(0), [z0, z1] = ex(1);
  return { geo, J, path: new THREE.CatmullRomCurve3(path), axis, r, wrist: { x: (x0 + x1) / 2, z: (z0 + z1) / 2, rx: (x1 - x0) / 2, rz: (z1 - z0) / 2 } };
}

const tex = (canvas, colour = true) => { const t = new THREE.CanvasTexture(canvas); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mesh = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };

// something for metal to reflect: bright windows and darker walls
function surroundings(renderer) {
  const s = new THREE.Scene(), lamp = (w, h, x, y, z, k, c = 0xffffff) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 p; void main(){ vec3 c = mix(vec3(.26, .24, .20), vec3(1.05, 1.05, 1.0), smoothstep(-.5, .6, p.y)); c *= .38 + .62 * smoothstep(.0, .5, abs(sin(p.x * 5.0 + p.z * 3.0))); gl_FragColor = vec4(c, 1.0); }' })));
  lamp(5, 9, -9, 7, 8, 7, 0xfff3dc); lamp(1.6, 10, 10, 2, 6, 6); lamp(9, 2, 1, 12, 3, 5); lamp(3, 3, 3, 1, 14, 1.6, 0xffe9d5); lamp(7, 1, 0, -9, 7, 1.2, 0xffd9b8);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .012).texture; g.dispose(); return t;
}

function ringBand(R, width, thick, crown) {           // axis along y
  const p = [], n = 28, inner = R, a = (t) => t * Math.PI * 2;
  for (let i = 0; i <= n; i++) { const c = Math.cos(a(i / n)), s = Math.sin(a(i / n)), pw = (v, e) => Math.sign(v) * Math.abs(v) ** e; p.push(new THREE.Vector2(inner + thick / 2 + pw(c, c > 0 ? crown : .35) * thick / 2, pw(s, .45) * width / 2)); }
  return new THREE.LatheGeometry(p, 160);
}
function brilliant(r) {                                // a round brilliant: table, crown, girdle, pavilion
  const v = [], tri = (a, b, c) => v.push(...a, ...b, ...c), at = (q, i, y, o = 0) => [Math.cos((i + o) / 8 * Math.PI * 2) * q * r, y * r, Math.sin((i + o) / 8 * Math.PI * 2) * q * r];
  for (let i = 0; i < 8; i++) { const t0 = at(.56, i, .34), t1 = at(.56, i + 1, .34), k = at(.8, i, .2, .5), g0 = at(1, i, 0), g1 = at(1, i + 1, 0), gm = at(1, i, 0, .5), pm = at(.52, i, -.46, .5), pn = at(.52, i - 1, -.46, .5);
    tri([0, .34 * r, 0], t1, t0); tri(t0, t1, k); tri(t0, k, g0); tri(t1, g1, k); tri(k, gm, g0); tri(k, g1, gm); tri(g0, gm, pm); tri(gm, g1, pm); tri(g0, pm, pn); tri(pm, [0, -.86 * r, 0], pn); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}
class Loop extends THREE.Curve { constructor(rx, rz, tilt = 0) { super(); Object.assign(this, { rx, rz, tilt }); } getPoint(t, o = V()) { const a = t * Math.PI * 2; return o.set(Math.cos(a) * this.rx, Math.cos(a) * this.tilt, Math.sin(a) * this.rz); } }

export async function start({ canvas, hero, progress, config }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [left, right] = await Promise.all([loadHand('assets/hand-left.glb', 'left'), loadHand('assets/hand-right.glb', 'right')]);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(20, 1, 10, 600); scene.environment = surroundings(renderer); scene.environmentIntensity = .62;

  // light: soft sky, and the sun through the screen
  scene.add(new THREE.HemisphereLight(0xfbfaf4, 0xcfa890, 1.5));
  const sun = new THREE.SpotLight(0xfff1dc, 2.9, 0, .5, .25, 0); sun.position.set(-46, 62, 96); sun.target.position.set(2, 4, -8); sun.castShadow = true; sun.map = tex(jaali(), false);
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.near = 40; sun.shadow.camera.far = 220; sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; sun.shadow.radius = 5; scene.add(sun, sun.target);
  const wall = mesh(new THREE.PlaneGeometry(420, 260), new THREE.MeshStandardMaterial({ color: 0xaabd9c, roughness: 1, envMapIntensity: .25 }), scene, 0, 0, -10); wall.castShadow = false;

  // metals and cloth
  const gold = new THREE.MeshStandardMaterial({ color: 0xffc04a, metalness: 1, roughness: .12, envMapIntensity: 2.5 }), platinum = new THREE.MeshStandardMaterial({ color: 0xeef1f5, metalness: 1, roughness: .13, envMapIntensity: 2.2 });
  const brushed = new THREE.MeshStandardMaterial({ color: 0xe2e6eb, metalness: 1, roughness: .36, envMapIntensity: 2.2 }), diamond = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: .7, roughness: 0, flatShading: true, emissive: 0xe8f0ff, emissiveIntensity: .16, envMapIntensity: 4, iridescence: .6, iridescenceIOR: 1.8 });
  for (const [m, k] of [[gold, 1.5], [platinum, 1.45], [brushed, 1.35], [diamond, 2.4]]) { m.envMap = scene.environment; m.envMapIntensity = k; }
  const cloth = (c, accent, motif) => { const t = tex(brocade(c, accent, motif)); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, roughness: .72, envMapIntensity: .5, side: THREE.DoubleSide }); };

  const trim = (c, a) => { const m = cloth(c, a, 'band'); m.map.repeat.set(5, .46); m.map.offset.y = .27; return m; };

  function hand(H, who, bride) {
    const g = new THREE.Group(); scene.add(g); const col = tex(skin(H.J, AREA, who.skin, bride)); if (bride) mehndi(col.image, H.J, AREA);
    const m = new THREE.MeshPhysicalMaterial({ map: col, bumpMap: tex(creases(H.J, AREA), false), bumpScale: 1.1, roughness: .56, sheen: .35, sheenRoughness: .5, sheenColor: new THREE.Color(0xff9c78), envMapIntensity: .55 }); mesh(H.geo, m, g);
    const w = H.wrist, arm = new THREE.Group(); arm.position.set(w.x, 0, w.z); g.add(arm);
    const sleeve = (top, flare, mat, cuff) => { const p = []; for (let i = 0; i <= 30; i++) { const k = i / 30; p.push(new THREE.Vector2(1 + flare * (1 - Math.exp(-k * 3)) + .02 * Math.sin(k * 26), top - k * 34)); } p.unshift(new THREE.Vector2(.93, top - .5), new THREE.Vector2(.97, top + .06));
      const s = mesh(new THREE.LatheGeometry(p, 96, Math.PI), mat, arm); s.scale.set(w.rx * 1.2, 1, w.rz * 1.32); const u = s.geometry.attributes.uv, q = s.geometry.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 4, q.getY(i) / 6);
      for (const [y, h, mm] of cuff) { const b = mesh(new THREE.CylinderGeometry(1.03, 1.05, h, 96, 1, true), mm, arm, 0, y, 0); b.scale.set(w.rx * 1.2, 1, w.rz * 1.32); } };
    if (bride) {
      const zari = trim('#c9953a', who.dress), glass = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .08, metalness: .1, clearcoat: 1, envMapIntensity: 1.4 }), red = glass(0x7a0f1c), green = glass(0x2f5a2c);
      sleeve(-12.2, .28, cloth(who.dress, '#d3a24a', 'buti'), [[-13.2, 1.5, zari], [-12.35, .12, gold], [-14.05, .12, gold]]);
      [gold, red, red, green, gold, red, red, green, gold].forEach((mm, i) => { const thick = mm === gold ? .17 : .12, b = mesh(new THREE.TubeGeometry(new Loop(w.rx * 1.17 + .1, w.rz * 1.2 + .15, (i % 3 - 1) * .1), 120, thick, 12, true), mm, arm, 0, -7.6 - i * .42, 0); b.rotation.x = .05 + (i % 2) * .03; if (mm === gold) for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; if (Math.sin(a) > -.2) mesh(new THREE.SphereGeometry(.085, 8, 6), gold, b, Math.cos(a) * (w.rx * 1.17 + .24), Math.cos(a) * (i % 3 - 1) * .1, Math.sin(a) * (w.rz * 1.2 + .29)); } });
    } else {
      sleeve(-10.9, .3, cloth(who.dress, '#c3a268', 'buti'), [[-12.1, 1.9, trim('#bd964f', who.dress)], [-11.1, .1, platinum], [-13.1, .1, platinum]]);
      const W = new THREE.Group(); W.position.set(0, -7.9, 0); arm.add(W);
      const strap = mesh(new THREE.CylinderGeometry(1, 1, 1.9, 96, 1, true), new THREE.MeshStandardMaterial({ color: 0x4a2418, roughness: .6, side: THREE.DoubleSide }), W); strap.scale.set(w.rx * 1.09, 1, w.rz * 1.13);
      const face = new THREE.Group(); face.position.z = w.rz * 1.13 + .06; face.rotation.z = Math.PI / 2; W.add(face); const up = (g2, m2, z) => { const o = mesh(g2, m2, face, 0, 0, z); o.rotation.x = Math.PI / 2; return o; };
      up(new THREE.LatheGeometry([[0, -.35], [1.75, -.35], [1.98, -.2], [2.02, .1], [1.95, .3], [1.8, .42], [1.72, .42], [1.7, .3]].map(([a, b]) => new THREE.Vector2(a, b)), 96), platinum, .1);
      const d = mesh(new THREE.CircleGeometry(1.71, 64), new THREE.MeshStandardMaterial({ map: tex(dial()), roughness: .35, metalness: .15 }), face, 0, 0, .41); d.castShadow = false;
      const tick = (len, wd, deg, z) => { const p = new THREE.Group(); p.position.z = z; p.rotation.z = -deg * Math.PI / 180; face.add(p); mesh(new THREE.BoxGeometry(wd, len, .03), platinum, p, 0, len * .38, 0); }; tick(.95, .12, 309, .47); tick(1.4, .085, 57, .51); mesh(new THREE.CylinderGeometry(.09, .09, .14, 20), platinum, face, 0, 0, .5).rotation.x = Math.PI / 2;
      const crown = mesh(new THREE.CylinderGeometry(.2, .2, .28, 24), platinum, face, 2.12, 0, .1); crown.rotation.z = Math.PI / 2; for (const x of [-1, 1]) for (const y of [-1, 1]) { const l = mesh(new THREE.CapsuleGeometry(.17, .55, 6, 12), platinum, face, x * 1.18, y * 1.75, 0); l.rotation.x = -y * .35; }
    }
    return g;
  }
  const hers = hand(left, config.bride, true), his = hand(right, config.groom, false); hers.scale.set(.93, .97, .93); his.scale.setScalar(1.06);

  // the rings, built standing up (axis along y) with the stone facing us
  const r1 = left.r * .93, r2 = right.r * 1.06, ringA = new THREE.Group(), ringB = new THREE.Group(); scene.add(ringA, ringB);
  mesh(ringBand(r1, .32, .2, .8), gold, ringA); { const top = r1 + .2, s = .5, stone = mesh(brilliant(s), diamond, ringA, 0, 0, top + .34); stone.rotation.x = Math.PI / 2;
    for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI * 2, claw = mesh(new THREE.CapsuleGeometry(.04, .42, 4, 8), gold, ringA, Math.cos(a) * s * .82, Math.sin(a) * s * .82, top + .2); claw.rotation.set(Math.PI / 2 - Math.sin(a) * .32, 0, -Math.cos(a) * .32); }
    mesh(new THREE.TorusGeometry(s * .62, .03, 8, 40), gold, ringA, 0, 0, top + .06); for (const k of [-1, 1]) for (let i = 1; i < 9; i++) { const a = k * (.4 + i * .15), q = mesh(brilliant(.095), diamond, ringA, Math.sin(a) * (r1 + .19), 0, Math.cos(a) * (r1 + .19)); q.rotation.set(Math.PI / 2, 0, 0); q.rotation.order = 'YXZ'; q.rotation.y = a; } }
  mesh(ringBand(r2, .62, .2, .4), platinum, ringB); mesh(new THREE.CylinderGeometry(r2 + .204, r2 + .204, .32, 160, 1, true), brushed, ringB); for (const y of [-.17, .17]) { const o = mesh(new THREE.TorusGeometry(r2 + .2, .013, 6, 160), new THREE.MeshStandardMaterial({ color: 0x6b7078, metalness: 1, roughness: .4 }), ringB, 0, y, 0); o.rotation.x = Math.PI / 2; }

  let view = {}, p = progress(), t = 0, last = performance.now(), seen = true, dirty = true;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight, wide = innerWidth >= 900 && w >= h; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(w, h, false); camera.aspect = w / h;
    const seenH = wide ? 38 : Math.max(52, 30 / camera.aspect), dist = seenH / 2 / Math.tan(camera.fov * Math.PI / 360);
    view = { wide, x: wide ? -seenH * camera.aspect * .215 : 0, y: wide ? -1.2 : 13.6 + seenH * (.47 - .5), dist, seenH, ringY: wide ? 1 : 13.6 + seenH * (.47 - .69), ringS: wide ? 5 : Math.min(4.4, seenH * camera.aspect / 6.6) };
    camera.position.set(view.x, view.y, dist); camera.lookAt(view.x, view.y, 0); camera.updateProjectionMatrix(); dirty = true;
  }
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), e = new THREE.Euler(), yAxis = V(0, 1, 0), pos = V(), tan = V(), from = V();
  function place(ring, H, g, sign, k) {
    const free = sm(.08, .5, k), slide = sm(.5, .84, k), R = (sign < 0 ? r2 : r1) + .08;
    H.path.getPoint(slide, pos); H.path.getTangent(slide, tan).negate(); if (slide > .97) tan.lerp(H.axis, (slide - .97) / .03); tan.normalize(); g.localToWorld(pos); tan.transformDirection(g.matrixWorld);
    qb.setFromUnitVectors(yAxis, tan); const s0 = view.ringS, turn = calm ? 0 : Math.sin(t * .5) * .22;
    // linked together at first: each ring passes through the other
    from.set(sign * R * .52 * s0, view.ringY - Math.abs(sign) * 0, 0); e.set(-Math.PI / 2 + sign * .62, 0, 0, 'YXZ'); qa.setFromEuler(e); const all = new THREE.Quaternion().setFromEuler(new THREE.Euler(.05, .34 + turn + sign * free * .8, sign * -.1)); qa.premultiply(all); from.x = sign * R * .52 * s0 * Math.cos(.34 + turn); from.z = -sign * R * .52 * s0 * Math.sin(.34 + turn) + 4;
    ring.position.lerpVectors(from, pos, free); ring.position.z += Math.sin(free * Math.PI) * 5; ring.position.x += sign * Math.sin(free * Math.PI) * 2.5; ring.quaternion.slerpQuaternions(qa, qb, free);
    ring.scale.setScalar(s0 + (1.16 - s0) * free - .16 * sm(.75, .9, k));
  }
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; if (!seen) return; const goal = progress(), moving = Math.abs(goal - p) > .0004;
    p = calm ? goal : p + (goal - p) * (1 - Math.exp(-dt * 7)); if (!calm) t += dt; if (calm && !moving && !dirty) return; dirty = false;
    const rise = sm(.1, .5, p), drop = (1 - rise) * -(view.seenH * .5 + 22), sway = calm ? 0 : Math.sin(t * .6) * .12;
    hers.position.set(7.5, drop + sway, 0); hers.rotation.set(-.05, -.05, -.05 - (1 - rise) * .15); his.position.set(-7.9, drop * 1.12 - sway - .4, 0); his.rotation.set(-.05, .05, .05 + (1 - rise) * .15); hers.updateMatrixWorld(true); his.updateMatrixWorld(true);
    place(ringA, left, hers, 1, p); place(ringB, right, his, -1, p); sun.position.x = -46 + Math.sin(t * .12) * 3 + p * 10; renderer.render(scene, camera);
  }
  addEventListener('resize', resize); resize(); new IntersectionObserver(([x]) => { seen = x.isIntersecting; dirty = true; }).observe(hero); renderer.setAnimationLoop(frame);
}
