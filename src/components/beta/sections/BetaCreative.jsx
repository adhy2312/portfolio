import React, { useState, useMemo, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { FiCamera, FiPenTool, FiChevronLeft, FiChevronRight, FiMaximize2, FiVolume2, FiVolumeX, FiCheck } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { ImageLightbox } from '../ui/ImageLightbox';
import { useSanityQuery } from '../../../hooks/useSanityQuery';
import { urlFor } from '../../../sanity';
import {
  IMAGEKIT_PHOTOS,
  IMAGEKIT_DESIGNS,
  getImageKitMaster,
  getImageKitThumb,
  getCachedDynamicMedia,
  autoDiscoverImageKitMedia
} from '../../../data/imagekitMedia';
import photo1 from '../../../assets/photo1.jpg';
import photo2 from '../../../assets/photo2.jpg';

const FILM_SIMULATIONS = [
  { id: 'standard', label: 'Standard', filter: 'none' },
  { id: 'portra', label: 'Portra', filter: 'contrast(1.06) saturate(1.14) sepia(0.08)' },
  { id: 'leica', label: 'Leica', filter: 'grayscale(1) contrast(1.24)' },
  { id: 'cinestill', label: 'CineStill', filter: 'contrast(1.1) saturate(1.08) hue-rotate(-6deg)' },
  { id: 'velvia', label: 'Velvia', filter: 'contrast(1.14) saturate(1.28)' }
];

let sharedCreativeAudioCtx = null;
const playShutterClick = (enabled) => {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedCreativeAudioCtx || sharedCreativeAudioCtx.state === 'closed') {
      sharedCreativeAudioCtx = new AudioCtx();
    }
    const ctx = sharedCreativeAudioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1100, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.035);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.04);
  } catch {}
};

