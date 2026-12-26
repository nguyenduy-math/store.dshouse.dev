// An uploaded Pet Model: plays the animations inside its own .glb file, and follows the same rules
// as the puppy (behaviour.js). Spec v2.0, section 7.4. Works without a page, so tests can run it.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { Behaviour, SPEED, clamp } from './behaviour.js';

export const MAX_BYTES = 3 * 1024 * 1024;
export const REQUIRED = ['stand', 'walk', 'run'];
export const OPTIONAL = ['happy', 'cute', 'sad', 'angry', 'sleep'];
export const DEFAULT_SETTINGS = { size: 1, walkSpeed: SPEED.walk, runSpeed: SPEED.run };
// How long the Pet stands still for a Mood that has no animation, so the bubble can be read.
const STILL_FOR = { happy: 2.7, cute: 3, sad: 5, angry: 3.6 };
const FADE = 0.3;

/** Reads a .glb. Rejects if it is too large, damaged, or needs a decoder we do not have. */
export async function readModel(bytes) {
  if (bytes.byteLength > MAX_BYTES) throw new Error('The model is larger than 3 MB');
  const manager = new THREE.LoadingManager();
  manager.setURLModifier(insideOnly);
  const gltf = await new GLTFLoader(manager).parseAsync(bytes, '');
  // The loader only warns about a picture it could not load, so check for outside ones here.
  try {
    const { images = [], buffers = [] } = gltf.parser.json;
    for (const x of [...images, ...buffers]) if (x.uri) insideOnly(x.uri);
  } catch (e) { disposeModel(gltf); throw e; }
  return gltf;
}
/** Everything must be inside the file: a model may not make a Colleague's browser contact another site. */
export function insideOnly(url) {
  if (/^(blob|data):/.test(url)) return url;
  throw new Error('The model refers to a file outside itself');
}

/** What a file contains, for matching its animations to movements. */
export function describeModel(gltf) {
  let hasSkeleton = false, triangles = 0;
  gltf.scene.traverse((o) => {
    if (o.isSkinnedMesh) hasSkeleton = true;
    if (o.isMesh) triangles += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
  });
  return { hasSkeleton, triangles, animations: gltf.animations.map((c) => ({ name: c.name, seconds: c.duration })) };
}

/** Frees the graphics memory of a model. */
export function disposeModel(gltf) {
  gltf.scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.skeleton) o.skeleton.dispose();
    for (const m of o.material ? [].concat(o.material) : []) {
      for (const v of Object.values(m)) if (v && v.isTexture) { v.dispose(); if (v.image && v.image.close) v.image.close(); }
      m.dispose();
    }
  });
}

// Some walk animations carry the whole body forward. The page moves the Pet itself, so take that
// steady drift out and keep the rest of the movement.
export function withoutDrift(clip) {
  clip = clip.clone();
  for (const track of clip.tracks) {
    if (!track.name.endsWith('.position') || track.times.length < 2) continue;
    const { times, values: v } = track, n = times.length, step = v.length / n, at = step === 9 ? 3 : 0; // 9: a curve, with a slope each side of the value
    if (step !== 3 && step !== 9) continue;
    const from = times[0], span = times[n - 1] - from;
    if (span <= 0) continue;
    for (let a = 0; a < 3; a++) {
      const drift = v[(n - 1) * step + at + a] - v[at + a];
      for (let i = 0; i < n; i++) {
        v[i * step + at + a] -= drift * ((times[i] - from) / span);
        if (step === 9) { v[i * 9 + a] -= drift / span; v[i * 9 + 6 + a] -= drift / span; }
      }
    }
  }
  return clip;
}

// Plays the clips. Standing, walking and running are mixed by speed; a Mood fades in over them.
class ClipActs {
  constructor(root, clips) {
    this.mixer = new THREE.AnimationMixer(root); this.actions = {};
    for (const [name, clip] of Object.entries(clips)) {
      const a = this.mixer.clipAction(clip.clone()); a.play(); // a copy, so one animation can serve two movements a.setEffectiveWeight(0);
      this.actions[name] = { a, seconds: Math.max(clip.duration, 1e-3), t: 0, w: 0, until: Infinity };
    }
    this.current = null; this.phase = 0; this.calm = false; this.posture = null; this.gaze = null;
  }
  play(name) {
    // With reduced motion it only stands or lies down: nobody knows how lively the other animations are.
    const has = this.calm && name !== 'sleep' ? null : this.actions[name];
    // a short Mood animation repeats until it has lasted about two seconds
    const dur = name === 'sleep' ? undefined : has ? Math.min(8, has.seconds * Math.ceil(1.8 / has.seconds)) : STILL_FOR[name];
    if (has) { has.t = 0; has.until = dur ?? Infinity; }
    this.current = { name, has, t: 0, def: { dur } };
  }
  stop() { this.current = null; }
  refresh() { if (this.current && this.current.has && this.calm) this.play(this.current.name); }
  get done() { return !this.current || (this.current.def.dur !== undefined && this.current.t >= this.current.def.dur); }
  get hold() { return this.actions.sleep ? this.actions.sleep.w : 0; } // get up before walking off

