import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function BetaWireframeLoader({ rows = 3 }) {
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!wrapRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.beta-wireframe-sweep',
        { xPercent: -100 },
        {
          xPercent: 220,
          duration: 1.35,
          repeat: -1,
          ease: 'power1.inOut'
        }
      );

      gsap.fromTo(
        '.beta-wireframe-box',
        { opacity: 0.45 },
        {
          opacity: 0.9,
          duration: 0.9,
          stagger: 0.12,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut'
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-label="Loading section"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '16px',
        padding: '8px 0'
      }}
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="beta-wireframe-box"
          style={{
            position: 'relative',
            overflow: 'hidden',
            height: '148px',
            border: '1px solid var(--beta-surface-border-strong)',
            borderRadius: '2px',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          {/* Sweeping GSAP Highlight */}
          <div
            className="beta-wireframe-sweep"
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              width: '45%',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(230, 81, 0, 0.12) 50%, transparent 100%)',
              pointerEvents: 'none'
            }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ width: '64px', height: '10px', border: '1px solid var(--beta-surface-border-strong)' }} />
            <span style={{ width: '16px', height: '16px', border: '1px solid var(--beta-surface-border-strong)' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ width: '75%', height: '14px', border: '1px solid var(--beta-surface-border-strong)' }} />
            <span style={{ width: '92%', height: '10px', border: '1px solid var(--beta-surface-border)' }} />
            <span style={{ width: '58%', height: '10px', border: '1px solid var(--beta-surface-border)' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
