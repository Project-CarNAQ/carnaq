/*
  Shaders for the CarNAQ journey.

  Particles: each point carries its position in every shape; uStage (0..12, one step per scroll panel) picks the pair
  of shapes to blend between, with a per-point delay so the car comes apart and reassembles in waves.
  Shapes: 0 car, 1 token grid, 2 owner clusters (Musharakah), 3 clusters after buyback, 4 ledger ring.

  The world round it (sky, sun, sea or road, horizon, glossy blocks) reads the current world's colours from the ENV
  uniforms (see worlds.ts), and a final pass adds cloud, grain, colour fringing and a vignette.
*/

// Which shape each scroll stage shows. Keep in step with STAGES in Experience.tsx and the panels on the page.
export const STAGE_SHAPES = [0, 0, 0, 0, 0, 1, 2, 2, 3, 4, 0, 0, 0];

/* ------------------------------------------------------------------ the world's colours, shared by every shader */
const ENV = /* glsl */ `
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uSun;
uniform vec3 uSunLow;
uniform vec3 uSunDir;
uniform float uSunSize;
uniform float uSunGlow;
uniform float uStripes;
uniform vec3 uGround;
uniform vec3 uGrid;
uniform float uGridAlpha;
uniform float uRoad;
uniform float uReflect;
uniform float uSunReflect;
uniform vec3 uMtnBase;
uniform vec3 uMtnTop;
uniform float uMtnHeight;
uniform float uRough;
uniform float uVoxel;
uniform float uStars;
uniform float uTime;
uniform float uTravel;

vec3 skyColor(vec3 d) {
  float h = d.y;
  vec3 c = mix(uSkyHorizon, uSkyTop, pow(clamp(h, 0.0, 1.0), 0.5));
  c = mix(c, uSkyHorizon * 0.55, clamp(-h * 4.0, 0.0, 1.0)); // below the horizon, seen in reflections
  float k = max(dot(d, uSunDir), 0.0);
  // a wide haze spread along the horizon and a tight halo round the sun
  float haze = pow(k, 6.0) * (1.0 - clamp(abs(h) * 2.5, 0.0, 1.0) * 0.6);
  float halo = pow(k, 90.0);
  c += mix(uSunLow, uSun, 0.4) * (haze * 0.55 + halo * 0.5) * uSunGlow;
  return c;
}
`;

/* ------------------------------------------------------------------ sky dome with the sun */
export const skyVertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vDir = w.xyz - cameraPosition;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const skyFragment = /* glsl */ `
${ENV}
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  vec3 c = skyColor(d);
  float ang = acos(clamp(dot(d, uSunDir), -1.0, 1.0));
  if (uSunSize > 0.001 && ang < uSunSize * 1.05) {
    vec3 right = normalize(cross(uSunDir, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, uSunDir);
    float v = dot(d, up) / uSunSize; // -1 at the bottom of the disc, 1 at the top
    float disc = 1.0 - smoothstep(uSunSize * 0.985, uSunSize, ang);
    // bands cut through the lower half, wider towards the bottom
    float k = clamp(0.3 - v, 0.0, 2.0);
    float cut = step(0.001, k) * step(fract(k * 4.0), k * 0.42);
    disc *= 1.0 - cut * uStripes;
    vec3 sc = mix(uSunLow, uSun, smoothstep(-0.9, 0.7, v));
    c = mix(c, sc * 1.05, disc);
  }
  gl_FragColor = vec4(c, 1.0);
}
`;

/* ------------------------------------------------------------------ stars: a fixed shell round the camera */
export const starVertex = /* glsl */ `
attribute float aSeed;
uniform float uStars;
uniform float uPixelRatio;
uniform float uTime;
uniform float uMotion;
varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (1.0 + aSeed * 1.6) * uPixelRatio;
  float up = smoothstep(0.02, 0.25, normalize(position).y);
  vA = uStars * up * (0.3 + 0.7 * fract(aSeed * 17.3)) * (0.7 + 0.3 * sin(uTime * uMotion * 1.3 + aSeed * 60.0));
}
`;

