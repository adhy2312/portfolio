import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FiArrowUp, FiX, FiCopy, FiCheck } from 'react-icons/fi';
import { useSiteMode } from '../../../contexts/SiteModeContext';
import { CREATOR_PROFILE } from '../data/betaData';

gsap.registerPlugin(ScrollTrigger);

const LEGAL_TABS = [
  { id: 'privacy', label: 'PRIVACY' },
  { id: 'terms', label: 'TERMS' },
  { id: 'cookies', label: 'COOKIES' },
  { id: 'a11y', label: 'ACCESSIBILITY' },
  { id: 'disclaimer', label: 'DISCLAIMER' }
];

const WORDMARK_CHARS = [
  { ch: 'A', accent: false },
  { ch: 'D', accent: false },
  { ch: 'H', accent: false },
  { ch: 'Y', accent: false },
  { ch: '.', accent: true },
  { ch: 'T', accent: true },
  { ch: 'E', accent: true },
  { ch: 'C', accent: true },
  { ch: 'H', accent: true }
];

const MARQUEE_ITEMS = [
  'ECE @ MBCET',
  'MEDIA SECRETARY @ SENATE',
  'CO-FOUNDER @ FINANCE CLUB',
  'LEAD PHOTOGRAPHER @ FRAMES',
  'FULL-STACK & EMBEDDED AI'
];

