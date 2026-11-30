import React, { useState } from 'react';
import { FiArrowUpRight, FiExternalLink, FiGithub } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { ENGINEERING_PROJECTS } from '../data/betaData';
import { ProjectModal } from '../ui/ProjectModal';

export function BetaEngineering() {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <section id="engineering" className="beta-section">
      <div className="beta-container">
        <BetaSectionHeading
          index="02"
          topic="SELECTED ENGINEERING"
          rule="SYSTEMS & HARDWARE"
          titleWhite="Four systems,"
          titleOrange="no shared template."
          subtitle="Every project solves a concrete computational or hardware bottleneck. Engineered from mathematical and architectural first principles."
        />

        {/* Asymmetric Swiss Project Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px',
            marginBottom: 'var(--space-2xl)'
          }}
        >
          {ENGINEERING_PROJECTS.map((project, idx) => (
            <div
              key={project.id}
              style={{
                background: 'var(--beta-surface)',
                border: '1px solid var(--beta-surface-border)',
                borderRadius: '2px',
                padding: 'clamp(24px, 3.5vw, 36px)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all var(--beta-duration-normal) var(--beta-ease-out)',
                position: 'relative'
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
                {/* Project Header Bar */}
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
                    aria-label={`View ${project.title} specifications`}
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

                {/* Project Title */}
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.35rem, 2vw, 1.85rem)',
                    fontWeight: 700,
                    margin: '0 0 8px 0',
                    color: 'var(--beta-text)',
                    lineHeight: 1.2
                  }}
                >
                  {project.title}
                </h3>

                <p
                  style={{
                    fontFamily: 'var(--font-accent)',
                    fontSize: '0.75rem',
                    color: 'var(--beta-neon)',
                    marginBottom: '16px'
                  }}
                >
                  {project.tagline}
                </p>

                {/* Problem Statement excerpt */}
                <p
                  style={{
                    fontSize: '0.92rem',
                    color: 'var(--beta-text-dim)',
                    lineHeight: 1.6,
                    margin: '0 0 20px 0'
                  }}
                >
                  {project.overview}
                </p>
              </div>

              <div>
                {/* Tech Badges */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    marginBottom: '20px',
                    borderTop: '1px solid var(--beta-surface-border)',
                    paddingTop: '16px'
                  }}
                >
                  {project.technologies.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      style={{
                        fontFamily: 'var(--font-accent)',
                        fontSize: '0.68rem',
                        padding: '3px 8px',
                        background: 'var(--beta-surface-raised)',
                        color: 'var(--beta-text-dim)',
                        borderRadius: '2px'
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                  {project.technologies.length > 4 && (
                    <span
                      style={{
                        fontFamily: 'var(--font-accent)',
                        fontSize: '0.68rem',
                        padding: '3px 8px',
                        color: 'var(--beta-text-muted)'
                      }}
                    >
                      +{project.technologies.length - 4} more
                    </span>
                  )}
                </div>

                {/* Bottom Actions */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="beta-btn beta-btn--outline"
                    style={{
                      flex: 1,
                      padding: '8px 14px',
                      fontSize: '0.74rem'
                    }}
                  >
                    SYSTEM SPECS [→]
                  </button>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Live Demo Link"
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
      </div>

      {/* Project Detail Sheet Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </section>
  );
}