  update(dt, speed, walkSpeed, runSpeed) {
    if (this.current) this.current.t += dt;
    let acting = 0;
    for (const name of OPTIONAL) {
      const x = this.actions[name]; if (!x) continue;
      const on = this.current && this.current.has === x;
      x.w = clamp(x.w + ((on ? 1 : -1) * dt) / FADE, 0, 1);
      if (x.w > 0) x.t += dt;
      acting += x.w;
    }
    const { stand, walk, run } = this.actions, left = Math.max(0, 1 - acting), share = 1 / Math.max(1, acting);
    // One step covers the same ground as in the animation at its own speed, so paws do not slide.
    const k = clamp((speed - walkSpeed) / Math.max(1, runSpeed - walkSpeed), 0, 1);
    const moving = clamp(speed / (walkSpeed * 0.5), 0, 1);
    const stride = walkSpeed * walk.seconds * (1 - k) + runSpeed * run.seconds * k;
    this.phase = (this.phase + (dt * speed) / stride) % 1;
    stand.t += dt; walk.t = this.phase * walk.seconds; run.t = this.phase * run.seconds;
    stand.w = left * (1 - moving); walk.w = left * moving * (1 - k); run.w = left * moving * k;
    for (const [name, x] of Object.entries(this.actions)) {
      x.a.time = Math.min(x.t, x.until - 1e-3) % x.seconds; // once over, hold the last pose while it fades
      x.a.setEffectiveWeight(OPTIONAL.includes(name) ? x.w * share : x.w);
    }
    this.mixer.update(0);
  }
}

export class ModelPet extends Behaviour {
  /** `clips` matches movements to the names of animations in the file, such as { stand: 'Idle' }. */
  constructor(gltf, clips = {}, settings = {}, options) {
    const found = {};
    for (const name of [...REQUIRED, ...OPTIONAL]) {
      const clip = clips[name] && THREE.AnimationClip.findByName(gltf.animations, clips[name]);
      if (clip) found[name] = REQUIRED.includes(name) ? withoutDrift(clip) : clip;
      else if (REQUIRED.includes(name)) throw new Error(`The model has no animation for: ${name}`);
    }
    if (!describeModel(gltf).hasSkeleton) throw new Error('The model has no skeleton');
    const root = gltf.scene;
    super(new ClipActs(root, found), options);
    this.gltf = gltf;
    const lights = [];
    root.traverse((o) => {
      if (o.isLight) lights.push(o);
      if (!o.isMesh) return;
      o.frustumCulled = false;
      for (const m of [].concat(o.material)) if ('metalness' in m) m.metalness = 0; // metal looks black without reflections
    });
    for (const l of lights) l.removeFromParent();
    this.holder = new THREE.Group(); this.holder.add(root); this.group.add(this.holder);
    this.acts.update(0, 0, 1, 2);
    // Make it about as big as the puppy, standing on the floor in the middle.
    root.updateMatrixWorld(true);
    root.traverse((o) => { if (o.isSkinnedMesh) o.boundingBox = null; });
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
    const biggest = Math.max(size.y / 60, size.z / 78, size.x / 78);
    if (!(biggest > 0) || !Number.isFinite(biggest)) throw new Error('The model has no visible shape');
    this.fit = 1 / biggest; this.restBox = box;
    const mid = box.getCenter(new THREE.Vector3());
    this.offset = new THREE.Vector3(-mid.x, -box.min.y, -mid.z);
    this.setSettings(settings);
    this.syncGroup();
  }

  /** size: 1 is about as big as the puppy. Speeds: how fast the walk and run animations travel at size 1. */
  setSettings(settings) {
    const s = { ...DEFAULT_SETTINGS, ...settings };
    this.size = clamp(+s.size || 1, 0.3, 2);
    const walk = clamp(+s.walkSpeed || DEFAULT_SETTINGS.walkSpeed, 5, 400), run = clamp(+s.runSpeed || DEFAULT_SETTINGS.runSpeed, walk + 1, 600);
    this.speeds = { walk: walk * this.size, run: run * this.size, trot: ((walk + run) / 2) * this.size };
    const k = this.fit * this.size;
    this.holder.scale.setScalar(k); this.holder.position.copy(this.offset).multiplyScalar(k);
    this.box = this.restBox.clone().translate(this.offset);
    this.box.min.multiplyScalar(k); this.box.max.multiplyScalar(k);
  }

  update(dt) {
    dt = Math.min(dt, 1 / 20);
    if (!this.drive) this.think(dt);
    this.steer(dt);
    this.syncGroup();
    this.acts.update(dt, this.speed, this.speeds.walk, this.speeds.run);
  }

  isTapped(ray) {
    const local = ray.clone().applyMatrix4(this.group.matrixWorld.clone().invert());
    return local.intersectsBox(this.box.clone().expandByScalar(4));
  }
  headTop(out) { return out.set(0, this.box.max.y + 6, this.box.max.z * 0.5).applyMatrix4(this.group.matrixWorld); }
  bodyCenter(out) { return out.set(0, 30, 0).applyMatrix4(this.group.matrixWorld); }
  get shadowSize() { const b = this.box; return [Math.max(20, (b.max.x - b.min.x) * 1.5), Math.max(20, (b.max.z - b.min.z) * 1.2)]; }
  dispose() { this.acts.mixer.stopAllAction(); this.acts.mixer.uncacheRoot(this.gltf.scene); disposeModel(this.gltf); }
}
