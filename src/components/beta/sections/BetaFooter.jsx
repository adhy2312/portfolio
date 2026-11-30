import React from 'react';
import { FiArrowUp } from 'react-icons/fi';
import { useSiteMode } from '../../../contexts/SiteModeContext';
import { CREATOR_PROFILE } from '../data/betaData';

export function BetaFooter() {
  const { setMode } = useSiteMode();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      style={{
        background: '#090b09',
        borderTop: '1px solid var(--beta-surface-border-strong)',
        paddingTop: 'clamp(48px, 8vw, 84px)',
        paddingBottom: '36px',
        color: 'var(--beta-text)',
        position: 'relative',
        zIndex: 2
      }}
    >
      <div className="beta-container">
        {/* Top Branding & Tagline (Inspired by decocode.cz screenshot #6) */}
        <div style={{ marginBottom: 'var(--space-3xl)' }}>
          <div
            style={{
              fontFamily: 'var(--font-accent)',
              fontSize: '0.74rem',
              color: 'var(--beta-neon)',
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
              lineHeight: 0.95
            }}
          >
            ADHY<span style={{ color: 'var(--beta-orange)' }}>.TECH</span>
          </h2>

          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.1rem, 1.8vw, 1.6rem)',
              color: 'var(--beta-text-dim)',
              maxWidth: '680px',
              margin: 0,
              lineHeight: 1.3
            }}
          >
            Distinctive by design.{' '}
            <span style={{ color: 'var(--beta-orange)' }}>Exceptional by engineering.</span>
          </p>
        </div>

        {/* 4 Swiss Columns (Matching decocode.cz screenshot #6) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '36px',
            borderTop: '1px solid var(--beta-surface-border)',
            paddingTop: 'var(--space-2xl)',
            marginBottom: 'var(--space-3xl)'
          }}
        >
          {/* Col 01: Work */}
          <div>
            <span className="beta-mono-dim" style={{ color: 'var(--beta-orange)' }}>
              01 / WORK
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="#engineering" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>Mini-Adhy AI</a></li>
              <li><a href="#engineering" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>ISTE Enterprise Portal</a></li>
              <li><a href="#engineering" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>KiCad - Odoo Sync</a></li>
              <li><a href="#engineering" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>Lumina Studio IoT</a></li>
            </ul>
          </div>

          {/* Col 02: Creative */}
          <div>
            <span className="beta-mono-dim" style={{ color: 'var(--beta-orange)' }}>
              02 / CREATIVE
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="#creative" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>Architecture Street</a></li>
              <li><a href="#creative" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>Documentary Portraits</a></li>
              <li><a href="#creative" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>Typography &amp; Posters</a></li>
              <li><a href={CREATOR_PROFILE.instagram} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>@zoomout_frames [↗]</a></li>
            </ul>
          </div>

          {/* Col 03: Trajectory */}
          <div>
            <span className="beta-mono-dim" style={{ color: 'var(--beta-orange)' }}>
              03 / TRAJECTORY
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="#experience" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>MBCET Senate</a></li>
              <li><a href="#experience" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>Finance Club MBCET</a></li>
              <li><a href="#experience" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>ISTE SC Leadership</a></li>
              <li><a href="#experience" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>Socius Global Brains</a></li>
            </ul>
          </div>

          {/* Col 04: Connect */}
          <div>
            <span className="beta-mono-dim" style={{ color: 'var(--beta-orange)' }}>
              04 / CONNECT
            </span>
            <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0 0 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href={`mailto:${CREATOR_PROFILE.email}`} style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>Official Email</a></li>
              <li><a href={CREATOR_PROFILE.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>LinkedIn [↗]</a></li>
              <li><a href={CREATOR_PROFILE.github} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>GitHub [↗]</a></li>
              <li><a href={CREATOR_PROFILE.instagram} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--beta-text-dim)', textDecoration: 'none', fontSize: '0.9rem' }}>Instagram [↗]</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Technical Bar (Matching decocode.cz screenshot #6) */}
        <div
          style={{
            borderTop: '1px solid var(--beta-surface-border)',
            paddingTop: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            fontFamily: 'var(--font-accent)',
            fontSize: '0.72rem',
            color: 'var(--beta-text-muted)'
          }}
        >
          <div>
            © 2026 ADHITHYA MOHAN S • DESIGN AND CODE, ONE PERSON
          </div>

          <div style={{ color: 'var(--beta-neon)' }}>
            WCAG 2.2 AA VERIFIED // ZERO TRACKING COOKIES
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              type="button"
              onClick={() => setMode('normal')}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--beta-orange)',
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
                border: '1px solid var(--beta-surface-border)',
                color: 'var(--beta-text)',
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
    </footer>
  );
}
