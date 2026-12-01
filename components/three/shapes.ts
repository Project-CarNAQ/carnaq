/*
  Builds every shape the CarNAQ particles can take, from one point cloud of the car.

  The car's points are cut into TOKENS slices (front to back), so each "share" is a real piece of the car. In the
  token shapes every slice becomes a small glowing cube: a 10 x 10 grid (tokenization), owner clusters under
  Musharakah, the same clusters after a Diminishing Musharakah buyback, and a ledger ring.

  Car space: metres, wheels on y = 0, front of the car towards +z. Token shapes are laid out in the z-y plane so the
  camera looks at them side-on from +x.
*/

export const TOKENS = 100;

/** Owners in the illustration: index 0 is the vehicle owner. */
export const OWNERS = [
  { key: "owner", label: "Vehicle owner", color: [0.77, 0.63, 0.36] },
  { key: "a", label: "Investor A", color: [0.96, 0.95, 0.92] },
  { key: "b", label: "Investor B", color: [0.62, 0.72, 0.86] },
  { key: "c", label: "Investor C", color: [0.44, 0.53, 0.68] },
] as const;

/** Tokens held per owner, before and after the buyback. Illustrative shares, not real figures. */
export const SPLIT_MUSHARAKAH = [40, 25, 20, 15];
export const SPLIT_BUYBACK = [75, 10, 9, 6];

export interface CloudData {
  count: number;
  car: Float32Array; // xyz
  part: Float32Array; // 0 body, 1 glass, 2 rim, 3 tyre, 4 light
}

export async function loadCloud(url: string, limit?: number): Promise<CloudData> {
  const buf = await (await fetch(url)).arrayBuffer();
  const view = new DataView(buf);
  const total = view.getUint32(0, true);
  const count = Math.min(total, limit ?? total);
  const q = new Int16Array(buf, 4, total * 3);
  const parts = new Uint8Array(buf, 4 + total * 6, total);
  const car = new Float32Array(count * 3);
  const part = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    car[i * 3] = q[i * 3] / 8000;
    car[i * 3 + 1] = q[i * 3 + 1] / 8000;
    car[i * 3 + 2] = q[i * 3 + 2] / 8000;
    part[i] = parts[i];
  }
  return { count, car, part };
}

// deterministic pseudo-random per index
function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Owner of each token under a split: tokens are dealt out in order (owner first). */
function ownersFor(split: number[]) {
  const owner = new Array<number>(TOKENS);
  let t = 0;
  split.forEach((n, o) => {
    for (let k = 0; k < n; k++) owner[t++] = o;
  });
  return owner;
}

/*
  Buyback: the owner keeps their 40 tokens and buys some from each investor, so tokens change hands rather than
  being reshuffled. Returns the owner of each token after the buyback.
*/
function buybackOwners(before: number[]) {
  const after = [...before];
  const need = SPLIT_BUYBACK.map((n, o) => SPLIT_MUSHARAKAH[o] - n); // tokens each investor sells
  for (let t = 0; t < TOKENS; t++) {
    const o = before[t];
    if (o > 0 && need[o] > 0) {
      after[t] = 0;
      need[o]--;
    }
  }
  return after;
}

/** Centre of every token cube in a block layout per owner, owners spread along z. */
function clusterCentres(owner: number[], split: number[]) {
  const SP = 0.3; // cube spacing
  const ROWS = 8;
  const widths = split.map((n) => Math.ceil(n / ROWS) * SP);
  const gap = 0.55;
  const total = widths.reduce((a, b) => a + b, 0) + gap * (split.length - 1);
  const start: number[] = [];
  let z = total / 2;
  widths.forEach((w) => {
    start.push(z);
    z -= w + gap;
  });
  const slot = new Array(split.length).fill(0);
  const centres: [number, number, number][] = [];
  for (let t = 0; t < TOKENS; t++) {
    const o = owner[t];
    const s = slot[o]++;
    const col = Math.floor(s / ROWS);
    const row = s % ROWS;
    centres.push([0, 0.2 + row * SP, start[o] - SP / 2 - col * SP]);
  }
  return centres;
}

/** Where each token's cube sits in every shape (xyz per token), for the solid cubes that fill the point shells. */
export interface TokenCentres {
  car: Float32Array; // the middle of the token's slice of the car
  grid: Float32Array;
  clusterA: Float32Array;
  clusterB: Float32Array;
  ring: Float32Array; // before the ring turns
  ownerA: number[];
  ownerB: number[];
}

export interface Shapes {
  token: Float32Array; // token index per point
  delay: Float32Array; // 0..1, stagger
  rand: Float32Array; // xyz random unit-ish vector
  grid: Float32Array;
  clusterA: Float32Array;
  clusterB: Float32Array;
  ring: Float32Array;
  ownerA: Float32Array; // owner index per point, Musharakah
  ownerB: Float32Array; // owner index per point, after buyback
  centres: TokenCentres;
}