export function BetaFooter({ onSelectSection }) {
  const { setMode } = useSiteMode();
  const [legalModalTab, setLegalModalTab] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const footerRef = useRef(null);
  const charRefs = useRef([]);
  const marqueeTrackRef = useRef(null);
  const marqueeTweenRef = useRef(null);
  const backTopRef = useRef(null);
  const quickTopX = useRef(null);
  const quickTopY = useRef(null);
  const footerRafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (footerRafRef.current) cancelAnimationFrame(footerRafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!legalModalTab) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLegalModalTab(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [legalModalTab]);

  // GSAP ScrollTrigger Animations + Scroll-Velocity Marquee
  useEffect(() => {
    if (!footerRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // 1. Clean Masked Rise for ADHY.TECH wordmark
      gsap.fromTo(
        '.beta-footer-char',
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.025,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 86%',
            once: true
          }
        }
      );

      // 2. Hairline Rule Draw across dividers
      gsap.fromTo(
        '.beta-footer-rule',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.75,
          stagger: 0.12,
          ease: 'power3.out',
          transformOrigin: 'left center',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 82%',
            once: true
          }
        }
      );

      // 3. Staggered 4-Column Reveal
      gsap.fromTo(
        '.beta-footer-col',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.beta-footer-grid',
            start: 'top 90%',
            once: true
          }
        }
      );

      // 4. Infinite Seamless Marquee with Scroll Velocity Boost
      if (marqueeTrackRef.current) {
        marqueeTweenRef.current = gsap.to(marqueeTrackRef.current, {
          xPercent: -50,
          repeat: -1,
          duration: 24,
          ease: 'none'
        });

        ScrollTrigger.create({
          trigger: footerRef.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            if (!marqueeTweenRef.current) return;
            const boost = Math.min(4.5, 1 + Math.abs(self.getVelocity()) / 450);
            gsap.to(marqueeTweenRef.current, {
              timeScale: boost,
              duration: 0.25,
              overwrite: 'auto',
              onComplete: () => {
                if (marqueeTweenRef.current) {
                  gsap.to(marqueeTweenRef.current, { timeScale: 1, duration: 0.8, ease: 'power2.out' });
                }
              }
            });
          }
        });
      }

      // 5. Magnetic Back-to-Top quickTo
      if (backTopRef.current) {
        quickTopX.current = gsap.quickTo(backTopRef.current, 'x', { duration: 0.35, ease: 'power3.out' });
        quickTopY.current = gsap.quickTo(backTopRef.current, 'y', { duration: 0.35, ease: 'power3.out' });
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

  // Subtle restrained GSAP hover on ADHY.TECH characters
  const handleWordmarkHover = (hoverIdx) => {
    const el = charRefs.current[hoverIdx];
    if (!el) return;
    gsap.to(el, { y: -5, duration: 0.22, ease: 'power2.out', overwrite: 'auto' });
  };

  const handleWordmarkLeave = () => {
    charRefs.current.forEach((el) => {
      if (!el) return;
      gsap.to(el, { y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
    });
  };

  // GSAP Link Slide Micro-Interaction
  const handleLinkEnter = (e) => {
    gsap.to(e.currentTarget, { x: 8, color: '#F1F0E9', duration: 0.22, ease: 'power2.out', overwrite: 'auto' });
  };
  const handleLinkLeave = (e) => {
    gsap.to(e.currentTarget, { x: 0, color: '#B0B4B0', duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
  };

  const handleFooterPointerMove = (e) => {
    if (!footerRef.current || footerRafRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    footerRafRef.current = requestAnimationFrame(() => {
      footerRafRef.current = null;
      if (!footerRef.current) return;
      const rect = footerRef.current.getBoundingClientRect();
      footerRef.current.style.setProperty('--fx', `${clientX - rect.left}px`);
      footerRef.current.style.setProperty('--fy', `${clientY - rect.top}px`);
    });
  };

  const handleBackTopMove = (e) => {
    if (!backTopRef.current || !quickTopX.current || !quickTopY.current) return;
    const rect = backTopRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.3;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.3;
    quickTopX.current(dx);
    quickTopY.current(dy);
  };

  const handleBackTopLeave = () => {
    if (quickTopX.current) quickTopX.current(0);
    if (quickTopY.current) quickTopY.current(0);
  };

  const handleCopyEmail = () => {
    try {
      navigator.clipboard.writeText(CREATOR_PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {}
  };

  const handleSectionLink = (e, id) => {
    if (onSelectSection) {
      e.preventDefault();
      onSelectSection(id);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      ref={footerRef}
      onPointerMove={handleFooterPointerMove}
      style={{
        background:
          'radial-gradient(520px circle at var(--fx, 50%) var(--fy, 20%), rgba(230, 81, 0, 0.07), transparent 70%), #090b09',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.07)',
        paddingTop: 'clamp(52px, 7vw, 84px)',
        paddingBottom: '32px',
        color: '#F1F0E9',
        position: 'relative',
        zIndex: 25,
        overflow: 'hidden'
      }}
    >
      <div className="beta-container">
        {/* Clean Minimal Header: Wordmark + Quote on Left, Status + Email on Right */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '28px 40px',
            paddingBottom: '36px',
            marginBottom: '36px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.07)'
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#C4FF00',
                opacity: 0.88,
                fontFamily: 'var(--font-accent)',
                fontSize: '0.62rem',
                letterSpacing: '0.1em',
                marginBottom: '14px'
              }}
            >
              <span className="beta-pulse-dot" />
              <span>ENGINEER BY TRAINING · PHOTOGRAPHER BY OBSESSION · BUILDER BY HABIT</span>
            </div>

            <h2
              onMouseLeave={handleWordmarkLeave}
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2.1rem, 4.8vw, 4.2rem)',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '-0.04em',
                margin: '0 0 10px 0',
                lineHeight: 0.92,
                color: '#F1F0E9',
                perspective: '600px',
                cursor: 'default'
              }}
            >
              {WORDMARK_CHARS.map((item, idx) => (
                <span
                  key={idx}
                  style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingTop: '12px', marginTop: '-12px' }}
                >
                  <span
                    ref={(el) => (charRefs.current[idx] = el)}
                    className="beta-footer-char"
                    onMouseEnter={() => handleWordmarkHover(idx)}
                    style={{
                      display: 'inline-block',
                      willChange: 'transform',
                      color: item.accent ? '#E65100' : '#F1F0E9'
                    }}
                  >
                    {item.ch}
                  </span>
                </span>
              ))}
            </h2>

            <p
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(0.9rem, 1.2vw, 1.05rem)',
                color: '#8E938E',
                maxWidth: '500px',
                margin: 0,
                lineHeight: 1.45
              }}
            >
              “Still a beginner in everything —{' '}
              <span style={{ color: '#E65100' }}>building systems that outlive templates.”</span>
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: '10px'
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-accent)',
                fontSize: '0.62rem',
                letterSpacing: '0.08em',
                color: '#7E837E'
              }}
            >
              ECE @ MBCET · OPEN FOR RESEARCH, INTERNSHIPS &amp; ENGINEERING ROLES
            </span>

            <button
              type="button"
              onClick={handleCopyEmail}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                borderRadius: '9999px',
                padding: '9px 18px',
                color: '#F1F0E9',
                cursor: 'pointer',
                fontFamily: 'var(--font-accent)',
                fontSize: '0.72rem',
                letterSpacing: '0.04em'
              }}
            >
              <span>{CREATOR_PROFILE.email}</span>
              {copiedEmail ? <FiCheck size={13} color="#C4FF00" /> : <FiCopy size={13} color="#E65100" />}
            </button>
          </div>
        </div>

        {/* 4 Minimal Swiss Columns */}
        <div
          className="beta-footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
            gap: '32px 24px',
            marginBottom: '40px'
          }}
        >
          {/* Col 01: Systems Built */}
          <div className="beta-footer-col">
            <span className="beta-mono-dim" style={{ color: '#E65100', fontSize: '0.62rem', letterSpacing: '0.12em', opacity: 0.9 }}>
              01 / SYSTEMS BUILT
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '9px' }}>
              <li><a href="#works" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'works')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>ISTE MBCET Portal</a></li>
              <li><a href="#works" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'works')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>Automated Certificate Gen</a></li>
              <li><a href="#works" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'works')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>Odoo - KiCad BOM Sync</a></li>
              <li><a href="#works" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'works')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>Smart Lighting (ESP32)</a></li>
            </ul>
          </div>

          {/* Col 02: Through The Lens */}
          <div className="beta-footer-col">
            <span className="beta-mono-dim" style={{ color: '#E65100', fontSize: '0.62rem', letterSpacing: '0.12em', opacity: 0.9 }}>
              02 / THROUGH THE LENS
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '9px' }}>
              <li><a href="#creative" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'creative')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>Camera Rangefinder</a></li>
              <li><a href="#creative" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'creative')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>Artboard Inspector</a></li>
              <li><a href="#skills" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'skills')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>ECE &amp; Software Skills</a></li>
              <li><a href={CREATOR_PROFILE.instagram} onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>@zoomout_frames [↗]</a></li>
            </ul>
          </div>

          {/* Col 03: Campus & Leadership */}
          <div className="beta-footer-col">
            <span className="beta-mono-dim" style={{ color: '#E65100', fontSize: '0.62rem', letterSpacing: '0.12em', opacity: 0.9 }}>
              03 / LEADERSHIP
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '9px' }}>
              <li><a href="#experience" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'experience')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>Media Secretary, Senate</a></li>
              <li><a href="#experience" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'experience')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>Co-Founder, Finance Club</a></li>
              <li><a href="#experience" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'experience')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>Lead Photographer, FRAMES</a></li>
              <li><a href="#timeline" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'timeline')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>2024 – 2026 Timeline</a></li>
            </ul>
          </div>

          {/* Col 04: Direct Channels */}
          <div className="beta-footer-col">
            <span className="beta-mono-dim" style={{ color: '#E65100', fontSize: '0.62rem', letterSpacing: '0.12em', opacity: 0.9 }}>
              04 / CONNECT
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '9px' }}>
              <li><a href="#contact" onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} onClick={(e) => handleSectionLink(e, 'contact')} style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>Send a Direct Message</a></li>
              <li><a href={CREATOR_PROFILE.linkedin} onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>LinkedIn [↗]</a></li>
              <li><a href={CREATOR_PROFILE.github} onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>GitHub [↗]</a></li>
              <li><a href={CREATOR_PROFILE.instagram} onMouseEnter={handleLinkEnter} onMouseLeave={handleLinkLeave} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', color: '#9FA49F', textDecoration: 'none', fontSize: '0.84rem' }}>Instagram [↗]</a></li>
            </ul>
          </div>
        </div>

        {/* Whisper-Quiet Marquee Strip */}
        <div
          className="beta-footer-rule"
          style={{
            overflow: 'hidden',
            borderTop: '1px solid rgba(255, 255, 255, 0.06)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            padding: '8px 0',
            marginBottom: '20px',
            userSelect: 'none'
          }}
        >
          <div
            ref={marqueeTrackRef}
            style={{
              display: 'flex',
              width: 'max-content',
              gap: '24px',
              fontFamily: 'var(--font-accent)',
              fontSize: '0.6rem',
              letterSpacing: '0.14em',
              color: '#6E736E',
              willChange: 'transform'
            }}
          >
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
              <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '24px', whiteSpace: 'nowrap' }}>
                <span>{text}</span>
                <span style={{ color: '#E65100', opacity: 0.65 }}>✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* Clean Bottom Technical & Legal Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px 24px',
            fontFamily: 'var(--font-accent)',
            fontSize: '0.64rem',
            letterSpacing: '0.07em',
            color: '#7A7F7A'
          }}
        >
          <div>
            © 2026 ADHITHYA MOHAN S • CRAFTED IN KERALA
          </div>

          {/* Legal & Policy Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {LEGAL_TABS.map((tab, idx) => (
              <React.Fragment key={tab.id}>
                {idx > 0 && <span style={{ opacity: 0.3 }}>·</span>}
                <button
                  type="button"
                  onClick={() => setLegalModalTab(tab.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#9FA49F',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    fontSize: 'inherit',
                    padding: 0,
                    letterSpacing: '0.08em'
                  }}
                >
                  {tab.label}
                </button>
              </React.Fragment>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              type="button"
              onClick={() => setMode('normal')}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#E65100',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 'inherit',
                padding: 0,
                textDecoration: 'underline',
                textUnderlineOffset: '3px'
              }}
            >
              SWITCH TO CLASSIC PORTFOLIO
            </button>

            <button
              ref={backTopRef}
              type="button"
              onClick={scrollToTop}
              onMouseMove={handleBackTopMove}
              onMouseLeave={handleBackTopLeave}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                color: '#F1F0E9',
                padding: '6px 14px',
                cursor: 'pointer',
                borderRadius: '9999px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                willChange: 'transform'
              }}
            >
              <span>BACK TO TOP</span>
              <FiArrowUp size={11} />
            </button>
          </div>
        </div>
      </div>

      {/* Swiss Legal & Privacy Policy Modal */}
      {legalModalTab && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Legal and Privacy Policies"
          onClick={() => setLegalModalTab(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999999,
            background: 'rgba(10, 12, 10, 0.88)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#171a17',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              borderRadius: '2px',
              width: '100%',
              maxWidth: '660px',
              maxHeight: '86vh',
              overflowY: 'auto',
              padding: 'clamp(24px, 4vw, 36px)',
              color: '#F1F0E9',
              position: 'relative',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.8)'
            }}
          >
            <button
              type="button"
              onClick={() => setLegalModalTab(null)}
              aria-label="Close legal policy modal"
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'transparent',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#F1F0E9',
                padding: '6px',
                cursor: 'pointer',
                borderRadius: '2px',
                display: 'flex'
              }}
            >
              <FiX size={18} />
            </button>

            <div
              style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
                borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
                paddingBottom: '14px',
                marginBottom: '22px',
                paddingRight: '36px'
              }}
            >
              {LEGAL_TABS.map((tab) => {
                const active = legalModalTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLegalModalTab(tab.id)}
                    style={{
                      background: active ? '#E65100' : 'transparent',
                      color: active ? '#ffffff' : '#B0B4B0',
                      border: active ? '1px solid #E65100' : '1px solid rgba(255, 255, 255, 0.14)',
                      padding: '6px 12px',
                      borderRadius: '2px',
                      fontFamily: 'var(--font-accent)',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      cursor: 'pointer'
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {legalModalTab === 'privacy' && (
              <div style={{ fontSize: '0.9rem', lineHeight: 1.7, color: '#D2D5D2' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', color: '#F1F0E9', marginTop: 0 }}>
                  Privacy Policy &amp; GDPR Compliance
                </h3>
                <p><strong>1. Data Controller:</strong> Adhithya Mohan (Kerala, India). We process minimal contact telemetry strictly for direct communication.</p>
                <p><strong>2. Zero Third-Party Selling:</strong> We never sell, monetize, or broker personal information. All contact form inputs are routed solely via encrypted channels to respond to professional inquiries.</p>
                <p><strong>3. GDPR Rights:</strong> Under Articles 15–22 of the GDPR, visitors possess the right to access, rectify, or request immediate deletion of any submitted contact correspondence by emailing adhithyamohan2312@gmail.com.</p>
                <p style={{ marginBottom: 0 }}><strong>4. Data Retention:</strong> Contact messages are stored only for the duration of the professional dialogue and purged systematically thereafter.</p>
              </div>
            )}

            {legalModalTab === 'terms' && (
              <div style={{ fontSize: '0.9rem', lineHeight: 1.7, color: '#D2D5D2' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', color: '#F1F0E9', marginTop: 0 }}>
                  Terms &amp; Conditions
                </h3>
                <p><strong>1. Intellectual Property:</strong> All original source code, photography, circuit schematics, 3D assets, and graphic designs showcased on this portfolio are the proprietary property of Adhithya Mohan (© 2026).</p>
                <p><strong>2. Permitted Usage:</strong> Visitors are granted a limited license to browse and evaluate the portfolio for recruitment, engineering consultation, and creative review. Unauthorized scraping or impersonation is strictly prohibited.</p>
                <p style={{ marginBottom: 0 }}><strong>3. Open-Source Attribution:</strong> Open-source projects linked herein are subject to their respective GitHub repository licenses (e.g. MIT / Apache 2.0).</p>
              </div>
            )}

            {legalModalTab === 'cookies' && (
              <div style={{ fontSize: '0.9rem', lineHeight: 1.7, color: '#D2D5D2' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', color: '#F1F0E9', marginTop: 0 }}>
                  Cookie &amp; Local Storage Policy
                </h3>
                <p><strong>1. Strictly Essential Local Storage:</strong> This website utilizes browser LocalStorage exclusively to persist user preferences:</p>
                <ul style={{ paddingLeft: '20px' }}>
                  <li><code>portfolio-mode</code> — Saves active visual mode (Normal, Recruiter, Photographer, Experimental, Beta).</li>
                  <li><code>beta-theme</code> — Persists Beta dark/light theme preference.</li>
                  <li><code>portfolio-a11y</code> — Remembers accessibility flags (Reduced Motion, Low-GPU 60FPS).</li>
                  <li><code>mini_adhy_voice</code> — Remembers Neural Voice mute/unmute state.</li>
                </ul>
                <p style={{ marginBottom: 0 }}><strong>2. Zero Tracking Cookies:</strong> We do not use third-party behavioral ad trackers, cross-site tracking pixels, or invasive profiling cookies.</p>
              </div>
            )}

            {legalModalTab === 'a11y' && (
              <div style={{ fontSize: '0.9rem', lineHeight: 1.7, color: '#D2D5D2' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', color: '#F1F0E9', marginTop: 0 }}>
                  Accessibility Statement (WCAG 2.2 AA)
                </h3>
                <p>We are committed to digital inclusion with dedicated accessibility accommodations:</p>
                <ul style={{ paddingLeft: '20px', marginBottom: 0 }}>
                  <li><strong>Reduced Motion:</strong> Automatically honors OS <code>prefers-reduced-motion</code> or manual toggle in Settings.</li>
                  <li><strong>High Contrast &amp; Legibility:</strong> Intentional Ink/Paper/Orange contrast ratios across dark and light modes.</li>
                  <li><strong>Touch Targets:</strong> Interactive controls maintain comfortable mobile bounding targets.</li>
                  <li><strong>Keyboard &amp; Screen Readers:</strong> Proper semantic headings, ARIA dialog attributes, and Escape key modal dismissal.</li>
                </ul>
              </div>
            )}

            {legalModalTab === 'disclaimer' && (
              <div style={{ fontSize: '0.9rem', lineHeight: 1.7, color: '#D2D5D2' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', color: '#F1F0E9', marginTop: 0 }}>
                  Disclaimer &amp; Refund Policy
                </h3>
                <p><strong>1. Informational Showcase:</strong> This site is an engineering portfolio and personal creative archive. No direct commercial transactions or e-commerce purchases are executed on this domain.</p>
                <p style={{ marginBottom: 0 }}><strong>2. Client Engagement &amp; Refunds:</strong> Independent consulting, software engineering, or photography services are conducted via mutually signed freelance contracts, which explicitly specify deliverable milestones and refund/revision terms.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
