#version 300 es
// liquid-underlay.frag.glsl — animated liquid gradient underlay (WebGL2).
// Decorative only: never blocks timing or editing; falls back to CSS.
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform float u_time;
uniform float u_intensity;   // 0..1 shader intensity slider (real value)
uniform vec2 u_resolution;
uniform vec2 u_pointer;      // pointer specular tracking, optional
uniform vec3 u_accentA;
uniform vec3 u_accentB;

// Value-noise gradient field (cheap, deterministic).
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.02 + vec2(17.0, 9.0);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);

  float t = u_time * 0.045;
  float field = fbm(p * 2.2 + vec2(t, -t * 0.7));
  float field2 = fbm(p * 3.6 - vec2(t * 0.6, t * 0.4) + field);

  vec3 col = mix(u_accentA, u_accentB, smoothstep(0.25, 0.85, field2));
  col *= 0.22 + 0.55 * field;

  // Pointer specular highlight (soft, decorative).
  vec2 ptr = u_pointer;
  float d = distance(vec2(uv.x * aspect, uv.y), ptr);
  float specular = exp(-d * 5.5) * 0.35 * u_intensity;
  col += vec3(specular);

  col *= 0.35 + 0.75 * u_intensity;

  // Vertical depth shading toward the middle band where content sits.
  col *= 1.0 - 0.35 * smoothstep(0.2, 0.75, abs(uv.y - 0.5) * 2.0);

  outColor = vec4(col, 1.0);
}
