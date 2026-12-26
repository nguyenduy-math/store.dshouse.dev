// The 3D scene: camera, rug, shadow, taps and drawing. It is given a Mood and reports what the Pet
// does. It knows nothing about names, storage or the Cart (spec v2.0, section 7.1).
import * as THREE from 'three';
import { parseGlb } from './glb.js';
import { Puppy } from './puppy.js';

const FLOOR_R = 100; // small, so the puppy looks big on a phone held upright

// Fetches a file, giving up after `seconds` or when the page is left.
async function fetchBytes(url, seconds, signal) {
  const stop = new AbortController(), abort = () => stop.abort();
  const timer = setTimeout(abort, seconds * 1000);
  if (signal) { if (signal.aborted) abort(); signal.addEventListener('abort', abort); }
  try {
    const res = await fetch(url, { signal: stop.signal });
    if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
    return await res.arrayBuffer();
  } finally { clearTimeout(timer); if (signal) signal.removeEventListener('abort', abort); }
}

async function loadPuppy(signal) {
  const src = parseGlb(await fetchBytes(new URL('../puppy.glb', import.meta.url).href, 15, signal));
  const blob = new Blob([src.png], { type: 'image/png' });
  let image;
  if ('createImageBitmap' in window) image = await createImageBitmap(blob);
  else image = await new Promise((ok, fail) => { const im = new Image(); im.onload = () => ok(im); im.onerror = fail; im.src = URL.createObjectURL(blob); });
  const tex = new THREE.Texture(image);
  tex.flipY = false; // glTF texture convention
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  tex.needsUpdate = true;
  const material = new THREE.MeshLambertMaterial({ map: tex, flatShading: true });
  const puppy = new Puppy(src, material, { floorRadius: FLOOR_R });
  return { pet: puppy, free() { puppy.dispose(); material.dispose(); tex.dispose(); if (image.close) image.close(); } };
}

async function loadUploaded(model, signal) {
  const { readModel, disposeModel, ModelPet } = await import('./model-pet.js'); // only when it is needed
  const gltf = await readModel(await fetchBytes(model.url, 10, signal));
  try {
    const pet = new ModelPet(gltf, model.clips, model.settings, { floorRadius: FLOOR_R });
    return { pet, free: () => pet.dispose() };
  } catch (e) { disposeModel(gltf); throw e; }
}

function floorTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const rings = ['#e8b98a', '#efc89d', '#e8b98a', '#f3d4ad', '#ecc196'];
  for (let i = 0; i < rings.length; i++) {
    g.fillStyle = rings[i]; g.beginPath(); g.arc(256, 256, 256 - i * 46, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function blobTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(70,40,20,0.55)'); grd.addColorStop(0.5, 'rgba(70,40,20,0.3)'); grd.addColorStop(1, 'rgba(70,40,20,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/**
 * Draws the Pet on `canvas`, filling the canvas's own size on the page.
 *
 *   mood     the arrival Mood
 *   calm     true when the device asks for less motion: the Pet stays in place
 *   model    an uploaded Pet Model { url, clips, settings }, or null for the built-in puppy.
 *            If it cannot be used, the puppy appears instead and `fallback` is true.
 *   signal   an AbortSignal: stops the loading if the page is left early
 *   onMood(mood)                  the Mood changed
 *   onFrame({ x, y, dt, asleep }) after each drawing, with the top of the Pet's head in canvas pixels
 *   onLost(lost)                  the device took 3D away (true) or gave it back (false)
 *
 * Rejects if 3D is not available or nothing can be loaded, leaving nothing behind.
 * Call dispose() on leaving. The canvas cannot be used again after that.
 */
export async function createScene(canvas, { mood = 'happy', calm = false, model = null, signal = null, onMood = null, onFrame = null, onLost = null } = {}) {
  let loaded = null, fallback = false;
  if (model) {
    try { loaded = await loadUploaded(model, signal); } catch (e) {
      if (signal && signal.aborted) throw e;
      console.warn('The uploaded Pet Model could not be used, so the puppy is shown.', e); fallback = true;
    }
  }
  if (!loaded) loaded = await loadPuppy(signal);
  const puppy = loaded.pet;

  let renderer;
  try {
    if (signal && signal.aborted) throw new Error('The page was left');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { loaded.free(); throw e; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0); // the page's own background shows through
  const listeners = new AbortController(), on = { signal: listeners.signal };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 10, 3000);
  scene.add(new THREE.HemisphereLight(0xfff3e2, 0xb98d62, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(-250, 500, 300); scene.add(sun);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(FLOOR_R, 72), new THREE.MeshLambertMaterial({ map: floorTexture() }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(FLOOR_R, FLOOR_R, 8, 72, 1, true), new THREE.MeshLambertMaterial({ color: 0xc8935f, side: THREE.DoubleSide }));
  rim.position.y = -4; scene.add(rim);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.4; scene.add(shadow);

  const marker = new THREE.Mesh(new THREE.RingGeometry(7, 10, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  marker.rotation.x = -Math.PI / 2; marker.position.y = 0.5; scene.add(marker);

  scene.add(puppy.group);

  // fixed camera, slightly above, framed so the whole floor fits the screen
  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const elev = THREE.MathUtils.degToRad(30);
    const vHalf = THREE.MathUtils.degToRad(camera.fov / 2);
    const hHalf = Math.atan(Math.tan(vHalf) * camera.aspect);
    const reach = FLOOR_R * 1.15; // the Pet's head stays in view even at the edge of the rug
    const dist = Math.max(reach / Math.tan(hHalf), (reach * Math.sin(elev) + 70) / Math.tan(vHalf) + reach * 0.4);
    camera.position.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist);
    camera.lookAt(0, 8, -FLOOR_R * 0.05);
    camera.updateProjectionMatrix();
    puppy.viewer.copy(camera.position);
  }
  resize();
  const resizer = new ResizeObserver(() => { resize(); draw(); });
  resizer.observe(canvas);

  // tap the floor: the puppy runs there
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  let markerLife = 0;
  canvas.addEventListener('click', (e) => { // a click, so that scrolling the page is not a tap
    if (e.detail === 0) { puppy.tapPet(); return; } // from a screen reader or switch: there is no place, so it means the Pet
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (puppy.isTapped(ray.ray)) { puppy.tapPet(); return; }
    if (!ray.ray.intersectPlane(plane, hit)) return;
    if (hit.length() > FLOOR_R - 30) hit.setLength(FLOOR_R - 30); // outside the floor: nearest spot inside
    puppy.goTo(hit);
    if (puppy.calm) return; // it only looks there
    marker.position.set(hit.x, 0.5, hit.z); markerLife = 1;
  }, on);

  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3(), head = new THREE.Vector3();
  const draw = () => renderer.render(scene, camera);
  puppy.setCalm(calm);
  puppy.arrive(mood);
  puppy.onMood = onMood;

  // Awake: draw on every frame. Asleep: about 20 times a second, to save battery. That uses a
  // timer, because browsers slow their frames right down when a page skips drawing.
  const asleep = () => puppy.mode === 'sleep' && puppy.modeTime > 2;
  let timer = 0, request = 0, lost = false, closed = false;
  const halt = () => { clearTimeout(timer); cancelAnimationFrame(request); };
  const next = () => {
    halt();
    if (closed || lost || document.hidden) return; // nobody can see it
    if (asleep()) timer = setTimeout(frame, 50); else request = requestAnimationFrame(frame);
  };
  const resume = () => { clock.getDelta(); next(); }; // the time in between does not count
  document.addEventListener('visibilitychange', resume, on);
  canvas.addEventListener('webglcontextlost', () => { lost = true; halt(); if (onLost) onLost(true); }, on);
  canvas.addEventListener('webglcontextrestored', () => { lost = false; resume(); if (onLost) onLost(false); }, on);
  function frame() {
    next();
    const dt = clock.getDelta();
    puppy.update(dt);

    // soft blob shadow under the body, a little smaller and lighter when it is higher
    puppy.bodyCenter(tmp);
    const lift = Math.max(0, tmp.y - 30);
    shadow.position.set(tmp.x, 0.4, tmp.z);
    shadow.rotation.z = puppy.yaw;
    const s = 1 - Math.min(0.25, lift * 0.02);
    const [wide, long] = puppy.shadowSize;
    shadow.scale.set(wide * s, long * s, 1);
    shadow.material.opacity = 1 - Math.min(0.4, lift * 0.04);

    if (markerLife > 0) {
      markerLife = Math.max(0, markerLife - dt * 1.4);
      marker.material.opacity = markerLife * 0.8;
      marker.scale.setScalar(1 + (1 - markerLife) * 0.8);
    }
    draw();
    if (onFrame) {
      puppy.headTop(head).project(camera);
      onFrame({ x: (head.x + 1) / 2 * canvas.clientWidth, y: (1 - head.y) / 2 * canvas.clientHeight, dt, asleep: puppy.mode === 'sleep' });
    }
  }
  next();

  return {
    arrive: (m) => puppy.arrive(m),
    tapPet: () => puppy.tapPet(),
    sleepNow: () => { puppy.sinceTap = 1e3; },
    setCalm: (value) => puppy.setCalm(value),
    setShape: (shape) => { if (puppy.setShape) puppy.setShape(shape); }, // the puppy's head, eyes and legs
    setSettings: (settings) => { if (puppy.setSettings) puppy.setSettings(settings); }, // an uploaded model's size and speeds
    fallback,
    dispose() {
      if (closed) return;
      closed = true; halt(); listeners.abort(); resizer.disconnect();
      scene.remove(puppy.group); loaded.free();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
      });
      renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
