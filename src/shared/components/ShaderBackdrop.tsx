import React, { useEffect, useRef, useState } from 'react';

/**
 * ShaderBackdrop
 * Inspired by Shaders.com fluid gradient meshes.
 * Renders an ambient, low-contrast, light blue-indigo WebGL2 shader
 * behind the application with automatic tab-pause, DPR capping for Android,
 * and graceful CSS fallback.
 */
export const ShaderBackdrop: React.FC<{ interactive?: boolean }> = ({ interactive = true }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hasWebGlError, setHasWebGlError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Try WebGL2 or fallback to WebGL
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | WebGL2RenderingContext | null;
    if (!gl) {
      setHasWebGlError(true);
      return;
    }

    const vsSource = `
      attribute vec2 position;
      varying vec2 vUv;
      void main() {
        vUv = (position + 1.0) * 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uMouse;

      // Simplex noise approximation
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

      float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                           -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy));
        vec2 x0 = v -   i + dot(i, C.xx);
        vec2 i1;
        i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod289(i);
        vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
        m = m*m;
        m = m*m;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox;
        m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
        vec3 g;
        g.x  = a0.x  * x0.x  + h.x  * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }

      void main() {
        vec2 st = gl_FragCoord.xy / uResolution.xy;
        float aspect = uResolution.x / uResolution.y;
        vec2 p = st;
        p.x *= aspect;

        // Interactive mouse influence & ripple
        vec2 m = uMouse * vec2(aspect, 1.0);
        float distToMouse = length(p - m);
        float mouseWave = sin(distToMouse * 7.5 - uTime * 1.8) * 0.05 * exp(-distToMouse * 1.6);

        // Multi-layered organic fluid motion inspired by Shaders.com
        float t = uTime * 0.28;
        float n1 = snoise(p * 1.15 + vec2(t * 0.25, t * 0.16) + mouseWave);
        float n2 = snoise(p * 2.10 - vec2(t * 0.18, -t * 0.22) + n1 * 0.45);
        float n3 = snoise(p * 0.75 + vec2(-t * 0.12, t * 0.26) + n2 * 0.35);

        // Palette inspired by Shaders.com & ReactBits (vibrant, rich contrast):
        vec3 cBase    = vec3(0.945, 0.962, 0.985); // Ultra clean foundation
        vec3 cRoyal   = vec3(0.102, 0.408, 0.968); // #1A68F8 Vibrant Royal Blue
        vec3 cIndigo  = vec3(0.365, 0.220, 0.957); // #5D38F4 Vivid Electric Indigo
        vec3 cCyan    = vec3(0.016, 0.769, 0.878); // #04C4E0 Luminous Cyan
        vec3 cViolet  = vec3(0.557, 0.208, 0.925); // #8E35EC Radiant Violet

        // Fluid gradient field curves
        float f1 = smoothstep(-0.55, 0.65, n1);
        float f2 = smoothstep(-0.45, 0.75, n2);
        float f3 = smoothstep(-0.50, 0.60, n3);

        // Blend colors into rich vibrant luminous waves
        vec3 color = cBase;
        color = mix(color, cRoyal,  f1 * 0.32);
        color = mix(color, cCyan,   f2 * 0.28);
        color = mix(color, cIndigo, f3 * 0.24);
        color = mix(color, cViolet, clamp(n1 * n2, 0.0, 1.0) * 0.22);

        // Luminous crest highlight
        float highlight = smoothstep(0.35, 0.85, n1 + n2 * 0.5);
        color = mix(color, vec3(1.0, 1.0, 1.0), highlight * 0.40);

        // Subtle organic film grain prevents 8-bit color banding
        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 0.012;
        color += grain;

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const createShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn('Shader compile error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = createShader(gl.VERTEX_SHADER, vsSource);
    const fs = createShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) {
      setHasWebGlError(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setHasWebGlError(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('Program link error:', gl.getProgramInfoLog(program));
      setHasWebGlError(true);
      return;
    }

    gl.useProgram(program);

    // Quad geometry (full screen triangle strip)
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1.0, -1.0,
         1.0, -1.0,
        -1.0,  1.0,
         1.0,  1.0,
      ]),
      gl.STATIC_DRAW
    );

    const positionLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    const uTimeLoc = gl.getUniformLocation(program, 'uTime');
    const uResLoc = gl.getUniformLocation(program, 'uResolution');
    const uMouseLoc = gl.getUniformLocation(program, 'uMouse');

    let mouseX = 0.5;
    let mouseY = 0.5;
    let targetMouseX = 0.5;
    let targetMouseY = 0.5;

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!interactive) return;
      const clientX = 'touches' in e ? e.touches[0]?.clientX ?? 0 : e.clientX;
      const clientY = 'touches' in e ? e.touches[0]?.clientY ?? 0 : e.clientY;
      targetMouseX = clientX / window.innerWidth;
      targetMouseY = 1.0 - clientY / window.innerHeight;
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });

    let animationFrameId: number;
    let isRunning = true;
    let startTime = performance.now();

    const resize = () => {
      if (!canvas) return;
      // Cap DPR at 1.5 to save Android GPU memory & battery
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.floor(window.innerWidth * dpr);
      const height = Math.floor(window.innerHeight * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    resize();

    // Auto-pause when tab is hidden to save battery
    const handleVisibility = () => {
      isRunning = !document.hidden;
      if (isRunning) {
        startTime = performance.now();
        render();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const render = () => {
      if (!isRunning) return;

      const elapsed = (performance.now() - startTime) * 0.001;

      // Smooth mouse follow
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      gl.useProgram(program);
      gl.uniform1f(uTimeLoc, prefersReducedMotion ? 0 : elapsed);
      gl.uniform2f(uResLoc, canvas.width, canvas.height);
      gl.uniform2f(uMouseLoc, mouseX, mouseY);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      cancelAnimationFrame(animationFrameId);
      if (gl) {
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.deleteBuffer(positionBuffer);
      }
    };
  }, [interactive]);

  if (hasWebGlError) {
    // Beautiful CSS Mesh Gradient Fallback
    return (
      <div
        className="fixed inset-0 -z-10 pointer-events-none transition-opacity duration-1000"
        style={{
          background: `
            radial-gradient(at 0% 0%, rgba(26, 104, 248, 0.25) 0px, transparent 55%),
            radial-gradient(at 100% 0%, rgba(93, 56, 244, 0.25) 0px, transparent 55%),
            radial-gradient(at 100% 100%, rgba(4, 196, 224, 0.22) 0px, transparent 55%),
            radial-gradient(at 0% 100%, rgba(142, 53, 236, 0.20) 0px, transparent 55%),
            #F1F5FB
          `,
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 pointer-events-none w-full h-full block"
    />
  );
};
