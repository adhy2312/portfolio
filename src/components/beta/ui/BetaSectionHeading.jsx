import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function renderSplitWords(text, className) {
  return String(text)
    .split(/\s+/)
    .filter(Boolean)
    .map((word, idx) => (
      <span
        key={`${word}-${idx}`}
        style={{
          display: 'inline-block',
          overflow: 'hidden',
          verticalAlign: 'bottom',
          padding: '0.06em 0.08em 0.22em 0.04em',
          margin: '-0.06em 0.18em -0.22em -0.04em'
        }}
      >
        <span className={className} style={{ display: 'inline-block', willChange: 'transform' }}>
          {word}
        </span>
      </span>
    ));
}

export function BetaSectionHeading({
  index = '01',
  topic = 'WHAT I DO',
  rule = null,
  titleWhite = '',
  titleOrange = '',
  subtitle = '',
  align = 'left'
}) {
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!wrapRef.current) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.beta-mono-label',
        { x: -12, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.4,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top 90%',
            once: true
          }
        }
      );
      gsap.fromTo(
        '.beta-split-word',
        { yPercent: 108, rotation: 2, opacity: 0 },
        {
          yPercent: 0,
          rotation: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.04,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top 90%',
            once: true
          }
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, [titleWhite, titleOrange]);

  return (
    <div ref={wrapRef} style={{ marginBottom: 'var(--space-2xl)', textAlign: align }}>
      {/* Monospace Eyebrow Rule */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: align === 'center' ? 'center' : 'space-between',
          gap: '16px',
          borderBottom: '1px solid var(--beta-surface-border)',
          paddingBottom: '12px',
          marginBottom: 'var(--space-lg)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="beta-mono-label">{index}</span>
          <span className="beta-mono-dim">/</span>
          <span className="beta-mono-label" style={{ color: 'var(--beta-text-dim)' }}>
            {topic}
          </span>
        </div>
        {rule && (
          <span className="beta-mono-dim" style={{ textTransform: 'uppercase' }}>
            {rule}
          </span>
        )}
      </div>

      {/* Main Two-Tone SplitText Headline */}
      <h2 className="beta-display-h1">
        {renderSplitWords(titleWhite, 'beta-split-word')}
        {titleOrange && (
          <span className="beta-accent-word">
            {renderSplitWords(titleOrange, 'beta-split-word')}
          </span>
        )}
      </h2>

      {/* Editorial Subtitle */}
      {subtitle && (
        <p
          style={{
            fontSize: 'clamp(1rem, 1.5vw, 1.25rem)',
            color: 'var(--beta-text-dim)',
            maxWidth: '680px',
            marginTop: '16px',
            lineHeight: 1.6,
            marginLeft: align === 'center' ? 'auto' : 0,
            marginRight: align === 'center' ? 'auto' : 0
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
