import React, { useState, useEffect } from 'react';
import { FiArrowUp, FiX } from 'react-icons/fi';
import { useSiteMode } from '../../../contexts/SiteModeContext';
import { CREATOR_PROFILE } from '../data/betaData';

const LEGAL_TABS = [
  { id: 'privacy', label: 'PRIVACY' },
  { id: 'terms', label: 'TERMS' },
  { id: 'cookies', label: 'COOKIES' },
  { id: 'a11y', label: 'ACCESSIBILITY' },
  { id: 'disclaimer', label: 'DISCLAIMER' }
];

export function BetaFooter() {
  const { setMode } = useSiteMode();
  const [legalModalTab, setLegalModalTab] = useState(null);

  useEffect(() => {
    if (!legalModalTab) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLegalModalTab(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [legalModalTab]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      style={{
        background: '#090b09',
        borderTop: '1px solid rgba(255, 255, 255, 0.14)',
        paddingTop: 'clamp(48px, 8vw, 84px)',
        paddingBottom: '36px',
        color: '#F1F0E9',
        position: 'relative',
        zIndex: 25
      }}
    >
      <div className="beta-container">
        {/* Top Branding & Tagline */}
        <div style={{ marginBottom: 'var(--space-3xl)' }}>
          <div
            style={{
              fontFamily: 'var(--font-accent)',
              fontSize: '0.74rem',
              color: '#C4FF00',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginBottom: '16px'
            }}
          >
            INDEPENDENT SYSTEMS ENGINEERING &amp; DIGITAL CRAFT // KERALA • WORLDWIDE
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.4rem, 7vw, 6.5rem)',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '-0.04em',
              margin: '0 0 16px 0',
              lineHeight: 0.95,
              color: '#F1F0E9'
            }}
          >
            ADHY<span style={{ color: '#E65100' }}>.TECH</span>
          </h2>

          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.1rem, 1.8vw, 1.6rem)',
              color: '#B0B4B0',
              maxWidth: '680px',
              margin: 0,
              lineHeight: 1.3
            }}
          >
            Distinctive by design.{' '}
            <span style={{ color: '#E65100' }}>Exceptional by engineering.</span>
          </p>
        </div>

        {/* 4 Swiss Columns */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '36px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            paddingTop: 'var(--space-2xl)',
            marginBottom: 'var(--space-3xl)'
          }}
        >
          {/* Col 01: Work */}
          <div>
            <span className="beta-mono-dim" style={{ color: '#E65100' }}>
              01 / WORK
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="#works" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>ISTE MBCET Portal</a></li>
              <li><a href="#works" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Automated Certificate Gen</a></li>
              <li><a href="#works" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Odoo - KiCad BOM Sync</a></li>
              <li><a href="#works" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Smart Lighting (IoT)</a></li>
            </ul>
          </div>

          {/* Col 02: Creative */}
          <div>
            <span className="beta-mono-dim" style={{ color: '#E65100' }}>
              02 / CREATIVE
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="#creative" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Architecture Street</a></li>
              <li><a href="#creative" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Documentary Portraits</a></li>
              <li><a href="#creative" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Typography &amp; Posters</a></li>
              <li><a href={CREATOR_PROFILE.instagram} target="_blank" rel="noopener noreferrer" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>@zoomout_frames [↗]</a></li>
            </ul>
          </div>

          {/* Col 03: Trajectory */}
          <div>
            <span className="beta-mono-dim" style={{ color: '#E65100' }}>
              03 / TRAJECTORY
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="#experience" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>MBCET Senate</a></li>
              <li><a href="#experience" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Finance Club MBCET</a></li>
              <li><a href="#experience" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>ISTE SC Leadership</a></li>
              <li><a href="#experience" style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Socius Global Brains</a></li>
            </ul>
          </div>

          {/* Col 04: Connect */}
          <div>
            <span className="beta-mono-dim" style={{ color: '#E65100' }}>
              04 / CONNECT
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href={`mailto:${CREATOR_PROFILE.email}`} style={{ color: '#B0B4B0', textDecoration: 'none', fontSize: '0.9rem' }}>Official Email</a></li>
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
            © 2026 ADHITHYA MOHAN S • DESIGN AND CODE, ONE PERSON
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
              type="button"
              onClick={scrollToTop}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#F1F0E9',
                padding: '6px 12px',
                cursor: 'pointer',
                borderRadius: '2px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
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
