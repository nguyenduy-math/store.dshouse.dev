// The living puppy: how it moves its body. What it decides to do is in behaviour.js, and the
// Mood movements are in acts.js. Here: gait with planted feet, body motion, breathing,
// blinking, looking around, ears and tail that lag behind the body.
// Plain Three.js with no DOM, so the same code runs in the page and in test scripts.
import * as THREE from 'three';
import { buildRig, DEFAULT_SHAPE } from './rig.js';
import { ActMixer } from './acts.js';
import { Behaviour, SPEED, clamp, lerp, wrapPi, damp } from './behaviour.js';

const TAU = Math.PI * 2;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const frac = (x) => x - Math.floor(x);
// Shortest way round the phase circle, so blending gait timings never jumps.
const lerpPhase = (a, b, t) => frac(a + wrapHalf(b - a) * t);
const wrapHalf = (d) => d - Math.round(d);

// What it may do when it stops for a moment, by Mood.
const IDLE = { happy: ['sniff', 'sit', 'scratch', 'sniff', 'sit'], sad: ['sad', 'sit'], angry: ['angry', 'sit'] };

// Gait timing: when each foot touches down in the cycle, and the fraction of the
// cycle it stays down. Walk is a 4-beat lateral walk; run is a bounding gallop.
const GAITS = {
  walk: { LH: 0.0, LF: 0.25, RH: 0.5, RF: 0.75, duty: 0.62, liftF: 3.2, liftH: 2.6 },
  run: { LH: 0.0, RH: 0.07, LF: 0.44, RF: 0.52, duty: 0.36, liftF: 7.5, liftH: 5.5 },
};

// A damped spring on one number, for the lag of ears and tail.
class Spring {
  constructor(k, c) { this.k = k; this.c = c; this.x = 0; this.v = 0; }
  step(target, force, dt) {
    const a = this.k * (target - this.x) - this.c * this.v + force;
    this.v += a * dt; this.x += this.v * dt;
    return this.x;
  }
}

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
const _e = new THREE.Euler(0, 0, 0, 'YXZ');
const UP = new THREE.Vector3(0, 1, 0);

function rotateWorld(bone, qWorld) {
  bone.parent.getWorldQuaternion(_q2);
  _q3.copy(_q2).invert().multiply(qWorld).multiply(_q2);
  bone.quaternion.premultiply(_q3);
}
function setEuler(bone, x, y, z) { _e.set(x, y, z); bone.quaternion.setFromEuler(_e); }

export class Puppy extends Behaviour {
  constructor(src, material, options) {
    super(new ActMixer(), options);
    this.src = src; this.material = material;
    this.phase = 0; this.time = 0; this.gaitBlend = 0;
    this.look = { yaw: 0, pitch: 0, tilt: 0, tYaw: 0, tPitch: 0, tTilt: 0, next: 0 };
    this.blink = { t: 0, next: 1.5, dur: 0.14, second: false };
    this.energy = 0; this.breath = 0;
    this.wag = { phase: 0, amp: 0.35, freq: 2.2 };
    this.springs = {
      earFlap: new Spring(140, 7), earSwing: new Spring(120, 7),
      tailYaw: new Spring(60, 6), tailPitch: new Spring(70, 7),
    };
    this.prevChest = null; this.chestVel = new THREE.Vector3(); this.acc = new THREE.Vector3();
    this.prevYawRate = 0; this.yawAcc = 0;
    this.setShape(DEFAULT_SHAPE);
  }

