import React, { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { useSanityQuery } from '../../../hooks/useSanityQuery';
import { urlFor } from '../../../sanity';

const DEFAULT_ACHIEVEMENTS = [
  { title: 'Media Secretary, MBCET Senate', desc: 'Nominated and selected as Media Secretary of the MBCET Senate — responsible for official campus communications, digital media strategy, and institutional press coverage.' },
  { title: 'Co-Founder, Finance Club MBCET', desc: 'Co-Founded the Finance Club at MBCET and serving as Director of External Affairs — building financial literacy and forging industry partnerships.' },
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

  const [brandsPaused, setBrandsPaused] = useState(false);
  const [testimonialsPaused, setTestimonialsPaused] = useState(false);

  const brandsTrackRef = useRef(null);
  const brandsTweenRef = useRef(null);
  const testimonialsTrackRef = useRef(null);
  const testimonialsTweenRef = useRef(null);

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

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (brandsTrackRef.current) {
        brandsTweenRef.current = gsap.to(brandsTrackRef.current, {
          xPercent: -50,
          repeat: -1,
          duration: 26,
          ease: 'none'
        });
      }

      if (testimonialsTrackRef.current) {
        testimonialsTweenRef.current = gsap.to(testimonialsTrackRef.current, {
          xPercent: -50,
          repeat: -1,
          duration: 38,
          ease: 'none'
        });
      }
    });

    return () => ctx.revert();
  }, [brands.length, testimonials.length]);

  const toggleBrandsPause = () => {
    setBrandsPaused((prev) => {
      const next = !prev;
      if (brandsTweenRef.current) brandsTweenRef.current.paused(next);
      return next;
    });
  };

  const toggleTestimonialsPause = () => {
    setTestimonialsPaused((prev) => {
      const next = !prev;
      if (testimonialsTweenRef.current) testimonialsTweenRef.current.paused(next);
      return next;
    });
  };

  const repeatedBrands = useMemo(() => [...brands, ...brands, ...brands, ...brands], [brands]);
  const repeatedTestimonials = useMemo(() => [...testimonials, ...testimonials], [testimonials]);

  const body = (
    <>
      {/* Achievements Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '16px',
          marginBottom: 'var(--space-2xl)'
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

      {/* Full-Bleed Featured Organizations Marquee (Click to Pause / Resume) */}
      <div
        onClick={toggleBrandsPause}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleBrandsPause()}
        title="Click to pause or resume organizations scroll"
        style={{
          width: '100vw',
          marginLeft: 'calc(50% - 50vw)',
          borderTop: '1px solid var(--beta-surface-border)',
          borderBottom: '1px solid var(--beta-surface-border)',
          padding: '18px 0',
          marginBottom: 'var(--space-2xl)',
          overflow: 'hidden',
          cursor: 'pointer',
          userSelect: 'none'
        }}
      >
        <div
          className="beta-container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px'
          }}
        >
          <span className="beta-mono-dim" style={{ color: 'var(--beta-neon)' }}>
            FEATURED ORGANIZATIONS // TRUSTED BY
          </span>
          <span className="beta-mono-dim">
            {brandsPaused ? 'PAUSED (CLICK TO RESUME)' : 'CLICK TO PAUSE'}
          </span>
        </div>

        <div
          ref={brandsTrackRef}
          style={{
            display: 'flex',
            width: 'max-content',
            gap: '40px',
            alignItems: 'center',
            willChange: 'transform'
          }}
        >
          {repeatedBrands.map((b, i) => (
            <div
              key={`${b._id || b.name}-${i}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                whiteSpace: 'nowrap'
              }}
            >
              {b.logo && (
                <img
                  src={urlFor(b.logo).width(80).url()}
                  alt={b.name}
                  loading="lazy"
                  style={{ height: '24px', width: 'auto', objectFit: 'contain' }}
                />
              )}
              <span
                style={{
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: 'var(--beta-text)'
                }}
              >
                {b.name}
              </span>
              <span style={{ color: 'var(--beta-orange)', marginLeft: '16px' }}>✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* Full-Bleed Testimonials Marquee (Click to Pause / Resume) */}
      <div
        onClick={toggleTestimonialsPause}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleTestimonialsPause()}
        title="Click any testimonial to pause or resume scrolling"
        style={{
          width: '100vw',
          marginLeft: 'calc(50% - 50vw)',
          overflow: 'hidden',
          cursor: 'pointer',
          paddingBottom: '8px'
        }}
      >
        <div
          className="beta-container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px'
          }}
        >
          <span className="beta-mono-dim" style={{ color: 'var(--beta-orange)' }}>
            MENTOR &amp; FACULTY ENDORSEMENTS
          </span>
          <span className="beta-mono-dim">
            {testimonialsPaused ? 'PAUSED (CLICK TO RESUME)' : 'CLICK TO PAUSE & READ'}
          </span>
        </div>

        <div
          ref={testimonialsTrackRef}
          style={{
            display: 'flex',
            width: 'max-content',
            gap: '20px',
            paddingLeft: '20px',
            willChange: 'transform'
          }}
        >
          {repeatedTestimonials.map((item, idx) => (
            <div
              key={`${item._id || item.name}-${idx}`}
              style={{
                width: 'min(420px, 82vw)',
                flexShrink: 0,
                background: 'var(--beta-ink)',
                border: testimonialsPaused
                  ? '1px solid var(--beta-orange)'
                  : '1px solid var(--beta-surface-border)',
                padding: '26px',
                borderRadius: '2px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '18px',
                transition: 'border-color 0.2s ease'
              }}
            >
              <div>
                <div style={{ color: 'var(--beta-orange)', fontSize: '0.88rem', marginBottom: '10px', letterSpacing: '2px' }}>
                  {'★'.repeat(item.stars || 5)}
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--beta-text-dim)', lineHeight: 1.68, margin: 0 }}>
                  "{item.quote}"
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--beta-surface-border)', paddingTop: '14px' }}>
                <div style={{ fontWeight: 700, color: 'var(--beta-text)', fontSize: '0.94rem' }}>
                  {item.name}
                </div>
                <div className="beta-mono-dim" style={{ marginTop: '2px' }}>
                  {item.designation || item.role}
                </div>
              </div>
            </div>
          ))}
        </div>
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
