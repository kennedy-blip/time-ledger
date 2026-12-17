/**
 * shader.js — minimal WebGL2 runner for the liquid underlay. Pure decoration:
 * any failure falls back to CSS (and is reported honestly — the CSS fallback
 * is never labelled WebGL2).
 */

import vertSrc from './liquid-underlay.vert.glsl?raw';
import fragSrc from './liquid-underlay.frag.glsl?raw';

export function createLiquidUnderlay(canvas) {
  /** @type {WebGL2RenderingContext|null} */
  let gl = null;
  try {
    gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  } catch {
    gl = null;
  }
  if (!gl) return null;

  const compile = (type, src) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vs = compile(gl.VERTEX_SHADER, vertSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uniforms = {
    time: gl.getUniformLocation(program, 'u_time'),
    intensity: gl.getUniformLocation(program, 'u_intensity'),
    resolution: gl.getUniformLocation(program, 'u_resolution'),
    pointer: gl.getUniformLocation(program, 'u_pointer'),
    accentA: gl.getUniformLocation(program, 'u_accentA'),
    accentB: gl.getUniformLocation(program, 'u_accentB')
  };

  const palettes = {
    'dark-obsidian': [
      [0.12, 0.16, 0.32],
      [0.24, 0.18, 0.5]
    ],
    'daylight-frost': [
      [0.55, 0.68, 0.88],
      [0.72, 0.8, 0.95]
    ],
    'darkroom-amber': [
      [0.32, 0.06, 0.05],
      [0.62, 0.16, 0.06]
    ],
    'eco-glass': [
      [0.05, 0.22, 0.16],
      [0.1, 0.42, 0.3]
    ]
  };

  let raf = 0;
  let running = false;
  let intensity = 0.7;
  let pointer = [0.5, 0.5];
  let palette = palettes['dark-obsidian'];
  let fpsCap = 0; // 0 = uncapped; Eco-Glass sets 60.
  let lastFrame = 0;
  const t0 = performance.now();

  function frame(now) {
    if (!running) return;
    if (fpsCap > 0 && now - lastFrame < 1000 / fpsCap - 1) {
      raf = requestAnimationFrame(frame);
      return;
    }
    lastFrame = now;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uniforms.time, (now - t0) / 1000);
    gl.uniform1f(uniforms.intensity, intensity);
    gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    gl.uniform2f(uniforms.pointer, pointer[0], pointer[1]);
    gl.uniform3fv(uniforms.accentA, palette[0]);
    gl.uniform3fv(uniforms.accentB, palette[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(frame);
  }

  return {
    kind: 'webgl2',
    setTheme(theme) {
      palette = palettes[theme] ?? palettes['dark-obsidian'];
    },
    setIntensity(v) {
      intensity = Math.max(0, Math.min(1, Number(v)));
    },
    setPointer(x, y) {
      pointer = [Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y))];
    },
    setFpsCap(cap) {
      fpsCap = Number(cap) || 0;
    },
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    },
    start() {
      if (running) return;
      running = true;
      this.resize();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    }
  };
}
