import React, { useEffect, useRef } from 'react';
import { FiArrowRight, FiMessageSquare, FiZap } from 'react-icons/fi';
import gsap from 'gsap';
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

export function BetaHero({ onOpenSection }) {
  const { data: heroData } = useSanityQuery('*[_type == "hero"][0]');
  const { t } = useSiteMode();

  const heroRef = useRef(null);
  const firstWordRef = useRef(null);
  const secondWordRef = useRef(null);
  const portraitRef = useRef(null);
  const quickFirstX = useRef(null);
  const quickSecondX = useRef(null);
  const quickPortraitY = useRef(null);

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

  useEffect(() => {
    if (!heroRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.beta-hero-stagger', {
        y: 34,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform'
      });

      if (firstWordRef.current && secondWordRef.current) {
        quickFirstX.current = gsap.quickTo(firstWordRef.current, 'x', { duration: 0.55, ease: 'power3.out' });
        quickSecondX.current = gsap.quickTo(secondWordRef.current, 'x', { duration: 0.55, ease: 'power3.out' });
      }
      if (portraitRef.current) {
        quickPortraitY.current = gsap.quickTo(portraitRef.current, 'y', { duration: 0.7, ease: 'power3.out' });
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleHeroMouseMove = (e) => {
    if (!heroRef.current || !quickFirstX.current || !quickSecondX.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    quickFirstX.current(nx * 18);
    quickSecondX.current(nx * -18);
    if (quickPortraitY.current) {
      quickPortraitY.current(ny * 14);
    }
  };

  const handleHeroMouseLeave = () => {
    if (quickFirstX.current) quickFirstX.current(0);
    if (quickSecondX.current) quickSecondX.current(0);
    if (quickPortraitY.current) quickPortraitY.current(0);
  };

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
      ref={heroRef}
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="beta-section"
      style={{
        paddingTop: 'clamp(32px, 5vw, 64px)',
        paddingBottom: 'clamp(48px, 7vw, 84px)',
        overflow: 'hidden'
      }}
    >
      <div className="beta-container">
        {/* Monospace Eyebrow + Live Coordinate Bar */}
        <div
          className="beta-hero-stagger"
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

        {/* Non-Overlapping Swiss Hero Grid */}
        <div className="beta-hero-grid" style={{ marginBottom: 'var(--space-2xl)' }}>
          {/* Left: Interactive GSAP Editorial Typography */}
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div className="beta-hero-stagger" style={{ marginBottom: '18px' }}>
              <span className="beta-tape-badge">NOT A TEMPLATE.</span>
            </div>

            <h1
              className="beta-display-hero beta-hero-stagger"
              style={{ marginBottom: '22px', cursor: 'default' }}
            >
              <span
                ref={firstWordRef}
                style={{ display: 'inline-block', willChange: 'transform' }}
              >
                {firstName}
              </span>
              <br />
              <span
                ref={secondWordRef}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  width: '100%',
                  gap: '16px',
                  willChange: 'transform'
                }}
              >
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
              className="beta-hero-stagger"
              style={{
                fontFamily: 'var(--font-accent)',
                fontSize: 'clamp(0.74rem, 0.95vw, 0.86rem)',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--beta-neon)',
                margin: '0 0 12px 0',
                lineHeight: 1.5
              }}
            >
              {role}
            </p>

            <p
              className="beta-hero-stagger"
              style={{
                fontSize: 'clamp(0.98rem, 1.25vw, 1.15rem)',
                color: 'var(--beta-text-dim)',
                lineHeight: 1.65,
                maxWidth: '580px',
                margin: '0 0 26px 0'
              }}
            >
              {bio}
            </p>

            {/* Primary CTAs */}
            <div
              className="beta-hero-stagger"
              style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}
            >
              <button
                type="button"
                onClick={() => onOpenSection && onOpenSection('works')}
                className="beta-btn beta-btn--primary"
              >
                <span>{t('hero.exploreWorks', 'Explore Selected Works')}</span>
                <FiArrowRight size={15} />
              </button>

              <button
                type="button"
                onClick={() => onOpenSection && onOpenSection('contact')}
                className="beta-btn beta-btn--outline"
              >
                <FiMessageSquare size={14} />
                <span>{t('hero.startConvo', 'Start a Conversation')}</span>
              </button>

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

          {/* Right: Bounded Portrait Frame (Never Overlaps Text) */}
          <div
            className="beta-hero-stagger"
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              justifyContent: 'center',
              width: '100%'
            }}
          >
            <div
              ref={portraitRef}
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '380px',
                aspectRatio: '4 / 5',
                background:
                  'radial-gradient(circle at 50% 35%, rgba(230, 81, 0, 0.16) 0%, var(--beta-surface) 68%)',
                border: '1px solid var(--beta-surface-border-strong)',
                borderRadius: '2px',
                overflow: 'hidden',
                willChange: 'transform'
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
                  fontSize: '0.68rem',
                  color: '#F1F0E9'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="beta-pulse-dot" />
                  <span>ADHY.TECH // 00</span>
                </span>
                <span style={{ color: '#C4FF00' }}>ECE + FULL-STACK</span>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Stack Credits Bar */}
        <div
          className="beta-hero-stagger"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            borderTop: '1px solid var(--beta-surface-border)',
            paddingTop: '18px',
            fontFamily: 'var(--font-accent)',
            fontSize: '0.72rem',
            color: 'var(--beta-text-dim)'
          }}
        >
          <span>STACK: {techStack.slice(0, 5).join(' · ')}</span>
          <span style={{ color: 'var(--beta-orange)' }}>SCROLL OR EXPAND SECTIONS BELOW ↓</span>
        </div>
      </div>
    </section>
  );
}
