import React, { useState, useMemo } from 'react';
import { FiArrowUpRight, FiExternalLink, FiGithub } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { ProjectModal } from '../ui/ProjectModal';
import { BetaInfiniteCardDeck } from '../ui/BetaInfiniteCardDeck';
import { useSanityQuery } from '../../../hooks/useSanityQuery';

const DEFAULT_PROJECTS = [
  {
    id: 'iste-mbcet-portal',
    number: '01',
    status: 'PRODUCTION DEPLOYED',
    category: 'fullstack',
    title: 'ISTE MBCET Portal',
    tagline: 'Organizational Portal, Membership Engine & Event Hub',
    overview:
      'A full-featured organizational portal for ISTE MBCET — built with Next.js and Sanity CMS. Features membership management, event listings, internship launchpad, and a premium UI.',
    problem:
      'Disjointed manual forms and fragmented spreadsheets caused dropped registrations during high-volume technical events.',
    approach:
      'Architected a Next.js + Sanity CMS + Supabase portal with atomic role-based access and GSAP micro-interactions.',
    technologies: ['Next.js', 'Sanity CMS', 'Supabase', 'GSAP'],
    liveUrl: 'https://istembcet-web.vercel.app/',
    githubUrl: 'https://github.com/adhy2312/ISTE-WEBSITE'
  },
  {
    id: 'automated-cert-gen',
    number: '02',
    status: 'FULL-STACK AUTOMATION',
    category: 'fullstack',
    title: 'Automated Certificate Gen',
    tagline: 'Bulk Template Rendering & Automated Email Delivery',
    overview:
      'A full-stack application designed to automate the generation and distribution of certificates. Features an intuitive dashboard to manage templates, user records, and bulk email delivery.',
    problem:
      'Manually generating and emailing hundreds of event certificates takes days and introduces naming typos.',
    approach:
      'Built a React + Node.js + Express pipeline with dynamic template rendering and automated SMTP dispatch.',
    technologies: ['React', 'Node.js', 'Express', 'Automation'],
    liveUrl: null,
    githubUrl: 'https://github.com/adhy2312/certificate-generator-app'
  },
  {
    id: 'odoo-kicad-sync',
    number: '03',
    status: 'HARDWARE ERP PIPELINE',
    category: 'electronics',
    title: 'Odoo - KiCad BOM Sync',
    tagline: 'Automated Electronics Manufacturing & ERP Bridge',
    overview:
      'A specialized Python cron job that automatically synchronizes KiCad Bill of Materials (BOM) directly into Odoo. Automates sales order generation and manages inventory components seamlessly.',
    problem:
      'Manual entry of electronic components from CAD tools into enterprise ERP inventory is error-prone and delays procurement.',
    approach:
      'Developed an automated Python XML-RPC parser validating KiCad footprints and syncing directly to Odoo inventory.',
    technologies: ['Python', 'Odoo ERP', 'KiCad', 'Cron Job'],
    liveUrl: null,
    githubUrl: 'https://github.com/adhy2312/Odoo-KiCad-Sync'
  },
  {
    id: 'smart-lighting-esp32',
    number: '04',
    status: 'EMBEDDED HARDWARE',
    category: 'electronics',
    title: 'Smart Lighting System (IoT)',
    tagline: 'Closed-Loop ESP32 Ambient & Motion Controller',
    overview:
      'An ESP32-based intelligent lighting controller that reacts to ambient light and motion. Features Bluetooth configuration, LDR sensor integration, and real-time PWM dimming.',
    problem:
      'Variable ambient light alters inspection visibility and wastes power across workbenches.',
    approach:
      'Programmed Embedded C closed-loop PWM dimming on ESP32 with BLE parameters and calibrated LDR sensing.',
    technologies: ['ESP32', 'Arduino', 'Embedded C', 'IoT'],
    liveUrl: null,
    githubUrl: 'https://github.com/adhy2312/lumina-studio'
  },
  {
    id: 'portfolio-website',
    number: '05',
    status: 'LIVE PLATFORM',
    category: 'fullstack',
    title: 'Portfolio Website & Mini-Adhy',
    tagline: 'Interactive Full-Stack Portfolio & 10-Agent AI Monolith',
    overview:
      'This very portfolio — a full-stack React app featuring the Mini-Adhy AI companion powered by Gemini/Groq/Fastify, real-time Spotify Now Playing integration, and dynamic content managed via Sanity CMS.',
    problem:
      'Standard static portfolios lack real-time observability, multi-provider AI resilience, and interactive architectural depth.',
    approach:
      'Built a React 19 frontend with Sanity CMS, W3C OpenTelemetry tracing, and an isolated Swiss Beta design channel.',
    technologies: ['React 19', 'Sanity CMS', 'Gemini API', 'Spotify API', 'GSAP'],
    liveUrl: 'https://adhy.tech/',
    githubUrl: 'https://github.com/adhy2312/portfolio'
  },
  {
    id: 'figma-design-system',
    number: '06',
    status: 'DESIGN & BRANDING',
    category: 'design',
    title: 'Figma Design',
    tagline: 'Posters · Brand Identity · UI Layouts',
    overview:
      'Visual design work crafted in Figma — spanning event posters, brand identity visuals, color palettes, typography pairing, and clean UI layouts.',
    problem:
      'Campus events, clubs, and digital products need cohesive visual identities and eye-catching posters that communicate clearly at a glance.',
    approach:
      'Designed in Figma through visual ideation, color exploration, typography hierarchy, and iterative layout composition.',
    technologies: ['Figma', 'Branding', 'Posters', 'Coloring', 'Ideating'],
    liveUrl: null,
    githubUrl: null
  },
  {
    id: 'photo-story-series',
    number: '07',
    status: 'VISUAL DIRECTION',
    category: 'photography',
    title: 'Photo Story Series',
    tagline: 'Street, Portrait & Golden-Hour Documentary',
    overview:
      'A curated visual storytelling project capturing human emotion, urban textures, and golden-hour landscapes. Shot and graded in Adobe Lightroom.',
    problem:
      'Institutional and street photography often lacks cohesive tonal grading and narrative sequencing.',
    approach:
      'Directed intentional compositions with fast prime lenses and consistent Lightroom color science.',
    technologies: ['Photography', 'Lightroom', 'Street', 'Documentary'],
    liveUrl: 'https://www.instagram.com/zoomout_frames',
    githubUrl: null
  }
];

