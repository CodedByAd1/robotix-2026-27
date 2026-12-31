precision highp float;

uniform float uCam;
uniform float uDpr;
uniform vec2 uMouse;
uniform float uHover;
uniform vec2 uAspect;
uniform vec4 uGlow[10];

varying vec3 vLocal;
varying vec2 vFace;
varying vec2 vNdc;

float grid(vec2 c, vec2 w) {
  vec2 g = abs(fract(c - 0.5) - 0.5) / w;
  return 1.0 - min(min(g.x, g.y), 1.0);
}

void main() {
  float d = vLocal.z;
  float cell = vFace.y < 0.5 ? 1.2 : 1.3333;
  vec2 c = vec2(vFace.x / cell, (uCam + d) / 1.3);
  vec2 w = max(fwidth(c) * uDpr * 0.9, vec2(0.0001));

  float line = grid(c, w);
  float major = grid(c * 0.25, w * 0.25);

  float fade = 1.0 - smoothstep(16.0, 82.0, d);

  // Aspect-corrected radial falloff peaking at cursor tip and decaying with distance
  vec2 delta = (vNdc - uMouse) * uAspect;
  float dist = length(delta);
  float outer = exp(-(dist * dist) / (2.0 * 0.22 * 0.22));
  float core = exp(-(dist * dist) / (2.0 * 0.075 * 0.075));
  float radial = (outer * 0.72 + core * 0.55) * uHover;

  vec3 black = vec3(0.0196, 0.0196, 0.0196);
  vec3 gridCol = vec3(0.16, 0.16, 0.16);
  vec3 majorCol = vec3(0.28, 0.28, 0.28);
  vec3 orange = vec3(1.0, 0.353, 0.122);

  // Faint base grid + radial cursor opacity boost
  float lineAlpha = clamp(fade * (0.45 + radial * 1.15), 0.0, 1.0);
  float majorAlpha = clamp(fade * (0.38 + radial * 1.25), 0.0, 1.0);

  vec3 col = mix(black, gridCol, line * lineAlpha);
  col = mix(col, majorCol, major * majorAlpha);

  // Subtle industrial orange highlight along hovered grid lines
  col += orange * (line * 0.26 + major * 0.45) * radial * fade;
  col += orange * outer * uHover * 0.03 * fade;

  // Subtle industrial orange proximity glow around nearby panels
  float glowSum = 0.0;
  for (int i = 0; i < 10; i++) {
    vec3 q = vLocal - uGlow[i].xyz;
    glowSum += uGlow[i].w * exp(-dot(q, q) / 11.0);
  }
  col += orange * glowSum * 0.14 * (1.0 - smoothstep(20.0, 62.0, d));

  // Faint orange accent on major grid intersections near active depth
  col += orange * major * glowSum * 0.12 * fade;

  gl_FragColor = vec4(col, 1.0);
}