  // (Re)build the skeleton for a new shape, keeping where the puppy is and what it is doing.
  setShape(shape) {
    if (this.rig) { this.group.remove(this.rig.mesh); this.rig.mesh.geometry.dispose(); this.rig.mesh.skeleton.dispose(); }
    const rig = buildRig(this.src, shape, this.material);
    this.rig = rig; this.b = rig.bones; this.group.add(rig.mesh);
    rig.mesh.castShadow = false;
    const j = rig.joint, g = rig.groundY;
    // ankle (paw joint) rest positions relative to the ground
    const ankle = (n) => new THREE.Vector3(j[n].x, j[n].y - g, j[n].z);
    const legLen = (u, l, p) => j[u].distanceTo(j[l]) + j[l].distanceTo(j[p]);
    const old = this.feet;
    this.feet = ['LF', 'RF', 'LH', 'RH'].map((name, i) => {
      const side = name[0], front = name[1] === 'F', pre = front ? 'front' : 'hind';
      const rest = ankle(pre + 'Paw' + side);
      const f = {
        name, side, front, rest, ankleH: rest.y,
        upper: this.b[pre + 'Upper' + side], lower: this.b[pre + 'Lower' + side], paw: this.b[pre + 'Paw' + side],
        len: legLen(pre + 'Upper' + side, pre + 'Lower' + side, pre + 'Paw' + side),
        hipH: j[pre + 'Upper' + side].y - g, hipXZ: new THREE.Vector3(j[pre + 'Upper' + side].x, 0, j[pre + 'Upper' + side].z),
        swing: false, s: 0, reach: 0, from: new THREE.Vector3(), ground: new THREE.Vector3(), lam: 0, lift: 0,
      };
      if (old) { f.swing = old[i].swing; f.s = old[i].s; f.from.copy(old[i].from); f.ground.copy(old[i].ground); f.lam = old[i].lam; }
      return f;
    });
    // shoulder/hip height above the ankle at rest, to work out how far a leg can reach
    for (const f of this.feet) f.drop = f.hipH - f.ankleH;
    this.span = j.frontUpperL.z - j.hindUpperL.z;
    if (!old) this.placeFeet();
  }

  placeFeet() {
    this.syncGroup();
    for (const f of this.feet) { this.neutral(f, 0, f.ground); f.swing = false; }
  }

  // Where a foot would rest under the body `ahead` seconds from now (on the ground).
  neutral(f, ahead, out) {
    const yaw = this.yaw + this.yawRate * ahead;
    const midYaw = this.yaw + this.yawRate * ahead * 0.5;
    const dist = this.speed * ahead;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    out.set(this.pos.x + Math.sin(midYaw) * dist + f.rest.x * c + f.rest.z * s, 0,
      this.pos.z + Math.cos(midYaw) * dist - f.rest.x * s + f.rest.z * c);
    return out;
  }

  // Is this ray (from a tap) on the Pet? Generous, because fingers are not precise.
  isTapped(ray) {
    const chest = this.b.neck.getWorldPosition(new THREE.Vector3()), hips = this.b.hips.getWorldPosition(new THREE.Vector3());
    const head = this.b.head.getWorldPosition(new THREE.Vector3()), nose = this.b.head.localToWorld(new THREE.Vector3(0, 6, 14));
    return ray.distanceSqToSegment(hips, chest) < 15 * 15 || ray.distanceSqToSegment(head, nose) < 15 * 15;
  }

  headTop(out) { this.b.head.getWorldPosition(out); out.y += 26; return out; }
  get shadowSize() { return [62, 96]; }
  idles() { return IDLE[this.mood] || IDLE.happy; }
  dispose() { this.rig.mesh.geometry.dispose(); this.rig.mesh.skeleton.dispose(); }

  // ---- gait ------------------------------------------------------------------
  gaitParams() {
    const g = this.gaitBlend, W = GAITS.walk, Rn = GAITS.run;
    const p = { duty: lerp(W.duty, Rn.duty, g), liftF: lerp(W.liftF, Rn.liftF, g), liftH: lerp(W.liftH, Rn.liftH, g) };
    for (const n of ['LF', 'RF', 'LH', 'RH']) p[n] = lerpPhase(W[n], Rn[n], g);
    // steps get longer with speed, but never longer than the legs allow
    p.crouch = lerp(2.4, 4.6, g);
    // how far a planted paw can travel under a crouched body before the leg is straight
    this.maxStance = Math.min(...this.feet.map((f) => 2 * Math.sqrt(Math.max(1, (0.96 * f.len) ** 2 - (f.drop - p.crouch) ** 2)))) * 0.88;
    const turnSpeed = Math.abs(this.yawRate) * 30;
    const v = Math.max(this.speed, turnSpeed);
    let f = 1.45 + v * 0.0095;
    f = Math.max(f, (v * p.duty) / this.maxStance);
    p.freq = f; p.moving = this.speed > 1.5 || Math.abs(this.yawRate) > 0.25;
    return p;
  }

