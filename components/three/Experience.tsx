"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { loadCloud, buildShapes, OWNERS, TOKENS, type TokenCentres } from "./shapes";
import {
  STAGE_SHAPES,
  particleVertex, particleFragment, dustVertex, dustFragment,
  skyVertex, skyFragment, starVertex, starFragment, groundVertex, groundFragment,
  ridgeVertex, ridgeFragment, cubeVertex, cubeFragment, postVertex, postFragment,
} from "./shaders";
import { createEnv, envAt, COLOR_KEYS, NUM_KEYS, CLOUD_AT } from "./worlds";

/*
  The fixed, full-screen WebGL layer behind the page: a journey along a road through a series of worlds (worlds.ts),
  with the CarNAQ car riding along as a cloud of gold points.

  Every panel on the page carries data-stage="n". As a panel's centre crosses the middle of the screen the scene eases
  to that stage: the camera moves to its keyframe, the points blend into that stage's shape (STAGE_SHAPES), the world
  changes colour, and the road streams past (scrolling is travelling). On first load the camera flies in through a
  tunnel of blocks.

  Stages: 0 hero · 1 opportunity · 2 solution · 3 verify · 4 value · 5 tokenize · 6 participate · 7 Musharakah ·
  8 buyback · 9 trust ring · 10 preview · 11 vision · 12 early access (13 dims for the FAQ and footer).
*/

type V3 = [number, number, number];
// camera position, look-at target, and how far the scene shifts sideways (+ right) to leave room for the words
const KEYS: { pos: V3; tgt: V3; off: number }[] = [
  { pos: [4.4, 1.45, 5.6], tgt: [0, 0.5, 0], off: 0.2 }, // 0 hero, 3/4 front
  { pos: [7.4, 1.0, 0.3], tgt: [0, 0.5, 0], off: -0.2 }, // 1 side view, the share lit
  { pos: [-4.6, 2.1, -5.4], tgt: [0, 0.5, 0], off: 0.2 }, // 2 rear 3/4
  { pos: [6.6, 0.95, 1.8], tgt: [0, 0.5, 0], off: 0.2 }, // 3 scan
  { pos: [3.4, 3.9, 5.2], tgt: [0, 0.35, 0], off: 0.2 }, // 4 value, from above
  { pos: [9.2, 0.75, 0], tgt: [0, 0.65, 0], off: 0.2 }, // 5 token grid, face on
  { pos: [9.6, 1.4, 0.4], tgt: [0, 0.75, 0], off: 0.25 }, // 6 clusters
  { pos: [9.2, 1.6, 1.1], tgt: [0, 0.75, 0], off: 0.26 }, // 7 Musharakah
  { pos: [9.2, 1.6, -1.1], tgt: [0, 0.75, 0], off: 0.26 }, // 8 buyback
  { pos: [6.4, 4.4, 0.6], tgt: [0, 0.45, 0], off: 0.2 }, // 9 ledger ring
  { pos: [5.6, 1.3, -5.6], tgt: [0, 0.5, 0], off: 0 }, // 10 preview (dimmed)
  { pos: [0.4, 0.9, 8.4], tgt: [0, 0.55, 0], off: 0.2 }, // 11 vision, head on
  { pos: [-4.4, 1.5, 5.6], tgt: [0, 0.5, 0], off: -0.22 }, // 12 early access
];

// the keys as orbits round their target (radius, azimuth from +z, elevation), pulled back a little for breathing room
const ORBITS = KEYS.map(({ pos, tgt }) => {
  const d = [pos[0] - tgt[0], pos[1] - tgt[1], pos[2] - tgt[2]];
  const r = Math.hypot(d[0], d[1], d[2]);
  return { r: r * 1.22, az: Math.atan2(d[0], d[2]), el: Math.asin(d[1] / r) };
});

const TRAVEL_PER_STAGE = 26; // metres of road per panel scrolled
const INTRO_SECONDS = 3.6;
const INTRO_DISTANCE = 46;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
const bump = (s: number, c: number, w: number) => Math.max(0, 1 - Math.abs(s - c) / w);
const cap = (k: string) => "u" + k[0].toUpperCase() + k.slice(1);

