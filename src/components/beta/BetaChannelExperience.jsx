import React, { useState, useEffect, lazy, Suspense } from 'react';
import './BetaChannel.css';
import { BetaNavbar } from './ui/BetaNavbar';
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

// Floating Docks identical to Default Mode (Mini-Adhy is a dock, NOT a page section)
const MiniAdhy = lazy(() => import('../MiniAdhy'));
const NowPlaying = lazy(() => import('../NowPlaying'));

export default function BetaChannelExperience() {
  const [isLightMode, setIsLightMode] = useState(() => {
    try {
      return localStorage.getItem('beta-theme') === 'light';
    } catch {
      return false;
    }
  });
  const [loadWidgets, setLoadWidgets] = useState(false);

  const handleToggleTheme = () => {
    setIsLightMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('beta-theme', next ? 'light' : 'dark');
      } catch {}
      return next;
    });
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

  return (
    <div className={`beta-root ${isLightMode ? 'beta-theme-light' : ''}`}>
      {/* Sticky Minimalist Top Navbar */}
      <BetaNavbar onToggleTheme={handleToggleTheme} isLightMode={isLightMode} />

      <main>
        {/* 00: Hero with Default Mode Content, Portrait Cutout & Ask Mini-Adhy Dock Trigger */}
        <BetaHero />

        {/* 01: About Me (Sanity + Default Bio, Portrait, Stats, Resume) */}
        <BetaAbout />

        {/* 02: Skills & Expertise (All Categories + 60+ Advanced Capabilities) */}
        <BetaSkills />

        {/* 03: Experience & Leadership (Sanity + Logos + Multi-Role Timelines) */}
        <BetaExperience />

        {/* 04: Featured Projects (All Default Mode + Sanity Works with Category Filter) */}
        <BetaEngineering />

        {/* 05: Engineering Philosophy & Process (High-Contrast Paper Section) */}
        <BetaProcess />

        {/* 06: Journey Timeline (2024 – Present Milestones) */}
        <BetaTimeline />

        {/* 07: Photography & Creative Direction (ImageKit / Local Assets + Lightbox) */}
        <BetaCreative />

        {/* 08: Achievements, Trusted By & Testimonials */}
        <BetaSocialProof />

        {/* 09: Contact & EmailJS Form */}
        <BetaContact />
      </main>

      {/* Swiss Editorial Footer */}
      <BetaFooter />

      {/* Floating Mini-Adhy & Spotify Docks (Same dock behavior as Default Mode) */}
      {loadWidgets && (
        <Suspense fallback={null}>
          <NowPlaying />
          <MiniAdhy />
        </Suspense>
      )}
    </div>
  );
}