  stepFeet(dt) {
    this.gaitBlend = damp(this.gaitBlend, smooth(SPEED.walk * 1.35, SPEED.trot * 1.25, this.speed), 4, dt);
    const gp = this.gaitParams();
    this.gp = gp;
    const prevPhase = this.phase;
    if (gp.moving) this.phase = frac(this.phase + gp.freq * dt);
    const swingRate = gp.freq / (1 - gp.duty);
    let frontSwinging = 0, hindSwinging = 0;
    for (const f of this.feet) if (f.swing) f.front ? frontSwinging++ : hindSwinging++;
    for (const f of this.feet) {
      const lam = frac(this.phase - gp[f.name]);
      const lamPrev = frac(prevPhase - gp[f.name]);
      const err = this.neutral(f, 0, _v1).distanceTo(f.ground);
      if (!f.swing) {
        let lift = false;
        if (gp.moving && this.phase !== prevPhase) {
          // lift when this foot's part of the cycle reaches the end of its stance
          const crossed = lamPrev < gp.duty && lam >= gp.duty && lam - lamPrev < 0.5;
          lift = crossed && err > 1.0;
        } else if (!gp.moving && err > 3.5) {
          // standing still: tidy up one foot at a time
          const busy = f.front ? frontSwinging : hindSwinging;
          lift = busy === 0;
        }
        // never let a planted foot be dragged: lift it before the leg runs out of reach
        if (err > this.maxStance * 0.75 || f.reach > 1.0) lift = true;
        if (lift) {
          f.swing = true; f.s = 0; f.from.copy(f.ground);
          f.rate = gp.moving ? swingRate : 3.2;
          if (f.front) frontSwinging++; else hindSwinging++;
        }
      }
      if (f.swing) {
        f.rate = gp.moving ? swingRate : Math.max(f.rate, 3.2);
        f.s = Math.min(1, f.s + dt * f.rate);
        // aim for a spot that will be under the body in the middle of the next stance
        const remaining = (1 - f.s) / f.rate;
        const stanceT = gp.moving ? gp.duty / gp.freq : 0;
        this.neutral(f, remaining + stanceT * 0.5, _v2);
        const h = f.s * f.s * (3 - 2 * f.s);
        f.ground.lerpVectors(f.from, _v2, h);
        const stepLen = f.from.distanceTo(_v2);
        const lift = (f.front ? gp.liftF : gp.liftH) * clamp(stepLen / 12, 0.35, 1);
        f.lift = lift * Math.pow(Math.sin(Math.PI * f.s), 0.9);
        if (f.s >= 1) { f.swing = false; f.lift = 0; f.ground.copy(_v2); }
      }
      f.lam = lam;
    }
  }

