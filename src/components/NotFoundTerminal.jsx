import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { FiArrowLeft, FiCpu, FiTerminal, FiZap } from 'react-icons/fi';
import './NotFoundTerminal.css';

const HELP_TEXT = [
  'Available commands:',
  '  help      — show available commands',
  '  whoami    — print Adhithya Mohan dossier',
  '  ls        — list valid portfolio routes',
  '  ping      — check adhy.tech latency',
  '  glitch    — trigger optical signal glitch',
  '  clear     — clear terminal buffer',
  '  cd /      — return to main portfolio',
];

const QUICK_COMMANDS = ['help', 'whoami', 'ls', 'ping', 'glitch', 'cd /'];

export default function NotFoundTerminal({ path, onGoHome, onOpenAgentPortal }) {
  const cleanPath = path || (typeof window !== 'undefined' ? window.location.pathname : '/unknown');
  const [history, setHistory] = useState([
    { type: 'cmd', text: `adhy@mbcet-lab:~$ resolve --route "${cleanPath}"` },
    { type: 'err', text: 'ERR_ROUTE_UNMAPPED // 404: Identity not found.' },
    { type: 'muted', text: 'Scanned React Router, Sanity CMS, and ESP32 telemetry nodes — 0 matching routes.' },
    { type: 'info', text: 'Type "help" or tap any quick command below.' },
  ]);
  const [cmd, setCmd] = useState('');
  const shellRef = useRef(null);
  const cardRef = useRef(null);
  const inputRef = useRef(null);
  const bodyRef = useRef(null);
  const rectRef = useRef(null);
  const quickTiltX = useRef(null);
  const quickTiltY = useRef(null);

  useLayoutEffect(() => {
    if (!shellRef.current) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // 1. 3D Card Entrance
      gsap.fromTo(
        cardRef.current,
        { y: 28, scale: 0.94, rotationX: 6, transformPerspective: 1200, opacity: 0 },
        { y: 0, scale: 1, rotationX: 0, opacity: 1, duration: 0.7, ease: 'power4.out', clearProps: 'transform,opacity' }
      );

      // 2. Giant 404 SplitText Digit Bounce
      gsap.fromTo(
        '.nf-digit',
        { yPercent: 115, rotation: 5, opacity: 0 },
        { yPercent: 0, rotation: 0, opacity: 1, duration: 0.72, stagger: 0.08, ease: 'elastic.out(1, 0.55)', delay: 0.12 }
      );

      // 3. Signal Trace Path Draw
      gsap.fromTo(
        '.nf-trace-path',
        { strokeDashoffset: 360 },
        { strokeDashoffset: 0, duration: 1.05, ease: 'power3.out', delay: 0.2 }
      );

      // 4. Orbiting Radar Ring
      gsap.to('.nf-radar-ring', {
        rotation: 360,
        repeat: -1,
        duration: 18,
        ease: 'none'
      });

      // 5. Terminal Boot Lines Stagger
      gsap.fromTo(
        '.nf-boot-line',
        { x: -12, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.35, stagger: 0.07, ease: 'power2.out', delay: 0.25 }
      );

      // 6. Quick Command Pills Wave
      gsap.fromTo(
        '.nf-quick-chip',
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.04, ease: 'power3.out', delay: 0.38 }
      );

      // 7. Subtle 3D Tilt on desktop hover
      if (window.matchMedia('(hover: hover)').matches && cardRef.current) {
        quickTiltX.current = gsap.quickTo(cardRef.current, 'rotationX', { duration: 0.4, ease: 'power3.out' });
        quickTiltY.current = gsap.quickTo(cardRef.current, 'rotationY', { duration: 0.4, ease: 'power3.out' });
      }
    }, shellRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [history]);

  const triggerGlitchBurst = () => {
    if (!cardRef.current) return;
    const tl = gsap.timeline();
    tl.to('.nf-digit', { x: -6, skewX: 8, color: '#C4FF00', duration: 0.06, stagger: 0.02 })
      .to('.nf-digit', { x: 6, skewX: -8, color: '#E65100', duration: 0.06, stagger: 0.02 })
      .to('.nf-digit', { x: 0, skewX: 0, color: '#F1F0E9', duration: 0.24, ease: 'elastic.out(1, 0.4)' });
  };

  const exitWithRipple = (cb) => {
    if (!cardRef.current) {
      cb?.();
      return;
    }
    gsap.to(cardRef.current, {
      scale: 0.95,
      y: -16,
      opacity: 0,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => cb?.()
    });
  };

  const runCommand = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();
    const next = [{ type: 'cmd', text: `adhy@mbcet-lab:~$ ${trimmed}` }];

    if (lower === 'help') {
      HELP_TEXT.forEach((line) => next.push({ type: 'info', text: line }));
    } else if (lower === 'whoami') {
      next.push({ type: 'accent', text: 'Adhithya Mohan — Full-Stack Dev · ECE Engineer · Media Secretary @ MBCET Senate · Co-Founder @ Finance Club' });
    } else if (lower === 'ls') {
      next.push({ type: 'info', text: 'drwxr-xr-x   /           (Main Portfolio)' });
      next.push({ type: 'info', text: 'drwxr-xr-x   /agentp     (10-Agent Portal)' });
      next.push({ type: 'info', text: '-rw-r--r--   /#works     (Featured Projects)' });
      next.push({ type: 'info', text: '-rw-r--r--   /#skills    (Precision Dial & Capabilities)' });
    } else if (lower === 'ping') {
      next.push({ type: 'accent', text: '64 bytes from adhy.tech (IST Asia/Kolkata): icmp_seq=1 ttl=64 time=1.2 ms' });
    } else if (lower === 'glitch') {
      triggerGlitchBurst();
      next.push({ type: 'accent', text: '⚡ Optical signal glitch injected across 404 carrier wave.' });
    } else if (lower === 'clear') {
      setHistory([]);
      setCmd('');
      return;
    } else if (lower === 'cd /' || lower === 'home' || lower === 'exit') {
      exitWithRipple(onGoHome);
      return;
    } else if (lower === 'cd /agentp' || lower === 'agentp') {
      exitWithRipple(onOpenAgentPortal);
      return;
    } else {
      next.push({ type: 'err', text: `zsh: command not found: ${trimmed}. Try "help" or "cd /".` });
    }

    setHistory((prev) => [...prev, ...next]);
    setCmd('');
  };

  const handleCardEnter = (e) => {
    rectRef.current = e.currentTarget.getBoundingClientRect();
  };

  const handleCardMove = (e) => {
    if (!rectRef.current || !quickTiltX.current || !quickTiltY.current) return;
    const rect = rectRef.current;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    quickTiltX.current(-ny * 4);
    quickTiltY.current(nx * 4);
  };

  const handleCardLeave = () => {
    rectRef.current = null;
    if (quickTiltX.current) quickTiltX.current(0);
    if (quickTiltY.current) quickTiltY.current(0);
  };

  return (
    <main ref={shellRef} className="nf-shell" onClick={() => inputRef.current?.focus()}>
      <div className="nf-radar-ring" aria-hidden="true" />

      <div
        ref={cardRef}
        className="nf-card"
        onPointerEnter={handleCardEnter}
        onPointerMove={handleCardMove}
        onPointerLeave={handleCardLeave}
      >
        <div className="nf-titlebar">
          <div className="nf-dots" aria-hidden="true">
            <span className="nf-dot nf-dot--red" />
            <span className="nf-dot nf-dot--amber" />
            <span className="nf-dot nf-dot--green" />
          </div>
          <span className="nf-titlebar-text">
            <FiTerminal size={12} /> adhy@mbcet-lab — zsh — 404
          </span>
          <span className="nf-status-pill">404 // UNMAPPED</span>
        </div>

        <div className="nf-hero-band">
          <div className="nf-digits-row" aria-hidden="true">
            {['4', '0', '4'].map((d, idx) => (
              <span key={idx} className="nf-digit-mask">
                <span className={`nf-digit ${idx === 1 ? 'nf-digit--accent' : ''}`}>{d}</span>
              </span>
            ))}
            <svg viewBox="0 0 360 12" className="nf-trace-svg" preserveAspectRatio="none">
              <path
                className="nf-trace-path"
                d="M0 6 H120 L132 2 L144 10 L156 6 H360"
                fill="none"
                stroke="#E65100"
                strokeWidth="1.5"
                strokeDasharray="360"
              />
            </svg>
          </div>

          <h1 className="nf-heading">Route Not Found</h1>
          <p className="nf-sub">
            The route <code>{cleanPath}</code> doesn’t exist in this build — maybe it’s still on Adhy’s workbench or never shipped.
          </p>
        </div>

        <div className="nf-terminal" ref={bodyRef}>
          {history.map((line, i) => (
            <div key={i} className={`nf-line nf-line--${line.type} ${i < 4 ? 'nf-boot-line' : ''}`}>
              {line.text}
            </div>
          ))}

          <form
            className="nf-prompt-row"
            onSubmit={(e) => {
              e.preventDefault();
              runCommand(cmd);
            }}
          >
            <span className="nf-prompt-prefix">adhy@mbcet-lab:~$</span>
            <input
              ref={inputRef}
              type="text"
              className="nf-prompt-input"
              value={cmd}
              onChange={(e) => setCmd(e.target.value)}
              placeholder="type 'help' or 'cd /'..."
              aria-label="Terminal command input"
              autoComplete="off"
              spellCheck={false}
            />
          </form>
        </div>

        <div className="nf-quick-bar" onClick={(e) => e.stopPropagation()}>
          {QUICK_COMMANDS.map((q) => (
            <button
              key={q}
              type="button"
              className="nf-quick-chip"
              onClick={() => runCommand(q)}
            >
              <FiZap size={10} />
              <span>{q}</span>
            </button>
          ))}
        </div>

        <div className="nf-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="nf-btn nf-btn--primary"
            onClick={() => exitWithRipple(onGoHome)}
          >
            <FiArrowLeft size={14} />
            <span>Return to Portfolio</span>
          </button>
          <button
            type="button"
            className="nf-btn nf-btn--ghost"
            onClick={() => exitWithRipple(onOpenAgentPortal)}
          >
            <FiCpu size={14} />
            <span>Open 10-Agent Portal</span>
          </button>
        </div>
      </div>
    </main>
  );
}
