import React, { useMemo } from 'react';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { useSanityQuery } from '../../../hooks/useSanityQuery';
import { urlFor } from '../../../sanity';

const DEFAULT_ACHIEVEMENTS = [
  { title: 'Media Secretary, MBCET Senate', desc: 'Nominated and selected as Media Secretary of the MBCET Senate — responsible for official campus communications, digital media strategy, and institutional press coverage.' },
  { title: 'Co-Founder, Finance Club MBCET', desc: 'Co-Founded the Finance Club at MBCET and serving as Director of External Affairs — building financial literacy and forging industry partnerships.' },
  { title: 'Chairperson, ISTE SC MBCET', desc: 'Served as Chairperson leading 300+ student members, directing technical initiatives, state conventions, and overseeing the official digital portal.' },
  { title: 'Poster & Graphic Designer', desc: 'Designing creative promotional posters, event visual branding, and digital graphics for college fests, workshops, and student initiatives.' },
  { title: 'Photographer (@zoomout_frames)', desc: 'Running @zoomout_frames on Instagram — passionate street, portrait, and nature photographer.' },
  { title: 'Full-Stack Developer', desc: 'Built end-to-end web apps with React, Node.js, and MongoDB/Supabase — from database design to pixel-perfect UIs.' },
  { title: 'ECE Student', desc: 'Pursuing Electronics and Communication Engineering (ECE) with a passion for blending hardware design with modern software.' }
];

const DEFAULT_TESTIMONIALS = [
  {
    name: 'Snith Shibu',
    designation: 'Mentor, ISTE SC MBCET',
    quote: 'Working with Adhithya has always been a pleasure. His enthusiasm, curiosity, and positive attitude are contagious, and he consistently brings fresh perspectives to any discussions. What truly sets him apart is his ability to quickly learn new skills, adapt to changing situations, and contribute meaningfully wherever he is placed.',
    stars: 5
  },
  {
    name: 'Kiran Biju',
    designation: 'Mentor, ISTE SC MBCET',
    quote: 'Adhithya has been a highly dedicated and versatile contributor to ISTE activities. He has supported the team in various areas including data handling, documentation, poster designing, event coordination, and organizational tasks. What stands out about him is his creativity, responsibility, and willingness to take initiative whenever needed.',
    stars: 5
  },
  {
    name: 'Sherry Varghese George',
    designation: 'Faculty Coordinator, FRAMES MBCET | Asst. Professor, ECE',
    quote: 'Adhithya is a member of our FRAMES – MBCET Photography Club and deserves special appreciation for his outstanding work during the coverage of institutional events. His sharp compositions, mastery of lighting, and ability to capture the moment were top-notch. Add to that his reliability, and you have someone every team would want behind the camera.',
    stars: 5
  }
];

const DEFAULT_BRANDS = [
  { name: 'MBCET SENATE' },
  { name: 'ISTE SC MBCET' },
  { name: 'FRAMES MBCET' },
  { name: 'FINANCE CLUB MBCET' },
  { name: 'SOCIUS GLOBAL BRAINS' }
];

export function BetaSocialProof({ embedded = false }) {
  const { data: sanityAch } = useSanityQuery('*[_type == "achievement"] | order(order asc)');
  const { data: sanityTestimonials } = useSanityQuery('*[_type == "testimonial"] | order(order asc)');
  const { data: sanityBrands } = useSanityQuery('*[_type == "trustedBy"] | order(order asc)');

  const achievements = useMemo(
    () => (Array.isArray(sanityAch) && sanityAch.length > 0 ? sanityAch : DEFAULT_ACHIEVEMENTS),
    [sanityAch]
  );

  const testimonials = useMemo(
    () => (Array.isArray(sanityTestimonials) && sanityTestimonials.length > 0 ? sanityTestimonials : DEFAULT_TESTIMONIALS),
    [sanityTestimonials]
  );

  const brands = useMemo(
    () => (Array.isArray(sanityBrands) && sanityBrands.length > 0 ? sanityBrands : DEFAULT_BRANDS),
    [sanityBrands]
  );

  const body = (
    <>
        {/* Achievements Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '16px',
            marginBottom: 'var(--space-3xl)'
          }}
        >
          {achievements.map((ach, idx) => (
            <div
              key={ach._id || idx}
              style={{
                background: 'var(--beta-ink)',
                border: '1px solid var(--beta-surface-border)',
                padding: '22px',
                borderRadius: '2px'
              }}
            >
              <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
                {String(idx + 1).padStart(2, '0')} // RECOGNITION
              </span>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.15rem',
                  fontWeight: 700,
                  margin: '8px 0 8px 0',
                  color: 'var(--beta-text)'
                }}
              >
                {ach.title}
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--beta-text-dim)', lineHeight: 1.6, margin: 0 }}>
                {ach.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Trusted By Strip */}
        <div
          style={{
            borderTop: '1px solid var(--beta-surface-border)',
            borderBottom: '1px solid var(--beta-surface-border)',
            padding: '24px 0',
            marginBottom: 'var(--space-3xl)'
          }}
        >
          <div className="beta-mono-dim" style={{ marginBottom: '14px', color: 'var(--beta-neon)' }}>
            TRUSTED BY // ORGANIZATIONS &amp; CLUBS
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'center' }}>
            {brands.map((b, i) => (
              <div key={b._id || i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {b.logo && (
                  <img
                    src={urlFor(b.logo).width(80).url()}
                    alt={b.name}
                    loading="lazy"
                    style={{ height: '28px', width: 'auto', objectFit: 'contain' }}
                  />
                )}
                <span
                  style={{
                    fontFamily: 'var(--font-accent)',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    color: 'var(--beta-text)'
                  }}
                >
                  {b.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '20px'
          }}
        >
          {testimonials.map((item, idx) => (
            <div
              key={item._id || idx}
              style={{
                background: 'var(--beta-ink)',
                border: '1px solid var(--beta-surface-border)',
                padding: '28px',
                borderRadius: '2px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '18px'
              }}
            >
              <div>
                <div style={{ color: 'var(--beta-orange)', fontSize: '0.9rem', marginBottom: '12px', letterSpacing: '2px' }}>
                  {'★'.repeat(item.stars || 5)}
                </div>
                <p style={{ fontSize: '0.92rem', color: 'var(--beta-text-dim)', lineHeight: 1.7, margin: 0 }}>
                  "{item.quote}"
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--beta-surface-border)', paddingTop: '14px' }}>
                <div style={{ fontWeight: 700, color: 'var(--beta-text)', fontSize: '0.95rem' }}>
                  {item.name}
                </div>
                <div className="beta-mono-dim" style={{ marginTop: '2px' }}>
                  {item.designation || item.role}
                </div>
              </div>
            </div>
          ))}
        </div>
    </>
  );

  if (embedded) return body;

  return (
    <section id="recognition" className="beta-section" style={{ background: 'var(--beta-surface)' }}>
      <div className="beta-container">
        <BetaSectionHeading
          index="08"
          topic="RECOGNITION & ENDORSEMENTS"
          rule="ACHIEVEMENTS · PARTNERS · TESTIMONIALS"
          titleWhite="Verified"
          titleOrange="Impact."
          subtitle="Institutional roles, partner organizations, and words from faculty mentors and technical leaders."
        />
        {body}
      </div>
    </section>
  );
}
