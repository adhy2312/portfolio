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

const WORDMARK_LEFT = 'ADHY';
const WORDMARK_RIGHT = '.TECH';

export function BetaFooter({ onSelectSection }) {
  const { setMode } = useSiteMode();
  const [legalModalTab, setLegalModalTab] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const footerRef = useRef(null);
  const backTopRef = useRef(null);
  const quickTopX = useRef(null);
  const quickTopY = useRef(null);

  useEffect(() => {
    if (!legalModalTab) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLegalModalTab(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [legalModalTab]);

  // GSAP ScrollTrigger & Magnetic Animations
  useEffect(() => {
    if (!footerRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.beta-footer-char',
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.032,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 85%',
            once: true
          }
        }
      );

      gsap.fromTo(
        '.beta-footer-col',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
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

      if (backTopRef.current) {
        quickTopX.current = gsap.quickTo(backTopRef.current, 'x', { duration: 0.35, ease: 'power3.out' });
        quickTopY.current = gsap.quickTo(backTopRef.current, 'y', { duration: 0.35, ease: 'power3.out' });
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const handleCharEnter = (e) => {
    gsap.to(e.currentTarget, {
      y: -10,
      duration: 0.24,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  };

  const handleCharLeave = (e) => {
    gsap.to(e.currentTarget, {
      y: 0,
      duration: 0.5,
      ease: 'elastic.out(1, 0.45)',
      overwrite: 'auto'
    });
  };

  const handleFooterPointerMove = (e) => {
    if (!footerRef.current) return;
    const rect = footerRef.current.getBoundingClientRect();
    footerRef.current.style.setProperty('--fx', `${e.clientX - rect.left}px`);
    footerRef.current.style.setProperty('--fy', `${e.clientY - rect.top}px`);
  };

  const handleBackTopMove = (e) => {
    if (!backTopRef.current || !quickTopX.current || !quickTopY.current) return;
    const rect = backTopRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.28;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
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
          'radial-gradient(520px circle at var(--fx, 50%) var(--fy, 20%), rgba(230, 81, 0, 0.11), transparent 70%), #090b09',
        borderTop: '1px solid rgba(255, 255, 255, 0.14)',
        paddingTop: 'clamp(52px, 8vw, 92px)',
        paddingBottom: '36px',
        color: '#F1F0E9',
        position: 'relative',
        zIndex: 25,
        overflow: 'hidden'
      }}
    >
      <div className="beta-container">
        {/* Personal Coordinate & Status Strip */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '22px',
            fontFamily: 'var(--font-accent)',
            fontSize: '0.72rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#C4FF00', letterSpacing: '0.1em' }}>
            <span className="beta-pulse-dot" />
            <span>ENGINEER BY TRAINING · PHOTOGRAPHER BY OBSESSION · BUILDER BY HABIT</span>
          </div>

          <div style={{ color: '#B0B4B0', letterSpacing: '0.06em' }}>
            ECE @ MBCET · OPEN FOR RESEARCH, INTERNSHIPS &amp; ENGINEERING ROLES
          </div>
        </div>

        {/* Personal Sign-Off & Interactive GSAP Wordmark */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '28px',
            marginBottom: 'var(--space-2xl)'
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2.6rem, 7.5vw, 6.8rem)',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '-0.04em',
                margin: '0 0 14px 0',
                lineHeight: 0.92,
                color: '#F1F0E9',
                overflow: 'hidden',
                cursor: 'default'
              }}
            >
              <span style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom' }}>
                {WORDMARK_LEFT.split('').map((ch, idx) => (
                  <span
                    key={`wl-${idx}`}
                    className="beta-footer-char"
                    onMouseEnter={handleCharEnter}
                    onMouseLeave={handleCharLeave}
                    style={{ display: 'inline-block', willChange: 'transform' }}
                  >
                    {ch}
                  </span>
                ))}
              </span>
              <span style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', color: '#E65100' }}>
                {WORDMARK_RIGHT.split('').map((ch, idx) => (
                  <span
                    key={`wr-${idx}`}
                    className="beta-footer-char"
                    onMouseEnter={handleCharEnter}
                    onMouseLeave={handleCharLeave}
                    style={{ display: 'inline-block', willChange: 'transform', color: '#E65100' }}
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </h2>

            <p
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.05rem, 1.7vw, 1.45rem)',
                color: '#B0B4B0',
                maxWidth: '640px',
                margin: 0,
                lineHeight: 1.35
              }}
            >
              “Still a beginner in everything —{' '}
              <span style={{ color: '#E65100' }}>building systems that outlive templates.”</span>
            </p>
          </div>

          {/* Direct Personal Email Pill */}
          <button
            type="button"
            onClick={handleCopyEmail}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              background: '#171a17',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              borderRadius: '2px',
              padding: '12px 18px',
              color: '#F1F0E9',
              cursor: 'pointer',
              fontFamily: 'var(--font-accent)',
              fontSize: '0.78rem',
              letterSpacing: '0.04em'
            }}
          >
            <span>{CREATOR_PROFILE.email}</span>
            {copiedEmail ? <FiCheck size={14} color="#C4FF00" /> : <FiCopy size={14} color="#E65100" />}
          </button>
        </div>

        {/* 4 Personal Swiss Columns */}
        <div
          className="beta-footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '32px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            paddingTop: 'var(--space-xl)',
            marginBottom: 'var(--space-2xl)'
          }}
        >
          {/* Col 01: Systems Built */}
          <div className="beta-footer-col">
            <span className="beta-mono-dim" style={{ color: '#E65100' }}>
              01 / SYSTEMS BUILT
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="#works" onClick={(e) => handleSectionLink(e, 'works')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>ISTE MBCET Portal</a></li>
              <li><a href="#works" onClick={(e) => handleSectionLink(e, 'works')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Automated Certificate Gen</a></li>
              <li><a href="#works" onClick={(e) => handleSectionLink(e, 'works')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Odoo - KiCad BOM Sync</a></li>
              <li><a href="#works" onClick={(e) => handleSectionLink(e, 'works')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Smart Lighting (ESP32)</a></li>
            </ul>
          </div>

          {/* Col 02: Through The Lens */}
          <div className="beta-footer-col">
            <span className="beta-mono-dim" style={{ color: '#E65100' }}>
              02 / THROUGH THE LENS
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="#creative" onClick={(e) => handleSectionLink(e, 'creative')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Camera Rangefinder</a></li>
              <li><a href="#creative" onClick={(e) => handleSectionLink(e, 'creative')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Artboard Inspector</a></li>
              <li><a href="#skills" onClick={(e) => handleSectionLink(e, 'skills')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>ECE &amp; Software Skills</a></li>
              <li><a href={CREATOR_PROFILE.instagram} target="_blank" rel="noopener noreferrer" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>@zoomout_frames [↗]</a></li>
            </ul>
          </div>

          {/* Col 03: Campus & Leadership */}
          <div className="beta-footer-col">
            <span className="beta-mono-dim" style={{ color: '#E65100' }}>
              03 / LEADERSHIP
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="#experience" onClick={(e) => handleSectionLink(e, 'experience')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Media Secretary, Senate</a></li>
              <li><a href="#experience" onClick={(e) => handleSectionLink(e, 'experience')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Co-Founder, Finance Club</a></li>
              <li><a href="#experience" onClick={(e) => handleSectionLink(e, 'experience')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Chairperson, ISTE SC</a></li>
              <li><a href="#timeline" onClick={(e) => handleSectionLink(e, 'timeline')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>2024 – 2026 Timeline</a></li>
            </ul>
          </div>

          {/* Col 04: Direct Channels */}
          <div className="beta-footer-col">
            <span className="beta-mono-dim" style={{ color: '#E65100' }}>
              04 / CONNECT
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="#contact" onClick={(e) => handleSectionLink(e, 'contact')} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Send a Direct Message</a></li>
              <li><a href={CREATOR_PROFILE.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>LinkedIn [↗]</a></li>
              <li><a href={CREATOR_PROFILE.github} target="_blank" rel="noopener noreferrer" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>GitHub [↗]</a></li>
              <li><a href={CREATOR_PROFILE.instagram} target="_blank" rel="noopener noreferrer" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Instagram [↗]</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Technical & Legal Bar */}
        <div
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            paddingTop: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            fontFamily: 'var(--font-accent)',
            fontSize: '0.72rem',
            color: '#888D88'
          }}
        >
          <div>
            © 2026 ADHITHYA MOHAN S • CRAFTED IN KERALA
          </div>

          {/* Legal & Policy Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {LEGAL_TABS.map((tab, idx) => (
              <React.Fragment key={tab.id}>
                {idx > 0 && <span style={{ opacity: 0.35 }}>/</span>}
                <button
                  type="button"
                  onClick={() => setLegalModalTab(tab.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#B0B4B0',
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

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
                textDecoration: 'underline'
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
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#F1F0E9',
                padding: '7px 14px',
                cursor: 'pointer',
                borderRadius: '2px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                willChange: 'transform'
              }}
            >
              <span>BACK TO TOP</span>
              <FiArrowUp size={12} />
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
