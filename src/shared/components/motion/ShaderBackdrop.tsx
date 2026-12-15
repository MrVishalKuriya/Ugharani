import React, { useEffect, useRef, useState } from 'react';

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Shaders.com-inspired layered fluid mesh gradient tuned for crisp light ledger legibility
const FRAGMENT_SHADER = `
  precision mediump float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;

  // Smooth hash + value noise for soft organic silk flow
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 1.92;
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * min(aspect, 1.8), uv.y - 0.5);

    // Gentle desktop pointer parallax
    vec2 mouseShift = (u_mouse - 0.5) * 0.14;
    float t = u_time * 0.11;

    // Two-stage domain warping for flowing mesh ribbons
    vec2 q = vec2(
      fbm(p * 1.45 + vec2(t * 0.8, -t * 0.45) + mouseShift),
      fbm(p * 1.45 + vec2(-t * 0.55, t * 0.72) + vec2(4.2, 1.7))
    );

    float wave = fbm(p * 1.8 + q * 1.35 + vec2(t * 0.32, t * 0.25));
    float ribbon = smoothstep(0.18, 0.88, wave);
    float secondary = smoothstep(0.25, 0.92, fbm(p * 2.1 - q * 1.1 + vec2(2.6, -t * 0.35)));

    // Crisp light ledger palette (60% alabaster canvas + subtle blue-indigo glow)
    vec3 cAlabaster = vec3(0.976, 0.984, 0.996); // #F9FBFE
    vec3 cIceBlue   = vec3(0.878, 0.937, 1.000); // #E0EFFF
    vec3 cSoftIndigo= vec3(0.890, 0.902, 0.996); // #E3E6FE
    vec3 cSkyMist   = vec3(0.898, 0.961, 0.996); // #E5F5FE
    vec3 cPureWhite = vec3(0.996, 0.998, 1.000); // #FEFFFF

    vec3 col = mix(cAlabaster, cIceBlue, ribbon * 0.78);
    col = mix(col, cSoftIndigo, secondary * 0.62);

    // Subtle upper-left and lower-right luminous anchors
    float topLeftBloom = exp(-length(uv - vec2(0.14, 0.86)) * 2.1);
    float bottomRightBloom = exp(-length(uv - vec2(0.88, 0.16)) * 2.0);
    col = mix(col, cSkyMist, topLeftBloom * 0.45);
    col = mix(col, cSoftIndigo, bottomRightBloom * 0.38);

    // Bright center veil so ledger numbers and text maintain high contrast
    float centerClarity = exp(-length(uv - vec2(0.5, 0.5)) * 1.45);
    col = mix(col, cPureWhite, centerClarity * 0.42);

    // Ultra-subtle film grain to eliminate 8-bit banding
    float grain = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.008;
    col = clamp(col + grain, 0.0, 1.0);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const ShaderBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      (canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
      }) as WebGLRenderingContext | null) ||
      (canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
      }) as WebGLRenderingContext | null);

    if (!gl) {
      setWebglReady(false);
      return;
    }

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');

    gl.useProgram(program);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerQuery = window.matchMedia('(pointer: fine)');

    let isReducedMotion = reducedMotionQuery.matches;
    let rafId = 0;
    let startTime = performance.now();
    let targetMouseX = 0.5;
    let targetMouseY = 0.5;
    let currentMouseX = 0.5;
    let currentMouseY = 0.5;

    const resize = () => {
      // Cap DPR at 1.5 for crisp visuals + Android battery efficiency
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const drawFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      currentMouseX += (targetMouseX - currentMouseX) * 0.04;
      currentMouseY += (targetMouseY - currentMouseY) * 0.04;

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(mouseLoc, currentMouseX, currentMouseY);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const loop = (now: number) => {
      if (document.hidden || isReducedMotion) return;
      drawFrame(now);
      rafId = requestAnimationFrame(loop);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (!isReducedMotion) {
        startTime = performance.now() - 4000;
        rafId = requestAnimationFrame(loop);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!finePointerQuery.matches || isReducedMotion) return;
      targetMouseX = e.clientX / Math.max(window.innerWidth, 1);
      targetMouseY = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      isReducedMotion = e.matches;
      cancelAnimationFrame(rafId);
      if (isReducedMotion) {
        drawFrame(startTime + 2500);
      } else if (!document.hidden) {
        rafId = requestAnimationFrame(loop);
      }
    };

    resize();
    setWebglReady(true);

    // Always render initial crisp frame immediately
    drawFrame(startTime + 2500);
    if (!isReducedMotion && !document.hidden) {
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    reducedMotionQuery.addEventListener?.('change', handleMotionChange);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pointermove', handlePointerMove);
      reducedMotionQuery.removeEventListener?.('change', handleMotionChange);
      gl.deleteBuffer(positionBuffer);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden shader-fallback-mesh"
    >
      <canvas
        ref={canvasRef}
        className={`w-full h-full block transition-opacity duration-500 ${
          webglReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
