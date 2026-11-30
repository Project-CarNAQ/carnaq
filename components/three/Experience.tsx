"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { loadCloud, buildShapes, OWNERS } from "./shapes";
import { particleVertex, particleFragment, dustVertex, dustFragment } from "./shaders";

/*
  The fixed, full-screen WebGL layer behind the page. Every panel on the page carries data-stage="n"; as a panel's
  centre crosses the middle of the screen the scene eases to that stage: the camera moves to its keyframe and the
  particles blend into that stage's shape (see STAGE_SHAPES in shaders.ts).

  Stages: 0 hero · 1 opportunity · 2 solution · 3 verify · 4 value · 5 tokenize · 6 participate · 7 Musharakah ·
  8 buyback · 9 trust ring · 10 preview · 11 vision · 12 early access (13+ dims for FAQ and footer).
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
  { pos: [9.6, 1.4, 0.4], tgt: [0, 0.75, 0], off: 0.2 }, // 6 clusters
  { pos: [9.2, 1.6, 1.1], tgt: [0, 0.75, 0], off: 0.2 }, // 7 Musharakah
  { pos: [9.2, 1.6, -1.1], tgt: [0, 0.75, 0], off: 0.2 }, // 8 buyback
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

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
const bump = (s: number, c: number, w: number) => Math.max(0, 1 - Math.abs(s - c) / w);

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

export function Experience() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = matchMedia("(max-width: 767px)").matches || matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch {
      document.documentElement.classList.add("no-webgl");
      return;
    }
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const world = new THREE.Group();
    scene.add(world);

    const ownerColors = OWNERS.map((o) => new THREE.Vector3(...o.color));
    const uniforms = {
      uStage: { value: 0 },
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uSize: { value: small ? 2.4 : 2.1 },
      uIntro: { value: reduced ? 1 : 0 },
      uSlice: { value: 0 },
      uSliceRange: { value: new THREE.Vector2(40, 51) },
      uScanZ: { value: 3 },
      uScanOn: { value: 0 },
      uValue: { value: 0 },
      uDim: { value: 0 },
      uReflect: { value: 0 },
      uMotion: { value: reduced ? 0 : 1 },
      uOwnerColors: { value: ownerColors },
    };

    // starfield dust
    const DUST = small ? 900 : 1800;
    const dustPos = new Float32Array(DUST * 3);
    const dustSeed = new Float32Array(DUST);
    for (let i = 0; i < DUST; i++) {
      dustPos.set([(Math.random() - 0.5) * 34, (Math.random() - 0.5) * 16 + 1, (Math.random() - 0.5) * 40], i * 3);
      dustSeed[i] = Math.random();
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(dustSeed, 1));
    const dustUniforms = { uTime: uniforms.uTime, uWarp: { value: 0 }, uPixelRatio: uniforms.uPixelRatio, uMotion: uniforms.uMotion };
    const dust = new THREE.Points(
      dustGeo,
      new THREE.ShaderMaterial({ vertexShader: dustVertex, fragmentShader: dustFragment, uniforms: dustUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    scene.add(dust);

    // a soft pool of light under the car
    const glowTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const g = c.getContext("2d")!;
      const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grd.addColorStop(0, "rgba(197,161,91,0.55)");
      grd.addColorStop(0.35, "rgba(60,90,160,0.18)");
      grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    })();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 9),
      new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    world.add(floor);

    // the verification scan: a thin sheet of gold light that sweeps through the car, front to back
    const scanTex = (() => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      const g = c.getContext("2d")!;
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
      return new THREE.CanvasTexture(c);
    })();
    const scan = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 1.9),
      new THREE.MeshBasicMaterial({ map: scanTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0 }),
    );
    scan.position.set(0, 0.7, 0);
    world.add(scan);

    let disposed = false;
    let particles: THREE.Points | null = null;
    let reflection: THREE.Points | null = null;

    loadCloud("/3d/car-points.bin", small ? 24000 : undefined)
      .then((cloud) => {
        if (disposed) return;
        const shapes = buildShapes(cloud);
        const geo = new THREE.BufferGeometry();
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
          new THREE.ShaderMaterial({
            vertexShader: particleVertex,
            fragmentShader: particleFragment,
            uniforms: { ...uniforms, uReflect: { value: reflect ? 1 : 0 } },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
        particles = new THREE.Points(geo, make(false));
        reflection = new THREE.Points(geo, make(true));
        world.add(reflection, particles);
        document.documentElement.classList.add("scene-ready");
      })
      .catch(() => document.documentElement.classList.add("no-webgl"));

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
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      marks = markers();
    };
    resize();
    window.addEventListener("resize", resize);

    let stage = pageStage(marks);
    const clock = new THREE.Clock();
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    let introStart = -1;

    renderer.setAnimationLoop(() => {
      if (document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      uniforms.uTime.value = t;

      if (particles && !reduced) {
        if (introStart < 0) introStart = t;
        uniforms.uIntro.value = clamp((t - introStart) / 2.6);
      }

      // ease towards the page's stage
      const target = pageStage(marks);
      stage += (target - stage) * (1 - Math.exp(-dt * (reduced ? 30 : 3.2)));
      const s = clamp(stage, 0, 13);
      uniforms.uStage.value = Math.min(s, 12);

      uniforms.uSlice.value = bump(s, 1, 0.75);
      uniforms.uScanOn.value = bump(s, 3, 0.9);
      uniforms.uScanZ.value = 2.7 - 5.4 * clamp((s - 2.55) / 0.9);
      uniforms.uValue.value = bump(s, 4, 0.8);
      uniforms.uDim.value = Math.max(bump(s, 10, 0.85), clamp((s - 12) * 1.2) * 0.9);
      dustUniforms.uWarp.value = reduced ? 0 : bump(s, 11, 0.85);

      // camera between the two nearest keyframes, orbiting the car (never cutting through it)
      const i = Math.min(Math.floor(Math.min(s, 12)), 11);
      const f = smooth(clamp(Math.min(s, 12) - i));
      const k0 = ORBITS[i], k1 = ORBITS[Math.min(i + 1, 12)];
      a.set(...KEYS[i].tgt); b.set(...KEYS[Math.min(i + 1, 12)].tgt);
      tgt.lerpVectors(a, b, f);
      let dAz = k1.az - k0.az;
      if (dAz > Math.PI) dAz -= Math.PI * 2;
      if (dAz < -Math.PI) dAz += Math.PI * 2;
      const az = k0.az + dAz * f;
      const el = k0.el + (k1.el - k0.el) * f;
      // ease out a little between keys, so moves read as a sweep rather than a dolly
      // phones stand further back, and further still for the wide owner clusters (stages 6 to 8)
      const phone = small ? 1.6 * (1 + 0.75 * clamp(1.5 - Math.abs(s - 7))) : 1;
      const r = (k0.r + (k1.r - k0.r) * f) * (1 + Math.sin(f * Math.PI) * 0.12 * (Math.abs(dAz) > 0.6 ? 1 : 0)) * phone;
      pos.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(r).add(tgt);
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

      // a slow idle turn at the start and the end of the journey
      const idle = Math.max(clamp(1 - s), clamp(s - 11.2));
      world.rotation.y = reduced ? 0 : Math.sin(t * 0.18) * 0.32 * idle;
      floor.material.opacity = 0.5 * (1 - uniforms.uDim.value);
      scan.position.z = uniforms.uScanZ.value;
      scan.material.opacity = uniforms.uScanOn.value * 0.7;
      scan.visible = uniforms.uScanOn.value > 0.01;

      renderer.render(scene, camera);
    });

    return () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="experience" ref={host} aria-hidden="true" />;
}
