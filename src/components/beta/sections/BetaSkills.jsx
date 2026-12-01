import React, { useState, useMemo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { FiArrowUpRight, FiCompass } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { useSanityQuery } from '../../../hooks/useSanityQuery';

const CANONICAL_SKILL_CATEGORIES = [
  {
    title: 'Electronics & IoT',
    color: '#10b981',
    skills: [
      { name: 'Arduino', level: 92 },
      { name: 'ESP32', level: 90 },
      { name: 'STM32 ARM', level: 84 },
      { name: 'Embedded Systems', level: 82 },
      { name: 'IoT', level: 88 },
      { name: 'Circuit Design', level: 85 },
      { name: 'Sensor Interfacing', level: 85 },
      { name: 'PCB Design', level: 84 },
      { name: 'Electronics Prototyping', level: 90 },
      { name: 'KiCad', level: 86 }
    ]
  },
  {
    title: 'ERP & Engineering Systems',
    color: '#3b82f6',
    skills: [
      { name: 'Odoo ERP', level: 88 },
      { name: 'Odoo Customization', level: 85 },
      { name: 'ERP Workflow Automation', level: 86 },
      { name: 'BOM Automation', level: 82 },
      { name: 'Odoo-KiCad Integration', level: 80 },
      { name: 'Engineering Workflow Automation', level: 84 }
    ]
  },
  {
    title: 'Graphic Designing',
    color: '#f59e0b',
    skills: [
      { name: 'Event Poster Designing', level: 80 },
      { name: 'Color Science', level: 75 },
      { name: 'Social Media Branding', level: 70 },
      { name: 'Visual Design', level: 80 },
      { name: 'Figma', level: 75 },
      { name: 'Adobe Photoshop', level: 25 }
    ]
  },
  {
    title: 'Photography & Media',
    color: '#f43f5e',
    skills: [
      { name: 'Photography', level: 96 },
      { name: 'Event Photography', level: 92 },
      { name: 'Portrait Photography', level: 94 },
      { name: 'Street Photography', level: 90 },
      { name: 'Nature Photography', level: 92 },
      { name: 'Photo Editing', level: 95 },
      { name: 'Visual Storytelling', level: 92 },
      { name: 'Creative Direction', level: 88 },
      { name: 'Poster Design', level: 86 },
      { name: 'Branding', level: 85 }
    ]
  },
  {
    title: 'Tools & Workflow',
    color: '#ec4899',
    skills: [
      { name: 'Google Antigravity', level: 90 },
      { name: 'opencode CLI', level: 80 },
      { name: 'MATLAB', level: 80 },
      { name: 'Simulink', level: 80 },
      { name: 'Simscape', level: 80 },
      { name: 'GNU Radio', level: 80 },
      { name: 'Git & GitHub', level: 92 },
      { name: 'VS Code', level: 94 },
      { name: 'Vercel', level: 88 },
      { name: 'Wokwi', level: 85 }
    ]
  }
];

const LEARNING_GOALS = [
  { title: 'Linux', domain: 'Kernel Architecture & POSIX SysAdmin', tags: ['Kernel Internals', 'Shell Scripting', 'Systemd'] },
  { title: 'Mobile App Dev', domain: 'Cross-Platform Mobile Engineering', tags: ['React Native', 'Flutter', 'Hardware Bridges'] },
  { title: 'Cybersecurity', domain: 'Offensive & Defensive Security Systems', tags: ['AppSec', 'Threat Modeling', 'Packet Analysis'] }
];

export function BetaSkills({ embedded = false }) {
  const { data: sanitySkills } = useSanityQuery('*[_type == "skillCategory"] | order(order asc)');
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);

  const categories = useMemo(() => {
    if (Array.isArray(sanitySkills) && sanitySkills.length > 0) {
      return sanitySkills;
    }
    return CANONICAL_SKILL_CATEGORIES;
  }, [sanitySkills]);

  useEffect(() => {
    if (activeIndex < 0 || !containerRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.beta-skill-item',
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.38,
          stagger: { amount: 0.28, from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }
      );
      gsap.fromTo(
        '.beta-skill-bar',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.52,
          stagger: 0.02,
          transformOrigin: 'left center',
          ease: 'power3.out'
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [activeIndex]);

  const body = (
    <div ref={containerRef}>
        {/* Tabular Decocode-Style Expandable Discipline Rows */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1px',
            background: 'var(--beta-surface-border)',
            marginBottom: 'var(--space-2xl)'
          }}
        >
          {categories.map((cat, idx) => {
            const isSelected = activeIndex === idx;
            const accent = cat.color || 'var(--beta-orange)';
            const skills = cat.skills || [];

            return (
              <div
                key={cat.title || idx}
                onClick={() => setActiveIndex(isSelected ? -1 : idx)}
                style={{
                  background: isSelected ? 'var(--beta-surface-raised)' : 'var(--beta-ink)',
                  padding: 'clamp(18px, 3vw, 28px)',
                  cursor: 'pointer',
                  transition: 'all var(--beta-duration-normal) var(--beta-ease-out)',
                  borderLeft: isSelected ? `4px solid ${accent}` : '4px solid transparent'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-accent)',
                        fontSize: '0.88rem',
                        fontWeight: 800,
                        color: accent
                      }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'clamp(1.25rem, 2.2vw, 1.9rem)',
                        fontWeight: 700,
                        margin: 0,
                        color: isSelected ? 'var(--beta-text)' : 'var(--beta-text-dim)'
                      }}
                    >
                      {cat.title}
                    </h3>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span className="beta-mono-dim">{skills.length} CAPABILITIES</span>
                    <FiArrowUpRight
                      size={18}
                      style={{
                        color: isSelected ? 'var(--beta-orange)' : 'var(--beta-text-muted)',
                        transform: isSelected ? 'rotate(45deg)' : 'none',
                        transition: 'transform var(--beta-duration-fast) var(--beta-ease-out)'
                      }}
                    />
                  </div>
                </div>

                {isSelected && skills.length > 0 && (
                  <div
                    style={{
                      marginTop: '20px',
                      paddingTop: '20px',
                      borderTop: '1px solid var(--beta-surface-border)',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                      gap: '14px 24px'
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {skills.map((skill, sIdx) => (
                      <div key={sIdx} className="beta-skill-item">
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '6px',
                            fontSize: '0.86rem'
                          }}
                        >
                          <span style={{ color: 'var(--beta-text)', fontWeight: 500 }}>{skill.name}</span>
                          {skill.level != null && (
                            <span
                              style={{
                                fontFamily: 'var(--font-accent)',
                                fontSize: '0.72rem',
                                color: accent
                              }}
                            >
                              {skill.level}%
                            </span>
                          )}
                        </div>
                        {skill.level != null && (
                          <div
                            style={{
                              height: '3px',
                              width: '100%',
                              background: 'var(--beta-surface-border)',
                              overflow: 'hidden',
                              borderRadius: '9999px'
                            }}
                          >
                            <div
                              className="beta-skill-bar"
                              style={{
                                width: `${skill.level}%`,
                                height: '100%',
                                background: accent
                              }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Active Learning Frontier */}
        <div
          style={{
            border: '1px solid var(--beta-surface-border)',
            background: 'var(--beta-surface)',
            padding: '24px',
            borderRadius: '2px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <FiCompass size={16} color="var(--beta-orange)" />
            <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
              NEXT FRONTIER // ACTIVE LEARNING GOALS
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px'
            }}
          >
            {LEARNING_GOALS.map((goal) => (
              <div
                key={goal.title}
                style={{
                  background: 'var(--beta-ink)',
                  border: '1px solid var(--beta-surface-border)',
                  padding: '18px',
                  borderRadius: '2px'
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--beta-text)', fontSize: '1rem' }}>
                  {goal.title}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--beta-text-dim)', margin: '4px 0 10px 0' }}>
                  {goal.domain}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {goal.tags.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        fontFamily: 'var(--font-accent)',
                        fontSize: '0.66rem',
                        padding: '2px 7px',
                        border: '1px solid var(--beta-surface-border)',
                        color: 'var(--beta-text-muted)'
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Humble Footer Note */}
        <p
          style={{
            margin: '20px 0 0 0',
            fontFamily: 'var(--font-accent)',
            fontSize: '0.78rem',
            fontStyle: 'italic',
            color: 'var(--beta-text-muted)',
            textAlign: 'right',
            letterSpacing: '0.04em'
          }}
        >
          “I'm just a beginner in everything, not an expert.”
        </p>
    </div>
  );

  if (embedded) return body;

  return (
    <section id="skills" className="beta-section">
      <div className="beta-container">
        <BetaSectionHeading
          index="02"
          topic="WHAT I KNOW"
          rule={`${categories.length} DISCIPLINES // FULL STACK TO SILICON`}
          titleWhite="Skills &"
          titleOrange="Expertise."
          subtitle="Spanning embedded electronics, cognitive AI architectures, full-stack software, ERP automation, and creative direction."
        />
        {body}
      </div>
    </section>
  );
}
