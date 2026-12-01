import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { FiArrowLeft, FiCpu, FiTerminal, FiZap, FiCompass, FiRadio } from 'react-icons/fi';
import './NotFoundTerminal.css';

gsap.registerPlugin(Draggable);

const HELP_TEXT = [
  'Available commands (Tab to autocomplete, ↑/↓ for history):',
  '  help      — show available commands',
  '  scan      — probe nearest valid portfolio routes',
  '  whoami    — print Adhithya Mohan dossier',
  '  hire      — print recruiter quick-connect brief',
  '  ls        — list valid portfolio routes',
  '  ping      — check adhy.tech latency',
  '  glitch    — trigger optical signal glitch',
  '  flip      — 360° 3D workbench barrel-roll',
  '  matrix    — engage neon phosphor overdrive',
  '  coffee    — check workbench caffeine telemetry',
  '  clear     — clear terminal buffer',
  '  cd /      — return to main portfolio',
];

const QUICK_COMMANDS = ['scan', 'glitch', 'flip', 'matrix', 'whoami', 'hire', 'cd /'];
const ALL_CMDS = ['help', 'scan', 'whoami', 'hire', 'ls', 'ping', 'glitch', 'flip', 'matrix', 'coffee', 'clear', 'cd /', 'cd /agentp'];