  // ---- pose ------------------------------------------------------------------
  pose(dt) {
    const b = this.b, g = this.gaitBlend, gp = this.gp, ph = this.phase;
    const act = this.acts.update(dt);
    const cosY = Math.cos(this.yaw), sinY = Math.sin(this.yaw);
    for (const f of this.feet) { const o = act.feet[f.name]; f.actX = o.x * cosY + o.z * sinY; f.actZ = -o.x * sinY + o.z * cosY; f.actY = o.y + act.hop; f.actLift = o.y; }
    const sp = clamp(this.speed / SPEED.run, 0, 1);
    const moving = clamp(this.speed / 25, 0, 1);
    const walkAmt = moving * (1 - g), runAmt = g * moving;

    // Body height, worked out separately for the front (shoulders) and the back (hips):
    // a crouch, plus the gait's bounce, but never higher than the planted legs can reach.
    // The difference between front and back gives the body's pitch.
    const crouch = gp.crouch * Math.max(moving, 0.6);
    const breath = this.breathe(dt);
    if (!this.off) this.off = { F: -crouch, H: -crouch };
    for (const pair of ['F', 'H']) {
      const feet = this.feet.filter((f) => f.front === (pair === 'F'));
      let bRun = 0, bWalk = 0;
      for (const f of feet) {
        bRun -= Math.cos(TAU * (f.lam - gp.duty / 2)) / 2;
        bWalk += Math.cos(2 * TAU * (f.lam - gp.duty / 2)) / 2;
      }
      let want = -crouch - (pair === 'F' ? act.downF : act.downH) + runAmt * (pair === 'F' ? 2.6 : 2.0) * bRun + walkAmt * 0.45 * bWalk;
      let limit = Infinity;
      for (const f of feet) {
        if ((f.swing && f.s < 0.85) || f.actLift > 0.5) continue;
        const hx = this.group.localToWorld(_v1.set(f.hipXZ.x, 0, f.hipXZ.z));
        const horiz = Math.hypot(hx.x - f.ground.x - f.actX, hx.z - f.ground.z - f.actZ);
        limit = Math.min(limit, Math.sqrt(Math.max(0, (0.975 * f.len) ** 2 - horiz * horiz)) - f.drop);
      }
      const cur = this.off[pair];
      let v = damp(cur, want, want < cur ? 30 : 12, dt);
      this.off[pair] = Math.min(v, limit);
    }
    const span = this.span;
    const pitch = Math.atan2(this.off.H - this.off.F, span) + walkAmt * 0.02 * Math.sin(TAU * 2 * ph);
    b.hips.position.copy(b.hips.userData.rest);
    b.hips.position.y += this.off.H + act.hop;
    b.hips.position.x += walkAmt * 0.5 * Math.sin(TAU * ph);

    // gallop: the spine folds as the hind legs swing forward and stretches as they push
    const flex = runAmt * 0.12 * Math.cos(TAU * (ph - 0.9));
    // turning: lean in and bend the spine along the curve
    const bend = clamp(this.yawRate * 0.11, -0.3, 0.3);
    const lean = clamp(-this.yawRate * this.speed * 0.0016, -0.22, 0.22);
    const sway = walkAmt * 0.05 * Math.sin(TAU * ph);
    setEuler(b.hips, pitch - flex, -bend * 0.5 + sway + act.yaw, lean + act.roll);
    setEuler(b.spine, flex, bend * 0.35, 0);
    setEuler(b.chest, flex * 0.5 - breath * 0.6, bend * 0.4 - sway * 0.8, -lean * 0.3);
    const cs = 1 + breath; b.chest.scale.set(cs, cs, 1);
    for (const c of b.chest.children) c.scale.set(1 / cs, 1 / cs, 1);

    // head: look around, and stay steady while the body pitches
    this.lookAround(dt);
    const L = this.look;
    const bodyPitch = pitch + flex * 0.5;
    setEuler(b.neck, -bodyPitch * 0.5 + L.pitch * 0.4 + 0.12 + 0.1 * runAmt + act.neck, (L.yaw + act.headYaw) * 0.4 + bend * 0.4, (L.tilt + act.tilt) * 0.3);
    setEuler(b.head, -bodyPitch * 0.45 + L.pitch * 0.6 + 0.18 + 0.12 * runAmt + act.head, (L.yaw + act.headYaw) * 0.6, (L.tilt + act.tilt) * 0.7);

    // blinking
    const bl = Math.max(this.blinkAmount(dt), clamp(act.close, 0, 1));
    for (const e of [b.eyeL, b.eyeR]) { e.scale.set(1, lerp(1, 0.12, bl), 1); e.userData.shine.visible = bl < 0.7; }

    this.group.updateMatrixWorld(true);
    this.solveLegs();
    this.secondary(dt);
  }

  breathe(dt) {
    // panting after running, calm breathing otherwise
    this.energy = clamp(this.energy + (this.speed > SPEED.trot ? dt * 0.25 : -dt * 0.06), 0, 1);
    const rate = Math.max(0.2, lerp(0.45, 2.6, this.energy) + this.acts.out.breathHz), amp = lerp(0.012, 0.024, this.energy) + this.acts.out.breath;
    this.breath += dt * rate;
    return amp * (0.5 + 0.5 * Math.sin(TAU * this.breath));
  }

  blinkAmount(dt) {
    const B = this.blink; B.t += dt;
    if (B.t > B.next) {
      const k = (B.t - B.next) / B.dur;
      if (k >= 1) {
        B.t = 0;
        if (!B.second && this.rand() < 0.2) { B.second = true; B.next = 0.1; }
        else { B.second = false; B.next = lerp(1.8, 5, this.rand()); }
        return 0;
      }
      return Math.sin(Math.PI * k);
    }
    return 0;
  }

