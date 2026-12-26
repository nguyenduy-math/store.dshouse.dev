// The Mood movements and small idle extras, each a function of time.
// An act returns offsets that are added on top of standing and breathing, so any act can
// fade into any other. Lengths are in model units, angles in radians.
//
//   downF, downH   lower the shoulders / hips            hop      lift the body and all paws
//   neck, head     pitch (+ is down)                     tilt     tilt the head sideways
//   yaw, roll      twist / rock the body                 headYaw  turn the head
//   earBack, earOut, tailUp, tailSide                    wag, wagHz  add to the tail wag
//   close          eyelids, 0 open to 1 shut             breath, breathHz  add to breathing
//   feet           { LF: {x, y, z}, ... } paw offsets in the puppy's own frame
//   gaze           'viewer' | 'away' | 'ahead' where the head points
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const pulse = (a, b, c, d, x) => smooth(a, b, x) * (1 - smooth(c, d, x)); // up from a to b, down from c to d

// `dur` seconds, or loops for ever when missing. `hold`: must finish getting up before walking.
export const ACTS = {
  // a play bow, then three bounces
  happy: { dur: 2.7, fade: 0.18, fn(t) {
    const bow = pulse(0, 0.25, 0.55, 0.75, t);
    const HOP = 0.52, h = (t - 0.8) / HOP;
    let hop = 0, squash = 0;
    if (h >= 0 && h < 3) { const u = h % 1; hop = 9 * 4 * u * (1 - u) * (1 - 0.18 * Math.floor(h)); squash = 3.2 * (Math.exp(-u * 9) + Math.exp(-(1 - u) * 14)); }
    else if (h >= 3) squash = 3.2 * Math.exp(-(h - 3) * 5);
    return {
      downF: bow * 9 + squash, downH: -bow * 1.5 + squash, hop,
      neck: -bow * 0.25, head: -0.1 - bow * 0.15, tailUp: 0.25, wag: 0.4, wagHz: 2.6,
      yaw: bow * 0.08 * Math.sin(TAU * 3 * t), earOut: hop * 0.03, gaze: 'viewer',
      feet: { LF: { z: bow * 5 }, RF: { z: bow * 5 } },
    };
  } },

  // head tilts one way, then the other, with one paw lifted
  cute: { dur: 3, fade: 0.25, fn(t) {
    const a = pulse(0, 0.35, 1.3, 1.65, t), b = pulse(1.35, 1.7, 2.7, 3, t);
    const paw = pulse(0.1, 0.5, 2.5, 2.9, t);
    return {
      tilt: 0.48 * a - 0.48 * b, neck: -0.1, head: -0.1, wag: 0.1, wagHz: 0.6, tailUp: 0.1,
      downF: 0.8 * paw, roll: -0.05 * paw, gaze: 'viewer',
      feet: { LF: { y: paw * (12.5 + 1.5 * Math.sin(TAU * 1.6 * t)), z: paw * 9 } },
    };
  } },

  // everything hangs; now and then it looks up at you
  sad: { dur: 5, fade: 0.6, fn(t) {
    const up = pulse(1.9, 2.6, 3.6, 4.3, t);
    return {
      downF: 3.2, downH: 2.2, neck: 0.42 - 0.42 * up, head: 0.5 - 0.62 * up, tilt: 0.16 * up,
      earBack: -0.08, earOut: -0.06, tailUp: -1.35, wag: -0.36 + 0.1 * up, wagHz: -1.4,
      close: 0.28 * (1 - up), breath: 0.012, breathHz: -0.15, gaze: up > 0.05 ? 'viewer' : 'ahead',
    };
  } },

  // four stomps, a shake, then "hmph": nose up and head turned away
  angry: { dur: 3.6, fade: 0.2, fn(t) {
    const STEP = 0.36, k = Math.floor(t / STEP), u = (t % STEP) / STEP, feet = {};
    let thud = 0;
    if (k < 4) {
      const lift = u < 0.6 ? Math.sin((Math.PI * u) / 0.6 * 0.5) : Math.max(0, 1 - (u - 0.6) / 0.14);
      feet[k % 2 ? 'RF' : 'LF'] = { y: 8.5 * lift, z: 3 * lift };
      thud = u > 0.7 ? 1.8 * Math.exp(-(u - 0.74) * 12) : 0;
    }
    const stomping = 1 - smooth(1.4, 1.6, t), shake = pulse(1.5, 1.6, 2, 2.15, t), hmph = smooth(2.15, 2.45, t);
    return {
      downF: 2 * stomping + thud, downH: 0.6, feet,
      neck: 0.1 * stomping - 0.2 * hmph, head: 0.22 * stomping - 0.25 * hmph,
      headYaw: shake * 0.35 * Math.sin(TAU * 6 * t), roll: shake * 0.09 * Math.sin(TAU * 6 * t + 1),
      earBack: 0.45, earOut: 0.2 + shake * 0.3, tailUp: 0.35, wag: -0.36, wagHz: 0,
      close: 0.42 * stomping + 0.75 * hmph, gaze: hmph > 0.05 ? 'away' : 'viewer',
    };
  } },

  // lying down, chin near its paws
  sleep: { fade: 1.1, hold: 1, fn(t) {
    const twitch = pulse(5, 5.05, 5.1, 5.25, t % 7.3);
    return {
      downF: 13, downH: 11.6, neck: 0.62, head: 0.3, tilt: 0.12, close: 1,
      earBack: -0.05, earOut: 0.25 * twitch, tailUp: -0.95, tailSide: 0.42, wag: -0.42, wagHz: -2,
      breath: 0.03, breathHz: -0.2, gaze: 'ahead',
      feet: { LF: { z: 13, x: 1 }, RF: { z: 12, x: -1 }, LH: { z: -3, x: 2.5 }, RH: { z: -3, x: -2.5 } },
    };
  } },

  sit: { dur: 4.2, fade: 0.45, hold: 1, idle: true, fn() {
    return { downF: 0.5, downH: 10.5, tailUp: -0.5, wag: 0.1, feet: { LH: { z: -3, x: 2.5 }, RH: { z: -3, x: -2.5 } } };
  } },

  sniff: { dur: 2.4, fade: 0.35, idle: true, fn(t) {
    return {
      downF: 5.5, neck: 0.62, head: 0.38 + 0.05 * Math.sin(TAU * 4 * t), headYaw: 0.35 * Math.sin(TAU * 0.4 * t),
      tailUp: 0.15, gaze: 'ahead', feet: { LF: { z: 2.5 }, RF: { z: -1.5 } },
    };
  } },

  // sitting, one back leg scratching its side
  scratch: { dur: 3.1, fade: 0.45, hold: 1, idle: true, fn(t) {
    const go = pulse(0.4, 1, 2.2, 2.8, t), s = Math.sin(TAU * 5.5 * t);
    return {
      downF: 1, downH: 10.5, tailUp: -0.5, wag: -0.3, roll: 0.1 * go, tilt: -0.3 * go, headYaw: 0.35 * go, neck: 0.12 * go,
      close: 0.6 * go, gaze: 'ahead',
      feet: { LH: { z: -3, x: 2.5 }, RH: { z: -3 + go * (21 + 2.5 * s), x: -2.5 - 3.5 * go, y: go * (12 + 3 * s) } },
    };
  } },
};

