import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './BetaChannel.css';
import { BetaNavbar } from './ui/BetaNavbar';
import { BetaCollapsibleSection } from './ui/BetaCollapsibleSection';
import { BetaWireframeLoader } from './ui/BetaWireframeLoader';
import { BetaElasticDivider } from './ui/BetaElasticDivider';
import { BetaHero } from './sections/BetaHero';
import { BetaFooter } from './sections/BetaFooter';
import { OpticalRackFocusEngine } from '../motion/OpticalRackFocusEngine';

gsap.registerPlugin(ScrollTrigger);

// Lazy-loaded Beta sections (with GSAP wireframe skeleton fallback)
const BetaAbout = lazy(() => import('./sections/BetaAbout').then((m) => ({ default: m.BetaAbout })));
const BetaSkills = lazy(() => import('./sections/BetaSkills').then((m) => ({ default: m.BetaSkills })));
const BetaExperience = lazy(() => import('./sections/BetaExperience').then((m) => ({ default: m.BetaExperience })));
const BetaEngineering = lazy(() => import('./sections/BetaEngineering').then((m) => ({ default: m.BetaEngineering })));
const BetaProcess = lazy(() => import('./sections/BetaProcess').then((m) => ({ default: m.BetaProcess })));
const BetaTimeline = lazy(() => import('./sections/BetaTimeline').then((m) => ({ default: m.BetaTimeline })));
const BetaCreative = lazy(() => import('./sections/BetaCreative').then((m) => ({ default: m.BetaCreative })));
const BetaSocialProof = lazy(() => import('./sections/BetaSocialProof').then((m) => ({ default: m.BetaSocialProof })));
const BetaContact = lazy(() => import('./sections/BetaContact').then((m) => ({ default: m.BetaContact })));

// Floating Docks identical to Default Mode (Mini-Adhy is a dock, NOT a page section)
const MiniAdhy = lazy(() => import('../MiniAdhy'));
const NowPlaying = lazy(() => import('../NowPlaying'));

const SECTION_IDS = [
  'about',
  'skills',
  'experience',
  'works',
  'process',
  'timeline',
  'creative',
  'recognition',
  'contact'
];

