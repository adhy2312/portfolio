import React from 'react';
import { FiArrowRight, FiMessageSquare, FiZap } from 'react-icons/fi';
import { useSanityQuery } from '../../../hooks/useSanityQuery';
import { useSiteMode } from '../../../contexts/SiteModeContext';
import betaHeroPortrait from '../../../assets/beta-hero-cutout.png';

function getTimeGreeting(t) {
  try {
    const ist = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const h = ist.getHours();
    if (h >= 5 && h < 12) return t('hero.greetingMorning', 'The morning is early yet.');
    if (h >= 12 && h < 17) return t('hero.greetingAfternoon', 'Afternoon — a good time to explore.');
    if (h >= 17 && h < 21) return t('hero.greetingEvening', 'The day is winding down.');
    return t('hero.greetingNight', 'Still here at this hour.');
  } catch {
    return 'Welcome to adhy.tech.';
  }
}

export function BetaHero() {
  const { data: heroData } = useSanityQuery('*[_type == "hero"][0]');
  const { t } = useSiteMode();

  const name = heroData?.name || 'Adhithya Mohan';
  const nameParts = name.trim().split(' ');
  const firstName = nameParts[0] || 'Adhithya';
  const restName = nameParts.slice(1).join(' ') || 'Mohan';

  const greeting = heroData?.greeting || getTimeGreeting(t);
  const role =
    heroData?.role ||
    t('hero.role', 'Media Secretary @ MBCET Senate | Co-Founder @ Finance Club | ECE Engineer');
  const bio =
    heroData?.bio ||
    t('hero.bio', 'Building responsive web apps and IoT solutions with modern tech stacks.');
  const techStack = heroData?.techStack || ['React 19', 'Node.js', 'Python', 'ESP32', 'KiCad', 'Sanity CMS'];

  const handleAskMiniAdhy = () => {
    window.dispatchEvent(
      new CustomEvent('miniadhy:ask', {
        detail: {
          prompt: 'Give me a crisp 3-sentence introduction to Adhithya Mohan and his standout work.'
        }
      })
    );
  };

  return (
    <section
      id="hero"
      className="beta-section"
      style={{ paddingTop: 'clamp(36px, 6vw, 72px)', paddingBottom: 'clamp(48px, 7vw, 90px)' }}
    >
      <div className="beta-container">
        {/* Monospace Eyebrow + Live Coordinate Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: 'var(--space-xl)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="beta-pulse-dot" />
            <span className="beta-mono-label">{greeting}</span>
          </div>

          <div className="beta-mono-dim">
            {t('hero.base', 'BASE: KERALA, IN')} • 2026 // WORLDWIDE
          </div>
        </div>

        {/* Hero Split: Giant Decocode Headline + Portrait Cutout */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'var(--space-2xl)',
            alignItems: 'center',
            position: 'relative',
            marginBottom: 'var(--space-2xl)'
          }}
        >
          {/* Architectural Background Arc */}
          <div
            style={{
              position: 'absolute',
              top: '-40px',
              right: '-6%',
              width: 'clamp(280px, 42vw, 560px)',
              height: 'clamp(280px, 42vw, 560px)',
              borderRadius: '50%',
              border: '1px solid var(--beta-surface-border)',
              pointerEvents: 'none',
              zIndex: 1
            }}
          />

          {/* Left: Giant Editorial Typography */}
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ marginBottom: '18px' }}>
              <span className="beta-tape-badge">NOT A TEMPLATE.</span>
            </div>

            <h1 className="beta-display-hero" style={{ marginBottom: '20px' }}>
              {firstName}
              <br />
              <span style={{ display: 'inline-flex', alignItems: 'center', width: '100%', gap: '18px' }}>
                <span className="beta-accent-word">{restName}</span>
                <span
                  style={{
                    flex: 1,
                    height: '1px',
                    background:
                      'linear-gradient(90deg, rgba(230, 81, 0, 0.75) 0%, var(--beta-surface-border) 75%, transparent 100%)',
                    display: 'inline-block'
                  }}
                />
              </span>
            </h1>

            <p
              style={{
                fontFamily: 'var(--font-accent)',
                fontSize: 'clamp(0.76rem, 1vw, 0.88rem)',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--beta-neon)',
                margin: '0 0 14px 0',
                lineHeight: 1.5
              }}
            >
              {role}
            </p>

            <p
              style={{
                fontSize: 'clamp(1rem, 1.35vw, 1.2rem)',
                color: 'var(--beta-text-dim)',
                lineHeight: 1.65,
                maxWidth: '620px',
                margin: '0 0 28px 0'
              }}
            >
              {bio}
            </p>

            {/* Default Mode's 3 Primary CTAs in Swiss Beta Style */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
              <a href="#works" className="beta-btn beta-btn--primary">
                <span>{t('hero.exploreWorks', 'Explore Selected Works')}</span>
                <FiArrowRight size={15} />
              </a>

              <a href="#contact" className="beta-btn beta-btn--outline">
                <FiMessageSquare size={14} />
                <span>{t('hero.startConvo', 'Start a Conversation')}</span>
              </a>

              <button
                type="button"
                onClick={handleAskMiniAdhy}
                className="beta-btn beta-btn--neon"
              >
                <FiZap size={14} />
                <span>{t('hero.askAi', 'Ask Mini-Adhy')}</span>
              </button>
            </div>
          </div>

          {/* Right: Real Portrait Cutout in Swiss Architectural Frame */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              justifyContent: 'center'
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '410px',
                aspectRatio: '4 / 5',
                background: 'radial-gradient(circle at 50% 35%, rgba(230, 81, 0, 0.16) 0%, var(--beta-surface) 68%)',
                border: '1px solid var(--beta-surface-border-strong)',
                borderRadius: '2px',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center'
              }}
            >
              <img
                src={betaHeroPortrait}
                alt={name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'top center',
                  display: 'block'
                }}
              />
              {/* Bottom gradient fade & index tag */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(16, 18, 16, 0.85) 0%, transparent 38%)',
                  pointerEvents: 'none'
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '14px',
                  left: '16px',
                  right: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.7rem',
                  color: '#F1F0E9'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="beta-pulse-dot" />
                  <span>ADHY.TECH // 00</span>
                </span>
                <span style={{ color: '#C4FF00' }}>ECE + FULL-STACK + PHOTO</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stack Credits & Key Stats Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '20px',
            borderTop: '1px solid var(--beta-surface-border)',
            paddingTop: 'var(--space-lg)'
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: 'var(--beta-orange)'
              }}
            >
              300+
            </div>
            <div className="beta-mono-dim">MEMBERS LED (ISTE SC)</div>
          </div>
          <div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: 'var(--beta-text)'
              }}
            >
              10
            </div>
            <div className="beta-mono-dim">SPECIALIST AI AGENTS</div>
          </div>
          <div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
                fontWeight: 700,
                color: 'var(--beta-text)'
              }}
            >
              60+
            </div>
            <div className="beta-mono-dim">SYSTEM COMPETENCIES</div>
          </div>
          <div>
            <div className="beta-mono-dim" style={{ color: 'var(--beta-neon)', marginBottom: '6px' }}>
              CORE STACK
            </div>
            <div style={{ fontFamily: 'var(--font-accent)', fontSize: '0.74rem', color: 'var(--beta-text-dim)' }}>
              {techStack.slice(0, 5).join(' · ')}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
