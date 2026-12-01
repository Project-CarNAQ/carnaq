/*
  The worlds the journey flies through. Each scroll stage sits in one world: its sky, sun, ground, horizon and light.
  Between stages in different worlds everything blends across, and at a few of those changes the camera flies through
  a bank of cloud (CLOUD_AT), so the new world opens up on the far side.

  Colours are display colours (sRGB hex); the shaders use them as they are.
*/

type Hex = string;

export interface World {
  name: string;
  skyTop: Hex;
  skyHorizon: Hex;
  sun: Hex; // top of the sun's disc
  sunLow: Hex; // bottom of the disc, and the haze round it
  sunSize: number; // angular radius, radians (0 hides it)
  sunElev: number; // radians above the horizon (negative sinks it)
  sunYaw: number; // radians off the camera's heading, so the sun stays in the picture
  sunGlow: number;
  stripes: number; // bands cut through the lower half of the disc
  ground: Hex;
  grid: Hex;
  gridAlpha: number;
  road: number; // the road under the car, or open water
  reflect: number; // how much the ground mirrors the sky
  sunReflect: number; // the glint under the sun
  mtnBase: Hex;
  mtnTop: Hex;
  mtnHeight: number; // 0 is a flat sea horizon
  rough: number; // smooth hills to jagged ridges
  voxel: number; // stepped, block-built cliffs
  stars: number;
  cloud: Hex; // the cloud the camera flies through on the way into this world
}

export const WORLDS: World[] = [
  {
    name: "Midnight gold", // 01 welcome: a gold sun on the horizon at night
    skyTop: "#02040b", skyHorizon: "#13234a", sun: "#f6cf7a", sunLow: "#d8663f", sunSize: 0.1, sunElev: -0.012, sunYaw: -0.08,
    sunGlow: 0.75, stripes: 1, ground: "#040a18", grid: "#c9a45c", gridAlpha: 0.32, road: 1, reflect: 0.1, sunReflect: 0.7,
    mtnBase: "#070f26", mtnTop: "#101d42", mtnHeight: 0.45, rough: 0.55, voxel: 0, stars: 1, cloud: "#26365c",
  },
  {
    name: "Royal blue", // 02-03 the opportunity and CarNAQ: open water under a deep blue sky
    skyTop: "#0a1d68", skyHorizon: "#3561d6", sun: "#e9f0ff", sunLow: "#9db6ff", sunSize: 0.035, sunElev: 0.34, sunYaw: 0.22,
    sunGlow: 0.35, stripes: 0, ground: "#0a1f6a", grid: "#8fb0ff", gridAlpha: 0.34, road: 0, reflect: 0.32, sunReflect: 0.35,
    mtnBase: "#2a52c4", mtnTop: "#5d84ea", mtnHeight: 0, rough: 0, voxel: 0, stars: 0.12, cloud: "#a9c0f7",
  },
  {
    name: "Sunset sea", // 04 verify and value: a banded sun setting over the sea
    skyTop: "#191746", skyHorizon: "#d8613d", sun: "#ffd65e", sunLow: "#ff5d6c", sunSize: 0.12, sunElev: -0.02, sunYaw: -0.1,
    sunGlow: 0.9, stripes: 1, ground: "#0c1f64", grid: "#5b86ff", gridAlpha: 0.42, road: 0, reflect: 0.2, sunReflect: 0.85,
    mtnBase: "#e9a98f", mtnTop: "#fde5d4", mtnHeight: 0.16, rough: 0.15, voxel: 0, stars: 0, cloud: "#f7c3a6",
  },
  {
    name: "Rose dusk", // 04 tokenize and participate: pink cloud mountains after sundown
    skyTop: "#150b2b", skyHorizon: "#7a2c5b", sun: "#ffb48c", sunLow: "#e2476b", sunSize: 0.07, sunElev: -0.05, sunYaw: 0.18,
    sunGlow: 0.6, stripes: 1, ground: "#110a25", grid: "#c46a9c", gridAlpha: 0.3, road: 1, reflect: 0.12, sunReflect: 0.4,
    mtnBase: "#3a1746", mtnTop: "#e7bacf", mtnHeight: 0.85, rough: 0.25, voxel: 0, stars: 0.5, cloud: "#e8b4ca",
  },
  {
    name: "Amber dunes", // 05 participation models: desert dunes at last light
    skyTop: "#190c12", skyHorizon: "#a44d27", sun: "#ffcf73", sunLow: "#f07a3a", sunSize: 0.075, sunElev: 0.015, sunYaw: -0.3,
    sunGlow: 0.65, stripes: 0, ground: "#22110b", grid: "#d38b4a", gridAlpha: 0.22, road: 1, reflect: 0.06, sunReflect: 0.25,
    mtnBase: "#4a1d10", mtnTop: "#b8683a", mtnHeight: 1.05, rough: 0.8, voxel: 0, stars: 0.25, cloud: "#eaa877",
  },
  {
    name: "Gold cliffs", // 06 trust: night sea under gold block cliffs
    skyTop: "#020615", skyHorizon: "#112f72", sun: "#cfe0ff", sunLow: "#7f9de8", sunSize: 0.03, sunElev: 0.16, sunYaw: 0.28,
    sunGlow: 0.35, stripes: 0, ground: "#06154c", grid: "#3d6cf0", gridAlpha: 0.4, road: 0, reflect: 0.3, sunReflect: 0.6,
    mtnBase: "#5c3410", mtnTop: "#e3a448", mtnHeight: 0.95, rough: 0.3, voxel: 1, stars: 1, cloud: "#3a5cb5",
  },
  {
    name: "Starfield", // 07 platform preview: quiet night, the screens take over
    skyTop: "#010208", skyHorizon: "#0a142e", sun: "#a9c4ff", sunLow: "#5c7bd6", sunSize: 0, sunElev: 0.1, sunYaw: 0,
    sunGlow: 0.12, stripes: 0, ground: "#02050f", grid: "#3a5ab0", gridAlpha: 0.16, road: 1, reflect: 0.08, sunReflect: 0.2,
    mtnBase: "#050b1c", mtnTop: "#0c1632", mtnHeight: 0.3, rough: 0.5, voxel: 0, stars: 1, cloud: "#1b2849",
  },
  {
    name: "Light speed", // 08 vision: an electric horizon, stars streaming past
    skyTop: "#02030b", skyHorizon: "#1338a6", sun: "#8fb8ff", sunLow: "#3f6cf0", sunSize: 0.05, sunElev: 0.03, sunYaw: 0,
    sunGlow: 0.85, stripes: 0, ground: "#030a24", grid: "#4f86ff", gridAlpha: 0.5, road: 1, reflect: 0.14, sunReflect: 0.8,
    mtnBase: "#061133", mtnTop: "#0d1f55", mtnHeight: 0, rough: 0, voxel: 0, stars: 1, cloud: "#1d3a8f",
  },
  {
    name: "Gold dawn", // 09 early access: a new day coming up gold
    skyTop: "#071230", skyHorizon: "#c3824a", sun: "#ffe6a6", sunLow: "#f2a05a", sunSize: 0.1, sunElev: 0.0, sunYaw: 0.12,
    sunGlow: 0.85, stripes: 1, ground: "#0a1636", grid: "#c9a45c", gridAlpha: 0.32, road: 1, reflect: 0.16, sunReflect: 0.8,
    mtnBase: "#17204a", mtnTop: "#5e5277", mtnHeight: 0.42, rough: 0.4, voxel: 0, stars: 0.25, cloud: "#e8c08f",
  },
  {
    name: "Night", // FAQ and footer: the scene steps back
    skyTop: "#010207", skyHorizon: "#081026", sun: "#a9c4ff", sunLow: "#5c7bd6", sunSize: 0, sunElev: 0.1, sunYaw: 0,
    sunGlow: 0.08, stripes: 0, ground: "#02050d", grid: "#2b447f", gridAlpha: 0.12, road: 1, reflect: 0.05, sunReflect: 0.1,
    mtnBase: "#040918", mtnTop: "#0a1329", mtnHeight: 0.3, rough: 0.5, voxel: 0, stars: 0.8, cloud: "#121c33",
  },
];