// Gentle versions for people who ask their device for less motion: no bouncing, stomping or shaking.
export const CALM = {
  happy: { dur: 2.7, fade: 0.6, fn: () => ({ neck: -0.1, head: -0.1, tailUp: 0.25, wag: 0.3, gaze: 'viewer' }) },
  cute: { dur: 3, fade: 0.6, fn: () => ({ tilt: 0.42, neck: -0.08, head: -0.08, tailUp: 0.1, gaze: 'viewer' }) },
  angry: { dur: 3.6, fade: 0.7, fn: () => ({ neck: -0.2, head: -0.2, close: 0.75, earBack: 0.45, earOut: 0.15, tailUp: 0.35, wag: -0.42, gaze: 'away' }) },
};

// How a Mood shows while the puppy walks about between reactions.
export const POSTURES = {
  happy: { tailUp: 0.1, wag: 0.08, wagHz: 0.4 },
  cute: { tailUp: 0.1, wag: 0.08, wagHz: 0.4 },
  sad: { downF: 1.6, downH: 1, neck: 0.3, head: 0.28, tailUp: -1.15, wag: -0.33, wagHz: -1.2, close: 0.22, earBack: -0.05 },
  angry: { neck: -0.06, earBack: 0.32, earOut: 0.12, tailUp: 0.3, wag: -0.34, close: 0.36 },
};

