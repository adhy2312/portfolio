import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './BetaChannel.css';
import { BetaNavbar } from './ui/BetaNavbar';
import { BetaCollapsibleSection } from './ui/BetaCollapsibleSection';
import { BetaHero } from './sections/BetaHero';
import { BetaAbout } from './sections/BetaAbout';
import { BetaSkills } from './sections/BetaSkills';
import { BetaExperience } from './sections/BetaExperience';
import { BetaEngineering } from './sections/BetaEngineering';
import { BetaProcess } from './sections/BetaProcess';
import { BetaTimeline } from './sections/BetaTimeline';
import { BetaCreative } from './sections/BetaCreative';
import { BetaSocialProof } from './sections/BetaSocialProof';
import { BetaContact } from './sections/BetaContact';
import { BetaFooter } from './sections/BetaFooter';

gsap.registerPlugin(ScrollTrigger);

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

  const handlePointerMove = useCallback((e) => {
    if (!rootRef.current) return;
    const x = `${e.clientX}px`;
    const y = `${e.clientY}px`;
    rootRef.current.style.setProperty('--mx', x);
    rootRef.current.style.setProperty('--my', y);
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

    // Register optional local @font-face rules at runtime so CRA webpack
    // builds cleanly before licensed .woff2 files are placed in public/fonts/
    const styleId = 'beta-runtime-fonts';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @font-face {
          font-family: 'Pillar Regular';
          src: url('/fonts/pillar-regular.woff2') format('woff2');
          font-weight: 400 700;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: 'Akkordeon';
          src: url('/fonts/akkordeon.woff2') format('woff2');
          font-weight: 300 700;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: 'Octo Squares';
          src: url('/fonts/octo-squares.woff2') format('woff2');
          font-weight: 400 700;
          font-style: normal;
          font-display: swap;
        }
      `;
      document.head.appendChild(style);
    }

    const timer = setTimeout(() => setLoadWidgets(true), 600);
    return () => clearTimeout(timer);
  }, []);

  // GSAP ScrollTrigger Overlapping Card-Stack Animations
  useEffect(() => {
    if (!deckRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('[data-stack-card]');
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 42, scale: 0.985, opacity: 0.85 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              end: 'top 62%',
              scrub: 0.45
            }
          }
        );
      });
    }, deckRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      onPointerMove={handlePointerMove}
      className={`beta-root ${isLightMode ? 'beta-theme-light' : ''}`}
    >
      {/* Sticky Minimalist Top Navbar */}
      <BetaNavbar
        onToggleTheme={handleToggleTheme}
        isLightMode={isLightMode}
        onSelectSection={openAndScrollTo}
      />

      <main>
        {/* 00: Hero with Non-Overlapping Portrait & Interactive GSAP Typography */}
        <BetaHero onOpenSection={openAndScrollTo} />

        {/* Minimal Index Bar: Expand / Collapse All */}
        <div
          className="beta-container"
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
            <BetaAbout embedded />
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
            <BetaSkills embedded />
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
            <BetaExperience embedded />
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
            <BetaEngineering embedded />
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
            <BetaProcess embedded />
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
            <BetaTimeline embedded />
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
            <BetaCreative embedded />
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
            <BetaSocialProof embedded />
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
            <BetaContact embedded />
          </BetaCollapsibleSection>
        </div>
      </main>

      {/* Swiss Editorial Footer */}
      <BetaFooter onSelectSection={openAndScrollTo} />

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
