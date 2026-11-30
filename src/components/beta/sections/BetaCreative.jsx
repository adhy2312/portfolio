import React, { useState, useMemo } from 'react';
import { FiCamera, FiMaximize2, FiInstagram } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { CREATIVE_WORKS, CREATOR_PROFILE } from '../data/betaData';
import { ImageLightbox } from '../ui/ImageLightbox';
import { IMAGEKIT_PHOTOS, getImageKitThumb, getImageKitMaster } from '../../../data/imagekitMedia';
import photo1 from '../../../assets/photo1.jpg';
import photo2 from '../../../assets/photo2.jpg';

const FALLBACK_ASSETS = [photo1, photo2];

export function BetaCreative({ embedded = false }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [failedImages, setFailedImages] = useState({});

  const enrichedWorks = useMemo(() => {
    return CREATIVE_WORKS.map((work, index) => {
      const ikItem = IMAGEKIT_PHOTOS?.[index];
      const thumbUrl = ikItem?.path ? getImageKitThumb(ikItem.path) : FALLBACK_ASSETS[index % FALLBACK_ASSETS.length];
      const masterUrl = ikItem?.path ? getImageKitMaster(ikItem.path) : FALLBACK_ASSETS[index % FALLBACK_ASSETS.length];
      return {
        ...work,
        thumbUrl: work.imageUrl || thumbUrl,
        imageUrl: work.imageUrl || masterUrl
      };
    });
  }, []);

  const body = (
    <>
        {/* Large Editorial Gallery Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px',
            marginBottom: 'var(--space-2xl)'
          }}
        >
          {enrichedWorks.map((work) => {
            const hasFailed = !!failedImages[work.id];
            return (
            <div
              key={work.id}
              onClick={() => setSelectedImage(work)}
              style={{
                background: 'var(--beta-ink)',
                border: '1px solid var(--beta-surface-border)',
                borderRadius: '2px',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all var(--beta-duration-normal) var(--beta-ease-out)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--beta-orange)';
                e.currentTarget.style.transform = 'translateY(-3px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--beta-surface-border)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {/* Photo Display Window */}
              <div
                style={{
                  height: work.aspect === 'tall' ? '380px' : '260px',
                  background: 'radial-gradient(circle at center, #1b201b 0%, #0d0f0d 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                  borderBottom: '1px solid var(--beta-surface-border)'
                }}
              >
                {!hasFailed && work.thumbUrl ? (
                  <img
                    src={work.thumbUrl}
                    alt={work.title}
                    loading="lazy"
                    onError={() => setFailedImages((prev) => ({ ...prev, [work.id]: true }))}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block'
                    }}
                  />
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '10px',
                      color: 'var(--beta-text-muted)',
                      textAlign: 'center',
                      padding: '24px'
                    }}
                  >
                    <FiCamera size={36} color="var(--beta-orange)" />
                    <span
                      style={{
                        fontFamily: 'var(--font-accent)',
                        fontSize: '0.8rem',
                        letterSpacing: '0.1em',
                        color: 'var(--beta-text)'
                      }}
                    >
                      {work.title}
                    </span>
                    <span className="beta-mono-dim" style={{ color: 'var(--beta-neon)' }}>
                      CLICK TO VIEW HIGH-RES LIGHTBOX
                    </span>
                  </div>
                )}

                <div
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    background: 'rgba(16, 18, 16, 0.7)',
                    border: '1px solid var(--beta-surface-border)',
                    color: 'var(--beta-text)',
                    padding: '6px',
                    borderRadius: '2px',
                    display: 'flex'
                  }}
                >
                  <FiMaximize2 size={14} />
                </div>
              </div>

              {/* Technical EXIF & Title Info */}
              <div style={{ padding: '20px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
                    {work.category}
                  </span>
                  <span className="beta-mono-dim">{work.specs}</span>
                </div>

                <h4 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: 'var(--beta-text)' }}>
                  {work.title}
                </h4>

                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--beta-text-dim)', lineHeight: 1.6 }}>
                  {work.caption}
                </p>

                <div
                  style={{
                    fontFamily: 'var(--font-accent)',
                    fontSize: '0.68rem',
                    color: 'var(--beta-text-muted)',
                    marginTop: '12px',
                    borderTop: '1px solid var(--beta-surface-border)',
                    paddingTop: '10px'
                  }}
                >
                  OPTICS: {work.camera} • {work.lens}
                </div>
              </div>
            </div>
            );
          })}
        </div>

        {/* Photography Callout */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            background: 'var(--beta-ink)',
            border: '1px solid var(--beta-surface-border)',
            padding: '20px 28px',
            borderRadius: '2px'
          }}
        >
          <div>
            <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--beta-text)' }}>
              Looking for full documentary portfolios &amp; commercial shoots?
            </h4>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: 'var(--beta-text-dim)' }}>
              Lead Photographer at FRAMES MBCET &amp; street curator at @zoomout_frames.
            </p>
          </div>

          <a
            href={CREATOR_PROFILE.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="beta-btn beta-btn--outline"
            style={{ fontSize: '0.74rem' }}
          >
            <FiInstagram size={14} />
            <span>@ZOOMOUT_FRAMES [↗]</span>
          </a>
        </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <ImageLightbox
          item={selectedImage}
          onClose={() => setSelectedImage(null)}
        />
      )}
    </>
  );

  if (embedded) return body;

  return (
    <section id="creative" className="beta-section" style={{ background: 'var(--beta-surface)' }}>
      <div className="beta-container">
        <BetaSectionHeading
          index="03"
          topic="CREATIVE DIRECTION"
          rule="PHOTOGRAPHY & VISUAL STORYTELLING"
          titleWhite="Visual clarity,"
          titleOrange="deliberate observation."
          subtitle="A photographer's eye anchors every interface. Capturing architectural textures, natural light physics, and authentic moments across Kerala."
        />
        {body}
      </div>
    </section>
  );
}
