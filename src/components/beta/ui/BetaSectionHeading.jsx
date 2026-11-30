import React from 'react';

export function BetaSectionHeading({
  index = '01',
  topic = 'WHAT I DO',
  rule = null,
  titleWhite = '',
  titleOrange = '',
  subtitle = '',
  align = 'left'
}) {
  return (
    <div style={{ marginBottom: 'var(--space-2xl)', textAlign: align }}>
      {/* Monospace Eyebrow Rule */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: align === 'center' ? 'center' : 'space-between',
          gap: '16px',
          borderBottom: '1px solid var(--beta-surface-border)',
          paddingBottom: '12px',
          marginBottom: 'var(--space-lg)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="beta-mono-label">{index}</span>
          <span className="beta-mono-dim">/</span>
          <span className="beta-mono-label" style={{ color: 'var(--beta-text-dim)' }}>
            {topic}
          </span>
        </div>
        {rule && (
          <span className="beta-mono-dim" style={{ textTransform: 'uppercase' }}>
            {rule}
          </span>
        )}
      </div>

      {/* Main Two-Tone Headline (Inspired by decocode.cz) */}
      <h2 className="beta-display-h1">
        {titleWhite} {titleOrange && <span className="beta-accent-word">{titleOrange}</span>}
      </h2>

      {/* Editorial Subtitle */}
      {subtitle && (
        <p
          style={{
            fontSize: 'clamp(1rem, 1.5vw, 1.25rem)',
            color: 'var(--beta-text-dim)',
            maxWidth: '680px',
            marginTop: '16px',
            lineHeight: 1.6,
            marginLeft: align === 'center' ? 'auto' : 0,
            marginRight: align === 'center' ? 'auto' : 0
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