/** The world each scroll stage sits in (stages 0-12, then 13 for the FAQ and footer). */
export const STAGE_WORLD = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8, 9];

/** Stage boundaries where the camera flies through cloud into the next world. */
export const CLOUD_AT = [2.5, 4.5, 8.5];

export const COLOR_KEYS = ["skyTop", "skyHorizon", "sun", "sunLow", "ground", "grid", "mtnBase", "mtnTop", "cloud"] as const;
export const NUM_KEYS = [
  "sunSize", "sunElev", "sunYaw", "sunGlow", "stripes", "gridAlpha", "road", "reflect", "sunReflect", "mtnHeight", "rough", "voxel", "stars",
] as const;
type ColorKey = (typeof COLOR_KEYS)[number];
type NumKey = (typeof NUM_KEYS)[number];
export type Env = Record<ColorKey, [number, number, number]> & Record<NumKey, number>;

const rgb = (hex: Hex): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const PARSED = WORLDS.map((w) => {
  const e = {} as Env;
  for (const k of COLOR_KEYS) e[k] = rgb(w[k]);
  for (const k of NUM_KEYS) e[k] = w[k];
  return e;
});

export function createEnv(): Env {
  const e = {} as Env;
  for (const k of COLOR_KEYS) e[k] = [0, 0, 0];
  for (const k of NUM_KEYS) e[k] = 0;
  return e;
}

/** The world at a (fractional) stage, written into `out`. Changes happen in the middle of the scroll between panels. */
export function envAt(s: number, out: Env) {
  const last = STAGE_WORLD.length - 1;
  const st = Math.min(Math.max(s, 0), last);
  const i = Math.min(Math.floor(st), last - 1);
  const f = st - i;
  const a = PARSED[STAGE_WORLD[i]];
  const b = PARSED[STAGE_WORLD[i + 1]];
  const x = Math.min(1, Math.max(0, (f - 0.3) / 0.4));
  const k = a === b ? 0 : x * x * (3 - 2 * x);
  for (const key of COLOR_KEYS) {
    const o = out[key], p = a[key], q = b[key];
    o[0] = p[0] + (q[0] - p[0]) * k;
    o[1] = p[1] + (q[1] - p[1]) * k;
    o[2] = p[2] + (q[2] - p[2]) * k;
  }
  for (const key of NUM_KEYS) out[key] = a[key] + (b[key] - a[key]) * k;
  // the cloud on the way in carries the colour of the world ahead
  const c = b.cloud;
  out.cloud[0] = c[0];
  out.cloud[1] = c[1];
  out.cloud[2] = c[2];
  return out;
}
