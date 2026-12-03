import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * GPU-composited 3D perspective photo frame with rounded corners.
 * Caches bounding rect on pointerenter to avoid forced reflows during pointermove.
 */
export function BetaDepthFrame({
  children,
  radius = '22px',
  maxTilt = 8,
  style = {},
  className = ''
}) {
  const frameRef = useRef(null);
  const rectRef = useRef(null);
  const quickXRef = useRef(null);
  const quickYRef = useRef(null);
  const enabledRef = useRef(false);

  useEffect(() => {
    const frameEl = frameRef.current;
    if (!frameEl || typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const canHover = window.matchMedia('(hover: hover)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    const hasGyro = typeof window.DeviceOrientationEvent !== 'undefined';
    if (!canHover && !hasGyro && !isTouch) return;

    enabledRef.current = true;
    gsap.set(frameEl, { transformPerspective: 900, transformOrigin: 'center center' });

    quickXRef.current = gsap.quickTo(frameEl, 'rotationX', {
      duration: 0.35,
      ease: 'power2.out',
      force3D: true
    });
    quickYRef.current = gsap.quickTo(frameEl, 'rotationY', {
      duration: 0.35,
      ease: 'power2.out',
      force3D: true
    });

    let onOrientation = null;
    let onFirstGesture = null;
    let baseBeta = null;
    let baseGamma = null;

    const attachGyro = () => {
      if (onOrientation) return;
      onOrientation = (e) => {
        if (e.gamma == null || e.beta == null || !quickXRef.current || !quickYRef.current) return;
        if (baseBeta === null || baseGamma === null) {
          baseBeta = e.beta;
          baseGamma = e.gamma;
        }
        // Gently adapt neutral holding angle over time
        baseBeta += (e.beta - baseBeta) * 0.015;
        baseGamma += (e.gamma - baseGamma) * 0.015;

        const dGamma = Math.max(-28, Math.min(28, e.gamma - baseGamma));
        const dBeta = Math.max(-28, Math.min(28, e.beta - baseBeta));
        const nx = dGamma / 28; // -1..1
        const ny = dBeta / 28;  // -1..1
        quickXRef.current(-ny * maxTilt * 1.35);
        quickYRef.current(nx * maxTilt * 1.35);
      };
      window.addEventListener('deviceorientation', onOrientation, { passive: true });
    };

    if ((isTouch || !canHover) && hasGyro) {
      if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
        // iOS 13+ requires a user gesture to grant gyroscope access
        onFirstGesture = () => {
          window.DeviceOrientationEvent.requestPermission()
            .then((state) => {
              if (state === 'granted') attachGyro();
            })
            .catch(() => {});
        };
        window.addEventListener('touchend', onFirstGesture, { once: true, passive: true });
        window.addEventListener('click', onFirstGesture, { once: true, passive: true });
      } else {
        attachGyro();
      }
    }

    return () => {
      enabledRef.current = false;
      if (onOrientation) window.removeEventListener('deviceorientation', onOrientation);
      if (onFirstGesture) {
        window.removeEventListener('touchend', onFirstGesture);
        window.removeEventListener('click', onFirstGesture);
      }
      gsap.killTweensOf(frameEl);
    };
  }, [maxTilt]);

  const handlePointerEnter = (e) => {
    if (!enabledRef.current || e.pointerType !== 'mouse') return;
    rectRef.current = e.currentTarget.getBoundingClientRect();
  };

  const handlePointerMove = (e) => {
    if (!enabledRef.current || e.pointerType !== 'mouse' || !rectRef.current || !quickXRef.current || !quickYRef.current) return;
    const rect = rectRef.current;
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    quickXRef.current(-ny * maxTilt * 2);
    quickYRef.current(nx * maxTilt * 2);
  };

  const handlePointerLeave = (e) => {
    rectRef.current = null;
    if (!enabledRef.current || e?.pointerType !== 'mouse' || !quickXRef.current || !quickYRef.current) return;
    quickXRef.current(0);
    quickYRef.current(0);
  };

  return (
    <div
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
      style={{
        perspective: '1000px',
        borderRadius: radius,
        ...style
      }}
    >
      <div
        ref={frameRef}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: radius,
          overflow: 'hidden',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          boxShadow:
            '0 26px 56px -14px rgba(0, 0, 0, 0.55), 0 10px 24px -10px rgba(230, 81, 0, 0.16), 0 0 0 1px var(--beta-surface-border-strong)'
        }}
      >
        {children}

        {/* Subtle physical glass rim for 3D edge depth */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: radius,
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.22), inset 0 -1px 1px rgba(0, 0, 0, 0.28)',
            pointerEvents: 'none',
            zIndex: 4
          }}
        />
      </div>
    </div>
  );
}
