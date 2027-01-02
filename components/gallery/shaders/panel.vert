uniform float uCam;
uniform vec3 uCenter;
uniform vec2 uSize;
uniform vec4 uRect;
uniform float uSide;
uniform float uFly;

varying vec2 vUv;
varying float vDist;

vec2 curve(float s) {
  return vec2(3.2 * sin(s * 0.043), 1.1 * sin(s * 0.031));
}

vec2 slope(float s) {
  return vec2(3.2 * 0.043 * cos(s * 0.043), 1.1 * 0.031 * cos(s * 0.031));
}

vec3 bent(vec3 p) {
  vec2 o = curve(uCam + p.z) - curve(uCam) - slope(uCam) * p.z;
  return vec3(p.xy + o, -p.z);
}

float bz(float a, float b, float t) {
  return 3.0 * a * t * (1.0 - t) * (1.0 - t) + 3.0 * b * t * t * (1.0 - t) + t * t * t;
}

float ease(float x) {
  float lo = 0.0;
  float hi = 1.0;
  float t = x;
  for (int i = 0; i < 12; i++) {
    t = (lo + hi) * 0.5;
    if (bz(0.7, 0.2, t) < x) {
      lo = t;
    } else {
      hi = t;
    }
  }
  return bz(0.0, 1.0, t);
}

void main() {
  vUv = uv;
  float u = uv.x - 0.5;
  float v = uv.y - 0.5;
  vec3 w = uCenter;

  if (uSide < 0.5) {
    // Right wall
    w.z = uCenter.z - u * uSize.x;
    w.y += v * uSize.y;
  } else if (uSide < 1.5) {
    // Left wall
    w.z = uCenter.z + u * uSize.x;
    w.y += v * uSize.y;
  } else if (uSide < 2.5) {
    // Floor
    w.x += u * uSize.x;
    w.z += v * uSize.y;
  } else {
    // Ceiling
    w.x += u * uSize.x;
    w.z -= v * uSize.y;
  }

  vDist = w.z;
  vec4 from = viewMatrix * vec4(bent(w), 1.0);

  // Staggered corner-to-corner detach and bezier fly-to-camera transition
  float local = clamp((uFly - (1.0 - uv.x) * 0.14 - uv.y * 0.1) / 0.76, 0.0, 1.0);
  float e = ease(local);
  vec3 to = vec3(uRect.x + u * uRect.z, uRect.y + v * uRect.w, -4.0);
  vec3 pos = mix(from.xyz, to, e);
  pos.z += sin(e * 3.14159265) * 0.7 * sin(uv.x * 3.14159265);

  gl_Position = projectionMatrix * vec4(pos, 1.0);
}