export function BetaCreative({ embedded = false }) {
  const { data: sanityPhotos } = useSanityQuery('*[_type == "photo"] | order(order asc)');
  const { data: sanityDesigns } = useSanityQuery('*[_type == "design"] | order(order asc)');

  const [activeTab, setActiveTab] = useState('photography');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [filmSim, setFilmSim] = useState('standard');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [copiedHex, setCopiedHex] = useState(null);
  const [lightboxItem, setLightboxItem] = useState(null);
  const [extraPhotos, setExtraPhotos] = useState(() => getCachedDynamicMedia().extraPhotos);
  const [extraDesigns, setExtraDesigns] = useState(() => getCachedDynamicMedia().extraDesigns);
  const stripRef = useRef(null);
  const frameImgRef = useRef(null);

  useEffect(() => {
    autoDiscoverImageKitMedia(({ extraPhotos: newPhotos, extraDesigns: newDesigns }) => {
      setExtraPhotos(newPhotos || []);
      setExtraDesigns(newDesigns || []);
    });
  }, []);

  const photoItems = useMemo(() => {
    const allIkPhotos = [...(IMAGEKIT_PHOTOS || []), ...(extraPhotos || [])];
    const ik = allIkPhotos.map((p, idx) => ({
      id: `ik-photo-${idx}`,
      src: getImageKitMaster(p.path),
      thumb: getImageKitThumb(p.path),
      title: p.title || `Frame ${String(idx + 1).padStart(2, '0')}`,
      category: p.category || 'Photography',
      specs: {
        camera: 'Canon EOS 6D',
        lens: p.specs?.lens || p.lens || '50mm f/1.2L',
        shutter: p.specs?.shutter || p.shutter || '1/500s',
        aperture: p.specs?.aperture || p.aperture || 'f/1.8',
        iso: p.specs?.iso || p.iso || 'ISO 400',
        ev: p.specs?.ev || p.ev || '0.0'
      }
    }));

    const san = Array.isArray(sanityPhotos)
      ? sanityPhotos
          .filter((p) => p?.image)
          .map((p, idx) => ({
            id: p._id || `san-photo-${idx}`,
            src: urlFor(p.image).width(1600).auto('format').url(),
            thumb: urlFor(p.image).width(240).auto('format').url(),
            title: p.title || 'Captured Frame',
            category: p.category || 'Photography',
            specs: {
              camera: 'Canon EOS 6D',
              lens: p.lens || '50mm Prime',
              shutter: p.shutter || '1/500s',
              aperture: p.aperture || 'f/2.0',
              iso: p.iso || 'ISO 200',
              ev: '0.0'
            }
          }))
      : [];

    const ikTitles = new Set(ik.map((item) => item.title.toLowerCase()));
    const uniqueSan = san.filter((item) => !ikTitles.has(item.title.toLowerCase()));
    const combined = [...ik, ...uniqueSan];
    if (combined.length > 0) return combined;

    return [
      {
        id: 'fb-1',
        src: photo1,
        thumb: photo1,
        title: 'City Geometry',
        category: 'Architecture / Street',
        specs: { camera: 'Canon EOS 6D', lens: '35mm Summicron-M f/2', shutter: '1/1000s', aperture: 'f/2.8', iso: 'ISO 100', ev: '+0.3' }
      },
      {
        id: 'fb-2',
        src: photo2,
        thumb: photo2,
        title: 'Golden Portrait',
        category: 'Documentary Portrait',
        specs: { camera: 'Canon EOS 6D', lens: '85mm f/1.4L USM', shutter: '1/320s', aperture: 'f/1.4', iso: 'ISO 200', ev: '0.0' }
      }
    ];
  }, [sanityPhotos, extraPhotos]);

  const designItems = useMemo(() => {
    const allIkDesigns = [...(IMAGEKIT_DESIGNS || []), ...(extraDesigns || [])];
    const ik = allIkDesigns.map((d, idx) => ({
      id: `ik-des-${idx}`,
      src: getImageKitMaster(d.path),
      thumb: getImageKitThumb(d.path),
      title: d.title || `Artboard ${String(idx + 1).padStart(2, '0')}`,
      category: d.category || 'Visual Design',
      designSpecs: {
        typography: d.designSpecs?.typography || d.typography || 'Space Grotesk · Fira Code',
        colors: d.designSpecs?.colors || d.colors || ['#101210', '#E65100', '#F1F0E9', '#C4FF00']
      }
    }));

    const san = Array.isArray(sanityDesigns)
      ? sanityDesigns
          .filter((d) => d?.image)
          .map((d, idx) => ({
            id: d._id || `san-des-${idx}`,
            src: urlFor(d.image).width(1600).auto('format').url(),
            thumb: urlFor(d.image).width(240).auto('format').url(),
            title: d.title || 'Design Artboard',
            category: d.category || 'UI / Graphic Design',
            designSpecs: {
              typography: d.typography || 'Space Grotesk · Fira Code',
              colors: d.colors || ['#101210', '#E65100', '#F1F0E9']
            }
          }))
      : [];

    const ikTitles = new Set(ik.map((item) => item.title.toLowerCase()));
    const uniqueSan = san.filter((item) => !ikTitles.has(item.title.toLowerCase()));
    return [...ik, ...uniqueSan];
  }, [sanityDesigns, extraDesigns]);

  const items = activeTab === 'photography' ? photoItems : designItems;
  const safeIndex = items.length > 0 ? Math.min(currentIndex, items.length - 1) : 0;
  const activeItem = items[safeIndex] || null;
  const activeFilter = FILM_SIMULATIONS.find((f) => f.id === filmSim)?.filter || 'none';

  useEffect(() => {
    setCurrentIndex(0);
  }, [activeTab]);

  useEffect(() => {
    const activeEl = stripRef.current?.children?.[safeIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
    if (frameImgRef.current) {
      gsap.fromTo(
        frameImgRef.current,
        { opacity: 0.35, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.34, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }
  }, [safeIndex, activeTab]);

  const jumpTo = (nextIdx) => {
    if (items.length === 0) return;
    playShutterClick(soundEnabled);
    setCurrentIndex((nextIdx + items.length) % items.length);
  };

  const handleCopyHex = (hex) => {
    try {
      navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1600);
    } catch {}
  };

  const body = (
    <div style={{ width: '100%', maxWidth: '100%', minWidth: 0, overflow: 'hidden' }}>
      {/* 1. Etched Swiss Segmented Switcher (Camera Rangefinder vs Artboard Inspector) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px'
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            maxWidth: '100%',
            width: 'fit-content',
            border: '1px solid var(--beta-surface-border-strong)',
            background: '#0d0f0d',
            borderRadius: '2px',
            padding: '3px',
            gap: '4px',
            boxSizing: 'border-box'
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('photography')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '2px',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'var(--font-accent)',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              background: activeTab === 'photography' ? '#E65100' : 'transparent',
              color: activeTab === 'photography' ? '#ffffff' : '#A8ACA8',
              transition: 'all 0.2s ease'
            }}
          >
            <FiCamera size={13} />
            <span>Camera Rangefinder</span>
            <span style={{ opacity: 0.75 }}>({photoItems.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('designs')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '2px',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'var(--font-accent)',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              background: activeTab === 'designs' ? '#E65100' : 'transparent',
              color: activeTab === 'designs' ? '#ffffff' : '#A8ACA8',
              transition: 'all 0.2s ease'
            }}
          >
            <FiPenTool size={13} />
            <span>Artboard Inspector</span>
            <span style={{ opacity: 0.75 }}>({designItems.length})</span>
          </button>
        </div>

        <span className="beta-mono-dim">
          {activeItem?.title || 'VIEWFINDER READY'}
        </span>
      </div>

      {/* 2. Etched Swiss Viewfinder Chassis */}
      <div
        style={{
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
          background: '#101210',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          borderRadius: '2px',
          overflow: 'hidden',
          color: '#F1F0E9'
        }}
      >
        {/* Top Telemetry & Film Sim Deck */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            padding: '12px 18px',
            background: '#171a17',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'var(--font-accent)', fontSize: '0.7rem' }}>
            <span className="beta-pulse-dot" />
            <span style={{ letterSpacing: '0.1em', fontWeight: 700 }}>
              {activeTab === 'photography' ? 'Canon EOS 6D' : 'DESIGN INSPECTOR'}
            </span>
            <span style={{ color: '#888D88', border: '1px solid rgba(255,255,255,0.14)', padding: '2px 6px' }}>
              {activeTab === 'photography' ? 'M [MANUAL]' : 'VECTOR // GRID'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {activeTab === 'photography' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                {FILM_SIMULATIONS.map((sim) => (
                  <button
                    key={sim.id}
                    type="button"
                    onClick={() => setFilmSim(sim.id)}
                    style={{
                      background: filmSim === sim.id ? '#E65100' : 'transparent',
                      color: filmSim === sim.id ? '#ffffff' : '#A8ACA8',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: '2px',
                      padding: '3px 8px',
                      fontFamily: 'var(--font-accent)',
                      fontSize: '0.64rem',
                      cursor: 'pointer'
                    }}
                  >
                    {sim.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label="Toggle shutter sound"
              title="Toggle mechanical shutter sound"
              style={{
                background: 'transparent',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                color: soundEnabled ? '#C4FF00' : '#A8ACA8',
                padding: '5px',
                borderRadius: '2px',
                cursor: 'pointer',
                display: 'flex'
              }}
            >
              {soundEnabled ? <FiVolume2 size={13} /> : <FiVolumeX size={13} />}
            </button>

            {activeItem && (
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    title: activeItem.title,
                    category: activeItem.category,
                    imageUrl: activeItem.src,
                    camera: activeTab === 'photography' ? 'Canon EOS 6D' : 'Digital Vector',
                    lens: activeItem.specs?.lens || activeItem.designSpecs?.typography || '',
                    specs: activeItem.specs
                      ? `${activeItem.specs.shutter} • ${activeItem.specs.aperture} • ${activeItem.specs.iso}`
                      : 'Artboard Master'
                  })
                }
                aria-label="Open fullscreen lightbox"
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  color: '#F1F0E9',
                  padding: '5px',
                  borderRadius: '2px',
                  cursor: 'pointer',
                  display: 'flex'
                }}
              >
                <FiMaximize2 size={13} />
              </button>
            )}

            <span style={{ fontFamily: 'var(--font-accent)', fontSize: '0.7rem', color: '#E65100', fontWeight: 700 }}>
              EXP {String(safeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Main Viewfinder Frame */}
        <div
          style={{
            position: 'relative',
            height: 'clamp(300px, 52vh, 540px)',
            background: '#090b09',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden'
          }}
        >
          {activeItem ? (
            <img
              ref={frameImgRef}
              src={activeItem.src}
              alt={activeItem.title}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                filter: activeTab === 'photography' ? activeFilter : 'none',
                transition: 'filter 0.25s ease'
              }}
            />
          ) : (
            <span className="beta-mono-dim">NO FRAMES AVAILABLE</span>
          )}

          {/* Clean Swiss Corner Reticles */}
          <span style={{ position: 'absolute', top: 14, left: 14, width: 14, height: 14, borderTop: '1px solid rgba(255,255,255,0.35)', borderLeft: '1px solid rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
          <span style={{ position: 'absolute', top: 14, right: 14, width: 14, height: 14, borderTop: '1px solid rgba(255,255,255,0.35)', borderRight: '1px solid rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
          <span style={{ position: 'absolute', bottom: 14, left: 14, width: 14, height: 14, borderBottom: '1px solid rgba(255,255,255,0.35)', borderLeft: '1px solid rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
          <span style={{ position: 'absolute', bottom: 14, right: 14, width: 14, height: 14, borderBottom: '1px solid rgba(255,255,255,0.35)', borderRight: '1px solid rgba(255,255,255,0.35)', pointerEvents: 'none' }} />

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => jumpTo(safeIndex - 1)}
                aria-label="Previous Frame"
                style={{
                  position: 'absolute',
                  left: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '38px',
                  height: '38px',
                  borderRadius: '2px',
                  background: 'rgba(16, 18, 16, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#F1F0E9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <FiChevronLeft size={18} />
              </button>

              <button
                type="button"
                onClick={() => jumpTo(safeIndex + 1)}
                aria-label="Next Frame"
                style={{
                  position: 'absolute',
                  right: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '38px',
                  height: '38px',
                  borderRadius: '2px',
                  background: 'rgba(230, 81, 0, 0.9)',
                  border: '1px solid #E65100',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <FiChevronRight size={18} />
              </button>
            </>
          )}
        </div>

        {/* Instrument Readout Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            padding: '14px 18px',
            background: '#171a17',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          {activeTab === 'photography' ? (
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', fontFamily: 'var(--font-accent)', fontSize: '0.72rem' }}>
              <div>
                <div style={{ color: '#888D88', fontSize: '0.62rem' }}>SHUTTER</div>
                <div style={{ fontWeight: 700 }}>{activeItem?.specs?.shutter || '1/500s'}</div>
              </div>
              <div>
                <div style={{ color: '#888D88', fontSize: '0.62rem' }}>APERTURE</div>
                <div style={{ fontWeight: 700 }}>{activeItem?.specs?.aperture || 'f/1.8'}</div>
              </div>
              <div>
                <div style={{ color: '#888D88', fontSize: '0.62rem' }}>ISO</div>
                <div style={{ fontWeight: 700 }}>{activeItem?.specs?.iso || 'ISO 400'}</div>
              </div>
              <div>
                <div style={{ color: '#888D88', fontSize: '0.62rem' }}>OPTICS</div>
                <div style={{ fontWeight: 700, color: '#C4FF00' }}>{activeItem?.specs?.lens || '50mm Prime'}</div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap', fontFamily: 'var(--font-accent)', fontSize: '0.72rem' }}>
              <div>
                <div style={{ color: '#888D88', fontSize: '0.62rem' }}>TYPOGRAPHY</div>
                <div style={{ fontWeight: 700 }}>{activeItem?.designSpecs?.typography || 'Space Grotesk · Fira Code'}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: '#888D88', fontSize: '0.62rem', marginRight: '4px' }}>SWATCHES</span>
                {(activeItem?.designSpecs?.colors || ['#101210', '#E65100', '#F1F0E9']).map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => handleCopyHex(hex)}
                    title={`Copy ${hex}`}
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '2px',
                      backgroundColor: hex,
                      border: '1px solid rgba(255,255,255,0.3)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 0,
                      color: '#fff'
                    }}
                  >
                    {copiedHex === hex && <FiCheck size={11} />}
                  </button>
                ))}
                {copiedHex && <span style={{ color: '#C4FF00', fontSize: '0.68rem' }}>Copied {copiedHex}</span>}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => jumpTo(safeIndex + 1)}
            style={{
              background: '#E65100',
              border: '1px solid #E65100',
              color: '#ffffff',
              padding: '7px 14px',
              borderRadius: '2px',
              fontFamily: 'var(--font-accent)',
              fontSize: '0.68rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              cursor: 'pointer'
            }}
          >
            NEXT FRAME [→]
          </button>
        </div>

        {/* Film Contact Strip */}
        <div
          ref={stripRef}
          style={{
            display: 'flex',
            gap: '8px',
            width: '100%',
            maxWidth: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
            overflowX: 'auto',
            padding: '12px 18px',
            background: '#0d0f0d'
          }}
        >
          {items.map((item, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(idx)}
                style={{
                  position: 'relative',
                  flex: '0 0 84px',
                  height: '54px',
                  padding: 0,
                  borderRadius: '2px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  background: '#171a17',
                  border: isActive ? '2px solid #E65100' : '1px solid rgba(255, 255, 255, 0.12)',
                  opacity: isActive ? 1 : 0.62,
                  transition: 'opacity 0.2s ease, border-color 0.2s ease'
                }}
              >
                <img
                  src={item.thumb || item.src}
                  alt={item.title}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: '2px',
                    left: '4px',
                    fontFamily: 'var(--font-accent)',
                    fontSize: '0.58rem',
                    color: '#F1F0E9',
                    background: 'rgba(16, 18, 16, 0.75)',
                    padding: '0 3px'
                  }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {lightboxItem && (
        <ImageLightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
      )}
    </div>
  );

  if (embedded) return body;

  return (
    <section id="creative" className="beta-section" style={{ background: 'var(--beta-surface)' }}>
      <div className="beta-container">
        <BetaSectionHeading
          index="07"
          topic="CREATIVE DIRECTION"
          rule="PHOTOGRAPHY & DESIGN VIEWFINDER"
          titleWhite="Photography &"
          titleOrange="Design."
          subtitle="Interactive rangefinder viewfinder & artboard inspector."
        />
        {body}
      </div>
    </section>
  );
}
