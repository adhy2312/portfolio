import React, { useEffect } from 'react';
import { FiX, FiGithub, FiExternalLink } from 'react-icons/fi';

export function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const isCreative = project.category === 'design' || project.category === 'photography';

  return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const isCreative = project.category === 'design' || project.category === 'photography';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        background: 'rgba(16, 18, 16, 0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--beta-surface)',
          border: '1px solid var(--beta-surface-border-strong)',
          borderRadius: '4px',
          width: '100%',
          maxWidth: '820px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: 'clamp(24px, 4vw, 48px)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8)',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div>
            <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
              PROJECT {project.number} {'//'} {project.status}
            </span>
            <h2 className="beta-display-h2" style={{ marginTop: '8px' }}>
              {project.title}
            </h2>
            <p style={{ color: 'var(--beta-text-dim)', fontSize: '1.05rem', margin: '4px 0 0 0' }}>
              {project.tagline}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: 'transparent',
              border: '1px solid var(--beta-surface-border)',
              color: 'var(--beta-text)',
              padding: '8px',
              cursor: 'pointer',
              borderRadius: '2px'
            }}
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Section 1: Overview */}
        <div style={{ marginBottom: '24px' }}>
          <h4 className="beta-mono-dim" style={{ textTransform: 'uppercase', marginBottom: '8px' }}>
            {isCreative ? 'Creative Overview' : 'System Overview'}
          </h4>
          <p style={{ color: 'var(--beta-text)', fontSize: '0.96rem', lineHeight: '1.7' }}>
            {project.overview}
          </p>
        </div>

        {/* Section 2: Problem & Approach Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            marginBottom: '28px'
          }}
        >
          <div
            style={{
              padding: '20px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--beta-surface-border)',
              borderRadius: '2px'
            }}
          >
            <span className="beta-mono-dim" style={{ color: '#ef4444' }}>
              {isCreative ? 'CREATIVE BRIEF' : 'THE PROBLEM'}
            </span>
            <p style={{ fontSize: '0.88rem', color: 'var(--beta-text-dim)', margin: '8px 0 0 0', lineHeight: 1.6 }}>
              {project.problem}
            </p>
          </div>
          <div
            style={{
              padding: '20px',
              background: 'rgba(230, 81, 0, 0.04)',
              border: '1px solid rgba(230, 81, 0, 0.25)',
              borderRadius: '2px'
            }}
          >
            <span className="beta-mono-dim" style={{ color: 'var(--beta-orange)' }}>
              {isCreative ? 'DESIGN APPROACH' : 'TECHNICAL APPROACH'}
            </span>
            <p style={{ fontSize: '0.88rem', color: 'var(--beta-text-dim)', margin: '8px 0 0 0', lineHeight: 1.6 }}>
              {project.approach}
            </p>
          </div>
        </div>

        {/* Section 3: Technologies Used */}
        <div style={{ marginBottom: '32px' }}>
          <h4 className="beta-mono-dim" style={{ textTransform: 'uppercase', marginBottom: '12px' }}>
            {isCreative ? 'Tools & Craft' : 'Technologies & Architecture'}
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {project.technologies.map((tech) => (
              <span
                key={tech}
                style={{
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.75rem',
                  padding: '5px 12px',
                  borderRadius: '2px',
                  background: 'var(--beta-surface-raised)',
                  border: '1px solid var(--beta-surface-border)',
                  color: 'var(--beta-text)'
                }}
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Action Links */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="beta-btn beta-btn--primary"
            >
              <span>LIVE DEMO</span>
              <FiExternalLink size={14} />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="beta-btn beta-btn--outline"
            >
              <FiGithub size={16} />
              <span>SOURCE CODE</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