  lookAround(dt) {
    const L = this.look; L.next -= dt;
    const gaze = this.acts.gaze;
    if (gaze) {
      const a = wrapPi(this.viewerYaw() - this.yaw);
      if (gaze === 'viewer') { L.tYaw = clamp(a, -1, 1); L.tPitch = -0.18; }
      else if (gaze === 'away') { L.tYaw = a > 0 ? -0.85 : 0.85; L.tPitch = -0.1; }
      else { L.tYaw = 0; L.tPitch = 0; }
      L.tTilt = 0; L.next = 0.4;
    } else if (this.glance) {
      L.tYaw = clamp(wrapPi(Math.atan2(this.glance.x - this.pos.x, this.glance.z - this.pos.z) - this.yaw), -1, 1); L.tPitch = 0.12; L.tTilt = 0;
    } else if (this.target && this.mode !== 'pause') {
      // look where it is going
      const a = wrapPi(Math.atan2(this.target.x - this.pos.x, this.target.z - this.pos.z) - this.yaw);
      L.tYaw = clamp(a * 0.8, -0.7, 0.7); L.tPitch = 0.12; L.tTilt = 0;
    } else if (L.next <= 0) {
      const r = this.rand();
      L.tYaw = r < 0.25 ? 0 : lerp(-0.9, 0.9, this.rand());
      L.tPitch = lerp(-0.25, 0.3, this.rand());
      L.tTilt = this.rand() < 0.3 ? lerp(-0.35, 0.35, this.rand()) : 0;
      L.next = lerp(0.7, 2.2, this.rand());
    }
    L.yaw = damp(L.yaw, L.tYaw, 5, dt); L.pitch = damp(L.pitch, L.tPitch, 5, dt); L.tilt = damp(L.tilt, L.tTilt, 4, dt);
  }

  solveLegs() {
    const back = _v4.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    for (const f of this.feet) {
      f.upper.quaternion.identity(); f.lower.quaternion.identity(); f.paw.quaternion.identity();
      f.upper.updateMatrixWorld(true);
      const target = _v3.copy(f.ground); target.x += f.actX; target.z += f.actZ; target.y = f.ankleH + f.lift + f.actY;
      f.reach = f.upper.getWorldPosition(_v2).distanceTo(target) / f.len;
      twoBoneIK(f.upper, f.lower, f.paw, target, back);
      // paw: flat on the ground when planted, curled while swinging
      let curl = 0;
      if (f.swing) curl = Math.sin(Math.PI * Math.min(1, f.s * 1.15)) * (f.front ? 1.25 : 0.35) * clamp(f.lift / 3, 0.3, 1);
      curl += (f.front ? 0.9 : 0.5) * clamp(f.actLift / 7, 0, 1);
      _q1.setFromAxisAngle(UP, this.yaw);
      _q2.setFromAxisAngle(_v1.set(1, 0, 0), curl);
      _q1.multiply(_q2);
      f.paw.parent.getWorldQuaternion(_q2);
      f.paw.quaternion.copy(_q2.invert().multiply(_q1));
    }
  }

