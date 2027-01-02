// The 3D body on the front page: a holographic figure you can turn all the way round, where the muscle groups you trained glow amber.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const canvas = document.createElement("canvas");
canvas.className = "c3d";
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x02030f, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
camera.position.set(0, 1.1, 6.1); camera.lookAt(0, 0.92, 0);

// ---------------------------------------------------------------- the hologram material: dark glass with a glowing rim, scan lines and a travelling scan band
const V = `varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vY = wp.y; vec4 mv = viewMatrix * wp; vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const F = `uniform vec3 uBase; uniform vec3 uRim; uniform vec3 uHot; uniform float uHeat; uniform float uTime; uniform float uPulse; uniform float uAlpha;
varying vec3 vN; varying vec3 vV; varying float vY;
void main(){
  float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
  vec3 cold = uBase + uRim * f * 1.1;
  vec3 hot = uHot * (0.22 + 0.75 * f) + vec3(1.0, 0.8, 0.5) * f * 0.25;
  vec3 c = mix(cold, hot, uHeat);
  float band = smoothstep(0.035, 0.0, abs(vY - (mod(uTime * 0.42, 2.6) - 0.3)));
  c += mix(uRim, uHot, uHeat) * band * 0.8;
  c += uRim * step(0.9, fract(vY * 70.0)) * 0.06;
  c += uPulse * vec3(0.7, 0.8, 1.0) * (0.4 + f);
  gl_FragColor = vec4(c, uAlpha);
}`;
const uTime = { value: 0 };
function holo(base, rim, alpha = 1) {
  return new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, transparent: alpha < 1, depthWrite: alpha >= 1,
    uniforms: { uBase: { value: new THREE.Color(base) }, uRim: { value: new THREE.Color(rim) }, uHot: { value: new THREE.Color(0xff8a24) }, uHeat: { value: 0 }, uTime, uPulse: { value: 0 }, uAlpha: { value: alpha } } });
}
const GROUPS = ["bryst", "ryg", "skuldre", "arme", "mave", "ben"];
const mats = Object.fromEntries(GROUPS.map((g) => [g, holo(0x0a1650, 0x5a86ff)]));
const shellMat = holo(0x020418, 0x2f55ff);
const wireMat = new THREE.LineBasicMaterial({ color: 0x6f95ff, transparent: true, opacity: 0.14, depthWrite: false });

// ---------------------------------------------------------------- building the body out of smooth low-poly parts
const body = new THREE.Group(); scene.add(body);
const muscles = [];
const flat = (g) => { g = g.toNonIndexed(); g.computeVertexNormals(); return g; };
function part(geo, mat, pos, scale, rot, group) {
  const m = new THREE.Mesh(flat(geo), mat); m.position.set(...pos); if (scale) m.scale.set(...scale); if (rot) m.rotation.set(...rot);
  if (group) { m.userData.group = group; muscles.push(m); }
  const w = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 20), wireMat); m.add(w);
  body.add(m); return m;
}
const sph = (d = 1) => new THREE.SphereGeometry(1, 12 * d, 9 * d);
// both sides of the body
function pair(fn) { fn(1); fn(-1); }
// a tapered limb between two points
function limb(a, b, r1, r2, mat, group) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
  const m = part(new THREE.CylinderGeometry(r2, r1, len, 10, 1), mat, A.clone().add(B).multiplyScalar(0.5).toArray(), null, null, group);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m;
}
// the frame underneath: head, neck, torso, pelvis, joints, hands and feet
part(sph(), shellMat, [0, 1.67, 0], [0.095, 0.118, 0.105]);
limb([0, 1.5, 0], [0, 1.6, 0], 0.05, 0.045, shellMat);
const torso = part(new THREE.LatheGeometry([[0.0, 0.9], [0.13, 0.92], [0.145, 0.98], [0.128, 1.08], [0.138, 1.2], [0.165, 1.32], [0.185, 1.42], [0.15, 1.5], [0.06, 1.54], [0, 1.545]].map(([x, y]) => new THREE.Vector2(x, y)), 14), shellMat, [0, 0, 0], [1, 1, 0.6]);
part(sph(), shellMat, [0, 0.93, 0], [0.15, 0.09, 0.095]);
pair((s) => {
  part(sph(), shellMat, [s * 0.2, 1.42, 0], [0.055, 0.055, 0.055]);
  limb([s * 0.21, 1.4, 0], [s * 0.245, 1.1, 0.0], 0.045, 0.038, shellMat);
  part(sph(), shellMat, [s * 0.247, 1.1, 0], [0.038, 0.038, 0.038]);
  part(sph(), shellMat, [s * 0.265, 0.79, 0.03], [0.03, 0.055, 0.02]);
  limb([s * 0.1, 0.9, 0], [s * 0.105, 0.5, 0.0], 0.07, 0.05, shellMat);
  part(sph(), shellMat, [s * 0.105, 0.5, 0.01], [0.05, 0.05, 0.05]);
  limb([s * 0.105, 0.49, 0], [s * 0.11, 0.08, -0.01], 0.047, 0.032, shellMat);
  part(new THREE.BoxGeometry(1, 1, 1), shellMat, [s * 0.11, 0.03, 0.04], [0.075, 0.05, 0.19]);
});
// the muscles on top, one material per group so a group can light up
pair((s) => {
  part(sph(), mats.bryst, [s * 0.078, 1.37, 0.085], [0.085, 0.065, 0.045], [0, 0, s * -0.25], "bryst");
  part(sph(), mats.skuldre, [s * 0.205, 1.425, 0.005], [0.068, 0.078, 0.07], null, "skuldre");
  part(sph(), mats.arme, [s * 0.225, 1.25, 0.03], [0.042, 0.1, 0.045], [0, 0, s * 0.1], "arme");
  part(sph(), mats.arme, [s * 0.228, 1.26, -0.03], [0.044, 0.11, 0.045], [0, 0, s * 0.1], "arme");
  limb([s * 0.248, 1.08, 0.01], [s * 0.262, 0.84, 0.03], 0.043, 0.028, mats.arme, "arme");
  part(sph(), mats.mave, [s * 0.12, 1.12, 0.045], [0.04, 0.1, 0.05], [0, 0, s * -0.12], "mave");
  part(sph(), mats.ryg, [s * 0.11, 1.27, -0.065], [0.085, 0.16, 0.045], [0, 0, s * 0.18], "ryg");
  part(sph(), mats.ryg, [s * 0.045, 1.06, -0.08], [0.04, 0.09, 0.03], null, "ryg");
  part(sph(), mats.ben, [s * 0.075, 0.9, -0.075], [0.075, 0.075, 0.055], null, "ben");
  part(sph(), mats.ben, [s * 0.105, 0.72, 0.035], [0.068, 0.19, 0.065], [0.04, 0, 0], "ben");
  part(sph(), mats.ben, [s * 0.105, 0.72, -0.035], [0.06, 0.18, 0.055], null, "ben");
  part(sph(), mats.ben, [s * 0.11, 0.33, -0.035], [0.045, 0.11, 0.05], null, "ben");
  for (let r = 0; r < 3; r++) part(new THREE.BoxGeometry(1, 1, 1), mats.mave, [s * 0.036, 1.225 - r * 0.075, 0.075 - r * 0.004], [0.058, 0.062, 0.03], null, "mave");
});
part(sph(), mats.ryg, [0, 1.45, -0.05], [0.13, 0.06, 0.05], null, "ryg");

// ---------------------------------------------------------------- the platform: glowing rings, a light beam, rising particles and a backdrop glow
const add = (o) => (scene.add(o), o);
const glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const addMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const floor = add(new THREE.Group());
const disc = new THREE.Mesh(new THREE.CircleGeometry(1.1, 48), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x2f55ff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); disc.rotation.x = -Math.PI / 2; floor.add(disc);
const rings = [];
[[0.42, 0.44, Math.PI * 2, 0x86adff, 0.9], [0.56, 0.565, Math.PI * 2, 0x6f95ff, 0.5], [0.62, 0.66, Math.PI * 0.7, 0xffb765, 0.9], [0.62, 0.66, Math.PI * 0.35, 0x86adff, 0.8], [0.82, 0.83, Math.PI * 2, 0x3b5cff, 0.5]].forEach(([r1, r2, th, c, o], i) => {
  const m = new THREE.Mesh(new THREE.RingGeometry(r1, r2, 96, 1, i === 3 ? Math.PI : 0, th), addMat(c, o)); m.rotation.x = -Math.PI / 2; m.position.y = 0.002 + i * 0.001; floor.add(m); rings.push(m);
});
// tick marks round the outer ring
const ticks = new THREE.Group(); for (let i = 0; i < 72; i++) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.006, i % 6 ? 0.03 : 0.07), addMat(0x86adff, 0.7)); const a = (i / 72) * Math.PI * 2; t.position.set(Math.cos(a) * 0.95, 0.003, Math.sin(a) * 0.95); t.rotation.set(-Math.PI / 2, 0, -a + Math.PI / 2); ticks.add(t); } floor.add(ticks);
// a soft beam of light rising from the platform
const beam = add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.62, 2.3, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uTime }, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader: "uniform float uTime; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 2.6) * 0.09; a *= 0.75 + 0.25 * sin(vUv.x * 60.0 + uTime * 2.0); gl_FragColor = vec4(0.25, 0.42, 1.0, a); }" })));
beam.position.y = 1.15;
// particles drifting upward
const N = 160, pp = new Float32Array(N * 3), pv = new Float32Array(N);
for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, r = 0.15 + Math.random() * 0.55; pp[i * 3] = Math.cos(a) * r; pp[i * 3 + 1] = Math.random() * 2.2; pp[i * 3 + 2] = Math.sin(a) * r; pv[i] = 0.08 + Math.random() * 0.2; }
const pgeo = new THREE.BufferGeometry(); pgeo.setAttribute("position", new THREE.BufferAttribute(pp, 3));
const points = add(new THREE.Points(pgeo, new THREE.PointsMaterial({ map: glowTex, color: 0x9ab8ff, size: 0.035, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })));
// a big glow behind the figure, tinted like the page's ambient light
const backGlow = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x1230d8, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending })));
backGlow.position.set(0, 1.1, -1.6); backGlow.scale.set(5.5, 5.5, 1);

// ---------------------------------------------------------------- bloom makes the rims and rings glow
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.45, 0.22); composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------------------------------------------------------------- turning it: drag sideways, it keeps spinning a little, then turns slowly by itself
let yaw = 0.5, vel = 0, drag = null, idle = 0, spinTo = null, slot = null, tvMode = false, visible = true;
const heat = Object.fromEntries(GROUPS.map((g) => [g, 0])), pulse = Object.fromEntries(GROUPS.map((g) => [g, 0]));
canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; vel = 0; spinTo = null; });
addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x; drag.moved += Math.abs(dx) + Math.abs(e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; yaw += dx * 0.012; vel = dx * 0.012 * 60; idle = 0; });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
addEventListener("pointerup", (e) => {
  if (!drag) return; const tap = drag.moved < 8; drag = null;
  if (!tap) return;
  // tapping a muscle tells you when you last trained it
  const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(muscles, false)[0];
  if (hit) { const g = hit.object.userData.group; pulse[g] = 1; dispatchEvent(new CustomEvent("muscle", { detail: g })); }
});
addEventListener("pointercancel", () => { drag = null; });

// the figure sits to the right of the text on the front page
function layout() {
  if (!slot) return;
  const w = slot.clientWidth, h = slot.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2);
  camera.aspect = w / h;
  const edge = Math.max(0, (w - 1080) / 2), cx = tvMode ? w * 0.62 : w < 700 ? w * 0.77 : edge + Math.min(w, 1080) * 0.76;
  camera.setViewOffset(w, h, w / 2 - cx, 0, w, h);
  camera.updateProjectionMatrix();
}
new ResizeObserver(layout).observe(document.documentElement);
document.addEventListener("visibilitychange", () => { visible = !document.hidden; });

const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  if (!slot || !visible || !slot.isConnected || !slot.offsetParent) return;
  const dt = Math.min(0.05, clock.getDelta()); uTime.value += dt;
  if (!drag) {
    idle += dt; vel *= Math.pow(0.04, dt); yaw += vel * dt;
    if (spinTo != null) { const d = spinTo - yaw; yaw += d * Math.min(1, dt * 5); if (Math.abs(d) < 0.01) spinTo = null; }
    else if (idle > 2.5 && !still) yaw += dt * 0.32;
  }
  body.rotation.y = yaw; floor.rotation.y = -uTime.value * 0.05;
  rings[2].rotation.z = uTime.value * 0.4; rings[3].rotation.z = -uTime.value * 0.25; ticks.rotation.y = uTime.value * 0.03;
  // the body breathes a little
  body.position.y = Math.sin(uTime.value * 1.2) * 0.006; torso.scale.x = 1 + Math.sin(uTime.value * 1.2) * 0.01;
  for (const g of GROUPS) { const u = mats[g].uniforms; u.uHeat.value += (heat[g] - u.uHeat.value) * Math.min(1, dt * 3); pulse[g] = Math.max(0, pulse[g] - dt * 1.5); u.uPulse.value = pulse[g]; }
  const a = pgeo.attributes.position.array; for (let i = 0; i < N; i++) { a[i * 3 + 1] += pv[i] * dt; if (a[i * 3 + 1] > 2.3) a[i * 3 + 1] = 0; } pgeo.attributes.position.needsUpdate = true;
  composer.render();
}
requestAnimationFrame(frame);

window.Body3D = {
  // put the canvas into a hero slot (it moves between the front page and TV mode)
  mount(el, tv) { if (canvas.parentNode !== el) el.appendChild(canvas); slot = el; tvMode = !!tv; layout(); },
  setHeat(h) { for (const g of GROUPS) heat[g] = h[g] || 0; },
  spin() { spinTo = yaw + Math.PI; idle = 0; },
  setAmbient(c) { backGlow.material.color.set(c); },
};
dispatchEvent(new Event("body3d"));
