import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Lightweight SVG primitive -> <path> converter (convertToPath pattern)
 * Converts <rect>, <circle>, and <line> elements into <path> nodes for GSAP stroke drawing.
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
  const svgRef = useRef(null);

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

    const safetyTimer = setTimeout(finishSplash, 2400);

    const ctx = gsap.context(() => {
      if (svgRef.current) {
        convertSvgPrimitivesToPaths(svgRef.current);
        const paths = svgRef.current.querySelectorAll('path');
        paths.forEach((p) => {
          const len = p.getTotalLength ? p.getTotalLength() : 200;
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });

        const tl = gsap.timeline({
          onComplete: () => {
            clearTimeout(safetyTimer);
            finishSplash();
          }
        });

        tl.to(paths, {
          strokeDashoffset: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out'
        })
          .fromTo(
            '.beta-splash-word',
            { yPercent: 105 },
            { yPercent: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' },
            '-=0.28'
          )
          .to(
            overlayRef.current,
            {
              yPercent: -100,
              duration: 0.5,
              ease: 'power4.inOut'
            },
            '+=0.15'
          );
      } else {
        finishSplash();
      }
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
        background: '#101210',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '18px',
        color: '#F1F0E9'
      }}
    >
      {/* Swiss Geometric SVG Primitives converted to <path> via convertToPath */}
      <svg ref={svgRef} width="84" height="84" viewBox="0 0 84 84" fill="none">
        <rect x="6" y="6" width="72" height="72" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" fill="none" />
        <circle cx="42" cy="42" r="22" stroke="#E65100" strokeWidth="2" fill="none" />
        <line x1="16" y1="42" x2="68" y2="42" stroke="#C4FF00" strokeWidth="1.5" />
      </svg>

      <div style={{ overflow: 'hidden', display: 'flex', gap: '8px', alignItems: 'baseline' }}>
        <span
          className="beta-splash-word"
          style={{
            display: 'inline-block',
            fontFamily: 'var(--font-accent)',
            fontSize: '1.15rem',
            fontWeight: 800,
            letterSpacing: '0.2em'
          }}
        >
          ADHITHYA
        </span>
        <span
          className="beta-splash-word"
          style={{
            display: 'inline-block',
            fontFamily: 'var(--font-accent)',
            fontSize: '1.15rem',
            fontWeight: 800,
            letterSpacing: '0.2em',
            color: '#E65100'
          }}
        >
          MOHAN
        </span>
      </div>
    </div>
  );
}