export default function BetaChannelExperience() {
  const [isLightMode, setIsLightMode] = useState(() => {
    try {
      return localStorage.getItem('beta-theme') === 'light';
    } catch {
      return false;
    }
  });
  const [loadWidgets, setLoadWidgets] = useState(false);

  // Minimal by default: all sections start collapsed and expand on click or nav jump
  const [openSections, setOpenSections] = useState({});
  const deckRef = useRef(null);
  const rootRef = useRef(null);
  const pointerRafRef = useRef(null);

  const handlePointerMove = useCallback((e) => {
    if (e.pointerType !== 'mouse' || !rootRef.current || pointerRafRef.current) return;
    const x = `${e.clientX}px`;
    const y = `${e.clientY}px`;
    pointerRafRef.current = requestAnimationFrame(() => {
      pointerRafRef.current = null;
      if (!rootRef.current) return;
      rootRef.current.style.setProperty('--mx', x);
      rootRef.current.style.setProperty('--my', y);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
    };
  }, []);

  const handleToggleTheme = () => {
    setIsLightMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('beta-theme', next ? 'light' : 'dark');
      } catch {}
      return next;
    });
  };

  const toggleSection = useCallback((id) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
    setTimeout(() => ScrollTrigger.refresh(), 120);
  }, []);

  const openAndScrollTo = useCallback((id) => {
    const aliasMap = {
      projects: 'works',
      myworks: 'works',
      photography: 'creative',
      designs: 'creative',
      achievements: 'recognition',
      testimonials: 'recognition',
      trusted: 'recognition',
      methodology: 'process'
    };
    const normalized = (id || '').toLowerCase().trim();
    if (normalized === 'all') {
      const all = {};
      SECTION_IDS.forEach((sec) => {
        all[sec] = true;
      });
      setOpenSections(all);
      setTimeout(() => ScrollTrigger.refresh(), 460);
      return;
    }
    if (normalized === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const mapped = aliasMap[normalized] || normalized;
    if (!SECTION_IDS.includes(mapped)) return;

    setOpenSections((prev) => ({ ...prev, [mapped]: true }));
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = document.getElementById(mapped);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 84;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
        setTimeout(() => ScrollTrigger.refresh(), 460);
      }, 60);
    });
  }, []);

  useEffect(() => {
    const onOpenSection = (e) => {
      const targetId = e?.detail?.id;
      if (targetId) openAndScrollTo(targetId);
    };
    const onCollapseSection = (e) => {
      const targetId = (e?.detail?.id || 'all').toLowerCase().trim();
      if (targetId === 'all') {
        setOpenSections({});
      } else {
        setOpenSections((prev) => ({ ...prev, [targetId]: false }));
      }
      setTimeout(() => ScrollTrigger.refresh(), 460);
    };

    window.addEventListener('beta:open-section', onOpenSection);
    window.addEventListener('beta:collapse-section', onCollapseSection);
    return () => {
      window.removeEventListener('beta:open-section', onOpenSection);
      window.removeEventListener('beta:collapse-section', onCollapseSection);
    };
  }, [openAndScrollTo]);

  const anyOpen = SECTION_IDS.some((id) => openSections[id]);

  const handleToggleAll = () => {
    if (anyOpen) {
      setOpenSections({});
    } else {
      const all = {};
      SECTION_IDS.forEach((id) => {
        all[id] = true;
      });
      setOpenSections(all);
    }
    setTimeout(() => ScrollTrigger.refresh(), 150);
  };

  useEffect(() => {
    window.scrollTo(0, 0);

    // Defer floating docks (Mini-Adhy & NowPlaying) until browser is idle
    let idleId;
    let timer;
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(() => setLoadWidgets(true), { timeout: 2200 });
    } else {
      timer = setTimeout(() => setLoadWidgets(true), 2000);
    }
    return () => {
      if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
      if (timer) clearTimeout(timer);
    };
  }, []);

  // GSAP ScrollTrigger Overlapping Card-Stack Animations
  useEffect(() => {
    if (!deckRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.beta-deck-indexbar',
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.beta-deck-indexbar',
            start: 'top 92%',
            once: true
          }
        }
      );

      const cards = gsap.utils.toArray('[data-stack-card]');
      const mm = gsap.matchMedia();

      // Mobile (< 640px): lightweight GPU-composited 3D stacked card deck depth
      mm.add('(max-width: 639px)', () => {
        cards.forEach((card, idx) => {
          gsap.fromTo(
            card,
            {
              y: 34,
              z: -56,
              scale: 0.91,
              rotationX: 10,
              rotationY: idx % 2 === 0 ? -1.4 : 1.4,
              transformPerspective: 950,
              transformOrigin: 'top center',
              opacity: 0.72
            },
            {
              y: 0,
              z: 0,
              scale: 1,
              rotationX: 0,
              rotationY: 0,
              opacity: 1,
              ease: 'power2.out',
              force3D: true,
              scrollTrigger: {
                trigger: card,
                start: 'top 96%',
                end: 'top 64%',
                scrub: 0.35
              }
            }
          );
        });
      });

      // Desktop (>= 640px): side-alternating overlapping stack choreography
      mm.add('(min-width: 640px)', () => {
        cards.forEach((card, idx) => {
          const fromLeft = idx % 2 === 0;
          gsap.fromTo(
            card,
            {
              x: fromLeft ? -64 : 64,
              y: 28,
              scale: 0.96,
              rotation: fromLeft ? -1.5 : 1.5,
              rotationX: 4,
              transformPerspective: 1200,
              transformOrigin: 'top center',
              opacity: 0.55
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              rotation: 0,
              rotationX: 0,
              opacity: 1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 94%',
                end: 'top 64%',
                scrub: 0.45
              }
            }
          );
        });
      });
    }, deckRef);

    return () => ctx.revert();
  }, []);

  // Delegated lightweight GSAP micro-interactions (tactile press detent + fine-pointer lift)
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const interactiveSel = '.beta-btn, .beta-collapse-pill, .beta-tape-badge';
    const cardSel = '.beta-ach-card, .beta-card';
    const canHover = window.matchMedia('(hover: hover)').matches;

    const onPointerDown = (e) => {
      const target = e.target.closest?.(interactiveSel);
      if (!target) return;
      gsap.to(target, { scale: 0.95, duration: 0.1, ease: 'power2.out', force3D: true, overwrite: 'auto' });
    };

    const onPointerUp = (e) => {
      const target = e.target.closest?.(interactiveSel);
      if (!target) return;
      gsap.to(target, { scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.52)', force3D: true, overwrite: 'auto', clearProps: 'transform' });
    };

    const onPointerOver = (e) => {
      if (!canHover) return;
      const card = e.target.closest?.(cardSel);
      if (card && !card.contains(e.relatedTarget)) {
        gsap.to(card, { y: -3, scale: 1.01, duration: 0.25, ease: 'power2.out', force3D: true, overwrite: 'auto' });
      }
    };

    const onPointerOut = (e) => {
      if (!canHover) return;
      const card = e.target.closest?.(cardSel);
      if (card && !card.contains(e.relatedTarget)) {
        gsap.to(card, { y: 0, scale: 1, duration: 0.3, ease: 'power2.out', force3D: true, overwrite: 'auto', clearProps: 'transform' });
      }
    };

    root.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    if (canHover) {
      root.addEventListener('pointerover', onPointerOver, { passive: true });
      root.addEventListener('pointerout', onPointerOut, { passive: true });
    }

    return () => {
      root.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      if (canHover) {
        root.removeEventListener('pointerover', onPointerOver);
        root.removeEventListener('pointerout', onPointerOut);
      }
    };
  }, []);

  return (
    <div
      ref={rootRef}
      onPointerMove={handlePointerMove}
      className={`beta-root ${isLightMode ? 'beta-theme-light' : ''}`}
    >
      <OpticalRackFocusEngine />
      {/* Sticky Minimalist Top Navbar */}
      <BetaNavbar
        onToggleTheme={handleToggleTheme}
        isLightMode={isLightMode}
        onSelectSection={openAndScrollTo}
      />

      <main>
        {/* 00: Hero with Non-Overlapping Portrait & Interactive GSAP Typography */}
        <BetaHero onOpenSection={openAndScrollTo} />

        {/* Elastic Rubber-Band Divider */}
        <div className="beta-container" style={{ marginBottom: '6px' }}>
          <BetaElasticDivider />
        </div>

        {/* Minimal Index Bar: Expand / Collapse All */}
        <div
          className="beta-container beta-deck-indexbar"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '16px',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <span className="beta-mono-dim">
            09 SECTIONS // CLICK ANY CARD TO EXPAND
          </span>
          <button
            type="button"
            onClick={handleToggleAll}
            className="beta-btn beta-btn--outline"
            style={{ padding: '6px 14px', fontSize: '0.7rem' }}
          >
            {anyOpen ? 'COLLAPSE ALL [−]' : 'EXPAND ALL [+]'}
          </button>
        </div>

        {/* Overlapping Card-Stack Deck */}
        <div ref={deckRef} className="beta-stack-deck">
          <BetaCollapsibleSection
            id="about"
            index="01"
            topic="WHO I AM"
            titleWhite="About"
            titleOrange="Me."
            summary="ECE engineer, MBCET Senate Media Secretary, Finance Club Co-Founder, and photographer."
            variant="surface"
            zIndex={10}
            isOpen={!!openSections.about}
            onToggle={() => toggleSection('about')}
          >
            <Suspense fallback={<BetaWireframeLoader rows={2} />}>
              <BetaAbout embedded />
            </Suspense>
          </BetaCollapsibleSection>

          <BetaCollapsibleSection
            id="skills"
            index="02"
            topic="WHAT I KNOW"
            titleWhite="Skills &"
            titleOrange="Expertise."
            summary="Electronics & IoT, ERP Systems, Graphic Design, Photography & Media, Tools & Workflow."
            variant="ink"
            zIndex={11}
            isOpen={!!openSections.skills}
            onToggle={() => toggleSection('skills')}
          >
            <Suspense fallback={<BetaWireframeLoader rows={3} />}>
              <BetaSkills embedded />
            </Suspense>
          </BetaCollapsibleSection>

          <BetaCollapsibleSection
            id="experience"
            index="03"
            topic="VERIFIED TRAJECTORY"
            titleWhite="Experience &"
            titleOrange="Leadership."
            summary="MBCET Senate, Finance Club, ISTE SC (300+ members), FRAMES & Socius Global Brains."
            variant="surface"
            zIndex={12}
            isOpen={!!openSections.experience}
            onToggle={() => toggleSection('experience')}
          >
            <Suspense fallback={<BetaWireframeLoader rows={3} />}>
              <BetaExperience embedded />
            </Suspense>
          </BetaCollapsibleSection>

          <BetaCollapsibleSection
            id="works"
            index="04"
            topic="WHAT I'VE BUILT"
            titleWhite="Featured"
            titleOrange="Projects."
            summary="7+ systems across Full-Stack, Electronics/IoT, KiCad-Odoo ERP, Design & Photography."
            variant="ink"
            zIndex={13}
            isOpen={!!openSections.works}
            onToggle={() => toggleSection('works')}
          >
            <Suspense fallback={<BetaWireframeLoader rows={3} />}>
              <BetaEngineering embedded />
            </Suspense>
          </BetaCollapsibleSection>

          <BetaCollapsibleSection
            id="process"
            index="05"
            topic="METHODOLOGY"
            titleWhite="How a project"
            titleOrange="actually runs."
            summary="First-principles manifesto and 4-stage execution workflow (Understand, Design, Engineer, Evolve)."
            variant="paper"
            zIndex={14}
            isOpen={!!openSections.process}
            onToggle={() => toggleSection('process')}
          >
            <Suspense fallback={<BetaWireframeLoader rows={4} />}>
              <BetaProcess embedded />
            </Suspense>
          </BetaCollapsibleSection>

          <BetaCollapsibleSection
            id="timeline"
            index="06"
            topic="CHRONOLOGY"
            titleWhite="The"
            titleOrange="Journey."
            summary="10+ milestones from 2024 MBCET onboarding and NEXORA 26' to Senate governance."
            variant="ink"
            zIndex={15}
            isOpen={!!openSections.timeline}
            onToggle={() => toggleSection('timeline')}
          >
            <Suspense fallback={<BetaWireframeLoader rows={3} />}>
              <BetaTimeline embedded />
            </Suspense>
          </BetaCollapsibleSection>

          <BetaCollapsibleSection
            id="creative"
            index="07"
            topic="CREATIVE DIRECTION"
            titleWhite="Photography &"
            titleOrange="Design."
            summary="Street, portrait & architectural frames with EXIF metadata and full-screen lightbox."
            variant="surface"
            zIndex={16}
            isOpen={!!openSections.creative}
            onToggle={() => toggleSection('creative')}
          >
            <Suspense fallback={<BetaWireframeLoader rows={2} />}>
              <BetaCreative embedded />
            </Suspense>
          </BetaCollapsibleSection>

          <BetaCollapsibleSection
            id="recognition"
            index="08"
            topic="RECOGNITION & ENDORSEMENTS"
            titleWhite="Verified"
            titleOrange="Impact."
            summary="Achievements, partner organizations, and testimonials from faculty & mentors."
            variant="ink"
            zIndex={17}
            isOpen={!!openSections.recognition}
            onToggle={() => toggleSection('recognition')}
          >
            <Suspense fallback={<BetaWireframeLoader rows={3} />}>
              <BetaSocialProof embedded />
            </Suspense>
          </BetaCollapsibleSection>

          <BetaCollapsibleSection
            id="contact"
            index="09"
            topic="INITIATE CONVERSATION"
            titleWhite="Let's build something"
            titleOrange="distinctive."
            summary="Direct email copy, verified channels, and instant EmailJS inquiry dispatch."
            variant="surface"
            zIndex={18}
            isOpen={!!openSections.contact}
            onToggle={() => toggleSection('contact')}
          >
            <Suspense fallback={<BetaWireframeLoader rows={2} />}>
              <BetaContact embedded />
            </Suspense>
          </BetaCollapsibleSection>
        </div>
      </main>

      {/* Swiss Editorial Footer */}
      <BetaFooter onSelectSection={openAndScrollTo} />

      {/* Balanced Small Prank Easter-Egg Strip Below Footer */}
      <section
        id="forbidden-vault"
        style={{
          background: '#060706',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          padding: '10px 0',
          position: 'relative',
          zIndex: 26
        }}
      >
        <div className="beta-container" style={{ textAlign: 'center' }}>
          <button
            type="button"
            aria-expanded={!!openSections['forbidden-vault']}
            onClick={() => toggleSection('forbidden-vault')}
            style={{
              background: 'transparent',
              border: 'none',
              padding: '3px 10px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              color: '#565B56',
              fontFamily: 'var(--font-accent)',
              fontSize: '0.68rem',
              letterSpacing: '0.08em'
            }}
          >
            <span>Never ever open this section</span>
            <span style={{ opacity: 0.75 }}>
              {openSections['forbidden-vault'] ? '[−]' : '[+]'}
            </span>
          </button>

          {openSections['forbidden-vault'] && (
            <div
              style={{
                margin: '8px auto 2px',
                maxWidth: '420px',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px dashed rgba(255, 255, 255, 0.09)',
                background: 'rgba(255, 255, 255, 0.018)',
                textAlign: 'center'
              }}
            >
              <p style={{ margin: '0 0 3px 0', fontSize: '0.78rem', color: '#828782' }}>
                Humans does whatever they are told not to do
              </p>
              <p style={{ margin: 0, fontFamily: 'var(--font-accent)', fontSize: '0.68rem', color: '#646964' }}>
                Have a nice day
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Floating Mini-Adhy & Spotify Docks (Swiss-themed via body.mode-beta) */}
      {loadWidgets && (
        <Suspense fallback={null}>
          <NowPlaying />
          <MiniAdhy />
        </Suspense>
      )}
    </div>
  );
}
