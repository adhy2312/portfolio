import React from 'react';
import { FiArrowDown, FiZap, FiRadio } from 'react-icons/fi';
import { CREATOR_PROFILE } from '../data/betaData';

export function BetaHero({ onOpenMiniAdhy }) {
  return (
    <section id="hero" className="beta-section" style={{ paddingTop: 'clamp(40px, 8vw, 90px)', paddingBottom: 'clamp(40px, 8vw, 100px)' }}>
      <div className="beta-container">
        {/* Monospace Eyebrow + Live Coordinate Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: 'var(--space-xl)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="beta-pulse-dot" />
            <span className="beta-mono-label">
              INDEPENDENT SYSTEMS ENGINEER &amp; CREATIVE TECHNOLOGIST
            </span>
          </div>

          <div className="beta-mono-dim">
            2026 // TRIVANDRUM, KERALA • WORLDWIDE
          </div>
        </div>

        {/* Giant Decocode-Inspired Headline with Tilted Neon Badge & Architectural Arc */}
        <div style={{ position: 'relative', marginBottom: 'var(--space-2xl)' }}>
          {/* Architectural Background Arc (Decocode signature visual) */}
          <div
            style={{
              position: 'absolute',
              top: '-60px',
              right: '-10%',
              width: 'clamp(320px, 48vw, 680px)',
              height: 'clamp(320px, 48vw, 680px)',
              borderRadius: '50%',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              pointerEvents: 'none',
              zIndex: 1
            }}
          />

          {/* Tilted Neon Badge */}
          <div
            style={{
              position: 'absolute',
              top: 'clamp(10px, 2vw, 30px)',
              right: 'clamp(10px, 5vw, 60px)',
              zIndex: 3
            }}
          >
            <span className="beta-tape-badge">
              NOT A TEMPLATE.
            </span>
          </div>

          <h1 className="beta-display-hero" style={{ position: 'relative', zIndex: 2 }}>
            BUILT TO<br />
            <span style={{ display: 'inline-flex', alignItems: 'center', width: '100%', gap: '20px' }}>
              <span className="beta-accent-word">STAND</span>
              {/* Horizontal rule extending right from STAND (decocode.cz screenshot #1) */}
              <span
                style={{
                  flex: 1,
                  height: '1px',
                  background: 'linear-gradient(90deg, rgba(230, 81, 0, 0.7) 0%, rgba(255, 255, 255, 0.08) 70%, transparent 100%)',
                  display: 'inline-block'
                }}
              />
            </span><br />
            APART.
          </h1>
        </div>

        {/* Two-Column Swiss Editorial Positioning Statement */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 'var(--space-2xl)',
            borderTop: '1px solid var(--beta-surface-border)',
            paddingTop: 'var(--space-xl)',
            marginBottom: 'var(--space-3xl)'
          }}
        >
          <div>
            <span className="beta-mono-dim" style={{ textTransform: 'uppercase' }}>
              00 / CREATOR STANCE
            </span>
            <p
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.2rem, 2.2vw, 1.85rem)',
                fontWeight: 700,
                lineHeight: 1.25,
                color: 'var(--beta-text)',
                margin: '12px 0 0 0'
              }}
            >
              An engineer who builds. A creator who observes. A builder who scales.
            </p>
          </div>

          <div>
            <span className="beta-mono-dim" style={{ textTransform: 'uppercase' }}>
              01 / CORE SPECIALIZATION
            </span>
            <p
              style={{
                fontSize: '1rem',
                color: 'var(--beta-text-dim)',
                lineHeight: 1.7,
                margin: '12px 0 0 0'
              }}
            >
              Full-Stack Developer, AI Architect &amp; ECE Hardware Engineer based in Trivandrum, Kerala.
              Creator of <strong>Mini-Adhy</strong>, specialized in React 19, distributed Fastify services,
              STM32 ARM firmware, KiCad 8 PCB layout, and GNU Radio SDR communications.
            </p>
            <div style={{ display: 'flex', gap: '14px', marginTop: '20px', flexWrap: 'wrap' }}>
              <a href="#engineering" className="beta-btn beta-btn--primary">
                <span>EXPLORE SELECTED WORK</span>
                <FiArrowDown size={14} />
              </a>
              <a href="#mini-adhy" className="beta-btn beta-btn--outline">
                <FiZap size={14} color="var(--beta-orange)" />
                <span>MINI-ADHY LAB</span>
              </a>
            </div>
          </div>
        </div>

        {/* Live Metrics Ticker Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            background: 'var(--beta-surface)',
            border: '1px solid var(--beta-surface-border)',
            padding: '20px 24px',
            borderRadius: '2px'
          }}
        >
          {CREATOR_PROFILE.stats.map((stat, i) => (
            <div key={i} style={{ borderLeft: i > 0 ? '1px solid var(--beta-surface-border)' : 'none', paddingLeft: i > 0 ? '20px' : 0 }}>
              <div
                style={{
                  fontFamily: 'var(--font-accent)',
                  fontSize: '1.6rem',
                  fontWeight: 800,
                  color: 'var(--beta-orange)',
                  lineHeight: 1
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.68rem',
                  letterSpacing: '0.08em',
                  color: 'var(--beta-text-muted)',
                  marginTop: '6px',
                  textTransform: 'uppercase'
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
