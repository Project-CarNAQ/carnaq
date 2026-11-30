/*
  Particle shaders. Each point carries its position in every shape; uStage (0..12, one step per scroll panel) picks
  the pair of shapes to blend between, with a per-point delay so the car comes apart and reassembles in waves.

  Shapes: 0 car, 1 token grid, 2 owner clusters (Musharakah), 3 clusters after buyback, 4 ledger ring.
*/

// Which shape each scroll stage shows. Keep in step with STAGES in Experience.tsx and the panels on the page.
export const STAGE_SHAPES = [0, 0, 0, 0, 0, 1, 2, 2, 3, 4, 0, 0, 0];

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

export const particleFragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a *= a;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a * vAlpha);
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
