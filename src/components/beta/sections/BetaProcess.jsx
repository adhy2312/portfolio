import React from 'react';
import { HOW_A_PROJECT_RUNS } from '../data/betaData';

export function BetaProcess() {
  return (
    <section id="process" className="beta-section--paper">
      <div className="beta-container">
        {/* ── MANIFESTO (Inspired by decocode.cz screenshot #3: 'WHAT I THINK') ── */}
        <div style={{ marginBottom: 'clamp(48px, 6vw, 84px)' }}>
          {/* Monospace Eyebrow Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(16, 18, 16, 0.15)',
              paddingBottom: '12px',
              marginBottom: 'var(--space-2xl)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
                03
              </span>
              <span className="beta-mono-dim" style={{ color: 'rgba(16, 18, 16, 0.4)' }}>
                /
              </span>
              <span className="beta-mono-label" style={{ color: 'var(--beta-paper-ink)' }}>
                WHAT I BELIEVE
              </span>
            </div>
            <span className="beta-mono-dim" style={{ color: 'rgba(16, 18, 16, 0.5)', textTransform: 'uppercase' }}>
              THE FIRST PRINCIPLE
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 'var(--space-xl)',
              alignItems: 'start'
            }}
          >
            {/* Left Column: Sub-tag */}
            <div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  width: '28px',
                  marginBottom: '16px'
                }}
              >
                <span style={{ height: '3px', background: 'var(--beta-paper-ink)', width: '100%' }} />
                <span style={{ height: '3px', background: 'var(--beta-orange)', width: '100%' }} />
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.8rem',
                  letterSpacing: '0.14em',
                  fontWeight: 700,
                  color: 'var(--beta-paper-muted)',
                  textTransform: 'uppercase'
                }}
              >
                HARDWARE / SOFTWARE / CREATIVE
              </span>
            </div>

            {/* Right Column: Statement & Editorial Body */}
            <div style={{ gridColumn: 'span 2' }}>
              <h2
                className="beta-display-h1"
                style={{
                  color: 'var(--beta-paper-ink)',
                  margin: '0 0 24px 0',
                  lineHeight: 1.05
                }}
              >
                A complex system that cannot explain itself{' '}
                <span className="beta-accent-word">isn't good engineering.</span>
              </h2>

              <p
                style={{
                  fontSize: 'clamp(1rem, 1.4vw, 1.25rem)',
                  color: 'var(--beta-paper-muted)',
                  lineHeight: 1.7,
                  maxWidth: '780px',
                  margin: 0
                }}
              >
                Most digital systems are conceptualized by one team, coded by another, and photographed by a third, and you can always see the seams where they meet. I lay out the PCBs, architect the distributed backend, build the frontend interfaces, and direct the visual photography. Every detail is intentional, resilient, and built to stand apart.
              </p>
            </div>
          </div>
        </div>

        {/* Horizontal dividing rule between manifesto and process */}
        <div
          style={{
            height: '1px',
            backgroundColor: 'rgba(16, 18, 16, 0.12)',
            marginBottom: 'clamp(40px, 6vw, 72px)'
          }}
        />

        {/* ── PROCESS STEPS (Inspired by decocode.cz screenshot #5: 'HOW I WORK') ── */}
        <div>
          {/* Monospace Eyebrow */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(16, 18, 16, 0.12)',
              paddingBottom: '12px',
              marginBottom: 'var(--space-lg)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
                04
              </span>
              <span className="beta-mono-dim" style={{ color: 'rgba(16, 18, 16, 0.4)' }}>
                /
              </span>
              <span className="beta-mono-label" style={{ color: 'var(--beta-paper-ink)' }}>
                HOW I WORK
              </span>
            </div>
            <span className="beta-mono-dim" style={{ color: 'rgba(16, 18, 16, 0.5)', textTransform: 'uppercase' }}>
              FOUR STAGES // ONE RESPONSIBLE ARCHITECT
            </span>
          </div>

          {/* Section Headline */}
          <h2
            className="beta-display-h1"
            style={{ color: 'var(--beta-paper-ink)', marginBottom: 'var(--space-2xl)' }}
          >
            How a project <span className="beta-accent-word">actually runs.</span>
          </h2>

          {/* 4 Swiss Column Cards (Matching decocode.cz screenshot #5) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '20px'
            }}
          >
            {HOW_A_PROJECT_RUNS.map((step) => (
              <div
                key={step.number}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid rgba(16, 18, 16, 0.12)',
                  borderRadius: '2px',
                  padding: '32px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '260px',
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
                  transition: 'all var(--beta-duration-normal) var(--beta-ease-out)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--beta-orange)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 12px 28px rgba(0, 0, 0, 0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(16, 18, 16, 0.12)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.03)';
                }}
              >
                <div>
                  <span
                    style={{
                      fontFamily: 'var(--font-accent)',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      color: 'var(--beta-orange)',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase'
                    }}
                  >
                    {step.number} / {step.step}
                  </span>

                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.75rem',
                      fontWeight: 700,
                      color: 'var(--beta-paper-ink)',
                      margin: '12px 0 16px 0',
                      lineHeight: 1.15
                    }}
                  >
                    {step.headline}
                  </h3>

                  <p
                    style={{
                      fontSize: '0.92rem',
                      color: 'var(--beta-paper-muted)',
                      lineHeight: 1.65,
                      margin: 0
                    }}
                  >
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
