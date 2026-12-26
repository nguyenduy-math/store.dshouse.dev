// Adds a skeleton to the puppy mesh at load time and makes it a little cuter.
// Works on a copy of the data read from puppy.glb; the file itself is never changed.
import * as THREE from 'three';

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Joint positions in the source model's units (Y up, facing +Z, ground at y = -30.2).
// Leg joints are given for the puppy's left side (+X); the right side mirrors them.
const J = {
  root: [0, -30.2, 0],
  hips: [0, 0, -19], spine: [0, 1, -6], chest: [0, 2, 6], neck: [0, 7, 11], head: [0, 14, 18], headEnd: [0, 21, 40],
  tailBase: [0, -2, -32],
  tail0: [0, 10, -24], tail1: [0, 4.5, -30.5], tail2: [0, -1.5, -35.5], tail3: [0, -7.5, -38.5], tailEnd: [0, -12.5, -38],
  frontUpper: [5.7, -5, 15], frontLower: [5.7, -16, 13.5], frontPaw: [5.7, -25.5, 15.5], frontToe: [5.7, -30.2, 22.5],
  hindUpper: [6.5, -4, -20], hindLower: [6.5, -18.5, -27], hindPaw: [6.5, -25.5, -25], hindToe: [6.5, -29.6, -18.5],
};
const LEG_TOP = -8;     // legs are shortened between here...
const PAW_TOP = -25.5;  // ...and here, so the paws keep their shape
export const DEFAULT_SHAPE = { head: 1.15, eyes: 1.4, legs: 0.85 };

// Parent of each bone. Leg bones exist as L (+X) and R (-X).
const BONES = [
  ['root', null], ['hips', 'root'], ['spine', 'hips'], ['chest', 'spine'], ['neck', 'chest'], ['head', 'neck'],
  ['earL', 'head'], ['earR', 'head'], ['eyeL', 'head'], ['eyeR', 'head'],
  ['tail0', 'hips'], ['tail1', 'tail0'], ['tail2', 'tail1'], ['tail3', 'tail2'],
  ['frontUpperL', 'chest'], ['frontLowerL', 'frontUpperL'], ['frontPawL', 'frontLowerL'],
  ['frontUpperR', 'chest'], ['frontLowerR', 'frontUpperR'], ['frontPawR', 'frontLowerR'],
  ['hindUpperL', 'hips'], ['hindLowerL', 'hindUpperL'], ['hindPawL', 'hindLowerL'],
  ['hindUpperR', 'hips'], ['hindLowerR', 'hindUpperR'], ['hindPawR', 'hindLowerR'],
];
export const BONE_NAMES = BONES.map((b) => b[0]);
const BI = Object.fromEntries(BONE_NAMES.map((n, i) => [n, i]));

const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const mirror = (a, s) => [a[0] * s, a[1], a[2]];

// Weights along a chain of joints: each segment belongs to a bone, and weights
// blend smoothly over `h` units either side of a joint where the owner changes.
function chainWeights(p, joints, owners, h) {
  let best = Infinity, bestU = 0, acc = 0;
  const lens = [];
  for (let i = 0; i < joints.length - 1; i++) {
    const a = joints[i], b = joints[i + 1];
    const ab = new THREE.Vector3().subVectors(b, a);
    const len = ab.length(); lens.push(len);
    const t = clamp01(new THREE.Vector3().subVectors(p, a).dot(ab) / (len * len));
    const d = new THREE.Vector3().copy(a).addScaledVector(ab, t).distanceTo(p);
    if (d < best - 1e-6) { best = d; bestU = acc + t * len; }
    acc += len;
  }
  // merge consecutive segments with the same owner into ranges
  const ranges = []; acc = 0;
  for (let i = 0; i < owners.length; i++) {
    const last = ranges[ranges.length - 1];
    if (last && last.bone === owners[i]) last.end = acc + lens[i];
    else ranges.push({ bone: owners[i], start: acc, end: acc + lens[i] });
    acc += lens[i];
  }
  const out = {};
  ranges.forEach((r, i) => {
    const up = i === 0 ? 1 : smooth(r.start - h, r.start + h, bestU);
    const down = i === ranges.length - 1 ? 0 : smooth(r.end - h, r.end + h, bestU);
    const w = up - down;
    if (w > 1e-4) out[r.bone] = (out[r.bone] || 0) + w;
  });
  return out;
}

