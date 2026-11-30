import React from 'react';
import { FiDownload, FiMapPin } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { useSanityQuery } from '../../../hooks/useSanityQuery';
import { useSiteMode } from '../../../contexts/SiteModeContext';
import { urlFor } from '../../../sanity';
import dp from '../../../assets/dp.jpg';

const DEFAULT_STATS = [
  { value: '300+', label: 'Members Led (ISTE)' },
  { value: '4+', label: 'Projects Built' },
  { value: '20+', label: 'Designs Done · More on the way' },
  { value: '10+', label: 'Tech Stacks' }
];

export function BetaAbout({ embedded = false }) {
  const { data: aboutData } = useSanityQuery('*[_type == "about"][0]');
  const { lang, t } = useSiteMode();

  const bioParagraphs =
    lang === 'en' && aboutData?.bioParagraphs?.length
      ? aboutData.bioParagraphs
      : [t('about.bio1'), t('about.bio2'), t('about.bio3')];

  const stats = (aboutData?.stats || DEFAULT_STATS).map((s, idx) => ({
    ...s,
    label: lang === 'en' ? s.label : t(`about.stat${idx}`, s.label)
  }));

  const location =
    lang === 'en'
      ? aboutData?.location || t('about.location', 'Kerala, India · Open to Remote & Relocation')
      : t('about.location', 'Kerala, India · Open to Remote & Relocation');

  const profileImage = aboutData?.profileImage ? urlFor(aboutData.profileImage).url() : dp;
  const resumeHref = aboutData?.resumeUrl || '/resume.pdf';

  const body = (
    <div className="beta-split-asymmetric">
          {/* Left: Portrait & Location */}
          <div>
            <div
              style={{
                border: '1px solid var(--beta-surface-border-strong)',
                borderRadius: '2px',
                overflow: 'hidden',
                background: 'var(--beta-ink)',
                marginBottom: '16px'
              }}
            >
              <img
                src={profileImage}
                alt="Adhithya Mohan"
                loading="lazy"
                style={{
                  width: '100%',
                  aspectRatio: '4 / 5',
                  objectFit: 'cover',
                  display: 'block'
                }}
              />
            </div>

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
                    borderRadius: '2px'
                  }}
                >
                  <div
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