export const starFragment = /* glsl */ `
varying float vA;
void main() {
  float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
  if (a * vA < 0.01) discard;
  gl_FragColor = vec4(vec3(1.0, 0.97, 0.9), a * vA);
}
`;

/* ------------------------------------------------------------------ ground: sea or road with a moving grid */
export const groundVertex = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const groundFragment = /* glsl */ `
${ENV}
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vWorld;

float gridLine(vec2 p) {
  vec2 fw = max(fwidth(p), vec2(1e-4));
  vec2 g = abs(fract(p - 0.5) - 0.5) / fw;
  return 1.0 - min(min(g.x, g.y), 1.0);
}

void main() {
  // the world streams past: the car is driving towards +z
  vec2 p = vec2(vWorld.x, vWorld.z + uTravel);
  float dist = length(vWorld.xz - cameraPosition.xz);
  float near = 1.0 - smoothstep(uFogNear, uFogFar, dist);
  vec3 c = uGround;

  float ax = abs(vWorld.x);
  float road = (1.0 - smoothstep(2.2, 2.26, ax)) * uRoad;
  float fine = gridLine(p) * (1.0 - smoothstep(8.0, 40.0, dist));
  float major = gridLine(p / 4.0) * (1.0 - smoothstep(18.0, 100.0, dist));
  c += uGrid * (fine * 0.35 + major * 0.8) * uGridAlpha * (1.0 - road);
  c = mix(c, uGround * 0.45, road);
  // dashed gold lines along the road's edges
  float edge = (1.0 - smoothstep(0.035, 0.07, abs(ax - 2.1))) * step(fract(p.y / 4.0), 0.62) * uRoad;
  c = mix(c, vec3(0.86, 0.72, 0.45), edge * 0.85 * (1.0 - smoothstep(30.0, 90.0, dist)));

  // a gloss that mirrors the sky, rippled a little, with a glint under the sun
  vec3 V = normalize(vWorld - cameraPosition);
  vec2 wave = vec2(sin(p.y * 0.9 + uTime * 0.6), cos(p.x * 0.7 - uTime * 0.5)) * 0.012;
  vec3 R = reflect(V, normalize(vec3(wave.x, 1.0, wave.y)));
  c += skyColor(R) * uReflect;
  c += mix(uSunLow, uSun, 0.5) * pow(max(dot(R, uSunDir), 0.0), 90.0) * uSunReflect * 1.4;

  c = mix(uSkyHorizon, c, near);
  gl_FragColor = vec4(c, 1.0);
}
`;

