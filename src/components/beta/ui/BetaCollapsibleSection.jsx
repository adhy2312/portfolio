import React, { useRef, useEffect } from 'react';
import { FiPlus, FiMinus } from 'react-icons/fi';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import TechText from './TechText';

export function BetaCollapsibleSection({
  id,
  index,
  topic,
  titleWhite,
  titleOrange,
  summary,
  variant = 'ink',
  zIndex = 10,
  isOpen,
  onToggle,
  children
}) {
  const bodyRef = useRef(null);
  const contentRef = useRef(null);
  const titleRef = useRef(null);
  const iconRef = useRef(null);
  const idxRef = useRef(null);
  const isFirstMountRef = useRef(true);
  const [hasOpened, setHasOpened] = React.useState(Boolean(isOpen));

  const fullTitle = [titleWhite, titleOrange].filter(Boolean).join(' ').trim();

  // Refresh ScrollTrigger layout after accordion expands/collapses

  useEffect(() => {
    if (isOpen && !hasOpened) setHasOpened(true);
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 460);
    return () => clearTimeout(timer);
  }, [isOpen, hasOpened]);

  // #12 Accordion Content Choreography on open
  useEffect(() => {
    if (!isOpen || !contentRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const children = contentRef.current.children;
    if (!children || children.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        children,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }
      );
    }, contentRef);

    return () => ctx.revert();
  }, [isOpen, hasOpened]);

  const handleRowEnter = () => {
    if (iconRef.current) {
      gsap.to(iconRef.current, { rotation: isOpen ? -90 : 90, scale: 1.18, duration: 0.36, ease: 'elastic.out(1, 0.5)', force3D: true, overwrite: 'auto' });
    }
    if (idxRef.current) {
      gsap.to(idxRef.current, { x: 6, duration: 0.24, ease: 'power2.out', force3D: true, overwrite: 'auto' });
    }
    if (titleRef.current) {
      const words = titleRef.current.querySelectorAll('.beta-collapse-split-word');
      if (words.length > 0) {
        gsap.to(words, {
          y: -2.5,
          duration: 0.18,
          stagger: 0.016,
          yoyo: true,
          repeat: 1,
          ease: 'power2.out',
          force3D: true,
          overwrite: 'auto'
        });
      }
    }
  };

  const handleRowLeave = () => {
    if (iconRef.current) {
      gsap.to(iconRef.current, { rotation: 0, scale: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
    }
    if (idxRef.current) {
      gsap.to(idxRef.current, { x: 0, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    }
  };

  const variantClass =
    variant === 'paper'
      ? 'beta-stack-card--paper'
      : variant === 'surface'
      ? 'beta-stack-card--surface'
      : '';

  const isPaper = variant === 'paper';

  return (
    <section
      id={id}
      data-stack-card
      className={`beta-stack-card ${variantClass}`}
      style={{ zIndex }}
    >
      <div className="beta-container">
        <button
          type="button"
          className="beta-collapse-trigger"
          aria-expanded={isOpen}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          onMouseEnter={handleRowEnter}
          onMouseLeave={handleRowLeave}
        >
          <div style={{ minWidth: 0, flex: 1 }}>
            <div ref={idxRef} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span
                className="beta-mono-label"
                style={{ color: isPaper ? 'var(--beta-orange)' : 'var(--beta-neon)' }}
              >
                {index}
              </span>
              <span
                className="beta-mono-dim"
                style={{ color: isPaper ? 'rgba(16, 18, 16, 0.4)' : undefined }}
              >
                /
              </span>
              <span
                className="beta-mono-label"
                style={{ color: isPaper ? 'var(--beta-paper-ink)' : 'var(--beta-text-dim)' }}
              >
                {topic}
              </span>
            </div>

            <h2
              ref={titleRef}
              className="beta-display-h2"
              style={{
                color: isPaper ? 'var(--beta-paper-ink)' : 'var(--beta-text)',
                width: '100%',
                height: 'clamp(58px, 7vw, 84px)',
                margin: 0
              }}
            >
              <TechText
                text={fullTitle}
                fontFamily="'Syne', 'Space Grotesk', sans-serif"
                fontWeight={700}
                fontSize={48}
                letterSpacing={-0.035}
                align="left"
                color="currentColor"
                accentColor="#E65100"
                reveal="letter"
                dashLength={4}
                dashGap={2}
                specks={15}
                draggable={false}
                intro="none"
                introDuration={2}
                clickKick
                guides={false}
                sweep
                speed={0.85}
              />
            </h2>

            {!isOpen && summary && (
              <p
                style={{
                  margin: '8px 0 0 0',
                  fontSize: '0.9rem',
                  color: isPaper ? 'var(--beta-paper-muted)' : 'var(--beta-text-dim)',
                  maxWidth: '640px'
                }}
              >
                {summary}
              </p>
            )}
          </div>

          <span className="beta-collapse-pill">
            <span ref={iconRef} style={{ display: 'inline-flex', alignItems: 'center' }}>
              {isOpen ? <FiMinus size={13} /> : <FiPlus size={13} />}
            </span>
            <span>{isOpen ? 'COLLAPSE' : 'EXPAND'}</span>
          </span>
        </button>

        <div
          id={`${id}-panel`}
          ref={bodyRef}
          className={`beta-collapse-body ${isOpen ? 'beta-collapse-body--open' : ''}`}
          aria-hidden={!isOpen}
          inert={!isOpen}
          style={{ visibility: isOpen ? 'visible' : 'hidden' }}
        >
          <div className="beta-collapse-inner">
            <div
              ref={contentRef}
              className="beta-collapse-content"
              style={{
                paddingBottom: 'clamp(40px, 6vw, 72px)',
                borderTop: isPaper
                  ? '1px solid rgba(16, 18, 16, 0.12)'
                  : '1px solid var(--beta-surface-border)',
                paddingTop: 'clamp(28px, 4vw, 44px)'
              }}
            >
              {hasOpened ? children : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
