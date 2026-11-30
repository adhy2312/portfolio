import React, { useState, useEffect } from 'react';
import './BetaChannel.css';
import { BetaNavbar } from './ui/BetaNavbar';
import { BetaHero } from './sections/BetaHero';
import { BetaIdentities } from './sections/BetaIdentities';
import { BetaEngineering } from './sections/BetaEngineering';
import { BetaCreative } from './sections/BetaCreative';
import { BetaProcess } from './sections/BetaProcess';
import { BetaMiniAdhy } from './sections/BetaMiniAdhy';
import { BetaExperience } from './sections/BetaExperience';
import { BetaContact } from './sections/BetaContact';
import { BetaFooter } from './sections/BetaFooter';

export default function BetaChannelExperience() {
  const [isLightMode, setIsLightMode] = useState(() => {
    try {
      return localStorage.getItem('beta-theme') === 'light';
    } catch {
      return false;
    }
  });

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
  }, []);

  return (
    <div className={`beta-root ${isLightMode ? 'beta-theme-light' : ''}`}>
      {/* Sticky Minimalist Top Navbar */}
      <BetaNavbar onToggleTheme={handleToggleTheme} isLightMode={isLightMode} />

      <main>
        {/* Hero Section */}
        <BetaHero />

        {/* 01: Three Interconnected Identities */}
        <BetaIdentities />

        {/* 02: Selected Engineering Works */}
        <BetaEngineering />

        {/* 03: Creative Direction & Photography */}
        <BetaCreative />

        {/* 04: How a Project Actually Runs (Process) */}
        <BetaProcess />

        {/* 05: Mini-Adhy Personal AI Architecture */}
        <BetaMiniAdhy />

        {/* 06: Verified Leadership & Experience */}
        <BetaExperience />

        {/* 07: Refined Contact & Inquiries */}
        <BetaContact />
      </main>

      {/* Swiss Editorial Footer */}
      <BetaFooter />
    </div>
  );
}