/* ------------------------------------------------------------------ the horizon: hills, dunes, cloud banks or block cliffs */
export const ridgeVertex = /* glsl */ `
${ENV}
attribute float aAng;
attribute float aTop;
varying float vTop;
varying float vAng;

float ridge(float a) {
  float h = 0.55 + 0.25 * sin(a * 2.0 + 1.3) + 0.16 * sin(a * 5.0 + 0.4) + 0.08 * sin(a * 9.0 + 4.0);
  h += uRough * (0.12 * sin(a * 23.0 + 2.1) + 0.06 * sin(a * 47.0 + 0.7) + 0.03 * sin(a * 97.0));
  return clamp(h, 0.05, 1.25);
}

void main() {
  float aq = (floor(aAng * 36.0) + 0.5) / 36.0;
  float blocky = ridge(aq) * (0.8 + 0.4 * fract(sin(aq * 91.7) * 437.5));
  float h = mix(ridge(aAng), blocky, uVoxel);
  vec3 p = vec3(sin(aAng) * 140.0, aTop * h * uMtnHeight * 20.0, cos(aAng) * 140.0);
  vTop = aTop;
  vAng = aAng;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

export const ridgeFragment = /* glsl */ `
${ENV}
varying float vTop;
varying float vAng;
void main() {
  vec3 c = mix(uMtnBase, uMtnTop, pow(vTop, 1.2));
  float facing = dot(vec2(sin(vAng), cos(vAng)), normalize(uSunDir.xz + 1e-4));
  float back = smoothstep(0.6, 1.0, facing);
  c = mix(c, uMtnBase * 0.7, back * 0.45);                                   // backlit near the sun
  c += mix(uSunLow, uSun, 0.5) * pow(vTop, 8.0) * back * 0.35 * uSunGlow;      // a rim of light on the crest
  c = mix(uSkyHorizon, c, 0.25 + 0.75 * smoothstep(0.0, 0.45, vTop));          // haze at the foot
  gl_FragColor = vec4(c, 1.0);
}
`;

/* ------------------------------------------------------------------ glossy blocks (instanced): tokens and floating shapes */
export const cubeVertex = /* glsl */ `
varying vec3 vN;
varying vec3 vW;
varying vec3 vCol;
varying vec2 vUv;
void main() {
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
    m = m * instanceMatrix;
  #endif
  vec4 w = m * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(m) * normal);
  vUv = uv;
  #ifdef USE_INSTANCING_COLOR
    vCol = instanceColor;
  #else
    vCol = vec3(1.0);
  #endif
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const cubeFragment = /* glsl */ `
${ENV}
uniform float uMetal;
uniform float uEdge;
uniform vec3 uEdgeColor;
uniform float uDimCube;
uniform float uTrue; // how much of the block's own colour shows through the lighting (tokens keep their owner colour)
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vN;
varying vec3 vW;
varying vec3 vCol;
varying vec2 vUv;
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  vec3 L = normalize(uSunDir + vec3(0.0, 0.6, 0.0));
  vec3 R = reflect(-V, N);
  float diff = max(dot(N, L), 0.0);
  vec3 hemi = mix(uGround * 1.5 + uSkyHorizon * 0.2, uSkyTop * 0.6 + uSkyHorizon * 0.5, N.y * 0.5 + 0.5);
  vec3 sunC = mix(uSunLow, uSun, 0.5);
  vec3 c = vCol * (hemi + sunC * diff * 0.75);
  vec3 envC = skyColor(R);
  c = mix(c, vCol * envC * 1.8 + envC * 0.15, uMetal);
  c += envC * pow(1.0 - max(dot(N, V), 0.0), 4.0) * 0.5;
  c += sunC * pow(max(dot(R, L), 0.0), 40.0) * 0.9;
  c = mix(c, vCol * (0.75 + 0.35 * diff + 0.2 * N.y), uTrue);
  vec2 e2 = min(vUv, 1.0 - vUv);
  c = mix(c, uEdgeColor, (1.0 - smoothstep(0.0, 0.06, min(e2.x, e2.y))) * uEdge);
  c *= 1.0 - uDimCube;
  c = mix(c, uSkyHorizon, smoothstep(uFogNear, uFogFar, length(vW - cameraPosition)));
  gl_FragColor = vec4(c, 1.0);
}
`;

