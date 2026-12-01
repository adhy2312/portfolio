import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { FiMoon, FiSun, FiMenu, FiX } from 'react-icons/fi';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSiteMode } from '../../../contexts/SiteModeContext';

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { id: 'about', label: 'ABOUT' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'experience', label: 'EXPERIENCE' },
  { id: 'works', label: 'WORKS' },
  { id: 'creative', label: 'PHOTOGRAPHY' },
  { id: 'contact', label: 'CONTACT' }
];

export function BetaNavbar({ onToggleTheme, isLightMode, onSelectSection }) {
  const { setMode } = useSiteMode();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [timeStr, setTimeStr] = useState('');

  const headerRef = useRef(null);
  const pillRef = useRef(null);
  const progressRef = useRef(null);
  const navBtnRefs = useRef([]);
  const logoBarsRef = useRef([]);
  const mobileDrawerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit'
        }) + ' IST'
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 15000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(timer);
    };
  }, []);

  // GSAP Initial Entrance
  useLayoutEffect(() => {
    if (!headerRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: -20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' }
      );

      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.2
            }
          }
        );
      }
    }, headerRef);

    return () => ctx.revert();
  }, []);

  // GSAP Mobile Drawer Stagger
  useEffect(() => {
    if (!mobileMenuOpen || !mobileDrawerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.beta-mobile-nav-item',
        { x: -16, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.35, stagger: 0.045, ease: 'power3.out' }
      );
    }, mobileDrawerRef);
    return () => ctx.revert();
  }, [mobileMenuOpen]);

  // GSAP Sliding Magnetic Pill
  const movePillTo = (idx) => {
    const pill = pillRef.current;
    const target = navBtnRefs.current[idx];
    if (!pill || !target) return;

    gsap.to(pill, {
      x: target.offsetLeft,
      width: target.offsetWidth,
      opacity: 1,
      duration: 0.34,
      ease: 'power3.out',
      overwrite: 'auto'
    });
  };

  const handleNavLeave = () => {
    const activeIdx = NAV_LINKS.findIndex((l) => l.id === activeId);
    if (activeIdx !== -1) {
      movePillTo(activeIdx);
    } else if (pillRef.current) {
      gsap.to(pillRef.current, {
        opacity: 0,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    }
  };

  const handleLogoHover = () => {
    if (!logoBarsRef.current.length) return;
    gsap.fromTo(
      logoBarsRef.current,
      { scaleX: 1 },
      {
        scaleX: 0.55,
        duration: 0.2,
        stagger: 0.05,
        yoyo: true,
        repeat: 1,
        transformOrigin: 'left center',
        ease: 'power2.inOut'
      }
    );
  };

  const handleNavigate = (id) => {
    setActiveId(id);
    setMobileMenuOpen(false);
    if (onSelectSection) {
      onSelectSection(id);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    setActiveId(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      ref={headerRef}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 9999,
        padding: scrolled ? '10px 0' : '16px 0',
        transition: 'padding 0.28s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      <div className="beta-container">
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            padding: '10px 18px',
            borderRadius: '4px',
            backgroundColor: scrolled
              ? isLightMode
                ? 'rgba(247, 246, 242, 0.88)'
                : 'rgba(16, 18, 16, 0.86)'
              : isLightMode
              ? 'rgba(247, 246, 242, 0.65)'
              : 'rgba(23, 26, 23, 0.65)',
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
            border: '1px solid var(--beta-surface-border-strong)',
            boxShadow: scrolled ? '0 12px 36px rgba(0, 0, 0, 0.28)' : 'none',
            transition: 'background-color 0.25s ease, box-shadow 0.25s ease'
          }}
        >
          {/* GSAP Scroll Progress Hairline */}
          <div
            ref={progressRef}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: '2px',
              background: 'var(--beta-orange)',
              transformOrigin: 'left center',
              transform: 'scaleX(0)',
              pointerEvents: 'none'
            }}
          />
          {/* Geometric Logo */}
          <a
            href="#hero"
            onClick={handleLogoClick}
            onMouseEnter={handleLogoHover}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              textDecoration: 'none',
              color: 'inherit',
              flexShrink: 0
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', width: '18px' }}>
              <span
                ref={(el) => (logoBarsRef.current[0] = el)}
                style={{ height: '2px', background: 'var(--beta-orange)', width: '100%' }}
              />
              <span
                ref={(el) => (logoBarsRef.current[1] = el)}
                style={{ height: '2px', background: 'var(--beta-text)', width: '70%' }}
              />
              <span
                ref={(el) => (logoBarsRef.current[2] = el)}
                style={{ height: '2px', background: 'var(--beta-neon)', width: '100%' }}
              />
            </div>

            <span
              style={{
                fontFamily: 'var(--font-accent)',
                fontWeight: 800,
                fontSize: '0.88rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase'
              }}
            >
              ADHY<span style={{ color: 'var(--beta-orange)' }}>.TECH</span>
            </span>

            <span
              style={{
                fontFamily: 'var(--font-accent)',
                fontSize: '0.6rem',
                background: 'rgba(230, 81, 0, 0.14)',
                color: 'var(--beta-orange)',
                border: '1px solid rgba(230, 81, 0, 0.45)',
                padding: '2px 6px',
                borderRadius: '2px',
                letterSpacing: '0.08em'
              }}
            >
              BETA
            </span>
          </a>

          {/* Desktop Navigation with GSAP Sliding Pill */}
          <nav
            aria-label="Beta Navigation"
            className="beta-desktop-nav"
            onMouseLeave={handleNavLeave}
            style={{
              display: 'none',
              alignItems: 'center',
              position: 'relative',
              gap: '4px',
              padding: '2px'
            }}
          >
            {/* GSAP Sliding Highlight Pill */}
            <div
              ref={pillRef}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                top: '2px',
                bottom: '2px',
                width: 0,
                opacity: 0,
                background: 'rgba(230, 81, 0, 0.14)',
                border: '1px solid rgba(230, 81, 0, 0.45)',
                borderRadius: '2px',
                pointerEvents: 'none',
                zIndex: 0
              }}
            />

            {NAV_LINKS.map((link, idx) => {
              const isActive = activeId === link.id;
              return (
                <button
                  key={link.id}
                  ref={(el) => (navBtnRefs.current[idx] = el)}
                  type="button"
                  onMouseEnter={() => movePillTo(idx)}
                  onClick={() => handleNavigate(link.id)}
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '7px 12px',
                    fontFamily: 'var(--font-accent)',
                    fontSize: '0.7rem',
                    fontWeight: isActive ? 700 : 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: isActive ? 'var(--beta-orange)' : 'var(--beta-text-dim)',
                    transition: 'color 0.18s ease'
                  }}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Cluster */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <div
              className="beta-nav-clock"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontFamily: 'var(--font-accent)',
                fontSize: '0.68rem',
                color: 'var(--beta-text-muted)',
                padding: '5px 9px',
                borderRadius: '2px',
                border: '1px solid var(--beta-surface-border)'
              }}
            >
              <span className="beta-pulse-dot" />
              <span>{timeStr || 'IST'}</span>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle visual theme"
              style={{
                background: 'transparent',
                border: '1px solid var(--beta-surface-border)',
                color: 'var(--beta-text)',
                width: '32px',
                height: '32px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '2px'
              }}
            >
              {isLightMode ? <FiMoon size={14} /> : <FiSun size={14} />}
            </button>

            <button
              type="button"
              onClick={() => setMode('normal')}
              className="beta-btn beta-btn--outline"
              style={{
                padding: '6px 12px',
                fontSize: '0.68rem',
                letterSpacing: '0.1em'
              }}
              title="Return to the original default portfolio mode"
            >
              CLASSIC
            </button>

            <button
              type="button"
              className="beta-mobile-toggle"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((o) => !o)}
              style={{
                background: 'transparent',
                border: '1px solid var(--beta-surface-border)',
                borderRadius: '2px',
                color: 'var(--beta-text)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32px',
                height: '32px'
              }}
            >
              {mobileMenuOpen ? <FiX size={16} /> : <FiMenu size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          ref={mobileDrawerRef}
          className="beta-container"
          style={{ marginTop: '8px' }}
        >
          <div
            style={{
              background: isLightMode ? 'rgba(247, 246, 242, 0.96)' : 'rgba(23, 26, 23, 0.96)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
              border: '1px solid var(--beta-surface-border-strong)',
              borderRadius: '4px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              boxShadow: '0 20px 48px rgba(0, 0, 0, 0.45)'
            }}
          >
            {NAV_LINKS.map((link, idx) => (
              <button
                key={link.id}
                type="button"
                className="beta-mobile-nav-item"
                onClick={() => handleNavigate(link.id)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid var(--beta-surface-border)',
                  padding: '10px 4px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: activeId === link.id ? 'var(--beta-orange)' : 'var(--beta-text)'
                }}
              >
                <span>{link.label}</span>
                <span className="beta-mono-dim">0{idx + 1}</span>
              </button>
            ))}

            <button
              type="button"
              className="beta-btn beta-btn--primary beta-mobile-nav-item"
              onClick={() => {
                setMobileMenuOpen(false);
                setMode('normal');
              }}
              style={{ marginTop: '8px' }}
            >
              SWITCH TO CLASSIC PORTFOLIO
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