export default function NotFoundTerminal({ path, onGoHome, onOpenAgentPortal }) {
  const cleanPath = path || (typeof window !== 'undefined' ? window.location.pathname : '/unknown');
  const [history, setHistory] = useState([
    { type: 'cmd', text: `adhy@mbcet-lab:~$ resolve --route "${cleanPath}"` },
    { type: 'err', text: 'ERR_ROUTE_UNMAPPED // 404: Signal lost in routing table.' },
    { type: 'muted', text: 'Scanned React Router, Sanity CMS, and ESP32 telemetry nodes — 0 matching routes.' },
    { type: 'info', text: 'Drag the stickers, tune the 404 MHz SDR carrier below, or try "scan" / "flip" / "matrix".' },
  ]);
  const [cmd, setCmd] = useState('');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [freq, setFreq] = useState(392.4);
  const [matrixMode, setMatrixMode] = useState(false);

  const shellRef = useRef(null);
  const cardRef = useRef(null);
  const inputRef = useRef(null);
  const bodyRef = useRef(null);
  const canvasRef = useRef(null);
  const stickersRef = useRef(null);
  const rectRef = useRef(null);
  const quickTiltX = useRef(null);
  const quickTiltY = useRef(null);
  const freqRef = useRef(freq);
  freqRef.current = freq;

  const isLocked = Math.abs(freq - 404.0) <= 0.6;

  useLayoutEffect(() => {
    if (!shellRef.current) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let draggables = [];
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { y: 32, scale: 0.93, rotationX: 7, transformPerspective: 1200, opacity: 0 },
        { y: 0, scale: 1, rotationX: 0, opacity: 1, duration: 0.72, ease: 'power4.out', clearProps: 'transform,opacity' }
      );

      gsap.fromTo(
        '.nf-digit',
        { yPercent: 115, rotation: 6, opacity: 0 },
        { yPercent: 0, rotation: 0, opacity: 1, duration: 0.75, stagger: 0.08, ease: 'elastic.out(1, 0.55)', delay: 0.1 }
      );

      gsap.fromTo(
        '.nf-trace-path',
        { strokeDashoffset: 360 },
        { strokeDashoffset: 0, duration: 1.05, ease: 'power3.out', delay: 0.18 }
      );

      gsap.to('.nf-radar-ring', {
        rotation: 360,
        repeat: -1,
        duration: 20,
        ease: 'none'
      });

      gsap.fromTo(
        '.nf-sticker',
        { scale: 0, rotation: -12, opacity: 0 },
        { scale: 1, rotation: (i) => (i % 2 === 0 ? -3 : 3), opacity: 1, duration: 0.5, stagger: 0.07, ease: 'elastic.out(1, 0.55)', delay: 0.25 }
      );

      if (stickersRef.current) {
        draggables = Draggable.create('.nf-sticker', {
          bounds: cardRef.current,
          inertia: false,
          onPress() {
            gsap.to(this.target, { scale: 1.08, duration: 0.15, ease: 'power2.out' });
          },
          onRelease() {
            gsap.to(this.target, { scale: 1, duration: 0.25, ease: 'elastic.out(1, 0.5)' });
          }
        });
      }

      if (window.matchMedia('(hover: hover)').matches && cardRef.current) {
        quickTiltX.current = gsap.quickTo(cardRef.current, 'rotationX', { duration: 0.4, ease: 'power3.out' });
        quickTiltY.current = gsap.quickTo(cardRef.current, 'rotationY', { duration: 0.4, ease: 'power3.out' });
      }
    }, shellRef);

    return () => {
      draggables.forEach((d) => d && d.kill());
      ctx.revert();
    };
  }, []);

  // Real-time 60fps DSP SDR Oscilloscope Waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    let rafId = null;
    let phase = 0;

    const renderWave = () => {
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = requestAnimationFrame(renderWave);
        return;
      }
      const w = canvas.width;
      const h = canvas.height;
      const delta = Math.abs(freqRef.current - 404.0);
      const locked = delta <= 0.6;
      const noiseAmp = locked ? 0.6 : Math.min(13, delta * 0.85);

      ctx2d.clearRect(0, 0, w, h);
      ctx2d.lineWidth = 1.8;
      ctx2d.strokeStyle = locked ? '#C4FF00' : '#E65100';
      ctx2d.beginPath();

      for (let x = 0; x <= w; x += 3) {
        const norm = x / w;
        const carrier = Math.sin(norm * Math.PI * 8 + phase) * (locked ? 12 : 8);
        const harmonic = Math.sin(norm * Math.PI * 16 - phase * 1.4) * (locked ? 3 : 2);
        const jitter = (Math.random() - 0.5) * noiseAmp * 2;
        const y = h / 2 + carrier + harmonic + jitter;
        if (x === 0) ctx2d.moveTo(x, y);
        else ctx2d.lineTo(x, y);
      }
      ctx2d.stroke();
      phase += locked ? 0.08 : 0.14;
      rafId = requestAnimationFrame(renderWave);
    };

    rafId = requestAnimationFrame(renderWave);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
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
    tl.to('.nf-digit', { x: -7, skewX: 10, color: '#C4FF00', duration: 0.06, stagger: 0.02 })
      .to('.nf-digit', { x: 7, skewX: -10, color: '#E65100', duration: 0.06, stagger: 0.02 })
      .to('.nf-digit', { x: 0, skewX: 0, color: '#F1F0E9', duration: 0.26, ease: 'elastic.out(1, 0.4)' });
  };

  const triggerFlip = () => {
    if (!cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { rotationY: 0, transformPerspective: 1200 },
      { rotationY: 360, duration: 0.85, ease: 'power3.inOut' }
    );
  };

  const exitWithRipple = (cb) => {
    if (!cardRef.current) {
      cb?.();
      return;
    }
    gsap.to(cardRef.current, {
      scale: 0.92,
      y: -18,
      opacity: 0,
      duration: 0.26,
      ease: 'power2.in',
      onComplete: () => cb?.()
    });
  };

  const runCommand = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 19)]);
    setHistoryIdx(-1);

    const lower = trimmed.toLowerCase();
    const next = [{ type: 'cmd', text: `adhy@mbcet-lab:~$ ${trimmed}` }];

    if (lower === 'help') {
      HELP_TEXT.forEach((line) => next.push({ type: 'info', text: line }));
    } else if (lower === 'scan') {
      triggerGlitchBurst();
      next.push({ type: 'accent', text: '📡 Scanning adhy.tech route table — 4 live endpoints found:' });
      next.push({ type: 'route', text: '  → /             (Main Swiss Portfolio)', action: () => exitWithRipple(onGoHome) });
      next.push({ type: 'route', text: '  → /agentp       (10-Agent AI Portal)', action: () => exitWithRipple(onOpenAgentPortal) });
      next.push({ type: 'info', text: '  → /#works       (Featured Engineering Projects)' });
      next.push({ type: 'info', text: '  → /#creative    (ImageKit Photography Rangefinder)' });
    } else if (lower === 'whoami') {
      next.push({ type: 'accent', text: 'Adhithya Mohan — Full-Stack Dev · ECE Engineer · Media Secretary @ MBCET Senate · Co-Founder @ Finance Club · Ex-Chairperson @ ISTE' });
    } else if (lower === 'hire') {
      next.push({ type: 'accent', text: '⚡ Open for Research, Internships & Full-Stack / ECE Engineering Roles.' });
      next.push({ type: 'info', text: '   Email: adhithyamohan2312@gmail.com | GitHub: github.com/adhy2312' });
    } else if (lower === 'ls') {
      next.push({ type: 'info', text: 'drwxr-xr-x   /           (Main Portfolio)' });
      next.push({ type: 'info', text: 'drwxr-xr-x   /agentp     (10-Agent Portal)' });
      next.push({ type: 'info', text: '-rw-r--r--   /#works     (Featured Projects)' });
      next.push({ type: 'info', text: '-rw-r--r--   /#creative  (Photography & Design)' });
    } else if (lower === 'ping') {
      next.push({ type: 'accent', text: '64 bytes from adhy.tech (IST Asia/Kolkata): icmp_seq=1 ttl=64 time=1.2 ms' });
    } else if (lower === 'glitch') {
      triggerGlitchBurst();
      next.push({ type: 'accent', text: '⚡ Optical signal glitch injected across 404 carrier wave.' });
    } else if (lower === 'flip') {
      triggerFlip();
      next.push({ type: 'accent', text: '🌀 Executing 360° 3D workbench barrel-roll...' });
    } else if (lower === 'matrix') {
      setMatrixMode(true);
      setTimeout(() => setMatrixMode(false), 4500);
      next.push({ type: 'accent', text: '🟢 Phosphor matrix overdrive active for 4.5s.' });
    } else if (lower === 'coffee') {
      next.push({ type: 'accent', text: '☕ HTTP 418: I am a teapot — brewing espresso for late-night STM32 & GSAP debugging.' });
    } else if (lower === 'sudo' || lower.startsWith('sudo ')) {
      next.push({ type: 'err', text: 'Nice try. This incident has been logged to Mini-Adhy DEFCON-5.' });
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
      next.push({ type: 'err', text: `zsh: command not found: ${trimmed}. Try "help", "scan", or "cd /".` });
    }

    setHistory((prev) => [...prev, ...next]);
    setCmd('');
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const match = ALL_CMDS.find((c) => c.startsWith(cmd.toLowerCase()));
      if (match) setCmd(match);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = Math.min(historyIdx + 1, cmdHistory.length - 1);
      setHistoryIdx(nextIdx);
      setCmd(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setCmd('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setCmd(cmdHistory[nextIdx]);
      }
    }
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
    <main ref={shellRef} className={`nf-shell ${matrixMode ? 'nf-shell--matrix' : ''}`} onClick={() => inputRef.current?.focus()}>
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
          <span className="nf-status-pill">{isLocked ? '404 // LOCKED' : '404 // UNMAPPED'}</span>
        </div>

        <div className="nf-hero-band">
          <div
            className="nf-digits-row"
            onClick={(e) => {
              e.stopPropagation();
              triggerGlitchBurst();
            }}
            title="Click to glitch 404 signal"
            style={{ cursor: 'pointer' }}
          >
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

          <h1 className="nf-heading">Signal Lost — Route Not Found</h1>
          <p className="nf-sub">
            The route <code>{cleanPath}</code> doesn’t exist in this build — maybe it’s still on Adhy’s workbench or never shipped.
          </p>

          {/* Draggable Lab Stickers */}
          <div ref={stickersRef} className="nf-stickers-row" onClick={(e) => e.stopPropagation()}>
            <span className="nf-sticker">f/1.8 LOST FOCUS</span>
            <span className="nf-sticker nf-sticker--orange">PACKET DROPPED</span>
            <span className="nf-sticker nf-sticker--neon">DRAG US AROUND</span>
          </div>

          {/* Interactive SDR Carrier Tuner */}
          <div className="nf-sdr-box" onClick={(e) => e.stopPropagation()}>
            <div className="nf-sdr-meta">
              <span className="nf-sdr-label">
                <FiRadio size={12} /> SDR CARRIER: <strong>{freq.toFixed(1)} MHz</strong>
              </span>
              <span className={`nf-sdr-state ${isLocked ? 'nf-sdr-state--locked' : ''}`}>
                {isLocked ? '● HARMONIC LOCK (404.0 MHz)' : '○ TUNE TO 404.0 MHz'}
              </span>
            </div>
            <canvas ref={canvasRef} width={680} height={42} className="nf-sdr-canvas" />
            <div className="nf-sdr-controls">
              <input
                type="range"
                min="385"
                max="420"
                step="0.2"
                value={freq}
                onChange={(e) => setFreq(parseFloat(e.target.value))}
                className="nf-sdr-slider"
                aria-label="Tune SDR carrier frequency"
              />
              <button
                type="button"
                className="nf-quick-chip"
                onClick={() => {
                  const obj = { f: freq };
                  gsap.to(obj, {
                    f: 404.0,
                    duration: 0.65,
                    ease: 'power3.out',
                    onUpdate: () => setFreq(obj.f)
                  });
                }}
              >
                AUTO-LOCK
              </button>
            </div>
          </div>
        </div>

        <div className="nf-terminal" ref={bodyRef}>
          {history.map((line, i) =>
            line.type === 'route' ? (
              <button
                key={i}
                type="button"
                className="nf-line nf-line--route"
                onClick={(e) => {
                  e.stopPropagation();
                  line.action?.();
                }}
              >
                {line.text}
              </button>
            ) : (
              <div key={i} className={`nf-line nf-line--${line.type} ${i < 4 ? 'nf-boot-line' : ''}`}>
                {line.text}
              </div>
            )
          )}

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
              onKeyDown={handleInputKeyDown}
              placeholder="type 'help', 'scan', 'flip', or 'cd /'..."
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
              {q === 'scan' ? <FiCompass size={10} /> : <FiZap size={10} />}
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
            <span>{isLocked ? 'Signal Locked — Enter Portfolio' : 'Return to Portfolio'}</span>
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
