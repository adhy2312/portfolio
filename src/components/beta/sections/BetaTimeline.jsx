import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { useSanityQuery } from '../../../hooks/useSanityQuery';

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_MILESTONES = [
  { year: '2024', title: 'Completed 12th Std', description: 'Graduated higher secondary education with a strong foundation in science.', memory: '"Every ending is just a new stack frame."' },
  { year: '2024', title: 'Started Engineering at MBCET', description: 'Embarked on B.Tech journey in Electronics and Communication Engineering.', memory: '"The first line of code I wrote at MBCET was a blinking LED. The rest is still compiling."' },
  { year: '2024', title: 'Joined FRAMES MBCET', description: 'Became a member of the official photography club — started seeing the world through a lens.', memory: '"f/1.8 and a dream. That\'s how it started."' },
  { year: '2025', title: 'Joined ISTE SC MBCET', description: 'Selected as PR and Media Junior Execom member. Learned that storytelling is engineering too.', memory: '"The best PR is code that speaks for itself."' },
  { year: '2025', title: 'Promoted as Creative Curator', description: 'Elevated to Creative Curator at FRAMES MBCET — curating visual stories for the campus.', memory: '"A photo isn\'t taken. It\'s designed at 1/500th of a second."' },
  { year: '2025', title: 'PR & Media Head at ISTE', description: 'Elevated to PR and Media Head at ISTE SC MBCET. Built the digital voice of the chapter.', memory: '"Being a head means your mistakes have a press release now."' },
  { year: '2026', title: "Media Head & Core Coordinator — NEXORA 26'", description: "Led media for NEXORA 26' — the 24th All Kerala ISTE Annual Student State Convention.", memory: '"600 students. 48 hours. One Wi-Fi router. We survived."' },
  { year: '2026', title: 'Ex-Chairperson, ISTE SC MBCET', description: 'Led 300+ members, drove technical events, and shaped the future of the chapter.', memory: '"From writing press releases to signing them. The architecture scales."' },
  { year: '2026', title: 'Media Secretary, MBCET Senate', description: 'Nominated and selected to the apex student governance body at MBCET.', memory: '"Official campus voice at institutional scale."' },
  { year: '2026', title: 'Co-Founder, Finance Club MBCET', description: 'Co-founded the Finance Club and serving as Director of External Affairs.', memory: '"Connecting engineering talent with financial literacy & industry."' }
];

