import React, { useMemo } from 'react';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { useSanityQuery } from '../../../hooks/useSanityQuery';
import { urlFor } from '../../../sanity';

const DEFAULT_EXPERIENCES = [
  {
    _id: 'exp-senate',
    organization: 'MBCET Senate',
    logo: 'https://cdn.sanity.io/images/uefti8ya/production/20be38f1a8da9be9eb1aa1bdfc10ccdbd931e568-225x225.jpg?w=112&h=112&fit=crop&auto=format',
    roles: [
      {
        title: 'Media Secretary',
        startDate: 'Oct 2026',
        endDate: 'Present',
        description:
          'Nominated and selected as Media Secretary of the MBCET Senate — the apex student governance body of the college. Responsible for official campus communications, institutional press coverage, digital media strategy, and representing student media at the highest academic level.'
      }
    ]
  },
  {
    _id: 'exp_finance',
    organization: 'Finance Club MBCET',
    logo: 'https://cdn.sanity.io/images/uefti8ya/production/1b6babee7cbdb4f20bd959542c9ae2c49c8469cb-1024x1024.jpg?w=112&h=112&fit=crop&auto=format',
    roles: [
      {
        title: 'Co-Founder & Director of External Affairs',
        startDate: 'Oct 2026',
        endDate: 'Present',
        description:
          'Co-founded the Finance Club at MBCET and serve as Director of External Affairs — building industry partnerships, orchestrating financial literacy workshops, and forging connections between campus talent and the professional world.'
      }
    ]
  },
  {
    _id: 'exp_iste',
    organization: 'ISTE SC MBCET',
    logo: 'https://cdn.sanity.io/images/uefti8ya/production/0d78126270f91fb665446727aca1d35e015dcec2-117x120.png?w=112&h=112&fit=crop&auto=format',
    roles: [
      {
        title: 'Ex-Chairperson',
        startDate: 'Aug 2026',
        endDate: 'Oct 2026',
        description:
          'Served as Chairperson leading 300+ student members, directing technical initiatives, state conventions, and overseeing the official digital portal.'
      },
      {
        title: 'PR & Media Head',
        startDate: 'Aug 2025',
        endDate: 'Aug 2026',
        description:
          'Elevated to PR & Media Head. Built the digital voice of the chapter, spearheaded media campaigns, and managed creative operations.'
      },
      {
        title: 'PR & Media Execom',
        startDate: 'Jan 2025',
        endDate: 'Aug 2025',
        description:
          'Selected as PR and Media Execom member. Handled photography, video production, and social media reach.'
      }
    ]
  },
  {
    _id: 'exp_frames',
    organization: 'FRAMES MBCET — Photography Club',
    logo: 'https://cdn.sanity.io/images/uefti8ya/production/9c513dc842dbd4fe07c36de20addd8ba26c32231-224x254.png?w=112&h=112&fit=crop&auto=format',
    roles: [
      {
        title: 'Lead Photographer',
        startDate: 'Aug 2026',
        endDate: 'Present',
        description:
          'Promoted to Lead Photographer at FRAMES MBCET — leading visual storytelling, directing photography teams, and curating campus media coverage.'
      },
      {
        title: 'Creative Curator',
        startDate: 'Aug 2025',
        endDate: 'Aug 2026',
        description:
          'Elevated to Creative Curator at FRAMES MBCET — curating visual stories, directing photography workshops, and managing campus media.'
      }
    ]
  },
  {
    _id: 'exp_socius',
    organization: 'Socius Innovative Global Brains',
    logo: 'https://cdn.sanity.io/images/uefti8ya/production/cf1043ea1118e0f164018e3d5a95d460757aae2e-756x796.jpg?w=112&h=112&fit=crop&auto=format',
    roles: [
      {
        title: 'Intern',
        startDate: 'Jun 2026',
        endDate: 'Jul 2026',
        description:
          'Internship focusing on AI-powered electronics manufacturing, hardware testing, and system implementation.'
      }
    ]
  }
];