function addWeights(target, src, f) { for (const k in src) target[k] = (target[k] || 0) + src[k] * f; }

// Split the mesh into its pieces, treating vertices at the same position as one.
function findPieces(pos) {
  const n = pos.length / 3, key = new Map(), weld = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(pos[i * 3] * 1000)},${Math.round(pos[i * 3 + 1] * 1000)},${Math.round(pos[i * 3 + 2] * 1000)}`;
    if (!key.has(k)) key.set(k, key.size);
    weld[i] = key.get(k);
  }
  return weld;
}

function classify(src) {
  const { positions: pos, indices: idx } = src;
  const n = pos.length / 3;
  const weld = findPieces(pos);
  const parent = Array.from({ length: weld.reduce((m, x) => Math.max(m, x), 0) + 1 }, (_, i) => i);
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  for (let t = 0; t < idx.length; t += 3) {
    const a = find(weld[idx[t]]), b = find(weld[idx[t + 1]]), c = find(weld[idx[t + 2]]);
    parent[b] = a; parent[find(c)] = a;
  }
  const groups = new Map();
  for (let i = 0; i < n; i++) { const r = find(weld[i]); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(i); }
  const pieces = [...groups.values()].map((verts) => {
    const min = new THREE.Vector3(Infinity, Infinity, Infinity), max = min.clone().negate();
    for (const i of verts) { const p = v3([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]); min.min(p); max.max(p); }
    return { verts, min, max, center: min.clone().add(max).multiplyScalar(0.5) };
  }).sort((a, b) => b.verts.length - a.verts.length);
  const part = new Array(n).fill('body');
  const info = {};
  for (const pc of pieces.slice(1)) {
    const size = pc.max.clone().sub(pc.min);
    let kind;
    if (pc.center.z < -20) kind = 'tail';
    else if (size.y < 6 && pc.center.z > 20) kind = pc.center.x > 0 ? 'eyeL' : 'eyeR';
    else kind = pc.center.x > 0 ? 'earL' : 'earR';
    for (const i of pc.verts) part[i] = kind;
    // ears hang from their top edge
    if (kind.startsWith('ear')) {
      const top = new THREE.Vector3(); let c = 0;
      for (const i of pc.verts) if (pos[i * 3 + 1] > pc.max.y - 2.5) { top.add(v3([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])); c++; }
      top.multiplyScalar(1 / c);
      info[kind] = top;
    } else if (kind.startsWith('eye')) info[kind] = pc.center.clone();
  }
  return { part, info, pieceCount: pieces.length };
}

function computeWeights(src, cls) {
  const pos = src.positions, n = pos.length / 3;
  const spineJ = [J.tailBase, J.hips, J.spine, J.chest, J.neck, J.head, J.headEnd].map(v3);
  const spineOwners = ['hips', 'hips', 'spine', 'chest', 'neck', 'head'];
  const tailJ = [J.tail0, J.tail1, J.tail2, J.tail3, J.tailEnd].map(v3);
  const headPlaneC = v3([0, 9, 13]), headPlaneN = new THREE.Vector3(0, 1, 1).normalize();
  const weights = [];
  for (let i = 0; i < n; i++) {
    const p = v3([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]);
    const kind = cls.part[i];
    let w;
    if (kind === 'body') {
      const body = chainWeights(p, spineJ, spineOwners, 3.5);
      const d = p.clone().sub(headPlaneC).dot(headPlaneN);
      const m = p.y > -6 && p.z > 2 ? smooth(0, 5, d) : 0;
      w = {}; addWeights(w, body, 1 - m); if (m > 0) w.head = (w.head || 0) + m;
      // legs
      const side = p.x >= 0 ? 'L' : 'R', s = p.x >= 0 ? 1 : -1;
      const lat = smooth(1, 2.5, Math.abs(p.x));
      const vert = smooth(-6, -12, p.y);
      const front = smooth(7, 10, p.z) * (1 - smooth(25, 28, p.z));
      const hind = smooth(-35, -33, p.z) * (1 - smooth(-13, -10, p.z));
      const lf = lat * vert * front, lh = lat * vert * hind;
      if (lf > 0) {
        const lw = chainWeights(p, [J.frontUpper, J.frontLower, J.frontPaw, J.frontToe].map((a) => v3(mirror(a, s))),
          ['frontUpper' + side, 'frontLower' + side, 'frontPaw' + side], 2.5);
        for (const k in w) w[k] *= 1 - lf; addWeights(w, lw, lf);
      }
      if (lh > 0) {
        const lw = chainWeights(p, [J.hindUpper, J.hindLower, J.hindPaw, J.hindToe].map((a) => v3(mirror(a, s))),
          ['hindUpper' + side, 'hindLower' + side, 'hindPaw' + side], 2.5);
        for (const k in w) w[k] *= 1 - lh; addWeights(w, lw, lh);
      }
    } else if (kind === 'tail') {
      w = chainWeights(p, tailJ, ['tail0', 'tail1', 'tail2', 'tail3'], 2.5);
    } else {
      w = { [kind]: 1 };
    }
    // keep the 4 largest, normalise
    const top = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const sum = top.reduce((s, e) => s + e[1], 0);
    weights.push(top.map(([k, v]) => [BI[k], v / sum]));
  }
  return weights;
}

// Shape change (bigger head, bigger eyes, shorter legs), applied to both the
// vertices and the joints so the skeleton still fits the surface.
function makeShaper(shape, cls) {
  const k = shape.legs;
  const headPivot = v3(J.head);
  const legY = (y) => (y >= LEG_TOP ? y : y > PAW_TOP ? LEG_TOP + (y - LEG_TOP) * k : LEG_TOP + (PAW_TOP - LEG_TOP) * k + (y - PAW_TOP));
  const headS = (p, w) => p.sub(headPivot).multiplyScalar(1 + (shape.head - 1) * w).add(headPivot);
  return {
    groundY: legY(J.root[1]),
    point(p, { legs = true, headW = 0, eyeCenter = null } = {}) {
      if (eyeCenter) p.sub(eyeCenter).multiply(new THREE.Vector3(shape.eyes, shape.eyes * 1.1, shape.eyes)).add(eyeCenter);
      if (legs) p.y = legY(p.y);
      if (headW > 0) headS(p, headW);
      return p;
    },
  };
}

// Round eyes: a dark, slightly flattened ball with a white highlight, in place of the
// model's flat black tiles. They hang on the eye bones, so blinking and the look-around
// move them like the originals.
const EYE_R = 1.75;                                              // before the head and eye sliders
const EYE_FACING = new THREE.Vector3(0.72, 0.3, 0.62).normalize(); // left eye; the right one mirrors it
const EYE_SHINE = new THREE.Vector3(0.15, 1.5, 0.35).normalize(); // same side on both eyes, like one light
const eyeGeo = new THREE.SphereGeometry(1, 20, 14);
const eyeMat = new THREE.MeshLambertMaterial({ color: 0x1d1513 });
const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
function makeEye(side, size) {
  const facing = EYE_FACING.clone(); facing.x *= side;
  const r = EYE_R * size;
  const eye = new THREE.Group();
  const ball = new THREE.Mesh(eyeGeo, eyeMat);
  ball.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), facing);
  ball.scale.set(r, r, r * 0.6);
  const shine = new THREE.Mesh(eyeGeo, shineMat);
  // put the highlight on the ball's surface: scale the direction in the ball's own frame
  const dir = EYE_SHINE.clone().add(facing).normalize().applyQuaternion(ball.quaternion.clone().invert());
  const k = 1 / Math.hypot(dir.x / r, dir.y / r, dir.z / (r * 0.6));
  shine.position.copy(dir.multiplyScalar(k * 0.94)).applyQuaternion(ball.quaternion);
  shine.scale.setScalar(r * 0.3);
  eye.add(ball, shine); eye.userData.shine = shine;
  return eye;
}

// Everything except the model's own flat eyes.
function indicesWithoutEyes(src, cls) {
  const out = [];
  for (let t = 0; t < src.indices.length; t += 3) {
    if (!cls.part[src.indices[t]].startsWith('eye')) out.push(src.indices[t], src.indices[t + 1], src.indices[t + 2]);
  }
  return new Uint16Array(out);
}

// The raw model's analysis is cached: it never changes, only the shape does.
let cache = null;
export function analyse(src) {
  if (cache && cache.src === src) return cache;
  const cls = classify(src);
  const weights = computeWeights(src, cls);
  cache = { src, cls, weights, indices: indicesWithoutEyes(src, cls) };
  return cache;
}

export function buildRig(src, shape = DEFAULT_SHAPE, material) {
  const { cls, weights, indices } = analyse(src);
  const pos = src.positions, n = pos.length / 3;
  const sh = makeShaper(shape, cls);

  // shaped joints
  const joint = {};
  const jp = (name, arr, opts) => (joint[name] = sh.point(v3(arr), opts));
  jp('root', J.root); jp('hips', J.hips); jp('spine', J.spine); jp('chest', J.chest); jp('neck', J.neck);
  jp('head', J.head, { headW: 1 }); jp('headEnd', J.headEnd, { headW: 1 });
  for (const t of ['tail0', 'tail1', 'tail2', 'tail3', 'tailEnd']) jp(t, J[t], { legs: false });
  for (const s of ['L', 'R']) {
    const m = s === 'L' ? 1 : -1;
    for (const nm of ['frontUpper', 'frontLower', 'frontPaw', 'frontToe', 'hindUpper', 'hindLower', 'hindPaw', 'hindToe']) jp(nm + s, mirror(J[nm], m));
    jp('ear' + s, cls.info['ear' + s].toArray(), { legs: false, headW: 1 });
    jp('eye' + s, cls.info['eye' + s].toArray(), { legs: false, headW: 1 });
  }

  // shaped vertices
  const out = new Float32Array(pos.length);
  const skinIndex = new Uint16Array(n * 4), skinWeight = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const kind = cls.part[i];
    const w = weights[i];
    let headW = 0;
    if (kind.startsWith('ear') || kind.startsWith('eye')) headW = 1;
    else if (kind === 'body') for (const [b, x] of w) if (b === BI.head) headW = x;
    const p = sh.point(v3([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]), {
      legs: kind === 'body', headW, eyeCenter: kind.startsWith('eye') ? cls.info[kind] : null,
    });
    out.set([p.x, p.y, p.z], i * 3);
    w.forEach(([b, x], j) => { skinIndex[i * 4 + j] = b; skinWeight[i * 4 + j] = x; });
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(out, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(src.uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndex, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeight, 4));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  geo.boundingSphere.radius *= 1.6; // the pose moves parts outside the rest bounds

  // bones (rest orientation = identity, so local axes match the model's axes)
  const bones = {};
  const jointOf = (name) => joint[name];
  for (const [name, par] of BONES) {
    const b = new THREE.Bone(); b.name = name;
    const p = jointOf(name);
    if (par) { b.position.copy(p).sub(jointOf(par)); bones[par].add(b); } else b.position.copy(p);
    b.userData.rest = b.position.clone();
    bones[name] = b;
  }
  for (const [bone, side] of [[bones.eyeL, 1], [bones.eyeR, -1]]) {
    const eye = makeEye(side, shape.head * shape.eyes);
    bone.add(eye); bone.userData.shine = eye.userData.shine;
  }
  const mesh = new THREE.SkinnedMesh(geo, material);
  mesh.add(bones.root);
  mesh.position.y = -sh.groundY; // ground at y = 0 in the parent
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(BONE_NAMES.map((nm) => bones[nm])));
  mesh.frustumCulled = false;
  return { mesh, bones, joint, groundY: sh.groundY, shape: { ...shape }, pieceCount: cls.pieceCount };
}