export function BetaTimeline({ embedded = false }) {
  const { data: sanityTimeline } = useSanityQuery('*[_type == "milestone"] | order(order asc)');
  const trackRef = useRef(null);

  const items = useMemo(() => {
    if (Array.isArray(sanityTimeline) && sanityTimeline.length > 0) return sanityTimeline;
    return DEFAULT_MILESTONES;
  }, [sanityTimeline]);

  useEffect(() => {
    if (!trackRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.beta-timeline-spine',
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: 'top center',
          ease: 'none',
          scrollTrigger: {
            trigger: trackRef.current,
            start: 'top 78%',
            end: 'bottom 78%',
            scrub: 0.4
          }
        }
      );

      gsap.fromTo(
        '.beta-timeline-item',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: trackRef.current,
            start: 'top 86%',
            once: true
          }
        }
      );
    }, trackRef);

    return () => ctx.revert();
  }, [items.length]);

  const body = (
    <div ref={trackRef} style={{ position: 'relative' }}>
      {/* Top Progress Header Strip */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '24px',
          padding: '12px 16px',
          borderRadius: '14px',
          background: 'var(--beta-surface)',
          border: '1px solid var(--beta-surface-border)',
          boxShadow: '0 10px 26px -12px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.06)'
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-accent)', fontSize: '0.68rem', letterSpacing: '0.1em', color: 'var(--beta-neon)' }}>
          <span className="beta-pulse-dot" />
          <span>TIMELINE STATUS // STILL COMPILING</span>
        </span>
        <span className="beta-mono-dim" style={{ fontSize: '0.66rem' }}>
          {items.length} COMMITTED · +1 IN PROGRESS
        </span>
      </div>

      {/* Vertical Chronological Spine */}
      <div
        style={{
          position: 'relative',
          paddingLeft: 'clamp(28px, 4vw, 44px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px'
        }}
      >
        {/* Solid Spine Line for Committed Milestones */}
        <div
          className="beta-timeline-spine"
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '7px',
            top: '14px',
            bottom: '130px',
            width: '2px',
            background: 'linear-gradient(to bottom, var(--beta-orange), rgba(230, 81, 0, 0.25))'
          }}
        />

        {/* Dashed In-Progress Spine Extension */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '7px',
            bottom: '18px',
            height: '112px',
            width: '0',
            borderLeft: '2px dashed rgba(196, 255, 0, 0.45)'
          }}
        />

        {items.map((item, idx) => (
          <div
            key={item._id || idx}
            className="beta-timeline-item"
            style={{ position: 'relative' }}
          >
            {/* Spine Node Dot */}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 'calc(-1 * clamp(28px, 4vw, 44px) + 1px)',
                top: '26px',
                width: '14px',
                height: '14px',
                borderRadius: '9999px',
                background: 'var(--beta-orange)',
                border: '3px solid var(--beta-ink)',
                boxShadow: '0 0 0 1px rgba(230, 81, 0, 0.5)'
              }}
            />

            <div
              style={{
                background: 'var(--beta-surface)',
                border: '1px solid var(--beta-surface-border)',
                borderRadius: '16px',
                padding: 'clamp(18px, 2.5vw, 24px)',
                boxShadow: '0 14px 32px -12px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <span
                  className="beta-mono-label"
                  style={{
                    color: 'var(--beta-orange)',
                    background: 'rgba(230, 81, 0, 0.1)',
                    padding: '3px 10px',
                    borderRadius: '9999px',
                    fontSize: '0.66rem'
                  }}
                >
                  {item.year}
                </span>
                <span className="beta-mono-dim">#{String(idx + 1).padStart(2, '0')} {'//'} LOGGED</span>
              </div>

              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.08rem, 1.5vw, 1.24rem)',
                  fontWeight: 700,
                  margin: 0,
                  color: 'var(--beta-text)'
                }}
              >
                {item.title}
              </h3>

              <p style={{ fontSize: '0.88rem', color: 'var(--beta-text-dim)', lineHeight: 1.6, margin: 0 }}>
                {item.description}
              </p>

              {item.memory && (
                <div
                  style={{
                    fontFamily: 'var(--font-accent)',
                    fontSize: '0.72rem',
                    color: 'var(--beta-neon)',
                    borderTop: '1px solid var(--beta-surface-border)',
                    paddingTop: '10px',
                    marginTop: '2px',
                    fontStyle: 'italic'
                  }}
                >
                  {item.memory}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Active "Still Building / In Progress" Tail Node */}
        <div className="beta-timeline-item" style={{ position: 'relative' }}>
          <span
            aria-hidden="true"
            className="beta-pulse-dot"
            style={{
              position: 'absolute',
              left: 'calc(-1 * clamp(28px, 4vw, 44px) + 1px)',
              top: '28px',
              width: '14px',
              height: '14px'
            }}
          />

          <div
            style={{
              background: 'rgba(196, 255, 0, 0.04)',
              border: '1.5px dashed rgba(196, 255, 0, 0.42)',
              borderRadius: '16px',
              padding: 'clamp(18px, 2.5vw, 24px)',
              boxShadow: '0 14px 32px -12px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(196, 255, 0, 0.12)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <span
                className="beta-mono-label"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  background: 'rgba(196, 255, 0, 0.12)',
                  color: 'var(--beta-neon)',
                  padding: '4px 11px',
                  borderRadius: '9999px',
                  fontSize: '0.66rem'
                }}
              >
                <span className="beta-pulse-dot" style={{ width: '6px', height: '6px' }} />
                <span>NOW · IN PROGRESS</span>
              </span>
              <span className="beta-mono-dim">HEAD // BUILDING</span>
            </div>

            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.08rem, 1.5vw, 1.24rem)',
                fontWeight: 700,
                margin: 0,
                color: 'var(--beta-text)'
              }}
            >
              Still Building — Next Milestones Loading...
            </h3>

            <p style={{ fontSize: '0.88rem', color: 'var(--beta-text-dim)', lineHeight: 1.6, margin: 0 }}>
              Advancing ECE hardware &amp; distributed AI systems, leading campus media at MBCET Senate, scaling Finance Club initiatives, and shipping what comes next.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  if (embedded) return body;

  return (
    <section id="timeline" className="beta-section">
      <div className="beta-container">
        <BetaSectionHeading
          index="06"
          topic="CHRONOLOGY"
          rule={`${items.length} MILESTONES // 2024 – PRESENT`}
          titleWhite="The"
          titleOrange="Journey."
          subtitle="Key engineering, creative, and leadership milestones from first blinking LED to institutional governance."
        />
        {body}
      </div>
    </section>
  );
}
