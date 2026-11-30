import React, { useState } from 'react';
import { FiArrowUpRight, FiCpu, FiCamera, FiCode } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { IDENTITIES } from '../data/betaData';

export function BetaIdentities() {
  const [activeIdx, setActiveIdx] = useState(0);

  const icons = [<FiCpu size={24} />, <FiCamera size={24} />, <FiCode size={24} />];

  return (
    <section id="identities" className="beta-section" style={{ background: 'var(--beta-surface)' }}>
      <div className="beta-container">
        <BetaSectionHeading
          index="01"
          topic="THE DISCIPLINE"
          rule="THREE IDENTITIES // ZERO COMPROMISE"
          titleWhite="Three disciplines,"
          titleOrange="one unified mind."
          subtitle="Engineering precision meets creative storytelling and high-throughput software architecture."
        />

        {/* Tabular Identity Rows (Inspired by decocode.cz 'Six things I work on') */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', background: 'var(--beta-surface-border)' }}>
          {IDENTITIES.map((identity, index) => {
            const isSelected = activeIdx === index;
            return (
              <div
                key={identity.number}
                onClick={() => setActiveIdx(index)}
                style={{
                  background: isSelected ? 'var(--beta-surface-raised)' : 'var(--beta-surface)',
                  padding: 'clamp(20px, 3.5vw, 36px)',
                  cursor: 'pointer',
                  transition: 'all var(--beta-duration-normal) var(--beta-ease-out)',
                  borderLeft: isSelected ? `4px solid ${identity.color}` : '4px solid transparent'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '16px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-accent)',
                        fontSize: '1rem',
                        fontWeight: 800,
                        color: identity.color
                      }}
                    >
                      {identity.number}
                    </span>

                    <div>
                      <span className="beta-mono-dim" style={{ color: identity.color }}>
                        {identity.role}
                      </span>
                      <h3
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 'clamp(1.4rem, 2.5vw, 2.2rem)',
                          fontWeight: 700,
                          margin: '4px 0 0 0',
                          color: isSelected ? 'var(--beta-text)' : 'var(--beta-text-dim)'
                        }}
                      >
                        {identity.title}
                      </h3>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span style={{ color: identity.color }}>
                      {icons[index]}
                    </span>
                    <FiArrowUpRight
                      size={20}
                      style={{
                        color: isSelected ? 'var(--beta-orange)' : 'var(--beta-text-muted)',
                        transform: isSelected ? 'rotate(45deg)' : 'none',
                        transition: 'transform var(--beta-duration-fast) var(--beta-ease-out)'
                      }}
                    />
                  </div>
                </div>

                {/* Expanded Details */}
                {isSelected && (
                  <div
                    style={{
                      marginTop: '20px',
                      paddingTop: '20px',
                      borderTop: '1px solid var(--beta-surface-border)',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                      gap: '24px'
                    }}
                  >
                    <p style={{ color: 'var(--beta-text-dim)', fontSize: '0.96rem', lineHeight: '1.7', margin: 0 }}>
                      {identity.description}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'flex-start' }}>
                      {identity.tags.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontFamily: 'var(--font-accent)',
                            fontSize: '0.72rem',
                            padding: '4px 10px',
                            background: 'var(--beta-ink)',
                            border: '1px solid var(--beta-surface-border)',
                            color: 'var(--beta-text)',
                            borderRadius: '2px'
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
