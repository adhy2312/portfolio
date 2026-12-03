import React, { useEffect, useRef } from 'react';
import ns from '../../core/NervousSystem';

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

// 50mm f/1.4 Prime Lens Peripheral Optical Vignette + Micro-Chromatic Fringe
const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uIntensity;
  uniform float uAspect;

  void main() {
    vec2 centered = (vUv - vec2(0.5, 0.48));
    centered.x *= uAspect;
    float dist = length(centered);

    // Keep the central focal plane completely untouched
    float edgeMask = smoothstep(0.36, 1.05, dist);
    float aberration = edgeMask * uIntensity;

    // Subtle warm-amber & cool-cyan lateral chromatic fringe on peripheral glass
    vec3 warmFringe = vec3(0.95, 0.42, 0.12);
    vec3 coolFringe = vec3(0.22, 0.68, 0.96);
    float sideBalance = clamp(vUv.x, 0.0, 1.0);
    vec3 fringeColor = mix(coolFringe, warmFringe, sideBalance);

    // Subtle f/1.4 optical vignetting darkening at extreme corners during motion
    float vignette = smoothstep(0.45, 1.25, dist) * (0.04 + uIntensity * 0.18);

    vec3 finalColor = fringeColor * (aberration * 0.14);
    float alpha = clamp(vignette + aberration * 0.09, 0.0, 0.28);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

function createShaderProgram(gl, vsSource, fsSource) {
  const compile = (type, source) => {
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

  const vs = compile(gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

/**
 * OpticalRackFocusEngine
 * Simulates a 50mm f/1.4 prime lens across the viewport:
 * - Idle / reading: 0% CPU/GPU, razor-sharp focal plane.
 * - Fast flick-scroll: peripheral optical bokeh + micro-chromatic fringe.
 * - Deceleration: smooth rack-focus settle back into crisp clarity.
 */
export function OpticalRackFocusEngine() {
  const canvasRef = useRef(null);
  const bokehLayerRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    const bokehLayer = bokehLayerRef.current;
    if (!canvas || !bokehLayer) return;

    // Optional WebGL optical fringe shader (gracefully skipped if unavailable)
    let gl = null;
    let program = null;
    let uIntensityLoc = null;
    let uAspectLoc = null;
    let buffer = null;

    try {
      gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
      if (gl) {
        program = createShaderProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
        if (program) {
          gl.useProgram(program);
          buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
          const posLoc = gl.getAttribLocation(program, 'aPosition');
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
          uIntensityLoc = gl.getUniformLocation(program, 'uIntensity');
          uAspectLoc = gl.getUniformLocation(program, 'uAspect');
        }
      }
    } catch {
      gl = null;
    }

    const resize = () => {
      if (!gl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let smoothedVel = 0;
    let currentFocusShift = 0;
    let rafId = null;
    let isRunning = false;
    const allowBackdropBlur = ns.performanceTier > 1;

    const renderOpticalState = (intensity) => {
      // Peripheral optical bokeh (center focal zone remains razor-sharp via radial mask)
      if (allowBackdropBlur) {
        const blurPx = (intensity * 3.2).toFixed(2);
        bokehLayer.style.backdropFilter = intensity > 0.015 ? `blur(${blurPx}px)` : 'none';
        bokehLayer.style.webkitBackdropFilter = intensity > 0.015 ? `blur(${blurPx}px)` : 'none';
        bokehLayer.style.opacity = intensity > 0.015 ? String(Math.min(1, intensity * 1.15)) : '0';
      }

      // WebGL chromatic fringe & f/1.4 optical vignette
      if (gl && program) {
        if (intensity <= 0.01) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          canvas.style.opacity = '0';
        } else {
          canvas.style.opacity = '1';
          gl.useProgram(program);
          gl.uniform1f(uIntensityLoc, intensity);
          gl.uniform1f(uAspectLoc, window.innerWidth / Math.max(1, window.innerHeight));
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
    };

    const tick = (now) => {
      const dt = Math.max(8, Math.min(48, now - lastTime));
      lastTime = now;

      const currentY = window.scrollY;
      const deltaY = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;

      // Normalize to px per 16.67ms frame
      const instVel = (deltaY / dt) * 16.67;

      // Deadzone below 1.8px/frame keeps slow reading 100% crisp
      const effectiveVel = Math.max(0, instVel - 1.8);
      smoothedVel += (effectiveVel - smoothedVel) * 0.24;

      // Non-linear optical aperture curve (0 -> 1)
      const targetIntensity = Math.min(1, Math.pow(smoothedVel / 34, 1.15));

      // Rack-focus settle: fast attack on flick, smooth optical lock on deceleration
      const lerpRate = targetIntensity > currentFocusShift ? 0.28 : 0.13;
      currentFocusShift += (targetIntensity - currentFocusShift) * lerpRate;

      renderOpticalState(currentFocusShift);

      // Hibernate loop completely once lens settles at rest (0% idle overhead)
      if (currentFocusShift < 0.008 && smoothedVel < 0.08) {
        currentFocusShift = 0;
        smoothedVel = 0;
        renderOpticalState(0);
        isRunning = false;
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (!isRunning) {
        isRunning = true;
        lastTime = performance.now();
        lastScrollY = window.scrollY;
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  return (
    <>
      {/* Peripheral 50mm f/1.4 optical bokeh layer (center focal plane masked clear) */}
      <div
        ref={bokehLayerRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 44,
          opacity: 0,
          maskImage:
            'radial-gradient(ellipse 68% 52% at 50% 48%, transparent 44%, rgba(0,0,0,0.48) 76%, rgba(0,0,0,1) 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 68% 52% at 50% 48%, transparent 44%, rgba(0,0,0,0.48) 76%, rgba(0,0,0,1) 100%)',
          willChange: 'opacity, backdrop-filter'
        }}
      />

      {/* WebGL chromatic fringe & aperture vignette pass */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 45,
          opacity: 0
        }}
      />
    </>
  );
}
