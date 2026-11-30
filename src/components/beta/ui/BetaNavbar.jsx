import React, { useState, useEffect } from 'react';
import { FiMoon, FiSun, FiMenu, FiX } from 'react-icons/fi';
import { useSiteMode } from '../../../contexts/SiteModeContext';

export function BetaNavbar({ onToggleTheme, isLightMode, onSelectSection }) {
  const { setMode } = useSiteMode();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Live IST clock
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }) + ' IST'
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(timer);
    };
  }, []);

  const navLinks = [
    { label: 'ABOUT', href: '#about' },
    { label: 'SKILLS', href: '#skills' },
    { label: 'EXPERIENCE', href: '#experience' },
    { label: 'WORKS', href: '#works' },
    { label: 'PHOTOGRAPHY', href: '#creative' },
    { label: 'CONTACT', href: '#contact' },
  ];

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 9999,
        backgroundColor: scrolled
          ? isLightMode ? 'rgba(247, 246, 242, 0.92)' : 'rgba(16, 18, 16, 0.92)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled
          ? '1px solid var(--beta-surface-border)'
          : '1px solid transparent',
        transition: 'all var(--beta-duration-normal) var(--beta-ease-out)'
      }}
    >
      <div
        className="beta-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '16px',
          paddingBottom: '16px',
        }}
      >
        {/* Geometric Logo (Inspired by decocode.cz) */}
        <a
          href="#hero"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textDecoration: 'none',
            color: 'inherit'
          }}
        >
          {/* Geometric glyph */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '3px',
              width: '20px'
            }}
          >
            <span style={{ height: '2px', background: 'var(--beta-orange)', width: '100%' }} />
            <span style={{ height: '2px', background: 'var(--beta-text)', width: '70%' }} />
            <span style={{ height: '2px', background: 'var(--beta-neon)', width: '100%' }} />
          </div>
          <span
            style={{
              fontFamily: 'var(--font-accent)',
              fontWeight: 800,
              fontSize: '0.92rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase'
            }}
          >
            ADHY<span style={{ color: 'var(--beta-orange)' }}>.TECH</span>
          </span>
          <span
            style={{
              fontFamily: 'var(--font-accent)',
              fontSize: '0.65rem',
              background: 'rgba(230, 81, 0, 0.15)',
              color: 'var(--beta-orange)',
              border: '1px solid var(--beta-orange)',
              padding: '2px 6px',
              borderRadius: '2px',
              letterSpacing: '0.08em'
            }}
          >
            BETA REDESIGN
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <nav
          style={{
            display: 'none',
            alignItems: 'center',
            gap: '28px',
          }}
          className="beta-desktop-nav"
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => {
                if (onSelectSection && link.href.startsWith('#')) {
                  e.preventDefault();
                  onSelectSection(link.href.slice(1));
                }
              }}
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '0.78rem',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--beta-text-dim)',
                textDecoration: 'none',
                transition: 'color var(--beta-duration-fast) var(--beta-ease-out)'
              }}
              onMouseEnter={(e) => (e.target.style.color = 'var(--beta-orange)')}
              onMouseLeave={(e) => (e.target.style.color = 'var(--beta-text-dim)')}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action Controls & Return to Classic */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* Live Clock with Pulse */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: 'var(--font-accent)',
              fontSize: '0.7rem',
              color: 'var(--beta-text-muted)',
              padding: '4px 10px',
              borderRadius: '2px',
              border: '1px solid var(--beta-surface-border)'
            }}
            className="beta-nav-clock"
          >
            <span className="beta-pulse-dot" />
            <span>{timeStr || 'LIVE'}</span>
          </div>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle visual theme"
            style={{
              background: 'transparent',
              border: '1px solid var(--beta-surface-border)',
              color: 'var(--beta-text)',
              padding: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '2px',
              transition: 'border-color var(--beta-duration-fast) var(--beta-ease-out)'
            }}
          >
            {isLightMode ? <FiMoon size={14} /> : <FiSun size={14} />}
          </button>

          {/* Return to Classic Default Mode */}
          <button
            type="button"
            onClick={() => setMode('normal')}
            className="beta-btn beta-btn--outline"
            style={{
              padding: '7px 14px',
              fontSize: '0.72rem',
              letterSpacing: '0.1em'
            }}
            title="Return to the original default portfolio mode"
          >
            CLASSIC MODE
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="beta-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--beta-text)',
              cursor: 'pointer',
              display: 'flex',
              padding: '6px'
            }}
          >
            {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            background: 'var(--beta-surface)',
            borderBottom: '1px solid var(--beta-surface-border)',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => {
                setMobileMenuOpen(false);
                if (onSelectSection && link.href.startsWith('#')) {
                  e.preventDefault();
                  onSelectSection(link.href.slice(1));
                }
              }}
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.4rem',
                fontWeight: 700,
                color: 'var(--beta-text)',
                textDecoration: 'none'
              }}
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setMode('normal');
            }}
            className="beta-btn beta-btn--primary"
            style={{ marginTop: '12px' }}
          >
            SWITCH TO CLASSIC PORTFOLIO
          </button>
        </div>
      )}

      {/* Media query styling for responsive nav */}
      <style>{`
        @media (min-width: 900px) {
          .beta-desktop-nav {
            display: flex !important;
          }
          .beta-mobile-toggle {
            display: none !important;
          }
        }
        @media (max-width: 600px) {
          .beta-nav-clock {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
}
