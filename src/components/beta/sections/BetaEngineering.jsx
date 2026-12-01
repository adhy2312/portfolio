import React, { useState, useMemo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { FiArrowUpRight, FiExternalLink, FiGithub } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { ProjectModal } from '../ui/ProjectModal';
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
    status: 'UI/UX ARCHITECTURE',
    category: 'design',
    title: 'Figma Design System',
    tagline: 'Modular Component Library & Typography Scale',
    overview:
      'A comprehensive UI kit and design system built in Figma — includes component library, color palette, typography scale, spacing grid, and interactive prototypes.',
    problem:
      'Inconsistent spacing, ad-hoc colors, and unstandardized components slow down multi-team product delivery.',
    approach:
      'Established atomic design tokens, responsive grids, and interactive component variants in Figma.',
    technologies: ['Figma', 'UI/UX', 'Prototyping', 'Design System'],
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
  const gridRef = useRef(null);

  useEffect(() => {
    if (!gridRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.beta-project-card',
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.38, stagger: 0.045, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }, gridRef);
    return () => ctx.revert();
  }, [selectedCategory]);

  const projects = useMemo(() => {
    if (Array.isArray(sanityProjects) && sanityProjects.length > 0) {
      return sanityProjects.map((p, idx) => ({
        id: p._id || `proj-${idx}`,
        number: String(idx + 1).padStart(2, '0'),
        status: (p.category || 'FEATURED').toUpperCase(),
        category: (p.category || 'fullstack').toLowerCase(),
        title: p.title,
        tagline: (p.tags || []).slice(0, 3).join(' · ') || 'Engineered System',
        overview: p.description || '',
        problem: p.problem || 'Built to solve a real-world engineering or creative workflow bottleneck.',
        approach: p.approach || `Implemented using ${(p.tags || ['modern engineering tools']).join(', ')}.`,
        technologies: p.tags || [],
        liveUrl: p.liveLink || null,
        githubUrl: p.githubLink || null
      }));
    }
    return DEFAULT_PROJECTS;
  }, [sanityProjects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const body = (
    <>
        {/* Swiss Filter Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            marginBottom: 'var(--space-xl)',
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
                  fontSize: '0.72rem',
                  letterSpacing: '0.1em',
                  padding: '8px 16px',
                  borderRadius: '2px',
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

        {/* Project Grid */}
        <div
          ref={gridRef}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '24px'
          }}
        >
          {filtered.map((project) => (
            <div
              key={project.id}
              className="beta-project-card"
              style={{
                background: 'var(--beta-surface)',
                border: '1px solid var(--beta-surface-border)',
                borderRadius: '2px',
                padding: 'clamp(22px, 3vw, 32px)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all var(--beta-duration-normal) var(--beta-ease-out)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--beta-orange)';
                e.currentTarget.style.transform = 'translateY(-3px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--beta-surface-border)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px'
                  }}
                >
                  <span
                    className="beta-mono-label"
                    style={{
                      background: 'rgba(230, 81, 0, 0.1)',
                      color: 'var(--beta-orange)',
                      padding: '3px 8px',
                      borderRadius: '2px'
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
                      border: 'none',
                      color: 'var(--beta-text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      padding: '4px'
                    }}
                  >
                    <FiArrowUpRight size={18} />
                  </button>
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.3rem, 1.9vw, 1.75rem)',
                    fontWeight: 700,
                    margin: '0 0 8px 0',
                    color: 'var(--beta-text)',
                    lineHeight: 1.2
                  }}
                >
                  {project.title}
                </h3>

                <p style={{ fontSize: '0.92rem', color: 'var(--beta-text-dim)', lineHeight: 1.65, margin: '0 0 20px 0' }}>
                  {project.overview}
                </p>
              </div>

              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '18px' }}>
                  {project.technologies.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      style={{
                        fontFamily: 'var(--font-accent)',
                        fontSize: '0.68rem',
                        padding: '3px 8px',
                        border: '1px solid var(--beta-surface-border)',
                        color: 'var(--beta-text-dim)',
                        borderRadius: '2px'
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="beta-btn beta-btn--outline"
                    style={{ flex: 1, padding: '8px 14px', fontSize: '0.72rem' }}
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
                        width: '36px',
                        height: '36px',
                        border: '1px solid var(--beta-surface-border)',
                        color: 'var(--beta-text)',
                        borderRadius: '2px',
                        textDecoration: 'none'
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
                        width: '36px',
                        height: '36px',
                        border: '1px solid var(--beta-surface-border)',
                        color: 'var(--beta-text)',
                        borderRadius: '2px',
                        textDecoration: 'none'
                      }}
                    >
                      <FiGithub size={15} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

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