function resolveOrgLogo(logo) {
  if (!logo) return null;
  if (typeof logo === 'string' && (logo.startsWith('http') || logo.startsWith('/'))) return logo;
  if (logo.asset || logo._ref) {
    try {
      return urlFor(logo).width(160).height(160).fit('crop').auto('format').url();
    } catch {
      return null;
    }
  }
  return null;
}

export function BetaExperience({ embedded = false }) {
  const { data: sanityExp } = useSanityQuery('*[_type == "experience"] | order(order asc)');

  const experiences = useMemo(() => {
    if (Array.isArray(sanityExp) && sanityExp.length > 0) return sanityExp;
    return DEFAULT_EXPERIENCES;
  }, [sanityExp]);

  const body = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {experiences.map((exp, idx) => {
            const logoUrl = resolveOrgLogo(exp.logo);
            const roles = exp.roles && exp.roles.length > 0
              ? exp.roles
              : [{ title: exp.role, startDate: exp.period, endDate: '', description: exp.description }];

            return (
              <div
                key={exp._id || exp.organization || idx}
                className="beta-experience-row"
                style={{
                  background: 'var(--beta-ink)',
                  border: '1px solid var(--beta-surface-border)',
                  borderRadius: '16px',
                  padding: 'clamp(20px, 3vw, 28px)',
                  boxShadow: '0 16px 36px -12px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                  transition: 'border-color var(--beta-duration-normal) var(--beta-ease-out)'
                }}
              >
                {/* Left: Organization & Logo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {logoUrl && (
                    <img
                      src={logoUrl}
                      alt={exp.organization}
                      loading="lazy"
                      style={{
                        width: '54px',
                        height: '54px',
                        padding: '4px',
                        objectFit: 'contain',
                        borderRadius: '12px',
                        border: '1px solid rgba(255, 255, 255, 0.16)',
                        flexShrink: 0,
                        background: '#171a17',
                        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.45)',
                        filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.7))'
                      }}
                    />
                  )}
                  <div>
                    <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
                      {String(idx + 1).padStart(2, '0')} {'//'} ORGANIZATION
                    </span>
                    <h3
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'clamp(1.2rem, 1.8vw, 1.55rem)',
                        fontWeight: 700,
                        margin: '4px 0 0 0',
                        color: 'var(--beta-text)'
                      }}
                    >
                      {exp.organization}
                    </h3>
                  </div>
                </div>

                {/* Right: Multi-role Career Timeline */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  {roles.map((r, rIdx) => (
                    <div
                      key={rIdx}
                      style={{
                        paddingLeft: '16px',
                        borderLeft: rIdx === 0 ? '2px solid var(--beta-orange)' : '2px solid var(--beta-surface-border)'
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                          flexWrap: 'wrap',
                          gap: '8px',
                          marginBottom: '6px'
                        }}
                      >
                        <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--beta-neon)' }}>
                          {r.title}
                        </span>
                        <span className="beta-mono-dim">
                          {r.startDate}{r.endDate ? ` – ${r.endDate}` : ''}
                        </span>
                      </div>
                      {r.description && (
                        <p
                          style={{
                            fontSize: '0.92rem',
                            color: 'var(--beta-text-dim)',
                            lineHeight: 1.7,
                            margin: 0
                          }}
                        >
                          {r.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
  );

  if (embedded) return body;

  return (
    <section id="experience" className="beta-section" style={{ background: 'var(--beta-surface)' }}>
      <div className="beta-container">
        <BetaSectionHeading
          index="03"
          topic="VERIFIED TRAJECTORY"
          rule="LEADERSHIP, GOVERNANCE & INDUSTRY"
          titleWhite="Experience &"
          titleOrange="Leadership."
          subtitle="From MBCET Senate Media Secretary and Finance Club Co-Founder to leading 300+ engineers at ISTE SC and industry hardware AI."
        />
        {body}
      </div>
    </section>
  );
}
