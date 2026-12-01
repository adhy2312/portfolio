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
    const canHover = window.matchMedia('(hover: hover)').matches;
    if (reduced || !canHover) return;

    enabledRef.current = true;
    quickXRef.current = gsap.quickTo(frameEl, 'rotationX', {
      duration: 0.4,
      ease: 'power3.out'
    });
    quickYRef.current = gsap.quickTo(frameEl, 'rotationY', {
      duration: 0.4,
      ease: 'power3.out'
    });

    return () => {
      enabledRef.current = false;
      gsap.killTweensOf(frameEl);
    };
  }, []);

  const handlePointerEnter = (e) => {
    if (!enabledRef.current) return;
    rectRef.current = e.currentTarget.getBoundingClientRect();
  };

  const handlePointerMove = (e) => {
    if (!enabledRef.current || !rectRef.current || !quickXRef.current || !quickYRef.current) return;
    const rect = rectRef.current;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    quickXRef.current(-ny * maxTilt * 2);
    quickYRef.current(nx * maxTilt * 2);
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    if (!enabledRef.current || !quickXRef.current || !quickYRef.current) return;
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
