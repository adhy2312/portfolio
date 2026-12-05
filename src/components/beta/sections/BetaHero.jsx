import React, { useLayoutEffect, useRef, useState } from 'react';
import { FiArrowRight, FiMessageSquare, FiZap } from 'react-icons/fi';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSanityQuery } from '../../../hooks/useSanityQuery';
import { useSiteMode } from '../../../contexts/SiteModeContext';
import { PopWord } from '../ui/PopWord';
import { BetaDepthFrame } from '../ui/BetaDepthFrame';
import { convertSvgPrimitivesToPaths } from '../ui/BetaSplashLoader';
import betaHeroPortrait from '../../../assets/beta-hero-cutout.png';

gsap.registerPlugin(ScrollTrigger);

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

function renderPopBio(text) {
  const keywords = ['responsive web apps', 'IoT solutions', 'Senate Media Secretary', 'Finance Club Co-Founder'];
  const regex = new RegExp(`(${keywords.join('|')})`, 'gi');
  return text.split(regex).map((part, idx) => {
    const matched = keywords.some((k) => k.toLowerCase() === part.toLowerCase());
    if (!matched) return part;
    return (
      <PopWord key={idx} accentColor={idx % 2 === 0 ? '#E65100' : '#C4FF00'}>
        {part}
      </PopWord>
    );
  });
}