const KEYS = ['downF', 'downH', 'hop', 'neck', 'head', 'tilt', 'yaw', 'roll', 'headYaw', 'earBack', 'earOut', 'tailUp', 'tailSide', 'wag', 'wagHz', 'close', 'breath', 'breathHz'];
const FEET = ['LF', 'RF', 'LH', 'RH'];

// Plays acts as layers that fade in and out, and adds them up.
export class ActMixer {
  constructor() {
    this.layers = []; this.current = null; this.posture = 'happy'; this.pw = { happy: 1 };
    this.out = { feet: {} }; for (const n of FEET) this.out.feet[n] = { x: 0, y: 0, z: 0 };
    this.hold = 0; this.gaze = null; this.calm = false;
  }
  play(name) {
    for (const l of this.layers) l.on = false;
    this.current = { name, def: (this.calm && CALM[name]) || ACTS[name], t: 0, w: 0, on: true };
    this.layers.push(this.current);
  }
  // Reduced motion was turned on or off: change to the other version of what is playing.
  refresh() { const c = this.current; if (c && ((this.calm && CALM[c.name]) || ACTS[c.name]) !== c.def) this.play(c.name); }
  stop() { for (const l of this.layers) l.on = false; this.current = null; }
  get done() { return !this.current || (this.current.def.dur !== undefined && this.current.t >= this.current.def.dur); }
  update(dt) {
    const o = this.out;
    for (const k of KEYS) o[k] = 0;
    for (const n of FEET) { o.feet[n].x = o.feet[n].y = o.feet[n].z = 0; }
    for (const m in POSTURES) this.pw[m] = clamp01((this.pw[m] || 0) + (m === this.posture ? dt : -dt) / 0.6);
    // the Mood's posture gives way to an act
    let strongest = 0; this.gaze = null; this.hold = 0;
    for (const l of this.layers) {
      l.t += dt; l.w = clamp01(l.w + ((l.on ? 1 : -1) * dt) / (l.on ? l.def.fade : Math.min(l.def.fade, 0.5)));
    }
    this.layers = this.layers.filter((l) => l.on || l.w > 0);
    for (const l of this.layers) {
      const w = l.w * l.w * (3 - 2 * l.w), p = l.def.fn(l.def.dur ? Math.min(l.t, l.def.dur) : l.t);
      for (const k of KEYS) if (p[k]) o[k] += p[k] * w;
      if (p.feet) for (const n in p.feet) for (const a in p.feet[n]) o.feet[n][a] += p.feet[n][a] * w;
      if (l.on && p.gaze) this.gaze = p.gaze;
      if (l.def.hold) this.hold = Math.max(this.hold, w * l.def.hold);
      if (!l.def.idle) strongest = Math.max(strongest, w);
    }
    for (const m in POSTURES) {
      const w = this.pw[m] * (1 - strongest);
      if (w > 0) for (const k in POSTURES[m]) o[k] += POSTURES[m][k] * w;
    }
    return o;
  }
}