  secondary(dt) {
    const b = this.b;
    // body acceleration in the puppy's own frame drives the ears and tail
    const p = b.chest.getWorldPosition(_v1);
    if (this.prevChest && dt > 0) {
      const vel = _v2.subVectors(p, this.prevChest).divideScalar(dt);
      const acc = _v3.subVectors(vel, this.chestVel).divideScalar(dt);
      this.chestVel.copy(vel);
      acc.applyAxisAngle(UP, -this.yaw);
      this.acc.x = damp(this.acc.x, clamp(acc.x, -900, 900), 25, dt);
      this.acc.y = damp(this.acc.y, clamp(acc.y, -900, 900), 25, dt);
      this.acc.z = damp(this.acc.z, clamp(acc.z, -900, 900), 25, dt);
      this.yawAcc = damp(this.yawAcc, (this.yawRate - this.prevYawRate) / dt, 20, dt);
    } else this.prevChest = new THREE.Vector3();
    this.prevChest.copy(p); this.prevYawRate = this.yawRate;
    const A = this.acc, S = this.springs, runAmt = this.gaitBlend * clamp(this.speed / 25, 0, 1);

    // ears: floppy, swing back when running and bounce with each stride
    const flap = S.earFlap.step(0.08 * runAmt, -A.y * 0.55 + Math.abs(A.x) * 0.2, dt);
    const swing = S.earSwing.step(0.2 * runAmt, A.z * 0.35, dt);
    const act = this.acts.out, fl = clamp(flap, -0.5, 0.9) + act.earOut, sw = clamp(swing, -0.6, 1.1) + act.earBack;
    setEuler(b.earL, sw, 0, fl + 0.04 * this.look.tilt);
    setEuler(b.earR, sw, 0, -fl + 0.04 * this.look.tilt);

    // tail: raised and wagging; it trails behind turns and bounces
    const W = this.wag, moving = clamp(this.speed / 25, 0, 1);
    const wagAmp = Math.max(0, lerp(0.42, 0.22, moving) * (1 - 0.6 * runAmt) + act.wag) * (this.calm ? 0.5 : 1);
    const wagFreq = Math.max(0.3, lerp(2.6, 1.8, moving) + act.wagHz) * (this.calm ? 0.45 : 1);
    W.amp = damp(W.amp, wagAmp, 3, dt); W.freq = damp(W.freq, wagFreq, 3, dt);
    W.phase += dt * W.freq;
    const lift = lerp(1.05, 1.35, runAmt) + 0.1 * moving + act.tailUp;
    const tYaw = clamp(S.tailYaw.step(0, -this.yawAcc * 0.9 - A.x * 0.25, dt), -0.8, 0.8);
    const tPitch = clamp(S.tailPitch.step(0, -A.y * 0.18 + A.z * 0.08, dt), -0.45, 0.45);
    const tails = [b.tail0, b.tail1, b.tail2, b.tail3];
    tails.forEach((t, i) => {
      const w = W.amp * Math.sin(TAU * W.phase - i * 0.7) * (0.6 + i * 0.25);
      const x = (i === 0 ? lift * 0.75 : lift * 0.12 - 0.08 * i) + tPitch * (0.3 + 0.25 * i);
      setEuler(t, x, w + tYaw * (0.25 + 0.2 * i) + act.tailSide, 0);
    });
  }

  update(dt) {
    dt = Math.min(dt, 1 / 20);
    this.time += dt;
    if (!this.drive) this.think(dt);
    this.steer(dt);
    this.syncGroup();
    this.stepFeet(dt);
    this.pose(dt);
  }

  // where the body is, for the shadow
  bodyCenter(out) { return this.b.spine.getWorldPosition(out); }
}

function twoBoneIK(upper, lower, end, target, pole) {
  const A = upper.getWorldPosition(new THREE.Vector3());
  const B = lower.getWorldPosition(new THREE.Vector3());
  const C = end.getWorldPosition(new THREE.Vector3());
  const a = A.distanceTo(B), b = B.distanceTo(C);
  const toT = new THREE.Vector3().subVectors(target, A);
  const d = clamp(toT.length(), Math.abs(a - b) + 0.01, a + b - 0.01);
  const dir = toT.normalize();
  const cosA = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
  const bendDir = new THREE.Vector3().copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
  const Bt = new THREE.Vector3().copy(A).addScaledVector(dir, a * cosA).addScaledVector(bendDir, a * Math.sqrt(1 - cosA * cosA));
  _q1.setFromUnitVectors(_v1.subVectors(B, A).normalize(), _v2.subVectors(Bt, A).normalize());
  rotateWorld(upper, _q1);
  upper.updateMatrixWorld(true);
  const B2 = lower.getWorldPosition(new THREE.Vector3()), C2 = end.getWorldPosition(new THREE.Vector3());
  const Tc = new THREE.Vector3().copy(A).addScaledVector(dir, d);
  _q1.setFromUnitVectors(_v1.subVectors(C2, B2).normalize(), _v2.subVectors(Tc, B2).normalize());
  rotateWorld(lower, _q1);
  lower.updateMatrixWorld(true);
}