const FILTERS = [
  { key: 'all', label: 'ALL' },
  { key: 'fullstack', label: 'FULL-STACK' },
  { key: 'electronics', label: 'ELECTRONICS' },
  { key: 'design', label: 'DESIGN' },
  { key: 'photography', label: 'PHOTOGRAPHY' }
];

export function BetaEngineering({ embedded = false }) {
  const { data: sanityProjects } = useSanityQuery('*[_type == "project"] | order(order asc)');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProject, setSelectedProject] = useState(null);

  const projects = useMemo(() => {
    if (Array.isArray(sanityProjects) && sanityProjects.length > 0) {
      return sanityProjects.map((p, idx) => {
        const cat = (p.category || 'fullstack').toLowerCase();
        const isCreative = cat === 'design' || cat === 'photography';
        const isFigma = /figma/i.test(p.title || '');
        const cleanTags = isFigma
          ? (p.tags || []).filter((t) => !/design system/i.test(t))
          : (p.tags || []);
        const displayTags = isFigma && cleanTags.length === 0
          ? ['Figma', 'Branding', 'Posters', 'Coloring', 'Ideating']
          : cleanTags;

        return {
          id: p._id || `proj-${idx}`,
          number: String(idx + 1).padStart(2, '0'),
          status: (p.category || 'FEATURED').toUpperCase(),
          category: cat,
          title: p.title,
          tagline: displayTags.slice(0, 3).join(' · ') || (isCreative ? 'Visual Design' : 'Engineered System'),
          overview: isFigma && /design system/i.test(p.description || '')
            ? 'Visual design work crafted in Figma — spanning event posters, brand identity visuals, color palettes, typography pairing, and clean UI layouts.'
            : (p.description || ''),
          problem: p.problem || (
            isCreative
              ? 'Events, clubs, and digital products need cohesive visual identities, posters, and clean layouts that communicate clearly.'
              : 'Built to solve a real-world engineering or creative workflow bottleneck.'
          ),
          approach: p.approach || (
            isCreative
              ? `Designed using ${(displayTags.length > 0 ? displayTags : ['Figma', 'Branding', 'Coloring', 'Ideating']).join(', ')} through visual ideation, color exploration, and typography.`
              : `Implemented using ${(displayTags.length > 0 ? displayTags : ['modern engineering tools']).join(', ')}.`
          ),
          technologies: displayTags,
          liveUrl: p.liveLink || null,
          githubUrl: p.githubLink || null
        };
      });
    }
    return DEFAULT_PROJECTS;
  }, [sanityProjects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const body = (
    <>
        {/* Rounded Pill Filter Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            marginBottom: '28px',
            borderBottom: '1px solid var(--beta-surface-border)',
            paddingBottom: '16px'
          }}
        >
          {FILTERS.map((f) => {
            const active = selectedCategory === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setSelectedCategory(f.key)}
                style={{
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.7rem',
                  letterSpacing: '0.1em',
                  padding: '8px 18px',
                  borderRadius: '9999px',
                  cursor: 'pointer',
                  border: active ? '1px solid var(--beta-orange)' : '1px solid var(--beta-surface-border)',
                  background: active ? 'var(--beta-orange)' : 'transparent',
                  color: active ? '#ffffff' : 'var(--beta-text-dim)',
                  transition: 'all var(--beta-duration-fast) var(--beta-ease-out)'
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Infinite GSAP Card Deck */}
        <BetaInfiniteCardDeck
          items={filtered}
          cardWidth="min(380px, 84vw)"
          cardHeight="420px"
          renderCard={(project) => (
            <div
              style={{
                width: '100%',
                height: '100%',
                background: 'var(--beta-surface)',
                border: '1px solid var(--beta-surface-border-strong)',
                borderRadius: '18px',
                padding: 'clamp(20px, 3vw, 26px)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
                overflow: 'hidden',
                boxShadow: '0 20px 48px rgba(0, 0, 0, 0.34)',
                boxSizing: 'border-box'
              }}
            >
              <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '14px',
                    flexShrink: 0
                  }}
                >
                  <span
                    className="beta-mono-label"
                    style={{
                      background: 'rgba(230, 81, 0, 0.12)',
                      color: 'var(--beta-orange)',
                      padding: '4px 10px',
                      borderRadius: '9999px',
                      fontSize: '0.64rem',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {project.number} / {project.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    aria-label={`View ${project.title} details`}
                    style={{
                      background: 'transparent',
                      border: '1px solid var(--beta-surface-border)',
                      borderRadius: '9999px',
                      color: 'var(--beta-text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '32px',
                      height: '32px',
                      flexShrink: 0
                    }}
                  >
                    <FiArrowUpRight size={16} />
                  </button>
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.22rem, 1.8vw, 1.55rem)',
                    fontWeight: 700,
                    margin: '0 0 8px 0',
                    color: 'var(--beta-text)',
                    lineHeight: 1.2,
                    flexShrink: 0
                  }}
                >
                  {project.title}
                </h3>

                <p
                  style={{
                    fontSize: '0.88rem',
                    color: 'var(--beta-text-dim)',
                    lineHeight: 1.58,
                    margin: 0,
                    display: '-webkit-box',
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}
                >
                  {project.overview}
                </p>
              </div>

              <div style={{ flexShrink: 0 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
                  {project.technologies.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      style={{
                        fontFamily: 'var(--font-accent)',
                        fontSize: '0.66rem',
                        padding: '4px 10px',
                        border: '1px solid var(--beta-surface-border)',
                        color: 'var(--beta-text-dim)',
                        borderRadius: '9999px'
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="beta-btn beta-btn--outline"
                    style={{ flex: 1, height: '38px', padding: '0 14px', fontSize: '0.7rem', borderRadius: '10px' }}
                  >
                    PROJECT SPECS [→]
                  </button>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Live Demo"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '38px',
                        height: '38px',
                        border: '1px solid var(--beta-surface-border)',
                        color: 'var(--beta-text)',
                        borderRadius: '10px',
                        textDecoration: 'none',
                        flexShrink: 0
                      }}
                    >
                      <FiExternalLink size={15} />
                    </a>
                  )}

                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub Repository"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '38px',
                        height: '38px',
                        border: '1px solid var(--beta-surface-border)',
                        color: 'var(--beta-text)',
                        borderRadius: '10px',
                        textDecoration: 'none',
                        flexShrink: 0
                      }}
                    >
                      <FiGithub size={15} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        />

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}
    </>
  );

  if (embedded) return body;

  return (
    <section id="works" className="beta-section">
      <div className="beta-container">
        <BetaSectionHeading
          index="04"
          topic="WHAT I'VE BUILT"
          rule={`${projects.length} PROJECTS // NO SHARED TEMPLATE`}
          titleWhite="Featured"
          titleOrange="Projects."
          subtitle="A selection of projects spanning full-stack web applications, embedded hardware prototypes, UI design systems, and creative photography."
        />
        {body}
      </div>
    </section>
  );
}
