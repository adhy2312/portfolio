import React, { useRef } from 'react';
import gsap from 'gsap';

const BURST_SHAPES = [
  { type: 'star', color: '#E65100', tx: -22, ty: -20, rot: -25, size: 11 },
  { type: 'ring', color: '#C4FF00', tx: 24, ty: -22, rot: 20, size: 10 },
  { type: 'tri', color: '#E65100', tx: -26, ty: 16, rot: -40, size: 9 },
  { type: 'cross', color: '#A4B49B', tx: 26, ty: 18, rot: 45, size: 9 },
  { type: 'dot', color: '#C4FF00', tx: 2, ty: -26, rot: 0, size: 6 }
];

export function PopWord({ children, underline = true, accentColor = '#E65100', style = {} }) {
  const wrapRef = useRef(null);
  const shapesRef = useRef([]);
  const lineRef = useRef(null);

  const handleEnter = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    shapesRef.current.forEach((el, idx) => {
      if (!el) return;
      const cfg = BURST_SHAPES[idx];
      gsap.fromTo(
        el,
        { x: 0, y: 0, scale: 0, rotation: 0, opacity: 0 },
        {
          x: cfg.tx,
          y: cfg.ty,
          scale: 1,
          rotation: cfg.rot,
          opacity: 1,
          duration: 0.42,
          delay: idx * 0.02,
          ease: 'back.out(2.3)',
          overwrite: 'auto'
        }
      );
    });

    if (lineRef.current) {
      gsap.to(lineRef.current, {
        strokeDashoffset: 0,
        duration: 0.35,
        ease: 'power3.out',
        overwrite: 'auto'
      });
    }

    if (wrapRef.current) {
      gsap.to(wrapRef.current, { y: -2, duration: 0.22, ease: 'power2.out', overwrite: 'auto' });
    }
  };

  const handleLeave = () => {
    shapesRef.current.forEach((el) => {
      if (!el) return;
      gsap.to(el, {
        x: 0,
        y: 0,
        scale: 0,
        opacity: 0,
        duration: 0.22,
        ease: 'power2.in',
        overwrite: 'auto'
      });
    });

    if (lineRef.current) {
      gsap.to(lineRef.current, {
        strokeDashoffset: 120,
        duration: 0.25,
        ease: 'power2.in',
        overwrite: 'auto'
      });
    }

    if (wrapRef.current) {
      gsap.to(wrapRef.current, { y: 0, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    }
  };

  return (
    <span
      ref={wrapRef}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={{
        position: 'relative',
        display: 'inline-block',
        cursor: 'pointer',
        fontWeight: 600,
        color: 'var(--beta-text)',
        ...style
      }}
    >
      {/* Popping Geometric Micro-Elements */}
      {BURST_SHAPES.map((s, idx) => (
        <span
          key={idx}
          ref={(el) => (shapesRef.current[idx] = el)}
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            marginLeft: `-${s.size / 2}px`,
            marginTop: `-${s.size / 2}px`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            opacity: 0,
            transform: 'scale(0)',
            pointerEvents: 'none',
            zIndex: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {s.type === 'ring' && (
            <svg width={s.size} height={s.size} viewBox="0 0 12 12">
              <circle cx="6" cy="6" r="4.5" fill="none" stroke={s.color} strokeWidth="1.8" />
            </svg>
          )}
          {s.type === 'tri' && (
            <svg width={s.size} height={s.size} viewBox="0 0 12 12">
              <polygon points="6,1 11,11 1,11" fill={s.color} />
            </svg>
          )}
          {s.type === 'star' && (
            <svg width={s.size} height={s.size} viewBox="0 0 12 12">
              <path d="M6 0L7.5 4.5L12 6L7.5 7.5L6 12L4.5 7.5L0 6L4.5 4.5Z" fill={s.color} />
            </svg>
          )}
          {s.type === 'cross' && (
            <svg width={s.size} height={s.size} viewBox="0 0 12 12">
              <path d="M6 1V11M1 6H11" stroke={s.color} strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
          {s.type === 'dot' && (
            <span style={{ width: s.size, height: s.size, borderRadius: '50%', background: s.color, display: 'block' }} />
          )}
        </span>
      ))}

      <span style={{ position: 'relative', zIndex: 2 }}>{children}</span>

      {/* DrawSVG-style animated stroke underline */}
      {underline && (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 6"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            left: 0,
            bottom: '-2px',
            width: '100%',
            height: '4px',
            overflow: 'visible',
            pointerEvents: 'none'
          }}
        >
          <path
            ref={lineRef}
            d="M0 3 Q 60 0, 120 3"
            fill="none"
            stroke={accentColor}
            strokeWidth="2.2"
            strokeDasharray="120"
            strokeDashoffset="120"
          />
        </svg>
      )}
    </span>
  );
}
