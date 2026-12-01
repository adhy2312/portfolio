import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Lightweight SVG primitive -> <path> converter (convertToPath pattern)
 * Kept exported for BetaHero geometric path-draw animations.
 */
export function convertSvgPrimitivesToPaths(svgEl) {
  if (!svgEl) return [];
  const primitives = svgEl.querySelectorAll('rect, circle, line');
  const createdPaths = [];

  primitives.forEach((node) => {
    const tag = node.tagName.toLowerCase();
    let d = '';

    if (tag === 'line') {
      const x1 = node.getAttribute('x1') || 0;
      const y1 = node.getAttribute('y1') || 0;
      const x2 = node.getAttribute('x2') || 0;
      const y2 = node.getAttribute('y2') || 0;
      d = `M${x1} ${y1} L${x2} ${y2}`;
    } else if (tag === 'rect') {
      const x = parseFloat(node.getAttribute('x') || 0);
      const y = parseFloat(node.getAttribute('y') || 0);
      const w = parseFloat(node.getAttribute('width') || 0);
      const h = parseFloat(node.getAttribute('height') || 0);
      d = `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
    } else if (tag === 'circle') {
      const cx = parseFloat(node.getAttribute('cx') || 0);
      const cy = parseFloat(node.getAttribute('cy') || 0);
      const r = parseFloat(node.getAttribute('r') || 0);
      d = `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy}`;
    }

    if (!d) return;
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    ['stroke', 'stroke-width', 'fill', 'class', 'opacity'].forEach((attr) => {
      const val = node.getAttribute(attr);
      if (val !== null) path.setAttribute(attr, val);
    });
    node.parentNode.replaceChild(path, node);
    createdPaths.push(path);
  });

  return createdPaths;
}

let hasPlayedBetaSplash = false;

export function BetaSplashLoader({ onDone }) {
  const [visible, setVisible] = useState(() => !hasPlayedBetaSplash);

  const overlayRef = useRef(null);
  const rectRef = useRef(null);
  const wordRef = useRef(null);
  const rippleOuterRef = useRef(null);
  const rippleInnerRef = useRef(null);

  useLayoutEffect(() => {
    if (!visible || !overlayRef.current) {
      if (onDone) onDone();
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      hasPlayedBetaSplash = true;
      setVisible(false);
      if (onDone) onDone();
      return;
    }

    const finishSplash = () => {
      hasPlayedBetaSplash = true;
      setVisible(false);
      if (onDone) onDone();
    };

    const safetyTimer = setTimeout(finishSplash, 2600);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          clearTimeout(safetyTimer);
          finishSplash();
        }
      });

      // 1. Compact dot/pill stretches into a crisp Swiss rectangle
      tl.fromTo(
        rectRef.current,
        { scaleX: 0.06, scaleY: 0.14, opacity: 0.4, borderRadius: '999px' },
        {
          scaleX: 1.12,
          scaleY: 1,
          opacity: 1,
          borderRadius: '14px',
          duration: 0.42,
          ease: 'expo.inOut'
        }
      )
        // 2. Snap settle & morph rectangle into framed "ADHY" wordmark
        .to(rectRef.current, {
          scaleX: 1,
          borderColor: 'rgba(230, 81, 0, 0.75)',
          backgroundColor: 'rgba(23, 26, 23, 0.96)',
          duration: 0.24,
          ease: 'power3.out'
        })
        .fromTo(
          wordRef.current,
          { yPercent: 110, opacity: 0, scale: 0.9 },
          {
            yPercent: 0,
            opacity: 1,
            scale: 1,
            duration: 0.36,
            ease: 'power4.out'
          },
          '-=0.18'
        )
        // Brief poise on ADHY
        .to({}, { duration: 0.18 })
        // 3. Dual concentric ripple burst into the page
        .fromTo(
          rippleOuterRef.current,
          { scale: 0.2, opacity: 0.85 },
          {
            scale: 18,
            opacity: 0,
            duration: 0.72,
            ease: 'power3.out'
          }
        )
        .fromTo(
          rippleInnerRef.current,
          { scale: 0.15, opacity: 0.7 },
          {
            scale: 14,
            opacity: 0,
            duration: 0.66,
            ease: 'power3.out'
          },
          '<0.08'
        )
        .to(
          [rectRef.current, wordRef.current],
          {
            scale: 1.12,
            opacity: 0,
            duration: 0.34,
            ease: 'power2.in'
          },
          '<'
        )
        .to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.42,
            ease: 'power2.inOut',
            onStart: () => {
              if (overlayRef.current) overlayRef.current.style.pointerEvents = 'none';
            }
          },
          '<0.14'
        );
    }, overlayRef);

    return () => {
      clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, [visible, onDone]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: '#0f0f10',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
      }}
    >
      {/* Concentric Ripple Waves */}
      <div
        ref={rippleOuterRef}
        style={{
          position: 'absolute',
          width: '120px',
          height: '120px',
          borderRadius: '9999px',
          border: '2px solid #E65100',
          boxShadow: '0 0 32px rgba(230, 81, 0, 0.35)',
          opacity: 0,
          pointerEvents: 'none',
          willChange: 'transform, opacity'
        }}
      />
      <div
        ref={rippleInnerRef}
        style={{
          position: 'absolute',
          width: '120px',
          height: '120px',
          borderRadius: '9999px',
          border: '1.5px solid #C4FF00',
          opacity: 0,
          pointerEvents: 'none',
          willChange: 'transform, opacity'
        }}
      />

      {/* Stretching Rectangle -> ADHY Stamp */}
      <div
        ref={rectRef}
        style={{
          position: 'relative',
          padding: '14px 34px',
          border: '1.5px solid rgba(255, 255, 255, 0.3)',
          backgroundColor: '#E65100',
          borderRadius: '14px',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.55)',
          willChange: 'transform, opacity'
        }}
      >
        <div
          ref={wordRef}
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.6rem, 4vw, 2.3rem)',
            fontWeight: 800,
            letterSpacing: '0.18em',
            color: '#F1F0E9',
            lineHeight: 1,
            paddingLeft: '0.18em',
            willChange: 'transform, opacity'
          }}
        >
          ADHY<span style={{ color: '#E65100' }}>.</span>
        </div>
      </div>
    </div>
  );
}