/* ------------------------------------------------------------------ the car's particles */
export const particleVertex = /* glsl */ `
attribute float aPart;
attribute float aToken;
attribute float aDelay;
attribute vec3 aRand;
attribute vec3 aGrid;
attribute vec3 aClusterA;
attribute vec3 aClusterB;
attribute vec3 aRing;
attribute float aOwnerA;
attribute float aOwnerB;

uniform float uStage;
uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;
uniform float uIntro;
uniform float uSlice;
uniform vec2 uSliceRange;
uniform float uScanZ;
uniform float uScanOn;
uniform float uValue;
uniform float uDim;
uniform float uReflect;
uniform float uMotion;
uniform vec3 uOwnerColors[4];

varying vec3 vColor;
varying float vAlpha;

const int SHAPE[13] = int[13](${STAGE_SHAPES.join(", ")});

vec3 shapePos(int s) {
  if (s == 1) return aGrid;
  if (s == 2) return aClusterA;
  if (s == 3) return aClusterB;
  if (s == 4) {
    float a = uTime * 0.12 * uMotion;
    vec3 p = aRing;
    p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
    return p;
  }
  return position;
}

vec3 carColor() {
  if (aPart < 0.5) return vec3(0.93, 0.88, 0.78) * 0.62;   // body
  if (aPart < 1.5) return vec3(0.42, 0.56, 0.86) * 0.45;   // glass
  if (aPart < 2.5) return vec3(0.86, 0.68, 0.38) * 0.95;   // rims
  if (aPart < 3.5) return vec3(0.52, 0.55, 0.62) * 0.34;   // tyres
  return vec3(1.0, 0.88, 0.62) * 1.05;                       // lights
}

vec3 shapeColor(int s, vec3 car) {
  if (s == 2) return uOwnerColors[int(aOwnerA + 0.5)] * 1.15;
  if (s == 3) return uOwnerColors[int(aOwnerB + 0.5)] * 1.15;
  if (s == 1) return mix(vec3(0.96, 0.93, 0.86), uOwnerColors[0], aToken / 99.0) * 0.8;
  if (s == 4) return mix(uOwnerColors[0], vec3(1.0, 0.92, 0.75), 0.5 + 0.5 * sin(aToken * 0.63)) * 0.85;
  return car;
}

float shapeSize(int s) {
  if (s != 0) return 1.3;
  if (aPart > 3.5) return 1.15;
  if (aPart > 2.5) return 0.85;
  return 1.0;
}

void main() {
  // this point's own stage: a little early or late, so shapes change in a wave
  // (the spread stays under the settle margin, so at a whole stage every point has arrived)
  float s = clamp(uStage + (0.5 - aDelay) * 0.3, 0.0, 12.0);
  int i = int(floor(s));
  int j = min(i + 1, 12);
  float e = smoothstep(0.2, 0.8, fract(s));
  int A = SHAPE[i];
  int B = SHAPE[j];

  vec3 pos = mix(shapePos(A), shapePos(B), e);
  // points arc out of the line between shapes instead of sliding straight
  if (A != B) pos += aRand * sin(3.14159 * e) * 0.85;

  // on load, points gather from a wide cloud
  float intro = smoothstep(aDelay * 0.55, aDelay * 0.55 + 0.45, uIntro);
  pos = mix(aRand * vec3(7.0, 4.0, 7.0) + vec3(0.0, 0.6, 0.0), pos, intro);

  vec3 carCol = carColor();
  vec3 col = mix(shapeColor(A, carCol), shapeColor(B, carCol), e);
  float carness = (A == 0 ? 1.0 - e : 0.0) + (B == 0 ? e : 0.0);

  // chapter 02: one slice of the car (a share) lights up, the rest dims
  float inSlice = step(uSliceRange.x, aToken) * step(aToken, uSliceRange.y);
  float sl = uSlice * carness;
  col = mix(col * (1.0 - 0.7 * sl), vec3(1.0, 0.8, 0.45) * 1.5, inSlice * sl);

  // verification: a scanning plane sweeps from the front; checked points warm up
  float band = smoothstep(0.22, 0.0, abs(pos.z - uScanZ)) * uScanOn * carness;
  float checked = step(uScanZ, pos.z) * uScanOn * carness;
  col = mix(col, col * vec3(1.2, 1.02, 0.72) + vec3(0.06, 0.04, 0.0), checked * 0.7);
  col += vec3(1.0, 0.82, 0.48) * band * 2.2;

  // valuation: the whole car takes on a gold sheen
  col = mix(col, vec3(0.92, 0.74, 0.42) * (0.45 + 0.5 * step(2.5, aPart)), uValue * carness * 0.65);

  col *= 1.0 - 0.62 * uDim;

  float twinkle = 0.8 + 0.2 * sin(uTime * 1.7 * uMotion + aDelay * 53.0);
  float alpha = twinkle * intro;

  if (uReflect > 0.5) {
    pos.y = -pos.y;
    alpha *= 0.13 * (1.0 - clamp(-pos.y / 1.3, 0.0, 1.0));
  }

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * mix(shapeSize(A), shapeSize(B), e) * uPixelRatio * (7.5 / -mv.z);
  vColor = col;
  vAlpha = alpha;
}
`;

