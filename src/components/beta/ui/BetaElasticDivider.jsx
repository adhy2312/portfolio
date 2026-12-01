import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Elastic rubber-band SVG hairline divider.
 * Bends subtly toward cursor on desktop hover and snaps back with elastic.out.
 */
export function BetaElasticDivider({ color = 'rgba(230, 81, 0, 0.42)', style = {} }) {
  const wrapRef = useRef(null);
  const pathRef = useRef(null);
  const rectRef = useRef(null);
  const canHoverRef = useRef(false);

  useEffect(() => {
    if (!wrapRef.current || !pathRef.current) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    canHoverRef.current =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover)').matches;

    const ctx = gsap.context(() => {
      const len = pathRef.current.getTotalLength ? pathRef.current.getTotalLength() : 1200;
      gsap.set(pathRef.current, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(pathRef.current, {
        strokeDashoffset: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top 92%',
          once: true
        }
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  const handlePointerEnter = (e) => {
    if (!canHoverRef.current) return;
    rectRef.current = e.currentTarget.getBoundingClientRect();
  };

  const handlePointerMove = (e) => {
    if (!canHoverRef.current || !rectRef.current || !pathRef.current) return;
    const rect = rectRef.current;
    const relX = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    const cx = Math.round(relX * 1200);
    const cy = Math.round(16 + Math.max(-14, Math.min(14, relY * 34)));

    gsap.to(pathRef.current, {
      attr: { d: `M0 16 Q ${cx} ${cy} 1200 16` },
      duration: 0.22,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    if (!canHoverRef.current || !pathRef.current) return;
    gsap.to(pathRef.current, {
      attr: { d: 'M0 16 Q 600 16 1200 16' },
      duration: 0.9,
      ease: 'elastic.out(1, 0.3)',
      overwrite: 'auto'
    });
  };

  return (
    <div
      ref={wrapRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-hidden="true"
      style={{
        width: '100%',
        height: '28px',
        display: 'flex',
        alignItems: 'center',
        cursor: 'ns-resize',
        ...style
      }}
    >
      <svg
        viewBox="0 0 1200 32"
        preserveAspectRatio="none"
        style={{ width: '100%', height: '28px', overflow: 'visible', display: 'block' }}
      >
        <path
          ref={pathRef}
          d="M0 16 Q 600 16 1200 16"
          fill="none"
          stroke={color}
          strokeWidth="1.25"
        />
      </svg>
    </div>
  );
}