export function BetaHero({ onOpenSection }) {
  const { data: heroData } = useSanityQuery('*[_type == "hero"][0]');
  const { t } = useSiteMode();

  const heroRef = useRef(null);
  const namePathSvgRef = useRef(null);
  const greetingRef = useRef(null);
  const [entranceDone, setEntranceDone] = useState(false);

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

  useLayoutEffect(() => {
    if (!heroRef.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setEntranceDone(true);
      return;
    }

    const ctx = gsap.context(() => {
      // 0. Convert geometric SVG line to <path>, draw smoothly, then glide a subtle signal pulse
      if (namePathSvgRef.current) {
        const paths = convertSvgPrimitivesToPaths(namePathSvgRef.current);
        paths.forEach((p) => {
          const len = p.getTotalLength ? p.getTotalLength() : 260;
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });
        gsap.to(paths, {
          strokeDashoffset: 0,
          duration: 0.85,
          ease: 'power3.out'
        });

        gsap.fromTo(
          '.beta-hero-line-pulse',
          { x: -50, opacity: 0 },
          {
            x: 260,
            opacity: 0.95,
            duration: 1.15,
            delay: 0.55,
            repeat: -1,
            repeatDelay: 1.15,
            ease: 'power2.inOut'
          }
        );
      }

      // 1. Masked SplitText character rise with subtle rotation settle (opacity stays 1 for instant FCP/LCP paint)
      gsap.fromTo(
        '.beta-hero-char',
        { yPercent: 105, rotation: 2.5 },
        {
          yPercent: 0,
          rotation: 0,
          duration: 0.68,
          stagger: 0.022,
          ease: 'power4.out',
          force3D: true,
          clearProps: 'transform',
          onComplete: () => {
            // Release overflow clipping via state so re-renders (e.g. Sanity fetch) never restore overflow: hidden
            setEntranceDone(true);
          }
        }
      );

      // 2. Clean subtle y slide on supporting text (no opacity: 0 delay)
      gsap.fromTo(
        '.beta-hero-anim',
        { y: 12 },
        {
          y: 0,
          duration: 0.5,
          stagger: 0.04,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform'
        }
      );

      // 2b. Lightweight GSAP glyph-decode micro-effect on greeting label
      if (greetingRef.current) {
        const targetText = greetingRef.current.dataset.text || greetingRef.current.textContent || '';
        const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·';
        const state = { p: 0 };
        gsap.to(state, {
          p: 1,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            if (!greetingRef.current) return;
            const revealCount = Math.floor(state.p * targetText.length);
            let out = '';
            for (let i = 0; i < targetText.length; i++) {
              const ch = targetText[i];
              if (i < revealCount || ch === ' ') {
                out += ch;
              } else {
                out += glyphs[(i + Math.floor(state.p * 18)) % glyphs.length];
              }
            }
            greetingRef.current.textContent = out;
          },
          onComplete: () => {
            if (greetingRef.current) greetingRef.current.textContent = targetText;
          }
        });
      }

      // 3. Subtle LCP portrait scale settle (opacity: 1 from frame 0 for instant LCP)
      gsap.fromTo(
        '.beta-hero-portrait-img',
        { scale: 1.03 },
        {
          scale: 1,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform'
        }
      );

      // 4. GSAP Scrubbed Geometric Orbit Ring + Multi-Plane Portrait Parallax
      gsap.to('.beta-hero-orbit-ring', {
        rotation: 120,
        scale: 1.06,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5
        }
      });

      gsap.to('.beta-hero-portrait-parallax', {
        y: -34,
        scale: 0.97,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5
        }
      });

      // 5. Scrubbed 3D Split & Expansion (compositor-only transforms + opacity, no layout reflow or blur)
      gsap.set(['.beta-hero-line-1', '.beta-hero-line-2'], {
        transformPerspective: 900,
        transformOrigin: 'center center'
      });

      gsap.to('.beta-hero-line-1', {
        xPercent: -8,
        rotationX: 12,
        scaleX: 1.03,
        opacity: 0.35,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.4
        }
      });

      gsap.to('.beta-hero-line-2', {
        xPercent: 8,
        rotationX: -12,
        scaleX: 1.03,
        opacity: 0.35,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.4
        }
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleBtnEnter = (e) => {
    gsap.to(e.currentTarget, { y: -3, scale: 1.03, duration: 0.28, ease: 'elastic.out(1, 0.55)', overwrite: 'auto' });
  };

  const handleBtnLeave = (e) => {
    gsap.to(e.currentTarget, { y: 0, scale: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
  };

  const handleCharEnter = (e) => {
    if (!entranceDone) setEntranceDone(true);
    const lineWrap = e.currentTarget.closest('.beta-hero-line-wrap');
    const chars = lineWrap ? Array.from(lineWrap.querySelectorAll('.beta-hero-char')) : [e.currentTarget];
    const centerIdx = chars.indexOf(e.currentTarget);
    if (centerIdx === -1) return;

    chars.forEach((chEl, idx) => {
      const dist = Math.abs(idx - centerIdx);
      if (dist > 2) {
        gsap.to(chEl, {
          y: 0,
          scale: 1,
          rotation: 0,
          duration: 0.32,
          ease: 'power2.out',
          force3D: true,
          overwrite: 'auto'
        });
        return;
      }
      const dir = idx === centerIdx ? -1 : idx > centerIdx ? 1 : -1;
      const factor = dist === 0 ? 1 : dist === 1 ? 0.58 : 0.28;
      gsap.to(chEl, {
        y: -14 * factor,
        scale: 1 + 0.18 * factor,
        rotation: (dist === 0 ? -4 : 3.5 * dir) * factor,
        duration: 0.26,
        ease: 'power3.out',
        force3D: true,
        overwrite: 'auto'
      });
    });
  };

  const handleLineLeave = (e) => {
    const chars = Array.from(e.currentTarget.querySelectorAll('.beta-hero-char'));
    if (chars.length === 0) return;
    gsap.to(chars, {
      y: 0,
      scale: 1,
      rotation: 0,
      duration: 0.48,
      stagger: 0.012,
      ease: 'elastic.out(1, 0.5)',
      force3D: true,
      overwrite: 'auto'
    });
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
      className="beta-section"
      style={{
        paddingTop: 'clamp(96px, 11vw, 128px)',
        paddingBottom: 'clamp(48px, 7vw, 84px)',
        overflow: 'hidden'
      }}
    >
      <div className="beta-container">
        {/* Monospace Eyebrow */}
        <div
          className="beta-hero-anim"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: 'var(--space-lg)'
          }}
        >
          <span className="beta-pulse-dot" />
          <span ref={greetingRef} data-text={greeting} className="beta-mono-label">{greeting}</span>
        </div>

        {/* Non-Overlapping Swiss Hero Grid */}
        <div className="beta-hero-grid">
          {/* Left: Interactive GSAP Editorial Typography */}
          <div style={{ position: 'relative', zIndex: 2 }}>
            <h1
              className="beta-display-hero"
              style={{ marginBottom: '22px', cursor: 'default' }}
              onClick={(e) => {
                const chars = heroRef.current?.querySelectorAll('.beta-hero-char');
                if (!chars || chars.length === 0) return;
                const idx = Array.from(chars).indexOf(e.target);
                gsap.fromTo(
                  chars,
                  { y: 0, scaleY: 1 },
                  {
                    y: -7,
                    scaleY: 1.08,
                    duration: 0.2,
                    yoyo: true,
                    repeat: 1,
                    stagger: { amount: 0.24, from: idx >= 0 ? idx : 'center' },
                    ease: 'power2.out',
                    force3D: true,
                    overwrite: 'auto'
                  }
                );
              }}
            >
              <span
                className="beta-hero-line-1 beta-hero-line-wrap"
                onMouseLeave={handleLineLeave}
                style={{
                  display: 'inline-block',
                  whiteSpace: 'nowrap',
                  overflow: entranceDone ? 'visible' : 'hidden',
                  verticalAlign: 'bottom',
                  padding: '14px 10px',
                  margin: '-14px -10px',
                  willChange: 'transform, opacity'
                }}
              >
                {firstName.split('').map((ch, idx) => (
                  <span
                    key={`f-${idx}`}
                    className="beta-hero-char"
                    onMouseEnter={handleCharEnter}
                    style={{ display: 'inline-block', willChange: 'transform', transformOrigin: 'center bottom' }}
                  >
                    {ch}
                  </span>
                ))}
              </span>
              <br />
              <span
                className="beta-hero-line-2 beta-hero-line-wrap"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  width: '100%',
                  gap: '16px',
                  overflow: entranceDone ? 'visible' : 'hidden',
                  padding: '14px 10px',
                  margin: '-14px -10px',
                  willChange: 'transform, opacity'
                }}
              >
                <span
                  className="beta-accent-word beta-hero-line-wrap"
                  onMouseLeave={handleLineLeave}
                  style={{ whiteSpace: 'nowrap', overflow: entranceDone ? 'visible' : 'hidden', display: 'inline-block', padding: '14px 10px', margin: '-14px -10px' }}
                >
                  {restName.split('').map((ch, idx) => (
                    <span
                      key={`r-${idx}`}
                      className="beta-hero-char"
                      onMouseEnter={handleCharEnter}
                      style={{ display: 'inline-block', willChange: 'transform', transformOrigin: 'center bottom' }}
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                </span>
                <span
                  style={{
                    flex: 1,
                    height: '14px',
                    display: 'inline-flex',
                    alignItems: 'center'
                  }}
                >
                  <svg
                    ref={namePathSvgRef}
                    viewBox="0 0 260 14"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    style={{ width: '100%', height: '14px', overflow: 'hidden' }}
                  >
                    <defs>
                      <linearGradient id="betaHeroLineFade" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#E65100" stopOpacity="0.95" />
                        <stop offset="55%" stopColor="#E65100" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#E65100" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="betaHeroPulseFade" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#FF7043" stopOpacity="0" />
                        <stop offset="50%" stopColor="#FFB74D" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#E65100" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="7" x2="260" y2="7" stroke="url(#betaHeroLineFade)" strokeWidth="1.5" />
                    <rect
                      className="beta-hero-line-pulse"
                      x="0"
                      y="6"
                      width="48"
                      height="2"
                      rx="1"
                      fill="url(#betaHeroPulseFade)"
                      opacity="0"
                    />
                  </svg>
                </span>
              </span>
            </h1>

            <p
              className="beta-hero-anim"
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
              className="beta-hero-anim"
              style={{
                fontSize: 'clamp(0.98rem, 1.25vw, 1.15rem)',
                color: 'var(--beta-text-dim)',
                lineHeight: 1.65,
                maxWidth: '580px',
                margin: '0 0 26px 0'
              }}
            >
              {renderPopBio(bio)}
            </p>

            {/* Primary CTAs */}
            <div
              className="beta-hero-anim"
              style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}
            >
              <button
                type="button"
                onMouseEnter={handleBtnEnter}
                onMouseLeave={handleBtnLeave}
                onClick={() => onOpenSection && onOpenSection('works')}
                className="beta-btn beta-btn--primary"
              >
                <span>{t('hero.exploreWorks', 'Explore Selected Works')}</span>
                <FiArrowRight size={15} />
              </button>

              <button
                type="button"
                onMouseEnter={handleBtnEnter}
                onMouseLeave={handleBtnLeave}
                onClick={() => onOpenSection && onOpenSection('contact')}
                className="beta-btn beta-btn--outline"
              >
                <FiMessageSquare size={14} />
                <span>{t('hero.startConvo', 'Start a Conversation')}</span>
              </button>

              <button
                type="button"
                onMouseEnter={handleBtnEnter}
                onMouseLeave={handleBtnLeave}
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
            className="beta-hero-anim beta-hero-portrait-parallax"
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              justifyContent: 'center',
              width: '100%'
            }}
          >
            {/* GSAP Scrubbed Geometric Orbit Ring */}
            <div
              className="beta-hero-orbit-ring"
              aria-hidden="true"
              style={{
                position: 'absolute',
                width: 'min(420px, 92%)',
                aspectRatio: '1 / 1',
                top: '50%',
                left: '50%',
                translate: '-50% -50%',
                borderRadius: '50%',
                border: '1px dashed rgba(230, 81, 0, 0.28)',
                pointerEvents: 'none',
                zIndex: 0
              }}
            />
            <BetaDepthFrame
              radius="22px"
              maxTilt={7}
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '380px',
                aspectRatio: '4 / 5',
                background:
                  'radial-gradient(circle at 50% 35%, rgba(230, 81, 0, 0.16) 0%, var(--beta-surface) 68%)'
              }}
            >
              <img
                src={betaHeroPortrait}
                alt={name}
                width={378}
                height={473}
                fetchPriority="high"
                decoding="sync"
                className="beta-hero-portrait-img"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'top center',
                  display: 'block',
                  transform: 'scale(1.02)'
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
                  color: '#F1F0E9',
                  transform: 'translateZ(24px)'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="beta-pulse-dot" />
                  <span>ADHY.TECH // 00</span>
                </span>
                <span style={{ color: '#C4FF00' }}>ECE + FULL-STACK</span>
              </div>
            </BetaDepthFrame>
          </div>
        </div>
      </div>
    </section>
  );
}
