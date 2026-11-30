import React, { useEffect } from 'react';
import { FiX, FiCamera } from 'react-icons/fi';

export function ImageLightbox({ item, onClose }) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        background: 'rgba(10, 12, 10, 0.94)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          maxWidth: '1000px',
          width: '100%',
          background: 'var(--beta-surface)',
          border: '1px solid var(--beta-surface-border-strong)',
          borderRadius: '2px',
          overflow: 'hidden',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.9)',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            zIndex: 10,
            background: 'rgba(0, 0, 0, 0.6)',
            border: '1px solid var(--beta-surface-border)',
            color: '#ffffff',
            padding: '8px',
            cursor: 'pointer',
            borderRadius: '2px'
          }}
        >
          <FiX size={20} />
        </button>

        {/* Visual frame */}
        <div
          style={{
            height: 'clamp(320px, 55vh, 640px)',
            background: '#0a0c0a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
          }}
        >
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain'
              }}
            />
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px',
                color: 'var(--beta-text-muted)',
                padding: '40px',
                textAlign: 'center'
              }}
            >
              <FiCamera size={48} color="var(--beta-orange)" />
              <span className="beta-mono-label" style={{ color: 'var(--beta-text)' }}>
                {item.title}
              </span>
              <span style={{ fontSize: '0.85rem' }}>{item.category}</span>
            </div>
          )}
        </div>

        {/* Technical Exif Metadata Footer */}
        <div
          style={{
            padding: '24px',
            background: 'var(--beta-surface-raised)',
            borderTop: '1px solid var(--beta-surface-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}
        >
          <div>
            <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
              {item.category}
            </span>
            <h3 style={{ margin: '4px 0 0 0', fontSize: '1.2rem', color: 'var(--beta-text)' }}>
              {item.title}
            </h3>
            {item.caption && (
              <p style={{ margin: '6px 0 0 0', fontSize: '0.85rem', color: 'var(--beta-text-dim)' }}>
                {item.caption}
              </p>
            )}
          </div>

          <div
            style={{
              fontFamily: 'var(--font-accent)',
              fontSize: '0.74rem',
              color: 'var(--beta-text-muted)',
              textAlign: 'right'
            }}
          >
            <div>{item.camera} • {item.lens}</div>
            <div style={{ color: 'var(--beta-neon)', marginTop: '2px' }}>{item.specs}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
