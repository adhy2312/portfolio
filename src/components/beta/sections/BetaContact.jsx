import React, { useState } from 'react';
import emailjs from 'emailjs-com';
import { FiLinkedin, FiGithub, FiInstagram, FiCopy, FiCheck, FiSend, FiCheckCircle } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { CREATOR_PROFILE } from '../data/betaData';

export function BetaContact({ embedded = false }) {
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(CREATOR_PROFILE.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMsg('Please complete all required fields.');
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const templateParams = {
        from_name: formData.name,
        user_name: formData.name,
        reply_to: formData.email,
        user_email: formData.email,
        subject: `Beta Portfolio Inquiry from ${formData.name}`,
        message: `Sender Details:\nName: ${formData.name}\nEmail: ${formData.email}\n\nOriginal Message:\n${formData.message}`
      };

      await emailjs.send(
        'service_25wh03l',
        'template_hdpyibu',
        templateParams,
        'dcGuY9_4lV1xSr5zN'
      );
      setSubmitted(true);
    } catch {
      window.location.href = `mailto:${CREATOR_PROFILE.email}?subject=Project Inquiry from ${encodeURIComponent(formData.name)}&body=${encodeURIComponent(formData.message)}`;
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const body = (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
        gap: 'var(--space-2xl)',
        alignItems: 'start'
      }}
    >
          {/* Direct Coordinates */}
          <div>
            <span className="beta-mono-dim" style={{ textTransform: 'uppercase' }}>
              DIRECT CHANNELS
            </span>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.6rem, 2.5vw, 2.4rem)',
                fontWeight: 700,
                color: 'var(--beta-text)',
                margin: '12px 0 24px 0'
              }}
            >
              Direct contact, zero intermediaries.
            </h3>

            {/* Email Copier Card */}
            <div
              style={{
                background: 'var(--beta-surface)',
                border: '1px solid var(--beta-surface-border)',
                borderRadius: '2px',
                padding: '20px',
                marginBottom: '24px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span className="beta-mono-dim">OFFICIAL VERIFIED EMAIL</span>
                  <div
                    style={{
                      fontFamily: 'var(--font-accent)',
                      fontSize: '1rem',
                      color: 'var(--beta-orange)',
                      marginTop: '4px',
                      wordBreak: 'break-all'
                    }}
                  >
                    {CREATOR_PROFILE.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="beta-btn beta-btn--outline"
                  style={{ padding: '8px 14px', fontSize: '0.74rem' }}
                >
                  {copied ? (
                    <>
                      <FiCheck size={14} color="var(--beta-neon)" />
                      <span>COPIED</span>
                    </>
                  ) : (
                    <>
                      <FiCopy size={14} />
                      <span>COPY</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Professional Socials */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <a
                href={CREATOR_PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="beta-btn beta-btn--outline"
                style={{ fontSize: '0.76rem' }}
              >
                <FiLinkedin size={14} />
                <span>LINKEDIN [↗]</span>
              </a>
              <a
                href={CREATOR_PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="beta-btn beta-btn--outline"
                style={{ fontSize: '0.76rem' }}
              >
                <FiGithub size={14} />
                <span>GITHUB [↗]</span>
              </a>
              <a
                href={CREATOR_PROFILE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="beta-btn beta-btn--outline"
                style={{ fontSize: '0.76rem' }}
              >
                <FiInstagram size={14} />
                <span>INSTAGRAM [↗]</span>
              </a>
            </div>
          </div>

          {/* Interactive Inquiry Form */}
          <div
            style={{
              background: 'var(--beta-surface)',
              border: '1px solid var(--beta-surface-border)',
              borderRadius: '2px',
              padding: 'clamp(24px, 4vw, 40px)'
            }}
          >
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                <FiCheckCircle size={48} color="var(--beta-neon)" />
                <h3 style={{ margin: '16px 0 8px 0', fontSize: '1.4rem', color: 'var(--beta-text)' }}>
                  Message Received.
                </h3>
                <p style={{ color: 'var(--beta-text-dim)', fontSize: '0.92rem' }}>
                  Thank you for reaching out. Adhithya will review your message promptly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="beta-btn beta-btn--outline"
                  style={{ marginTop: '16px' }}
                >
                  SEND ANOTHER MESSAGE
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '18px' }}>
                  <label
                    htmlFor="beta-contact-name"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-accent)',
                      fontSize: '0.72rem',
                      color: 'var(--beta-text-muted)',
                      textTransform: 'uppercase',
                      marginBottom: '8px'
                    }}
                  >
                    Your Name *
                  </label>
                  <input
                    id="beta-contact-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{
                      width: '100%',
                      background: 'var(--beta-surface-raised)',
                      border: '1px solid var(--beta-surface-border)',
                      borderRadius: '2px',
                      padding: '12px 14px',
                      color: 'var(--beta-text)',
                      fontFamily: 'var(--font-body)',
                      fontSize: '0.92rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <label
                    htmlFor="beta-contact-email"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-accent)',
                      fontSize: '0.72rem',
                      color: 'var(--beta-text-muted)',
                      textTransform: 'uppercase',
                      marginBottom: '8px'
                    }}
                  >
                    Your Email Address *
                  </label>
                  <input
                    id="beta-contact-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    style={{
                      width: '100%',
                      background: 'var(--beta-surface-raised)',
                      border: '1px solid var(--beta-surface-border)',
                      borderRadius: '2px',
                      padding: '12px 14px',
                      color: 'var(--beta-text)',
                      fontFamily: 'var(--font-body)',
                      fontSize: '0.92rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label
                    htmlFor="beta-contact-message"
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-accent)',
                      fontSize: '0.72rem',
                      color: 'var(--beta-text-muted)',
                      textTransform: 'uppercase',
                      marginBottom: '8px'
                    }}
                  >
                    Project Details / Inquiry *
                  </label>
                  <textarea
                    id="beta-contact-message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe your technical inquiry, project scope, or opportunity..."
                    style={{
                      width: '100%',
                      background: 'var(--beta-surface-raised)',
                      border: '1px solid var(--beta-surface-border)',
                      borderRadius: '2px',
                      padding: '12px 14px',
                      color: 'var(--beta-text)',
                      fontFamily: 'var(--font-body)',
                      fontSize: '0.92rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                      resize: 'vertical'
                    }}
                  />
                </div>

                {errorMsg && (
                  <div role="alert" style={{ color: '#ef4444', fontSize: '0.8rem', marginBottom: '14px' }}>
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="beta-btn beta-btn--primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <FiSend size={14} />
                  <span>{isSubmitting ? 'DISPATCHING...' : 'DISPATCH INQUIRY'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
  );

  if (embedded) return body;

  return (
    <section id="contact" className="beta-section">
      <div className="beta-container">
        <BetaSectionHeading
          index="07"
          topic="INITIATE CONVERSATION"
          rule="ENGINEERING &amp; CREATIVE COLLABORATION"
          titleWhite="Let's build something"
          titleOrange="distinctive."
          subtitle="Open for engineering roles, research opportunities (ISRO/VSSC), technical advisory, and creative collaborations."
        />
        {body}
      </div>
    </section>
  );
}
