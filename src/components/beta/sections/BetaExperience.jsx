import React from 'react';
import { FiAward, FiCheckCircle } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { VERIFIED_EXPERIENCE } from '../data/betaData';

export function BetaExperience() {
  return (
    <section id="experience" className="beta-section" style={{ background: 'var(--beta-surface)' }}>
      <div className="beta-container">
        <BetaSectionHeading
          index="06"
          topic="VERIFIED TRAJECTORY"
          rule="LEADERSHIP & GOVERNANCE"
          titleWhite="Leadership tested in"
          titleOrange="real environments."
          subtitle="Governing student governance media, directing technical communities of 300+ engineers, and establishing interdisciplinary student clubs."
        />

        {/* Editorial Timeline Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {VERIFIED_EXPERIENCE.map((exp, i) => (
            <div
              key={i}
              style={{
                background: 'var(--beta-ink)',
                border: '1px solid var(--beta-surface-border)',
                borderRadius: '2px',
                padding: 'clamp(24px, 3vw, 32px)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '24px',
                alignItems: 'start',
                transition: 'all var(--beta-duration-normal) var(--beta-ease-out)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--beta-orange)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--beta-surface-border)';
              }}
            >
              {/* Organization & Period */}
              <div>
                <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
                  {exp.type}
                </span>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.45rem',
                    fontWeight: 700,
                    margin: '6px 0 4px 0',
                    color: 'var(--beta-text)'
                  }}
                >
                  {exp.organization}
                </h3>
                <span className="beta-mono-dim">{exp.period}</span>
              </div>

              {/* Role & Description */}
              <div style={{ gridColumn: 'span 2' }}>
                <div
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    color: 'var(--beta-neon)',
                    marginBottom: '8px'
                  }}
                >
                  {exp.role}
                </div>
                <p
                  style={{
                    fontSize: '0.92rem',
                    color: 'var(--beta-text-dim)',
                    lineHeight: 1.7,
                    margin: 0
                  }}
                >
                  {exp.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
