// What every Pet does, whatever it looks like: Moods, taps, sleeping, roaming and steering
// (spec v2.0, sections 4.3, 5 and 6). The puppy and uploaded models build on this.
// A subclass supplies `acts`, which plays movements: play(name), stop(), done, current.def.dur, hold.
import * as THREE from 'three';

const TAU = Math.PI * 2;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// Exponential smoothing that behaves the same at any frame rate.
export const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));

// Speeds are in model units per second (the puppy is about 78 long, 60 tall).
export const SPEED = { walk: 48, trot: 110, run: 175 };
export const SLEEP_AFTER = 30; // seconds without a tap

export class Behaviour {
  constructor(acts, { floorRadius = 260, random = Math.random } = {}) {
    this.acts = acts; this.R = floorRadius; this.rand = random; this.speeds = { ...SPEED };
    this.group = new THREE.Group();
    this.pos = new THREE.Vector3(); this.yaw = 0; this.speed = 0; this.yawRate = 0;
    this.mode = 'pause'; this.modeTime = 0; this.pauseFor = 1.5; this.target = null; this.maxSpeed = SPEED.walk;
    this.drive = null; // test hook: {speed, yawRate} bypasses the behaviour
    this.mood = 'happy'; this.onMood = null; // onMood(mood): called whenever the Mood changes
    this.reactions = []; this.reacting = false; this.arriving = false; this.queued = null;
    this.sinceTap = 0; this.faceYaw = null;
    this.calm = false; this.glance = null; this.glanceFor = 0;
    this.viewer = new THREE.Vector3(0, 0, 500); // where the person looking is, for eye contact
  }

  syncGroup() {
    this.group.position.set(this.pos.x, 0, this.pos.z);
    this.group.rotation.set(0, this.yaw, 0);
    this.group.updateMatrixWorld(true);
  }

  // Modes: pause, roam, goto (a floor tap), react (a Mood movement), sleep, wake.
  setMood(mood) {
    if (this.mood === mood) return;
    this.mood = mood; if (this.onMood) this.onMood(mood);
  }

  // The page opened: show the Mood the Colleague finds the Pet in.
  arrive(mood) { this.setMood(mood); this.sinceTap = 0; this.queued = null; this.react([mood]); this.arriving = true; }

  // A tap on the floor. A reaction finishes first, then the most recent spot counts.
  goTo(point) {
    this.sinceTap = 0;
    if (this.calm) { this.glance = point.clone(); this.glanceFor = 2.5; if (this.mode === 'sleep') this.wake(null); return; }
    const p = point.clone(); p.y = 0;
    const lim = this.R - 30; if (p.length() > lim) p.setLength(lim);
    if (this.mode === 'react' || this.mode === 'wake') { this.queued = { floor: p }; return; }
    if (this.mode === 'sleep') { this.wake({ floor: p }); return; }
    this.runTo(p);
  }

  // A tap on the Pet: cute, then happy. It never restarts a reaction. A tap while the Pet is still
  // showing its arrival Mood is remembered, so comforting a sad Pet straight away works.
  tapPet() {
    this.sinceTap = 0;
    if (this.mode === 'react') { if (this.arriving) this.queued = { pet: true }; return; }
    if (this.mode === 'wake') { this.queued = { pet: true }; return; }
    if (this.mode === 'sleep') { this.wake({ pet: true }); return; }
    const upset = this.mood === 'sad' || this.mood === 'angry';
    this.arriving = false; this.setMood('cute');
    this.react(upset ? ['cute', 'happy'] : ['cute']);
  }

  // Reduced motion: stay in place. A tap on the floor only makes the Pet look that way.
  setCalm(on) {
    this.calm = this.acts.calm = on;
    if (this.mode === 'react' || this.mode === 'sleep') this.acts.refresh();
    if (!on) { this.glance = null; return; }
    if (this.queued && this.queued.floor) this.queued = null;
    if (this.target || this.mode === 'pause') { this.acts.stop(); this.pause(1); }
  }

  setMode(mode) { this.mode = mode; this.modeTime = 0; }
  runTo(p) {
    this.acts.stop(); this.target = p; this.setMode('goto');
    this.maxSpeed = this.speeds.run * (this.mood === 'sad' ? 0.55 : 1);
  }
  react(acts) { this.acts.stop(); this.target = null; this.reactions = acts.slice(); this.setMode('react'); this.reacting = false; }
  wake(next) { this.acts.stop(); this.queued = next; this.setMode('wake'); }
  pause(seconds) { this.target = null; this.faceYaw = null; this.setMode('pause'); this.pauseFor = seconds; }

