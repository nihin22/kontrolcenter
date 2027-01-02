// The 3D scene: an anatomical body whose trained muscles glow amber, and your pet beside it.
// One canvas moves between the front page, the body page, the pet page and TV mode. Drag to turn, tap to open.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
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
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, 1, 0.05, 60);
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

// ---------------------------------------------------------------- light: a soft key from the front, strong blue rims from behind, a warm fill for the pet's fur
scene.add(new THREE.HemisphereLight(0x6c8cff, 0x05060f, 0.4));
const key = new THREE.DirectionalLight(0xdfe6ff, 1.6); key.position.set(1.2, 2.5, 3); scene.add(key);
for (const [x, z, c, i] of [[-2.5, -2, 0x3d6bff, 9], [2.5, -2, 0x3d6bff, 9], [0, -3, 0x7aa0ff, 4]]) { const l = new THREE.DirectionalLight(c, i); l.position.set(x, 2, z); scene.add(l); }
const warm = new THREE.DirectionalLight(0xffe2c0, 0.9); warm.position.set(-1.5, 2, 2.5); scene.add(warm);

// ---------------------------------------------------------------- the platform: glowing rings, particles and a backdrop glow
const glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.4, "rgba(255,255,255,.3)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const addMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const floor = new THREE.Group(); scene.add(floor);
const disc = new THREE.Mesh(new THREE.CircleGeometry(1.4, 64), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x2f55ff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); disc.rotation.x = -Math.PI / 2; floor.add(disc);
const rings = [[0.9, 0.915, Math.PI * 2, 0x86adff, 0.8], [1.15, 1.16, Math.PI * 2, 0x5f85ff, 0.5], [1.22, 1.27, 2.1, 0xffb765, 0.9], [1.22, 1.27, 1.0, 0x86adff, 0.7]].map(([a, b, th, c, o], i) => {
  const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 128, 1, i === 3 ? 3.4 : 0.3, th), addMat(c, o)); m.rotation.x = -Math.PI / 2; m.position.y = 0.003 + i * 0.001; floor.add(m); return m;
});
const N = 140, pp = new Float32Array(N * 3), pv = new Float32Array(N);
for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, r = 0.2 + Math.random() * 1.2; pp[i * 3] = Math.cos(a) * r; pp[i * 3 + 1] = Math.random() * 2.2; pp[i * 3 + 2] = Math.sin(a) * r * 0.7; pv[i] = 0.06 + Math.random() * 0.15; }
const pgeo = new THREE.BufferGeometry(); pgeo.setAttribute("position", new THREE.BufferAttribute(pp, 3));
floor.add(new THREE.Points(pgeo, new THREE.PointsMaterial({ map: glowTex, color: 0x9ab8ff, size: 0.035, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })));
const backGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x1a3ae8, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
backGlow.position.set(0, 1.1, -2.5); backGlow.scale.set(7, 7, 1); scene.add(backGlow);