const gridCentre = (t: number): [number, number, number] => [0, 0.65 + (4.5 - Math.floor(t / 10)) * 0.42, (4.5 - (t % 10)) * 0.42];
const RING_R = 2.05;
const ringCentre = (t: number): [number, number, number] => {
  const ang = (t / TOKENS) * Math.PI * 2;
  return [Math.cos(ang) * RING_R, 0.6 + Math.sin(ang * 3) * 0.12, Math.sin(ang) * RING_R];
};

export function buildShapes(cloud: CloudData): Shapes {
  const { count, car } = cloud;

  // Rank points front-to-back (then bottom-to-top) and cut into TOKENS equal slices.
  const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => car[b * 3 + 2] - car[a * 3 + 2] || car[a * 3 + 1] - car[b * 3 + 1]);
  const token = new Float32Array(count);
  const per = count / TOKENS;
  order.forEach((idx, rank) => {
    token[idx] = Math.min(TOKENS - 1, Math.floor(rank / per));
  });

  const ownA = ownersFor(SPLIT_MUSHARAKAH);
  const ownB = buybackOwners(ownA);
  const cA = clusterCentres(ownA, SPLIT_MUSHARAKAH);
  const cB = clusterCentres(ownB, SPLIT_BUYBACK);

  const grid = new Float32Array(count * 3);
  const clusterA = new Float32Array(count * 3);
  const clusterB = new Float32Array(count * 3);
  const ring = new Float32Array(count * 3);
  const rand = new Float32Array(count * 3);
  const delay = new Float32Array(count);
  const ownerA = new Float32Array(count);
  const ownerB = new Float32Array(count);

  const CUBE = 0.24;
  for (let i = 0; i < count; i++) {
    const t = token[i];
    // a point on the surface of this token's cube
    const face = Math.floor(hash(i * 3.1) * 6);
    const u = hash(i * 7.7) - 0.5;
    const v = hash(i * 11.3) - 0.5;
    const axis = face >> 1;
    const sign = face & 1 ? 0.5 : -0.5;
    const p = [0, 0, 0];
    p[axis] = sign * CUBE;
    p[(axis + 1) % 3] = u * CUBE;
    p[(axis + 2) % 3] = v * CUBE;

    // 10 x 10 grid in the z-y plane, token 0 top-left (front of the car first)
    const g = gridCentre(t);
    grid.set([g[0] + p[0], g[1] + p[1], g[2] + p[2]], i * 3);

    const a = cA[t];
    clusterA.set([a[0] + p[0], a[1] + p[1], a[2] + p[2]], i * 3);
    const b = cB[t];
    clusterB.set([b[0] + p[0], b[1] + p[1], b[2] + p[2]], i * 3);

    // ledger ring: tokens evenly round a circle with a gentle wave
    const r = ringCentre(t);
    ring.set([r[0] + p[0], r[1] + p[1], r[2] + p[2]], i * 3);

    const rx = hash(i * 1.37) * 2 - 1, ry = hash(i * 2.71) * 2 - 1, rz = hash(i * 5.13) * 2 - 1;
    rand.set([rx, ry, rz], i * 3);
    // stagger by token (whole cubes move together) plus a little per point
    delay[i] = (t / TOKENS) * 0.75 + hash(i * 9.91) * 0.25;
    ownerA[i] = ownA[t];
    ownerB[i] = ownB[t];
  }

  // the solid cubes: one per token, at the middle of its slice of the car and at its place in every token shape
  const centres: TokenCentres = {
    car: new Float32Array(TOKENS * 3),
    grid: new Float32Array(TOKENS * 3),
    clusterA: new Float32Array(TOKENS * 3),
    clusterB: new Float32Array(TOKENS * 3),
    ring: new Float32Array(TOKENS * 3),
    ownerA: ownA,
    ownerB: ownB,
  };
  const n = new Float32Array(TOKENS);
  for (let i = 0; i < count; i++) {
    const t = token[i];
    n[t]++;
    for (let k = 0; k < 3; k++) centres.car[t * 3 + k] += car[i * 3 + k];
  }
  for (let t = 0; t < TOKENS; t++) {
    for (let k = 0; k < 3; k++) centres.car[t * 3 + k] /= Math.max(1, n[t]);
    centres.grid.set(gridCentre(t), t * 3);
    centres.clusterA.set(cA[t], t * 3);
    centres.clusterB.set(cB[t], t * 3);
    centres.ring.set(ringCentre(t), t * 3);
  }

  return { token, delay, rand, grid, clusterA, clusterB, ring, ownerA, ownerB, centres };
}