  think(dt) {
    this.modeTime += dt; this.sinceTap += dt;
    this.acts.posture = this.mood;
    if (this.glance && (this.glanceFor -= dt) <= 0) this.glance = null;
    const stopped = this.speed < 6;
    if ((this.mode === 'pause' || this.mode === 'roam') && this.sinceTap > SLEEP_AFTER) {
      this.acts.stop(); this.target = null; this.faceYaw = null; this.setMode('sleep');
    }
    if (this.mode === 'sleep') {
      if (!this.acts.current && stopped) this.acts.play('sleep');
    } else if (this.mode === 'wake') {
      if (this.modeTime > 0.7) {
        const q = this.queued; this.queued = null;
        this.pause(1);
        if (q && q.floor) this.runTo(q.floor); else if (q && q.pet) this.tapPet();
      }
    } else if (this.mode === 'react') {
      if (!this.reacting) {
        // stop, and turn far enough round for the reaction to be seen
        if (!stopped) return;
        if (this.calm) this.faceYaw = this.yaw; // with reduced motion it does not turn round either
        const a = wrapPi(this.viewerYaw() - this.yaw), side = a > 0 ? 1 : -1;
        if (this.faceYaw === null) this.faceYaw = Math.abs(a) > 0.95 ? wrapPi(this.viewerYaw() - side * 0.6) : this.yaw;
        if (Math.abs(wrapPi(this.faceYaw - this.yaw)) > 0.12 && this.modeTime < 3) return;
        this.reacting = true; this.faceYaw = null; this.acts.play(this.reactions.shift());
      } else if (this.acts.done) {
        if (this.reactions.length) { this.acts.play(this.reactions.shift()); if (this.acts.current.name === 'happy') this.setMood('happy'); return; }
        if (this.mood === 'cute') this.setMood('happy');
        this.acts.stop();
        const q = this.queued; this.queued = null;
        this.pause(lerp(0.8, 1.6, this.rand()));
        if (q && q.floor) this.runTo(q.floor); else if (q && q.pet) this.tapPet();
      }
    } else if (this.mode === 'pause') {
      if (this.modeTime > this.pauseFor && !this.calm) { this.acts.stop(); this.roam(); }
    } else if (this.target) {
      const d = Math.hypot(this.target.x - this.pos.x, this.target.z - this.pos.z);
      if ((d < 5 && this.speed < 25) || (this.mode === 'roam' && this.modeTime > 14)) this.rest();
    }
  }

  idles() { return []; } // names of small idle movements for the present Mood

  // Arrived somewhere: look around, or do something small.
  rest() {
    this.pause(lerp(1, 3, this.rand()));
    const options = this.idles();
    if (options.length && this.rand() < 0.45) {
      this.acts.play(options[Math.floor(this.rand() * options.length)]);
      this.pauseFor = this.acts.current.def.dur + 0.3;
    }
  }

  // Pick a spot a fair way off, mostly walking, sometimes running.
  roam() {
    let p;
    for (let i = 0; i < 20; i++) {
      const a = this.rand() * TAU, r = Math.sqrt(this.rand()) * (this.R - 35);
      p = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      if (p.distanceTo(this.pos) > this.R * 0.6) break;
    }
    const r = this.rand();
    this.maxSpeed = r < 0.6 ? this.speeds.walk * lerp(0.8, 1.15, this.rand()) : r < 0.85 ? this.speeds.trot : this.speeds.run * 0.9;
    if (this.mood === 'sad') this.maxSpeed = this.speeds.walk * 0.7;
    if (this.mood === 'angry') this.maxSpeed = this.speeds.walk * 1.2;
    this.target = p; this.setMode('roam');
  }

  viewerYaw() { return Math.atan2(this.viewer.x - this.pos.x, this.viewer.z - this.pos.z); }

  steer(dt) {
    let desiredSpeed = 0, yawRateT = 0;
    if (this.drive) { desiredSpeed = this.drive.speed; yawRateT = this.drive.yawRate || 0; }
    else if (this.target) {
      const dx = this.target.x - this.pos.x, dz = this.target.z - this.pos.z;
      const dist = Math.hypot(dx, dz);
      const err = wrapPi(Math.atan2(dx, dz) - this.yaw);
      const maxTurn = lerp(3.4, 2.1, clamp(this.speed / this.speeds.run, 0, 1));
      yawRateT = clamp(err * 3.2, -maxTurn, maxTurn);
      // slow down to turn when the target is off to the side or behind: this makes curves
      const align = Math.pow((Math.cos(err) + 1) / 2, 2);
      desiredSpeed = this.maxSpeed * lerp(0.22, 1, align);
      desiredSpeed = Math.min(desiredSpeed, Math.sqrt(2 * 170 * Math.max(0, dist - 3)));
      // Never go faster than the turning circle that still reaches the target. Without this
      // the puppy orbits a target close beside or behind it and never arrives.
      const off = Math.min(Math.abs(err), Math.PI / 2);
      if (off > 0.05) desiredSpeed = Math.min(desiredSpeed, (0.8 * maxTurn * dist) / (2 * Math.sin(off)));
      if (dist < 4) yawRateT = 0;
    } else if (this.faceYaw !== null) yawRateT = clamp(wrapPi(this.faceYaw - this.yaw) * 4, -3.2, 3.2);
    // get up before walking off
    if (this.acts.hold > 0.25) { desiredSpeed = 0; yawRateT = 0; }
    this.yawRate = damp(this.yawRate, yawRateT, 7, dt);
    const accel = 170, decel = 240;
    this.speed += clamp(desiredSpeed - this.speed, -decel * dt, accel * dt);
    this.yaw = wrapPi(this.yaw + this.yawRate * dt);
    this.pos.x += Math.sin(this.yaw) * this.speed * dt;
    this.pos.z += Math.cos(this.yaw) * this.speed * dt;
    if (!this.drive) { const r = Math.hypot(this.pos.x, this.pos.z), lim = this.R - 25; if (r > lim) { this.pos.x *= lim / r; this.pos.z *= lim / r; } }
  }
}