// ---------------------------------------------------------------- the body: glossy black muscles with blue rims; a palette texture says which muscles glow
const human = new THREE.Group(); scene.add(human);
const humanMeshes = [];
let meta = null, basePal = null, glowPal = null, heat = {};
function makePalette() {
  const P = meta.palette, data = new Uint8Array(P.width * P.height * 4), t = new THREE.DataTexture(data, P.width, P.height, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function paintPalettes() {
  if (!meta) return;
  const P = meta.palette;
  const paint = (tex, cell, [R, G, B]) => { const d = tex.image.data; for (let row = 0; row < P.rows; row++) { const f = P.shadeMin + (1 - P.shadeMin) * (row / (P.rows - 1)); for (let p = 0; p < P.cellPixels; p++) d.set([R * f, G * f, B * f, 255], (row * P.width + cell * P.cellPixels + p) * 4); } };
  for (const [cell, group, layer] of meta.cells) {
    const h = group ? heat[group] || 0 : 0, dark = layer === 2 ? [22, 26, 46] : [12, 14, 26];
    paint(basePal, cell, h ? mix(dark, [255, 150, 50], Math.pow(h, 1.3)) : dark);
    const g = Math.pow(h, 2); paint(glowPal, cell, [255 * g, 110 * g, 20 * g]);
  }
  basePal.needsUpdate = glowPal.needsUpdate = true;
}
async function loadHuman() {
  meta = await (await fetch("models/muscles.json")).json();
  basePal = makePalette(); glowPal = makePalette(); paintPalettes();
  const g = await loader.loadAsync("models/body.glb"), fig = g.scene;
  fig.traverse((o) => {
    if (!o.isMesh) return; o.frustumCulled = false;
    if (o.material.name === "bones") { o.visible = false; return; }
    const m = new THREE.MeshPhysicalMaterial({ map: basePal, emissiveMap: glowPal, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.18 });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      { float f = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.0); totalEmissiveRadiance += vec3(0.12, 0.3, 1.0) * f * 1.3; }`); };
    o.material = m; humanMeshes.push(o);
  });
  human.add(fig); fig.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(fig, true); fig.position.y -= bb.min.y; human.userData.top = bb.max.y - bb.min.y;
}

// ---------------------------------------------------------------- the pet: a realistic house cat or dog, chosen to look like yours
const PET_H = { "labrador-retriever-dog": 0.62, "golden-retriever-dog": 0.62, "border-collie-dog": 0.56, "french-bulldog": 0.4 };
const pet = new THREE.Group(); scene.add(pet);
let petKey = null, petModel = null, petOpts = {};
// your own fur colour: keeps stripes, shading and white patches, changes the coloured fur
const furColor = { value: new THREE.Color(0xd9a066) }, furAmt = { value: 0 };
function tintable(mat) {
  const m = mat.clone();
  if (m.map) m.onBeforeCompile = (sh) => { sh.uniforms.uFur = furColor; sh.uniforms.uFurAmt = furAmt; sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uFur; uniform float uFurAmt;").replace("#include <map_fragment>", `#include <map_fragment>
    { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.299, .587, .114)), sat = max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b);
      float lf = max(dot(uFur, vec3(.299, .587, .114)), .05);
      vec3 t = clamp(uFur * (mix(l, lf, 0.55) / lf), 0.0, 1.0); // lifted toward the chosen colour, stripes still darker
      float white = smoothstep(0.55, 0.8, l) * (1.0 - smoothstep(0.04, 0.14, sat));
      diffuseColor.rgb = mix(c, t, uFurAmt * (1.0 - white)); }`); };
  return m;
}
const petCache = new Map(), petMeshes = [];
async function loadPet(k) {
  if (!petCache.has(k)) petCache.set(k, loader.loadAsync(`models/pets/${k}.glb`).then((g) => g.scene));
  const src = await petCache.get(k); if (petKey !== k) return;
  if (petModel) pet.remove(petModel);
  const m = src.clone(true), h = petOpts.h || PET_H[k] || 0.46; m.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(m, true), s = h / (bb.max.y - bb.min.y);
  m.scale.setScalar(s); m.position.set(-(bb.min.x + bb.max.x) / 2 * s, -bb.min.y * s, -(bb.min.z + bb.max.z) / 2 * s);
  petMeshes.length = 0; m.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; o.material = tintable(o.material); petMeshes.push(o); } });
  petModel = m; pet.add(m); pet.userData.top = h; pet.userData.h = h;
}

// ---------------------------------------------------------------- where things stand, and where the camera looks, in each view
let mode = "home", slot = null, visible = true;
function place() {
  const hasPet = !!petModel && mode !== "body";
  human.visible = mode !== "pet";
  pet.visible = hasPet;
  const ph = pet.userData.h || 0.46;
  if (mode === "pet") { pet.position.set(0, 0, 0); floor.position.x = 0; floor.scale.setScalar(0.7); }
  else if (mode === "body") { human.position.set(0, 0, 0); floor.position.x = 0; floor.scale.setScalar(0.8); }
  else { human.position.set(hasPet ? -0.3 : 0, 0, 0); pet.position.set(0.45, 0, 0.2); floor.position.x = hasPet ? 0.1 : 0; floor.scale.setScalar(1); }
  const C = mode === "body" ? [[0, 1.4, 2.9], [0, 1.28, 0]] : mode === "pet" ? [[0.1, ph * 0.85, ph * 5], [0, ph * 0.48, 0]] : [[0.1, 1.15, 8.6], [0.1, 0.92, 0]];
  bloom.strength = mode === "body" ? 0.3 : 0.55; backGlow.material.opacity = mode === "body" ? 0.25 : 0.45;
  camera.position.set(...C[0]); camera.lookAt(...C[1]);
}
function layout() {
  if (!slot) return;
  const w = slot.clientWidth, h = slot.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2);
  camera.aspect = w / h;
  // on the front page the figures stand to the right of the big number
  const edge = Math.max(0, (w - 1080) / 2), cx = mode === "tv" ? w * 0.62 : mode !== "home" ? w / 2 : w < 700 ? w * 0.7 : edge + Math.min(w, 1080) * 0.74;
  camera.setViewOffset(w, h, w / 2 - cx, 0, w, h);
  camera.updateProjectionMatrix();
}

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.5, 0.35); composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------------------------------------------------------------- turning and tapping
let yaw = 0.3, vel = 0, drag = null, idle = 0, spinTo = null;
canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; vel = 0; spinTo = null; });
addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x; drag.moved += Math.abs(dx) + Math.abs(e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; yaw += dx * 0.012; vel = dx * 0.72; idle = 0; });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
addEventListener("pointerup", (e) => {
  if (!drag) return; const tap = drag.moved < 8; drag = null; if (!tap) return;
  const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects([...(human.visible ? humanMeshes : []), ...(pet.visible ? petMeshes : [])], false)[0]; if (!hit) return;
  const isPet = petMeshes.includes(hit.object);
  if (mode === "body" && !isPet && hit.uv && meta) {
    // which muscle: the texture coordinate points at its cell in the palette
    const cell = Math.floor(hit.uv.x * meta.palette.cells), row = meta.cells.find((c) => c[0] === cell);
    if (row && row[1]) dispatchEvent(new CustomEvent("muscle", { detail: row[1] }));
  } else if (mode === "home" || mode === "tv") dispatchEvent(new CustomEvent("pick", { detail: isPet ? "pet" : "human" }));
});
addEventListener("pointercancel", () => { drag = null; });
new ResizeObserver(layout).observe(document.documentElement);
document.addEventListener("visibilitychange", () => { visible = !document.hidden; });

// screen positions of the two figures' heads, for the name tags on the front page
const v3 = new THREE.Vector3();
function anchor(obj, top) { v3.set(0, top, 0); obj.localToWorld(v3); v3.project(camera); return { x: (v3.x + 1) / 2 * slot.clientWidth, y: (1 - v3.y) / 2 * slot.clientHeight }; }

const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  if (!slot || !visible || !slot.isConnected || !slot.offsetParent) return;
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  if (!drag) {
    idle += dt; vel *= Math.pow(0.04, dt); yaw += vel * dt * 0.016;
    if (spinTo != null) { const d = spinTo - yaw; yaw += d * Math.min(1, dt * 5); if (Math.abs(d) < 0.01) spinTo = null; }
    else if (idle > 2.5 && !still) yaw += dt * (mode === "home" ? 0.18 : 0.3);
  }
  human.rotation.y = yaw; pet.rotation.y = yaw - 0.9;
  if (petModel) petModel.scale.y = petModel.scale.x * (1 + Math.sin(t * 2.4) * 0.012); // the pet breathes
  floor.rotation.y = -t * 0.05; rings[2].rotation.z = t * 0.4; rings[3].rotation.z = -t * 0.25;
  const a = pgeo.attributes.position.array; for (let i = 0; i < N; i++) { a[i * 3 + 1] += pv[i] * dt; if (a[i * 3 + 1] > 2.3) a[i * 3 + 1] = 0; } pgeo.attributes.position.needsUpdate = true;
  composer.render();
  if (window.Body3D.onAnchors && mode === "home") window.Body3D.onAnchors({ h: human.userData.top ? anchor(human, human.userData.top + 0.05) : null, p: pet.visible && petModel ? anchor(pet, pet.userData.top + 0.04) : null });
}
requestAnimationFrame(frame);

window.Body3D = {
  // put the canvas into a slot: mode is "home", "body", "pet" or "tv"
  mount(el, m) { if (canvas.parentNode !== el) el.appendChild(canvas); slot = el; if (m !== mode) { mode = m; yaw = m === "body" ? 0 : 0.3; } place(); layout(); },
  setHeat(h) { const s = JSON.stringify(h); if (s === JSON.stringify(heat)) return; heat = { ...h }; paintPalettes(); },
  // o: { h: height in metres (a kitten is smaller), fur: "#rrggbb" or empty }
  setPet(k, o = {}) {
    if (o.fur) furColor.value.set(o.fur); furAmt.value = o.fur ? 0.9 : 0;
    const same = k === petKey && (o.h || 0) === (petOpts.h || 0); petOpts = o; if (same) return; petKey = k;
    if (!k) { if (petModel) pet.remove(petModel); petModel = null; place(); return; } loadPet(k).then(place);
  },
  spin() { spinTo = yaw + Math.PI; idle = 0; },
  setAmbient(c) { backGlow.material.color.set(c); },
  onAnchors: null,
};
loadHuman().then(() => dispatchEvent(new Event("body3d"))).catch((e) => console.warn("3D body could not load", e));