// Premultiplied output: the point adds its light and also shades what is behind it, so the car still reads in
// front of a bright sky or the sun.
export const particleFragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a *= a;
  if (a < 0.01) discard;
  float k = a * vAlpha;
  gl_FragColor = vec4(vColor * k * 1.45, k * 0.85);
}
`;

export const dustVertex = /* glsl */ `
attribute float aSeed;
uniform float uTime;
uniform float uWarp;
uniform float uPixelRatio;
uniform float uMotion;
varying float vAlpha;
varying vec3 vColor;
void main() {
  vec3 p = position;
  float t = uTime * uMotion;
  p.y += sin(t * 0.25 + aSeed * 6.28) * 0.35;
  // in the vision chapter the dust streams past like a road at speed
  p.z = mod(p.z + t * (0.15 + uWarp * 9.0) + 20.0, 40.0) - 20.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (1.2 + aSeed * 2.2) * uPixelRatio * (6.0 / -mv.z) * (1.0 + uWarp * 1.5);
  vAlpha = (0.25 + 0.55 * fract(aSeed * 13.7)) * (0.7 + 0.3 * sin(t * 2.0 + aSeed * 40.0));
  float k = fract(aSeed * 7.31);
  vColor = k < 0.5 ? vec3(0.95, 0.93, 0.88) : (k < 0.8 ? vec3(0.55, 0.7, 1.0) : vec3(0.9, 0.72, 0.4));
}
`;

export const dustFragment = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.1, d);
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a * vAlpha);
}
`;

/* ------------------------------------------------------------------ final pass: cloud, colour fringing, vignette, grain */
export const postVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const postFragment = /* glsl */ `
uniform sampler2D tScene;
uniform vec2 uRes;
uniform float uTime;
uniform float uCA;
uniform float uCloudAmt;
uniform vec3 uCloud;
uniform float uCloudPhase;
uniform float uGrain;
uniform float uVignette;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return s;
}

void main() {
  vec2 c = vUv - 0.5;
  float r2 = dot(c, c);
  // colour fringing, strongest at the edges and while the camera moves fast
  vec2 off = c * (0.0025 + r2 * 0.02) * uCA;
  vec3 col = vec3(texture2D(tScene, vUv + off).r, texture2D(tScene, vUv).g, texture2D(tScene, vUv - off).b);

  // flying through cloud: three layers rush towards the camera as it travels
  if (uCloudAmt > 0.001) {
    vec2 q = c * vec2(uRes.x / uRes.y, 1.0);
    float dens = 0.0;
    for (int k = 0; k < 3; k++) {
      float z = fract(uCloudPhase + float(k) / 3.0);
      float n = fbm(q * mix(3.2, 0.45, z) + float(k) * 7.31);
      dens += smoothstep(0.38, 0.72, n) * sin(3.14159 * z);
    }
    dens = clamp(dens * uCloudAmt * 1.25, 0.0, 1.0);
    dens = max(dens, smoothstep(0.72, 1.0, uCloudAmt));
    vec3 cc = uCloud * (0.82 + 0.3 * fbm(q * 5.0 + uTime * 0.04));
    col = mix(col, cc, dens);
  }

  col *= 1.0 - uVignette * smoothstep(0.08, 0.5, r2);
  col += (hash(vUv * uRes + fract(uTime * 7.0) * 113.0) - 0.5) * uGrain;
  gl_FragColor = vec4(col, 1.0);
}
`;
