import React, { useMemo } from 'react';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { useSanityQuery } from '../../../hooks/useSanityQuery';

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
  const { data: sanityTimeline } = useSanityQuery('*[_type == "timeline"] | order(order asc)');

  const items = useMemo(() => {
    if (Array.isArray(sanityTimeline) && sanityTimeline.length > 0) return sanityTimeline;
    return DEFAULT_MILESTONES;
  }, [sanityTimeline]);

  const body = (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px'
      }}
    >
          {items.map((item, idx) => (
            <div
              key={item._id || idx}
              style={{
                background: 'var(--beta-surface)',
                border: '1px solid var(--beta-surface-border)',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 14px 32px -12px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
                    {item.year}
                  </span>
                  <span className="beta-mono-dim">#{String(idx + 1).padStart(2, '0')}</span>
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    margin: '0 0 8px 0',
                    color: 'var(--beta-text)'
                  }}
                >
                  {item.title}
                </h3>

                <p style={{ fontSize: '0.88rem', color: 'var(--beta-text-dim)', lineHeight: 1.6, margin: 0 }}>
                  {item.description}
                </p>
              </div>

              {item.memory && (
                <div
                  style={{
                    fontFamily: 'var(--font-accent)',
                    fontSize: '0.72rem',
                    color: 'var(--beta-neon)',
                    borderTop: '1px solid var(--beta-surface-border)',
                    paddingTop: '10px',
                    fontStyle: 'italic'
                  }}
                >
                  {item.memory}
                </div>
              )}
            </div>
          ))}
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
