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

export function BetaSplashLoader({ onReveal, onDone }) {
  const [visible, setVisible] = useState(() => !hasPlayedBetaSplash);

  const overlayRef = useRef(null);
  const frameRef = useRef(null);
  const flashLayerRef = useRef(null);
  const sigPathRef = useRef(null);
  const dotRef = useRef(null);
  const rippleOuterRef = useRef(null);
  const rippleInnerRef = useRef(null);
  const onRevealRef = useRef(onReveal);
  onRevealRef.current = onReveal;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const finishedRef = useRef(false);
  const revealedRef = useRef(false);

  useLayoutEffect(() => {
    if (!visible || !overlayRef.current) {
      if (!revealedRef.current && onRevealRef.current) {
        revealedRef.current = true;
        onRevealRef.current();
      }
      if (!finishedRef.current && onDoneRef.current) {
        finishedRef.current = true;
        onDoneRef.current();
      }
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const triggerReveal = () => {
      if (revealedRef.current) return;
      revealedRef.current = true;
      if (onRevealRef.current) onRevealRef.current();
    };

    const finishSplash = () => {
      triggerReveal();
      if (finishedRef.current) return;
      finishedRef.current = true;
      hasPlayedBetaSplash = true;
      setVisible(false);
      if (onDoneRef.current) onDoneRef.current();
    };

    if (prefersReduced) {
      finishSplash();
      return;
    }

    const safetyTimer = setTimeout(finishSplash, 2600);

    const ctx = gsap.context(() => {
      const sigPath = sigPathRef.current;
      const len = sigPath && sigPath.getTotalLength ? sigPath.getTotalLength() : 960;
      if (sigPath) {
        gsap.set(sigPath, { strokeDasharray: len, strokeDashoffset: len });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          clearTimeout(safetyTimer);
          finishSplash();
        }
      });

      // 1. GPU-only stretch (no borderRadius/backgroundColor repaints)
      tl.fromTo(
        frameRef.current,
        { scaleX: 0.14, scaleY: 0.24, opacity: 0 },
        {
          scaleX: 1.03,
          scaleY: 1,
          opacity: 1,
          duration: 0.32,
          ease: 'expo.out',
          force3D: true
        }
      )
        .to(
          frameRef.current,
          {
            scaleX: 1,
            duration: 0.18,
            ease: 'power2.out',
            force3D: true
          }
        )
        .to(
          flashLayerRef.current,
          {
            opacity: 0,
            duration: 0.22,
            ease: 'power2.out'
          },
          '<'
        )
        // 2. Draw cursive "adhy" SVG stroke continuously
        .to(
          sigPath,
          {
            strokeDashoffset: 0,
            duration: 0.85,
            ease: 'power2.inOut'
          },
          '-=0.14'
        )
        // Pop the orange signature dot
        .fromTo(
          dotRef.current,
          { scale: 0, opacity: 0, transformOrigin: 'center center' },
          {
            scale: 1,
            opacity: 1,
            duration: 0.24,
            ease: 'elastic.out(1, 0.55)',
            force3D: true
          },
          '-=0.14'
        )
        // Mount underlying page right before the ripple exit so splash stays 100% lag-free
        .call(triggerReveal)
        .to({}, { duration: 0.1 })
        // 3. Dual concentric GPU ripple entrance to website
        .fromTo(
          rippleOuterRef.current,
          { scale: 0.25, opacity: 0.88 },
          {
            scale: 18,
            opacity: 0,
            duration: 0.65,
            ease: 'power3.out',
            force3D: true
          }
        )
        .fromTo(
          rippleInnerRef.current,
          { scale: 0.2, opacity: 0.72 },
          {
            scale: 14,
            opacity: 0,
            duration: 0.58,
            ease: 'power3.out',
            force3D: true
          },
          '<0.07'
        )
        .to(
          frameRef.current,
          {
            scale: 1.08,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.in',
            force3D: true
          },
          '<'
        )
        .to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.38,
            ease: 'power2.inOut',
            force3D: true,
            onStart: () => {
              if (overlayRef.current) overlayRef.current.style.pointerEvents = 'none';
            }
          },
          '<0.12'
        );
    }, overlayRef);

    return () => {
      clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, [visible]);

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

      {/* Stretching Swiss Frame + Cursive DrawSVG "adhy." */}
      <div
        ref={frameRef}
        style={{
          position: 'relative',
          padding: '18px 34px',
          border: '1.5px solid rgba(230, 81, 0, 0.55)',
          backgroundColor: 'rgba(20, 22, 20, 0.96)',
          borderRadius: '18px',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 20px 44px rgba(0, 0, 0, 0.45)',
          willChange: 'transform, opacity'
        }}
      >
        <div
          ref={flashLayerRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#E65100',
            pointerEvents: 'none',
            willChange: 'opacity'
          }}
        />
        <svg
          viewBox="0 0 280 112"
          width="210"
          height="84"
          fill="none"
          style={{ position: 'relative', zIndex: 1, display: 'block', overflow: 'visible' }}
        >
          {/* Continuous single-stroke cursive "adhy" signature */}
          <path
            ref={sigPathRef}
            d="M 62 50 C 44 40 24 52 28 68 C 32 82 54 78 64 52 L 62 76 C 62 80 72 76 80 62 C 92 44 114 44 114 54 C 114 44 84 44 82 64 C 80 80 106 82 115 58 C 122 36 124 14 117 14 C 110 14 113 54 115 76 C 116 80 128 72 138 56 C 148 38 152 14 145 14 C 138 14 139 54 139 78 C 144 54 166 44 173 56 C 177 64 172 78 182 76 C 190 74 195 56 197 48 C 195 66 202 78 214 74 C 223 70 227 56 228 48 L 222 96 C 219 108 202 106 204 94 C 206 82 232 68 250 62"
            stroke="#F1F0E9"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Crisp accent dot */}
          <circle ref={dotRef} cx="262" cy="74" r="4" fill="#E65100" opacity="0" />
        </svg>
      </div>
    </div>
  );
}
