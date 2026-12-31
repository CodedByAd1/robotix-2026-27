uniform float uCam;

attribute vec2 face;

varying vec3 vLocal;
varying vec2 vFace;
varying vec2 vNdc;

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

void main() {
  vLocal = position;
  vFace = face;
  gl_Position = projectionMatrix * viewMatrix * vec4(bent(position), 1.0);
  vNdc = gl_Position.xy / max(abs(gl_Position.w), 0.0001);
}
