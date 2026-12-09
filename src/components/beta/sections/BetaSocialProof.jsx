import React, { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { BetaInfiniteCardDeck } from '../ui/BetaInfiniteCardDeck';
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
  const { data: sanityTestimonials } = useSanityQuery(
    '*[_type == "testimonial" && !(_id in path("drafts.**"))] | order(order asc, _createdAt asc)'
  );
  const { data: sanityBrands } = useSanityQuery('*[_type == "trustedBy"] | order(order asc)');

  const [brandsPaused, setBrandsPaused] = useState(false);
  const [testimonialsPaused, setTestimonialsPaused] = useState(false);

  const brandsTrackRef = useRef(null);
  const brandsTweenRef = useRef(null);
  const achGridRef = useRef(null);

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
      if (achGridRef.current) {
        gsap.fromTo(
          '.beta-ach-card',
          { scale: 0.92, y: 16, opacity: 0 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: { amount: 0.32, grid: 'auto', from: 'center' },
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          }
        );
      }
      if (brandsTrackRef.current) {
        brandsTweenRef.current = gsap.fromTo(
          brandsTrackRef.current,
          { xPercent: 0 },
          {
            xPercent: -50,
            repeat: -1,
            duration: 24,
            ease: 'none'
          }
        );
      }
    }, achGridRef);

    return () => ctx.revert();
  }, [brands.length]);

  const toggleBrandsPause = () => {
    setBrandsPaused((prev) => {
      const next = !prev;
      if (brandsTweenRef.current) brandsTweenRef.current.paused(next);
      return next;
    });
  };

  const toggleTestimonialsPause = () => {
    setTestimonialsPaused((prev) => !prev);
  };

  const halfBrands = useMemo(() => {
    if (!brands || brands.length === 0) return [];
    let arr = [...brands];
    while (arr.length < 8) {
      arr = [...arr, ...brands];
    }
    return arr;
  }, [brands]);

  const body = (
    <div style={{ width: '100%', maxWidth: '100%', minWidth: 0, overflow: 'hidden' }}>
      {/* Achievements Grid */}
      <div
        ref={achGridRef}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
          gap: '16px',
          marginBottom: '28px'
        }}
      >
        {achievements.map((ach, idx) => (
          <div
            key={ach._id || idx}
            className="beta-ach-card"
            style={{
              background: 'var(--beta-ink)',
              border: '1px solid var(--beta-surface-border)',
              padding: '22px',
              borderRadius: '16px',
              boxShadow: '0 14px 32px -12px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
            }}
          >
            <span className="beta-mono-label" style={{ color: 'var(--beta-orange)' }}>
              {String(idx + 1).padStart(2, '0')} {'//'} RECOGNITION
            </span>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.12rem',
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

      {/* Bounded Rounded Featured Organizations Marquee (Click to Pause / Resume) */}
      <div
        onClick={toggleBrandsPause}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleBrandsPause(); } }}
        title="Click to pause or resume organizations scroll"
        style={{
          background: 'var(--beta-ink)',
          border: brandsPaused
            ? '1px solid var(--beta-orange)'
            : '1px solid var(--beta-surface-border)',
          borderRadius: '16px',
          padding: '16px 20px',
          marginBottom: '32px',
          overflow: 'hidden',
          cursor: 'pointer',
          userSelect: 'none',
          boxShadow: '0 14px 32px -12px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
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

        <div style={{ overflow: 'hidden', width: '100%' }}>
          <div
            ref={brandsTrackRef}
            style={{
              display: 'flex',
              width: 'max-content',
              alignItems: 'center',
              willChange: 'transform'
            }}
          >
            {[0, 1].map((halfIdx) => (
              <div
                key={halfIdx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '36px',
                  paddingRight: '36px',
                  flexShrink: 0
                }}
              >
                {halfBrands.map((b, i) => (
                  <div
                    key={`${halfIdx}-${b._id || b.name}-${i}`}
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
                        width={24}
                        height={24}
                        loading="lazy"
                        style={{ height: '24px', width: '24px', objectFit: 'contain', flexShrink: 0 }}
                      />
                    )}
                    <span
                      style={{
                        fontFamily: 'var(--font-accent)',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        letterSpacing: '0.12em',
                        color: 'var(--beta-text)'
                      }}
                    >
                      {b.name}
                    </span>
                    <span style={{ color: 'var(--beta-orange)', marginLeft: '14px' }}>✦</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Infinite GSAP Testimonials Card Deck (Click card to Pause / Resume) */}
      <div style={{ marginTop: '4px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '12px'
          }}
        >
          <span className="beta-mono-dim" style={{ color: 'var(--beta-orange)' }}>
            MENTOR &amp; FACULTY ENDORSEMENTS
          </span>
          <button
            type="button"
            onClick={toggleTestimonialsPause}
            className="beta-mono-dim"
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: 0
            }}
          >
            {testimonialsPaused ? 'PAUSED (CLICK TO RESUME)' : 'CLICK CARD TO PAUSE'}
          </button>
        </div>

        <BetaInfiniteCardDeck
          items={testimonials}
          cardWidth="min(400px, calc(100% - 24px))"
          cardHeight="clamp(270px, 40vh, 320px)"
          autoPlay
          paused={testimonialsPaused}
          renderCard={(item) => (
            <div
              onClick={toggleTestimonialsPause}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleTestimonialsPause(); } }}
              style={{
                width: '100%',
                height: '100%',
                background: 'var(--beta-ink)',
                border: testimonialsPaused
                  ? '1px solid var(--beta-orange)'
                  : '1px solid var(--beta-surface-border-strong)',
                padding: 'clamp(20px, 3vw, 26px)',
                borderRadius: '18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
                overflow: 'hidden',
                boxShadow: '0 22px 48px -12px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                boxSizing: 'border-box',
                cursor: 'pointer'
              }}
            >
              <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                <div style={{ color: 'var(--beta-orange)', fontSize: '0.86rem', marginBottom: '10px', letterSpacing: '2px', flexShrink: 0 }}>
                  {'★'.repeat(item.stars || 5)}
                </div>
                <p
                  style={{
                    fontSize: 'clamp(0.8rem, 2.3vw, 0.86rem)',
                    color: 'var(--beta-text-dim)',
                    lineHeight: 1.52,
                    margin: 0,
                    display: '-webkit-box',
                    WebkitLineClamp: 7,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}
                >
                  "{item.quote}"
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--beta-surface-border)', paddingTop: '12px', flexShrink: 0 }}>
                <div style={{ fontWeight: 700, color: 'var(--beta-text)', fontSize: '0.94rem' }}>
                  {item.name}
                </div>
                <div
                  className="beta-mono-dim"
                  style={{
                    marginTop: '3px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {item.designation || item.role}
                </div>
              </div>
            </div>
          )}
        />
      </div>
    </div>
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
