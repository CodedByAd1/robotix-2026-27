precision highp float;

uniform sampler2D uMap;
uniform float uHasMap;
uniform float uFly;
uniform float uHover;
uniform float uAspect;

varying vec2 vUv;
varying float vDist;

void main() {
  vec3 black = vec3(0.0196, 0.0196, 0.0196);
  vec3 charcoal = vec3(0.09, 0.09, 0.09);
  vec3 borderCol = vec3(0.22, 0.22, 0.22);
  vec3 orange = vec3(1.0, 0.353, 0.122);

  // Crisp architectural frame border
  vec2 border = vec2(0.018 / max(uAspect, 0.55), 0.018);
  vec2 edgeDist = min(vUv, 1.0 - vUv);
  float inside = step(border.x, edgeDist.x) * step(border.y, edgeDist.y);
  float rim = 1.0 - step(border.x * 0.4, edgeDist.x) * step(border.y * 0.4, edgeDist.y);

  vec3 col = charcoal;
  if (uHasMap > 0.5 && inside > 0.5) {
    vec2 imgUv = (vUv - border) / (1.0 - 2.0 * border);
    vec3 texCol = texture2D(uMap, clamp(imgUv, 0.0, 1.0)).rgb;
    float luma = dot(texCol, vec3(0.299, 0.587, 0.114));
    vec3 mono = vec3(luma * 0.96);
    // Editorial monochrome in tunnel, rich highlight on hover/open
    col = mix(mono, texCol, clamp(uHover * 0.75 + uFly, 0.0, 1.0));
    col *= 1.0 + uHover * 0.12;
  } else if (inside < 0.5) {
    col = mix(borderCol, vec3(0.88), uHover * 0.35 + uFly * 0.3);
  }

  // Industrial orange rim indicator on hover or foreground open
  col = mix(col, orange, rim * clamp(uHover * 0.95 + uFly * 0.85, 0.0, 1.0));

  float fog = smoothstep(26.0, 80.0, vDist) * (1.0 - uFly);
  col = mix(col, black, clamp(fog, 0.0, 1.0));

  gl_FragColor = vec4(col, 1.0);
}