/** The stage the page is at: interpolated between the panels whose centres straddle the middle of the screen. */
function pageStage(markers: HTMLElement[]) {
  const mid = window.innerHeight / 2;
  let prev: { c: number; s: number } | null = null;
  for (const el of markers) {
    const r = el.getBoundingClientRect();
    const c = r.top + r.height / 2;
    const s = Number(el.dataset.stage);
    if (c >= mid) {
      if (!prev) return s;
      return prev.s + (s - prev.s) * clamp((mid - prev.c) / (c - prev.c));
    }
    prev = { c, s };
  }
  return prev ? prev.s : 0;
}

// deterministic random, so the world is laid out the same on every visit
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function Experience() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = matchMedia("(max-width: 767px)").matches || matchMedia("(pointer: coarse)").matches;
    // render resolution; drops to 1 on its own if the device can't keep up (see the frame-time check below)
    let dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    } catch {
      document.documentElement.classList.add("no-webgl");
      return;
    }
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // every shader here works in display colours
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 700);
    const world = new THREE.Group(); // the car and everything that turns with it
    scene.add(world);
    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(x: T) => {
      disposables.push(x);
      return x;
    };

    /* ---------------------------------------------------------------- the world's colours */
    const env = createEnv();
    const uTime = { value: 0 };
    const uTravel = { value: 0 };
    const uMotion = { value: reduced ? 0 : 1 };
    const uPixelRatio = { value: dpr };
    const envU: Record<string, { value: unknown }> = { uTime, uTravel, uSunDir: { value: new THREE.Vector3(0, 0, -1) } };
    for (const k of COLOR_KEYS) envU[cap(k)] = { value: new THREE.Vector3() };
    for (const k of NUM_KEYS) envU[cap(k)] = { value: 0 };
    const applyEnv = () => {
      for (const k of COLOR_KEYS) (envU[cap(k)].value as THREE.Vector3).set(...env[k]);
      for (const k of NUM_KEYS) envU[cap(k)].value = env[k];
    };
    const fog = (near: number, far: number) => ({ uFogNear: { value: near }, uFogFar: { value: far } });

    /* ---------------------------------------------------------------- sky, stars, ground, horizon */
    const sky = new THREE.Mesh(
      keep(new THREE.SphereGeometry(300, 48, 24)),
      keep(new THREE.ShaderMaterial({ vertexShader: skyVertex, fragmentShader: skyFragment, uniforms: envU, side: THREE.BackSide, depthWrite: false, depthTest: false })),
    );
    sky.renderOrder = -10;
    sky.frustumCulled = false;
    scene.add(sky);

    const STARS = small ? 900 : 1800;
    const starPos = new Float32Array(STARS * 3);
    const starSeed = new Float32Array(STARS);
    const rs = rng(7);
    for (let i = 0; i < STARS; i++) {
      const az = rs() * Math.PI * 2;
      const y = 0.03 + Math.pow(rs(), 0.8) * 0.97;
      const r = Math.sqrt(1 - y * y);
      starPos.set([Math.sin(az) * r * 250, y * 250, Math.cos(az) * r * 250], i * 3);
      starSeed[i] = rs();
    }
    const starGeo = keep(new THREE.BufferGeometry());
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("aSeed", new THREE.BufferAttribute(starSeed, 1));
    const stars = new THREE.Points(
      starGeo,
      keep(new THREE.ShaderMaterial({
        vertexShader: starVertex, fragmentShader: starFragment,
        uniforms: { uStars: envU.uStars, uPixelRatio, uTime, uMotion },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      })),
    );
    stars.frustumCulled = false;
    scene.add(stars);

    const ground = new THREE.Mesh(
      keep(new THREE.PlaneGeometry(700, 700)),
      // no depth: the car's reflection sits just under it
      keep(new THREE.ShaderMaterial({ vertexShader: groundVertex, fragmentShader: groundFragment, uniforms: { ...envU, ...fog(18, 135) }, depthWrite: false })),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.renderOrder = -5;
    ground.frustumCulled = false;
    scene.add(ground);

    const SEG = 1440;
    const ridgeGeo = keep(new THREE.BufferGeometry());
    const rAng = new Float32Array((SEG + 1) * 2);
    const rTop = new Float32Array((SEG + 1) * 2);
    const idx: number[] = [];
    for (let i = 0; i <= SEG; i++) {
      const a = (i / SEG) * Math.PI * 2;
      rAng[i * 2] = rAng[i * 2 + 1] = a;
      rTop[i * 2] = 0;
      rTop[i * 2 + 1] = 1;
      if (i < SEG) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    ridgeGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEG + 1) * 6), 3));
    ridgeGeo.setAttribute("aAng", new THREE.BufferAttribute(rAng, 1));
    ridgeGeo.setAttribute("aTop", new THREE.BufferAttribute(rTop, 1));
    ridgeGeo.setIndex(idx);
    const ridge = new THREE.Mesh(
      ridgeGeo,
      keep(new THREE.ShaderMaterial({ vertexShader: ridgeVertex, fragmentShader: ridgeFragment, uniforms: envU, side: THREE.DoubleSide })),
    );
    ridge.renderOrder = -4;
    ridge.frustumCulled = false;
    scene.add(ridge);

    /* ---------------------------------------------------------------- glossy blocks */
    const cubeMaterial = (metal: number, edge: number, edgeColor: V3, near: number, far: number, trueColor = 0) =>
      keep(new THREE.ShaderMaterial({
        vertexShader: cubeVertex,
        fragmentShader: cubeFragment,
        uniforms: {
          ...envU, ...fog(near, far),
          uMetal: { value: metal }, uEdge: { value: edge }, uEdgeColor: { value: new THREE.Vector3(...edgeColor) }, uDimCube: { value: 0 }, uTrue: { value: trueColor },
        },
      }));
    const box = keep(new THREE.BoxGeometry(1, 1, 1));
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e3 = new THREE.Euler();
    const v3 = new THREE.Vector3();
    const sc = new THREE.Vector3();
    const col = new THREE.Color();

    // the opening tunnel: dark glass blocks lining the camera's way in
    const heroDir = new THREE.Vector3(
      Math.cos(ORBITS[0].el) * Math.sin(ORBITS[0].az),
      Math.sin(ORBITS[0].el),
      Math.cos(ORBITS[0].el) * Math.cos(ORBITS[0].az),
    );
    const heroTgt = new THREE.Vector3(...KEYS[0].tgt);
    const side1 = new THREE.Vector3().crossVectors(heroDir, new THREE.Vector3(0, 1, 0)).normalize();
    const side2 = new THREE.Vector3().crossVectors(side1, heroDir).normalize();
    const TUNNEL = small ? 90 : 170;
    const tunnel = new THREE.InstancedMesh(box, cubeMaterial(0.85, 0.35, [0.79, 0.64, 0.36], 30, 90), TUNNEL);
    const tunnelBase: { p: THREE.Vector3; s: number; r: THREE.Euler }[] = [];
    const rt1 = rng(11);
    for (let i = 0; i < TUNNEL; i++) {
      const u = 11 + rt1() * 50;
      const ang = rt1() * Math.PI * 2;
      const rad = 1.9 + rt1() * 4.6;
      const p = heroTgt.clone().addScaledVector(heroDir, u).addScaledVector(side1, Math.cos(ang) * rad).addScaledVector(side2, Math.sin(ang) * rad);
      p.y = Math.max(p.y, 0.4);
      tunnelBase.push({ p, s: 0.45 + rt1() * 1.2, r: new THREE.Euler(rt1() * 0.5, rt1() * Math.PI, rt1() * 0.5) });
      const g = 0.16 + rt1() * 0.14;
      tunnel.setColorAt(i, col.setRGB(g, g * 1.04, g * 1.18));
    }
    tunnel.frustumCulled = false;
    tunnel.visible = false;
    scene.add(tunnel);

    // floating blocks: shares of the world drifting past as the road goes by
    const BLOCKS = small ? 26 : 52;
    const PALETTE: V3[] = [
      [0.79, 0.64, 0.36], [0.94, 0.91, 0.84], [0.17, 0.33, 0.79], [0.37, 0.44, 0.56], [0.86, 0.47, 0.31], [0.1, 0.14, 0.27],
    ];
    const blocks = new THREE.InstancedMesh(box, cubeMaterial(0.55, 0.12, [0.95, 0.88, 0.7], 40, 120), BLOCKS);
    const blockBase: { x: number; y: number; z: number; sx: number; sy: number; sz: number; rx: number; ry: number; spin: number }[] = [];
    const rb = rng(23);
    for (let i = 0; i < BLOCKS; i++) {
      const sideX = (rb() < 0.5 ? -1 : 1) * (12.5 + rb() * 20);
      const slab = rb() < 0.3;
      const s = 0.4 + rb() * 1.4;
      blockBase.push({
        x: sideX, y: 0.8 + rb() * 7, z: -60 + rb() * 120,
        sx: s * (slab ? 2.6 : 1), sy: s * (slab ? 0.35 : 1), sz: s * (slab ? 1.4 : 1),
        rx: rb() * Math.PI, ry: rb() * Math.PI, spin: (rb() - 0.5) * 0.4,
      });
      blocks.setColorAt(i, col.setRGB(...PALETTE[i % PALETTE.length]));
    }
    blocks.frustumCulled = false;
    scene.add(blocks);

    /* ---------------------------------------------------------------- the car: points, solid token cubes, glow, scan */
    const ownerColors = OWNERS.map((o) => new THREE.Vector3(...o.color));
    const uniforms = {
      uStage: { value: 0 },
      uTime,
      uPixelRatio,
      uSize: { value: small ? 2.5 : 2.3 },
      uIntro: { value: reduced ? 1 : 0 },
      uSlice: { value: 0 },
      uSliceRange: { value: new THREE.Vector2(40, 51) },
      uScanZ: { value: 3 },
      uScanOn: { value: 0 },
      uValue: { value: 0 },
      uDim: { value: 0 },
      uReflect: { value: 0 },
      uMotion,
      uOwnerColors: { value: ownerColors },
    };

    const DUST = small ? 900 : 1800;
    const dustPos = new Float32Array(DUST * 3);
    const dustSeed = new Float32Array(DUST);
    const rd = rng(5);
    for (let i = 0; i < DUST; i++) {
      dustPos.set([(rd() - 0.5) * 34, (rd() - 0.5) * 16 + 1, (rd() - 0.5) * 40], i * 3);
      dustSeed[i] = rd();
    }
    const dustGeo = keep(new THREE.BufferGeometry());
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(dustSeed, 1));
    const dustUniforms = { uTime, uWarp: { value: 0 }, uPixelRatio, uMotion };
    const dust = new THREE.Points(
      dustGeo,
      keep(new THREE.ShaderMaterial({ vertexShader: dustVertex, fragmentShader: dustFragment, uniforms: dustUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })),
    );
    dust.frustumCulled = false;
    scene.add(dust);

    const canvasTexture = (draw: (g: CanvasRenderingContext2D) => void) => {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      draw(c.getContext("2d")!);
      return keep(new THREE.CanvasTexture(c));
    };
    // a soft pool of light under the car
    const glowTex = canvasTexture((g) => {
      const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grd.addColorStop(0, "rgba(197,161,91,0.55)");
      grd.addColorStop(0.35, "rgba(60,90,160,0.18)");
      grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, 256, 256);
    });
    const floorMat = keep(new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 }));
    const floor = new THREE.Mesh(keep(new THREE.PlaneGeometry(9, 9)), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.005;
    world.add(floor);

    // the verification scan: a thin sheet of gold light that sweeps through the car, front to back
    const scanTex = canvasTexture((g) => {
      const v = g.createLinearGradient(0, 0, 0, 256);
      v.addColorStop(0, "rgba(220,188,124,0)");
      v.addColorStop(0.5, "rgba(220,188,124,0.55)");
      v.addColorStop(1, "rgba(220,188,124,0)");
      g.fillStyle = v;
      g.fillRect(0, 0, 256, 256);
      g.globalCompositeOperation = "destination-in";
      const h = g.createLinearGradient(0, 0, 256, 0);
      h.addColorStop(0, "rgba(0,0,0,0)");
      h.addColorStop(0.2, "rgba(0,0,0,1)");
      h.addColorStop(0.8, "rgba(0,0,0,1)");
      h.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = h;
      g.fillRect(0, 0, 256, 256);
    });
    const scanMat = keep(new THREE.MeshBasicMaterial({ map: scanTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0 }));
    const scan = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.2, 1.9)), scanMat);
    scan.position.set(0, 0.7, 0);
    world.add(scan);

    // one solid gold block inside each token's shell of points, once the car has come apart
    const tokenMat = cubeMaterial(0.35, 0.1, [1, 0.94, 0.8], 60, 160, 0.6);
    const tokenCubes = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.17, 0.17, 0.17)), tokenMat, TOKENS);
    tokenCubes.frustumCulled = false;
    tokenCubes.visible = false;
    world.add(tokenCubes);

    let disposed = false;
    let centres: TokenCentres | null = null;
    let cloudLoaded = -1;

    loadCloud("/3d/car-points.bin", small ? 24000 : undefined)
      .then((cloud) => {
        if (disposed) return;
        const shapes = buildShapes(cloud);
        const geo = keep(new THREE.BufferGeometry());
        geo.setAttribute("position", new THREE.BufferAttribute(cloud.car, 3));
        geo.setAttribute("aPart", new THREE.BufferAttribute(cloud.part, 1));
        geo.setAttribute("aToken", new THREE.BufferAttribute(shapes.token, 1));
        geo.setAttribute("aDelay", new THREE.BufferAttribute(shapes.delay, 1));
        geo.setAttribute("aRand", new THREE.BufferAttribute(shapes.rand, 3));
        geo.setAttribute("aGrid", new THREE.BufferAttribute(shapes.grid, 3));
        geo.setAttribute("aClusterA", new THREE.BufferAttribute(shapes.clusterA, 3));
        geo.setAttribute("aClusterB", new THREE.BufferAttribute(shapes.clusterB, 3));
        geo.setAttribute("aRing", new THREE.BufferAttribute(shapes.ring, 3));
        geo.setAttribute("aOwnerA", new THREE.BufferAttribute(shapes.ownerA, 1));
        geo.setAttribute("aOwnerB", new THREE.BufferAttribute(shapes.ownerB, 1));
        geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.6, 0), 12);

        const make = (reflect: boolean) =>
          keep(new THREE.ShaderMaterial({
            vertexShader: particleVertex,
            fragmentShader: particleFragment,
            uniforms: { ...uniforms, uReflect: { value: reflect ? 1 : 0 } },
            transparent: true,
            depthWrite: false,
            blending: THREE.CustomBlending,
            blendSrc: THREE.OneFactor,
            blendDst: THREE.OneMinusSrcAlphaFactor,
          }));
        world.add(new THREE.Points(geo, make(true)), new THREE.Points(geo, make(false)));
        centres = shapes.centres;
        tokenCubes.visible = true;
      })
      .catch(() => document.documentElement.classList.add("no-webgl"));

    // where each token's solid block is: the same blend between shapes as its points (see the particle shader)
    const ownerRGB = OWNERS.map((o) => o.color);
    const tokenColor = (shape: number, t: number, c: TokenCentres): V3 => {
      if (shape === 2) return ownerRGB[c.ownerA[t]] as unknown as V3;
      if (shape === 3) return ownerRGB[c.ownerB[t]] as unknown as V3;
      if (shape === 1) {
        const k = t / 99;
        return [0.96 + (0.77 - 0.96) * k, 0.93 + (0.63 - 0.93) * k, 0.86 + (0.36 - 0.86) * k];
      }
      const k = 0.5 + 0.5 * Math.sin(t * 0.63);
      return [0.77 + 0.23 * k, 0.63 + 0.29 * k, 0.36 + 0.39 * k];
    };
    const tokenPos = (shape: number, t: number, c: TokenCentres, ringAng: number, out: THREE.Vector3) => {
      const src = shape === 1 ? c.grid : shape === 2 ? c.clusterA : shape === 3 ? c.clusterB : shape === 4 ? c.ring : c.car;
      out.set(src[t * 3], src[t * 3 + 1], src[t * 3 + 2]);
      if (shape === 4) {
        const x = out.x, z = out.z;
        out.x = Math.cos(ringAng) * x - Math.sin(ringAng) * z;
        out.z = Math.sin(ringAng) * x + Math.cos(ringAng) * z;
      }
      return out;
    };
    const pa = new THREE.Vector3();
    const pb = new THREE.Vector3();
    const updateTokens = (stage: number, time: number, dim: number) => {
      if (!centres) return;
      const ringAng = time * 0.12 * uMotion.value;
      let any = false;
      for (let t = 0; t < TOKENS; t++) {
        const delay = (t / TOKENS) * 0.75 + 0.125;
        const s = clamp(stage + (0.5 - delay) * 0.3, 0, 12);
        const i = Math.floor(s);
        const j = Math.min(i + 1, 12);
        const e = smooth(clamp((s - i - 0.2) / 0.6));
        const A = STAGE_SHAPES[i], B = STAGE_SHAPES[j];
        const tokenness = (A ? 1 - e : 0) + (B ? e : 0);
        const size = smooth(clamp((tokenness - 0.35) / 0.65));
        if (size > 0) any = true;
        tokenPos(A, t, centres, ringAng, pa);
        tokenPos(B, t, centres, ringAng, pb);
        pa.lerp(pb, e);
        m4.compose(pa, q.identity(), sc.setScalar(Math.max(size, 1e-4)));
        tokenCubes.setMatrixAt(t, m4);
        const ca = tokenColor(A || B, t, centres), cb = tokenColor(B || A, t, centres);
        tokenCubes.setColorAt(t, col.setRGB(ca[0] + (cb[0] - ca[0]) * e, ca[1] + (cb[1] - ca[1]) * e, ca[2] + (cb[2] - ca[2]) * e));
      }
      tokenCubes.visible = any;
      tokenCubes.instanceMatrix.needsUpdate = true;
      if (tokenCubes.instanceColor) tokenCubes.instanceColor.needsUpdate = true;
      tokenMat.uniforms.uDimCube.value = dim * 0.62;
    };

    /* ---------------------------------------------------------------- the final pass */
    const target = new THREE.WebGLRenderTarget(1, 1, { samples: small ? 0 : dpr > 1 ? 2 : 4, depthBuffer: true });
    disposables.push(target);
    const postU = {
      tScene: { value: target.texture },
      uRes: { value: new THREE.Vector2(1, 1) },
      uTime,
      uCA: { value: 1 },
      uCloudAmt: { value: 0 },
      uCloud: envU.uCloud,
      uCloudPhase: { value: 0 },
      uGrain: { value: small ? 0.07 : 0.085 },
      uVignette: { value: 0.55 },
    };
    const postScene = new THREE.Scene();
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const postQuad = new THREE.Mesh(
      keep(new THREE.PlaneGeometry(2, 2)),
      keep(new THREE.ShaderMaterial({ vertexShader: postVertex, fragmentShader: postFragment, uniforms: postU, depthTest: false, depthWrite: false })),
    );
    postQuad.frustumCulled = false;
    postScene.add(postQuad);

    /* ---------------------------------------------------------------- page, pointer, size */
    const markers = () => Array.from(document.querySelectorAll<HTMLElement>("[data-stage]"));
    let marks = markers();
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let W = 0, H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      renderer.setPixelRatio(dpr);
      uPixelRatio.value = dpr;
      renderer.setSize(W, H, false);
      const w = Math.max(1, Math.floor(W * dpr)), h = Math.max(1, Math.floor(H * dpr));
      target.setSize(w, h);
      postU.uRes.value.set(w, h);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      marks = markers();
    };
    resize();
    window.addEventListener("resize", resize);

    let stage = pageStage(marks);
    const intro = !reduced && stage < 0.4; // fly in through the tunnel only when the visit starts at the top
    tunnel.visible = intro;
    let last = performance.now();
    let t = 0; // seconds of scene time (stands still while the tab is hidden)
    let frameTime = 1 / 60;
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const toCam = new THREE.Vector3();
    let first = true;

    renderer.setAnimationLoop(() => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (document.hidden) return;
      t += dt;
      uTime.value = t;

      // if frames run long once things have settled, render at a lower resolution (once)
      frameTime += (dt - frameTime) * 0.05;
      if (t > 6 && dpr > 1 && frameTime > 0.03) {
        dpr = 1;
        resize();
      }

      // the opening flight, and the car gathering as the camera arrives
      const ip = intro ? clamp(t / INTRO_SECONDS) : 1;
      const fly = 1 - Math.pow(1 - ip, 3);
      if (centres && !reduced) {
        if (cloudLoaded < 0) cloudLoaded = Math.max(t, intro ? 1.1 : 0);
        uniforms.uIntro.value = clamp((t - cloudLoaded) / 2.6);
      }

      // ease towards the page's stage
      const before = stage;
      stage += (pageStage(marks) - stage) * (1 - Math.exp(-dt * (reduced ? 30 : 3.2)));
      const speed = Math.abs(stage - before) / Math.max(dt, 1e-3);
      const s = clamp(stage, 0, 13);
      uniforms.uStage.value = Math.min(s, 12);

      uniforms.uSlice.value = bump(s, 1, 0.75);
      uniforms.uScanOn.value = bump(s, 3, 0.9);
      uniforms.uScanZ.value = 2.7 - 5.4 * clamp((s - 2.55) / 0.9);
      uniforms.uValue.value = bump(s, 4, 0.8);
      uniforms.uDim.value = Math.max(bump(s, 10, 0.85), clamp((s - 12) * 1.2) * 0.9);
      dustUniforms.uWarp.value = reduced ? 0 : bump(s, 11, 0.85);

      // the world: colours, the road streaming past, cloud at the crossings
      envAt(s, env);
      applyEnv();
      const travel = s * TRAVEL_PER_STAGE + (reduced ? 0 : t * 0.9) - (1 - fly) * 30;
      uTravel.value = travel;
      let cloud = 0;
      for (const c of CLOUD_AT) cloud = Math.max(cloud, bump(s, c, 0.38));
      postU.uCloudAmt.value = cloud * (reduced ? 0.7 : 1);
      postU.uCloudPhase.value = travel * 0.05;
      postU.uCA.value = reduced ? 0.6 : 1 + Math.min(speed, 3) * 0.7 + (1 - fly) * 2.5;

      // camera between the two nearest keyframes, orbiting the car (never cutting through it)
      const i = Math.min(Math.floor(Math.min(s, 12)), 11);
      const f = smooth(clamp(Math.min(s, 12) - i));
      const k0 = ORBITS[i], k1 = ORBITS[Math.min(i + 1, 12)];
      a.set(...KEYS[i].tgt);
      b.set(...KEYS[Math.min(i + 1, 12)].tgt);
      tgt.lerpVectors(a, b, f);
      let dAz = k1.az - k0.az;
      if (dAz > Math.PI) dAz -= Math.PI * 2;
      if (dAz < -Math.PI) dAz += Math.PI * 2;
      const az = k0.az + dAz * f;
      const el = k0.el + (k1.el - k0.el) * f;
      // phones stand further back, and further still for the wide owner clusters (stages 6 to 8)
      const phone = small ? 1.6 * (1 + 0.75 * clamp(1.5 - Math.abs(s - 7))) : 1;
      // ease out a little between keys, so moves read as a sweep rather than a dolly
      const r = (k0.r + (k1.r - k0.r) * f) * (1 + Math.sin(f * Math.PI) * 0.12 * (Math.abs(dAz) > 0.6 ? 1 : 0)) * phone;
      pos.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(r).add(tgt);
      if (fly < 1) pos.addScaledVector(toCam.subVectors(pos, tgt).normalize(), INTRO_DISTANCE * (1 - fly));
      let off = KEYS[i].off + (KEYS[Math.min(i + 1, 12)].off - KEYS[i].off) * f;
      if (small) off = 0;

      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 2.5));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 2.5));
      if (!reduced && !small) {
        pos.x += pointer.x * 0.35;
        pos.y -= pointer.y * 0.2;
      }
      camera.position.copy(pos);
      camera.lookAt(tgt);
      // shift the scene sideways (desktop) or up (phone) to leave room for the words
      camera.setViewOffset(W, H, -off * W, small ? H * 0.24 : 0, W, H);

      // the sun keeps its place in the picture as the camera swings round
      const heading = Math.atan2(tgt.x - pos.x, tgt.z - pos.z) + env.sunYaw;
      (envU.uSunDir.value as THREE.Vector3).set(Math.cos(env.sunElev) * Math.sin(heading), Math.sin(env.sunElev), Math.cos(env.sunElev) * Math.cos(heading));

      sky.position.copy(pos);
      stars.position.copy(pos);
      ground.position.set(Math.round(pos.x), 0, Math.round(pos.z));

      // a slight sway at the start and the end of the journey (small, so the car stays true to the road)
      const idle = Math.max(clamp(1 - s), clamp(s - 11.2));
      world.rotation.y = reduced ? 0 : Math.sin(t * 0.18) * 0.08 * idle;
      floorMat.opacity = 0.5 * (1 - uniforms.uDim.value);
      scan.position.z = uniforms.uScanZ.value;
      scanMat.opacity = uniforms.uScanOn.value * 0.7;
      scan.visible = uniforms.uScanOn.value > 0.01;
      updateTokens(Math.min(s, 12), t, uniforms.uDim.value);

      // the tunnel, until the camera is through it
      if (tunnel.visible) {
        const fade = clamp(1 - (t - INTRO_SECONDS) / 1.2) * clamp(1 - s / 0.4);
        if (fade <= 0) tunnel.visible = false;
        for (let k = 0; k < TUNNEL; k++) {
          const tb = tunnelBase[k];
          e3.set(tb.r.x + t * 0.05, tb.r.y + t * 0.04, tb.r.z);
          m4.compose(tb.p, q.setFromEuler(e3), sc.setScalar(tb.s * fade));
          tunnel.setMatrixAt(k, m4);
        }
        tunnel.instanceMatrix.needsUpdate = true;
      }

      // floating blocks stream past with the road, shrinking away near the camera and at the ends of their run
      for (let k = 0; k < BLOCKS; k++) {
        const bb = blockBase[k];
        const z = ((((bb.z - travel) % 120) + 180) % 120) - 60;
        v3.set(bb.x, bb.y + Math.sin(t * 0.3 * uMotion.value + k) * 0.25, z);
        const near = clamp((v3.distanceTo(pos) - 1.5) / 3);
        const ends = clamp((60 - Math.abs(z)) / 10);
        const k2 = near * ends;
        e3.set(bb.rx + t * bb.spin * uMotion.value, bb.ry + t * bb.spin * 0.7 * uMotion.value, 0);
        m4.compose(v3, q.setFromEuler(e3), sc.set(bb.sx * k2 + 1e-4, bb.sy * k2 + 1e-4, bb.sz * k2 + 1e-4));
        blocks.setMatrixAt(k, m4);
      }
      blocks.instanceMatrix.needsUpdate = true;

      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(postScene, postCam);

      if (first) {
        first = false;
        document.documentElement.classList.add("scene-ready");
      }
    });

    return () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="experience" ref={host} aria-hidden="true" />;
}
