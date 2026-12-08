import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { FiDownload, FiMapPin } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import Lanyard from '../ui/Lanyard';
import { useSanityQuery } from '../../../hooks/useSanityQuery';
import { useSiteMode } from '../../../contexts/SiteModeContext';
import { urlFor } from '../../../sanity';
import { getCachedDynamicMedia } from '../../../data/imagekitMedia';
import dp from '../../../assets/dp.jpg';

const DEFAULT_STATS = [
  { value: '300+', label: 'Members Led (ISTE)' },
  { value: '4+', label: 'Projects Built' },
  { value: '20+', label: 'Designs Done · More on the way' },
  { value: '10+', label: 'Tech Stacks' }
];

export function BetaAbout({ embedded = false, isOpen = true }) {
  const { data: aboutData } = useSanityQuery('*[_type == "about"][0]');
  const { lang, t } = useSiteMode();
  const statsRef = useRef(null);
  const [extraDesignsCount, setExtraDesignsCount] = useState(() => getCachedDynamicMedia().extraDesigns.length);
  const [lanyardKey, setLanyardKey] = useState(0);
  const [isWide, setIsWide] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 900 : true));

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 900px)');
    const onChange = () => setIsWide(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (isOpen) setLanyardKey((k) => k + 1);
  }, [isOpen]);

  useEffect(() => {
    const onIkUpdate = (e) => {
      if (typeof e?.detail?.extraDesigns === 'number') {
        setExtraDesignsCount(e.detail.extraDesigns);
      }
    };
    window.addEventListener('imagekit:media-updated', onIkUpdate);
    return () => window.removeEventListener('imagekit:media-updated', onIkUpdate);
  }, []);

  const bioParagraphs =
    lang === 'en' && aboutData?.bioParagraphs?.length
      ? aboutData.bioParagraphs
      : [t('about.bio1'), t('about.bio2'), t('about.bio3')];

  const stats = (aboutData?.stats || DEFAULT_STATS).map((s, idx) => {
    const isMembersStat = idx === 0 && (/300/.test(String(s.value)) || /years?\s*(of\s*)?learning/i.test(String(s.label || '')));
    const resolvedLabel = isMembersStat ? 'Members Led (ISTE)' : s.label;
    let resolvedValue = s.value;
    if (idx === 2 && /designs/i.test(String(resolvedLabel || '')) && extraDesignsCount > 0) {
      const baseNum = parseInt(String(s.value), 10);
      if (!Number.isNaN(baseNum)) {
        resolvedValue = `${baseNum + extraDesignsCount}+`;
      }
    }
    return {
      ...s,
      value: resolvedValue,
      label: lang === 'en' ? resolvedLabel : t(`about.stat${idx}`, resolvedLabel)
    };
  });

  useEffect(() => {
    if (!statsRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const nodes = statsRef.current.querySelectorAll('.beta-about-stat-val');
      nodes.forEach((node) => {
        const raw = node.dataset.value || '';
        const match = raw.match(/^(\d+)(.*)$/);
        if (!match) return;
        const target = parseInt(match[1], 10);
        const suffix = match[2] || '';
        const counter = { val: 0 };
        gsap.to(counter, {
          val: target,
          duration: 1.05,
          snap: { val: 1 },
          ease: 'power3.out',
          onUpdate: () => {
            node.textContent = `${Math.round(counter.val)}${suffix}`;
          }
        });
      });
    }, statsRef);

    return () => ctx.revert();
  }, [stats.length]);

  const location =
    lang === 'en'
      ? aboutData?.location || t('about.location', 'Kerala, India · Open to Remote & Relocation')
      : t('about.location', 'Kerala, India · Open to Remote & Relocation');

  const profileImage = aboutData?.profileImage ? urlFor(aboutData.profileImage).url() : dp;
  const resumeHref = aboutData?.resumeUrl || '/resume.pdf';

  const body = (
    <div className="beta-split-asymmetric" style={{ position: 'relative', overflow: 'visible' }}>
          {/* Unbound full-section 3D Lanyard overlay (never clips during drag/stretch; pointer-events pass through except on the card) */}
          <div
            style={
              isWide
                ? {
                    position: 'absolute',
                    top: '-64px',
                    left: '-80px',
                    right: '-80px',
                    bottom: '-64px',
                    zIndex: 6,
                    pointerEvents: 'none',
                    overflow: 'visible'
                  }
                : {
                    position: 'absolute',
                    top: '-28px',
                    left: '-24px',
                    right: '-24px',
                    height: '340px',
                    zIndex: 6,
                    pointerEvents: 'none',
                    overflow: 'visible'
                  }
            }
          >
            <Lanyard
              key={lanyardKey}
              frontImage={profileImage}
              backImage={profileImage}
              finish="glossy"
              cardColor="#141614"
              strapColor="#161916"
              metal="silver"
              size={isWide ? 0.48 : 0.44}
              anchor={isWide ? 0.19 : 0.5}
              strapLength={isWide ? 0.28 : 0.22}
              strapWidth={isWide ? 0.9 : 0.72}
              gravity={1.6}
              damping={0.45}
              elasticity={0.72}
              breeze={0.55}
              intro={true}
              interactive={true}
              passThrough={true}
            />
          </div>

          {/* Left: Layout slot for 3D Lanyard ID Card & Location */}
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div
              style={{
                width: '100%',
                height: isWide ? 'clamp(420px, 48vw, 520px)' : '290px',
                marginBottom: '12px',
                pointerEvents: 'none'
              }}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-accent)',
                fontSize: '0.74rem',
                color: 'var(--beta-neon)',
                marginBottom: '16px'
              }}
            >
              <FiMapPin size={14} />
              <span>{location}</span>
            </div>

            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="beta-btn beta-btn--primary"
              style={{ width: '100%' }}
            >
              <FiDownload size={14} />
              <span>{t('about.cta', 'Download Resume')}</span>
            </a>
          </div>

          {/* Right: 3 Editorial Bio Paragraphs & Stats Grid */}
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginBottom: '32px' }}>
              {bioParagraphs.map((para, i) => (
                <p
                  key={i}
                  style={{
                    fontSize: i === 0 ? 'clamp(1.08rem, 1.5vw, 1.28rem)' : '0.98rem',
                    color: i === 0 ? 'var(--beta-text)' : 'var(--beta-text-dim)',
                    lineHeight: 1.75,
                    margin: 0
                  }}
                >
                  {para}
                </p>
              ))}
            </div>

            <div
              ref={statsRef}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '16px',
                borderTop: '1px solid var(--beta-surface-border)',
                paddingTop: '24px'
              }}
            >
              {stats.map((stat, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'var(--beta-ink)',
                    border: '1px solid var(--beta-surface-border)',
                    padding: '20px',
                    borderRadius: '14px'
                  }}
                >
                  <div
                    className="beta-about-stat-val"
                    data-value={stat.value}
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '2rem',
                      fontWeight: 700,
                      color: idx === 0 ? 'var(--beta-orange)' : 'var(--beta-text)',
                      lineHeight: 1
                    }}
                  >
                    {stat.value}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-accent)',
                      fontSize: '0.72rem',
                      color: 'var(--beta-text-muted)',
                      marginTop: '8px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em'
                    }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
  );

  if (embedded) return body;

  return (
    <section id="about" className="beta-section" style={{ background: 'var(--beta-surface)' }}>
      <div className="beta-container">
        <BetaSectionHeading
          index="01"
          topic="WHO I AM"
          rule={`${aboutData?.experienceYears || '2+'} YEARS BUILDING`}
          titleWhite="About"
          titleOrange="Me."
          subtitle="Engineer, Media Secretary, Co-Founder, and Visual Storyteller."
        />
        {body}
      </div>
    </section>
  );
}
