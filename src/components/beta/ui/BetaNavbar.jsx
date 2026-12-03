import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { FiMoon, FiSun, FiMenu, FiX } from 'react-icons/fi';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { id: 'about', label: 'ABOUT' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'experience', label: 'EXPERIENCE' },
  { id: 'works', label: 'WORKS' },
  { id: 'creative', label: 'PHOTO' },
  { id: 'contact', label: 'CONTACT' }
];

export function BetaNavbar({ onToggleTheme, isLightMode, onSelectSection }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState(null);

  const wrapperRef = useRef(null);
  const pillBoxRef = useRef(null);
  const hoverPillRef = useRef(null);
  const progressRef = useRef(null);
  const navBtnRefs = useRef([]);
  const logoBarsRef = useRef([]);
  const mobileDrawerRef = useRef(null);

  const scrolledRef = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 30;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        setScrolled(next);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth GSAP elongation & expansion effect for mobile hamburger drawer
  useLayoutEffect(() => {
    if (!mobileMenuOpen || !mobileDrawerRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    if (prefersReduced) {
      return () => window.removeEventListener('keydown', onKeyDown);
    }

    const ctx = gsap.context(() => {
      if (pillBoxRef.current) {
        gsap.fromTo(
          pillBoxRef.current,
          { scaleX: 1.05, scaleY: 0.96 },
          { scaleX: 1, scaleY: 1, duration: 0.45, ease: 'elastic.out(1, 0.72)', force3D: true, clearProps: 'transform' }
        );
      }
      gsap.fromTo(
        mobileDrawerRef.current,
        {
          scaleY: 0.35,
          scaleX: 0.86,
          y: -16,
          z: -48,
          rotationX: -14,
          opacity: 0,
          transformPerspective: 900,
          transformOrigin: 'top center'
        },
        {
          scaleY: 1,
          scaleX: 1,
          y: 0,
          z: 0,
          rotationX: 0,
          opacity: 1,
          duration: 0.48,
          ease: 'expo.out',
          force3D: true,
          clearProps: 'transform,opacity'
        }
      );
      gsap.fromTo(
        '.beta-mobile-nav-item',
        { y: -10, z: -20, rotationX: -8, opacity: 0, transformPerspective: 700, transformOrigin: 'top center' },
        { y: 0, z: 0, rotationX: 0, opacity: 1, duration: 0.34, stagger: 0.04, delay: 0.06, ease: 'power3.out', force3D: true, clearProps: 'transform,opacity' }
      );
    }, wrapperRef);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      ctx.revert();
    };
  }, [mobileMenuOpen]);

  // GSAP Floating Pill Entrance & Scroll Progress
  useLayoutEffect(() => {
    if (!wrapperRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        pillBoxRef.current,
        { y: -32, scale: 0.92, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.8, ease: 'elastic.out(1, 0.72)', clearProps: 'transform,opacity' }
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
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  // GSAP Elastic Sliding Pill Indicator
  const movePillTo = (idx) => {
    const pill = hoverPillRef.current;
    const target = navBtnRefs.current[idx];
    if (!pill || !target) return;

    gsap.to(pill, {
      x: target.offsetLeft,
      width: target.offsetWidth,
      opacity: 1,
      duration: 0.42,
      ease: 'elastic.out(1, 0.68)',
      overwrite: 'auto'
    });
  };

  const handleNavLeave = () => {
    const activeIdx = NAV_LINKS.findIndex((l) => l.id === activeId);
    if (activeIdx !== -1) {
      movePillTo(activeIdx);
    } else if (hoverPillRef.current) {
      gsap.to(hoverPillRef.current, {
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
        scaleX: 0.45,
        duration: 0.18,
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
      const top = el.getBoundingClientRect().top + window.scrollY - 96;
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
      ref={wrapperRef}
      style={{
        position: 'fixed',
        top: scrolled ? '12px' : '18px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        width: 'max-content',
        maxWidth: 'calc(100vw - 24px)',
        transition: 'top 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      {/* True Floating Glass Pill */}
      <div
        ref={pillBoxRef}
        style={{
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          padding: '8px 14px 8px 18px',
          borderRadius: '9999px',
          backgroundColor: scrolled
            ? isLightMode
              ? 'rgba(247, 246, 242, 0.92)'
              : 'rgba(16, 18, 16, 0.9)'
            : isLightMode
            ? 'rgba(247, 246, 242, 0.78)'
            : 'rgba(23, 26, 23, 0.78)',
          backdropFilter: 'blur(20px) saturate(160%)',
          WebkitBackdropFilter: 'blur(20px) saturate(160%)',
          border: '1px solid var(--beta-surface-border-strong)',
          boxShadow: scrolled
            ? '0 14px 40px rgba(0, 0, 0, 0.35)'
            : '0 8px 28px rgba(0, 0, 0, 0.22)',
          transition: 'background-color 0.25s ease, box-shadow 0.25s ease'
        }}
      >
        {/* Scroll Progress Hairline inside Pill */}
        <div
          ref={progressRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '20px',
            right: '20px',
            bottom: 0,
            height: '2px',
            background: 'var(--beta-orange)',
            transformOrigin: 'left center',
            transform: 'scaleX(0)',
            pointerEvents: 'none'
          }}
        />

        {/* Brand Logo */}
        <a
          href="#hero"
          onClick={handleLogoClick}
          onMouseEnter={handleLogoHover}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
            color: 'inherit',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', width: '16px' }}>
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
              fontSize: '0.82rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase'
            }}
          >
            ADHY<span style={{ color: 'var(--beta-orange)' }}>.TECH</span>
          </span>
        </a>

        {/* Desktop Nav Links with Elastic GSAP Pill */}
        <nav
          aria-label="Beta Navigation"
          className="beta-desktop-nav"
          onMouseLeave={handleNavLeave}
          style={{
            display: 'none',
            alignItems: 'center',
            position: 'relative',
            gap: '2px',
            padding: '2px',
            borderLeft: '1px solid var(--beta-surface-border)',
            borderRight: '1px solid var(--beta-surface-border)',
            paddingLeft: '8px',
            paddingRight: '8px'
          }}
        >
          <div
            ref={hoverPillRef}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              top: '2px',
              bottom: '2px',
              width: 0,
              opacity: 0,
              background: 'rgba(230, 81, 0, 0.16)',
              border: '1px solid rgba(230, 81, 0, 0.45)',
              borderRadius: '9999px',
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
                  padding: '6px 11px',
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.68rem',
                  fontWeight: isActive ? 700 : 600,
                  letterSpacing: '0.09em',
                  textTransform: 'uppercase',
                  color: isActive ? 'var(--beta-orange)' : 'var(--beta-text-dim)',
                  transition: 'color 0.18s ease',
                  whiteSpace: 'nowrap'
                }}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Action Cluster */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle visual theme"
            style={{
              background: 'transparent',
              border: '1px solid var(--beta-surface-border)',
              color: 'var(--beta-text)',
              width: '30px',
              height: '30px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '9999px'
            }}
          >
            {isLightMode ? <FiMoon size={13} /> : <FiSun size={13} />}
          </button>

          <button
            type="button"
            className="beta-mobile-toggle"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((o) => !o)}
            style={{
              background: 'transparent',
              border: '1px solid var(--beta-surface-border)',
              borderRadius: '9999px',
              color: 'var(--beta-text)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '30px',
              height: '30px'
            }}
          >
            {mobileMenuOpen ? <FiX size={15} /> : <FiMenu size={15} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer below Floating Pill */}
      {mobileMenuOpen && (
        <div
          ref={mobileDrawerRef}
          style={{
            marginTop: '10px',
            width: 'min(340px, calc(100vw - 24px))',
            marginLeft: 'auto',
            marginRight: 'auto',
            background: isLightMode ? 'rgba(247, 246, 242, 0.97)' : 'rgba(20, 23, 20, 0.97)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid var(--beta-surface-border-strong)',
            borderRadius: '18px',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            boxShadow: isLightMode
              ? '0 24px 56px -12px rgba(16, 18, 16, 0.22), 0 8px 20px -6px rgba(16, 18, 16, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)'
              : '0 26px 60px -12px rgba(0, 0, 0, 0.65), 0 10px 24px -6px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.16)'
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
                padding: '9px 4px',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontFamily: 'var(--font-display)',
                fontSize: '1.15rem',
                fontWeight: 700,
                color: activeId === link.id ? 'var(--beta-orange)' : 'var(--beta-text)'
              }}
            >
              <span>{link.label}</span>
              <span className="beta-mono-dim">0{idx + 1}</span>
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
