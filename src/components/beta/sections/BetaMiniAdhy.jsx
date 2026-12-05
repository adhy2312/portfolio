import React, { useState, useRef } from 'react';
import { FiShield, FiCornerDownLeft } from 'react-icons/fi';
import { BetaSectionHeading } from '../ui/BetaSectionHeading';
import { identityCompiler } from '../../../core/identity/IdentityCompiler';
import { resolveSpeakerIdentity } from '../../../core/identity/SpeakerIdentity';
import { miniAdhyIntelligence } from '../../../core/ai/MiniAdhyIntelligenceService';
import { portfolioRagIndex } from '../../../core/ai/PortfolioRagAndCache';
import { executeSkillCommand } from '../../../core/MiniAdhySkills';
import { inspectPromptSecurity, sanitizeUserInput } from '../../../core/MiniAdhyAgentTools';

export function BetaMiniAdhy() {
  const [queryInput, setQueryInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hey — I\'m Mini-Adhy, Adhithya Mohan\'s personal AI companion. Ask me about his ECE hardware work (STM32, KiCad, DSP, GNU Radio SDR), full-stack architecture, photography, or campus leadership.'
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const historyRef = useRef([]);

  const handleSend = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const rawPrompt = queryInput.trim();
    if (!rawPrompt || isLoading) return;

    const securityCheck = inspectPromptSecurity(rawPrompt);
    if (!securityCheck.safe) {
      setMessages((prev) => [
        ...prev,
        { role: 'user', text: rawPrompt },
        { role: 'assistant', text: securityCheck.message || 'Security guard intercepted unsafe prompt pattern.' }
      ]);
      setQueryInput('');
      return;
    }

    const prompt = sanitizeUserInput(rawPrompt);
    setMessages((prev) => [...prev, { role: 'user', text: prompt }]);
    setQueryInput('');
    setIsLoading(true);

    const nextHistory = [...historyRef.current, { role: 'user', parts: [{ text: prompt }] }].slice(-16);

    try {
      const speaker = resolveSpeakerIdentity({ isOwner: false, userInput: prompt, history: nextHistory });
      const compiled = identityCompiler.compileInstruction({
        userInput: prompt,
        allowTools: true,
        isOwner: false,
        speakerName: speaker.displayName,
        history: nextHistory
      });
      const ragMatches = portfolioRagIndex.search(prompt, 3);
      const ragBlock = ragMatches.length > 0
        ? `\n\n== RELEVANT PORTFOLIO CONTEXT ==\n${ragMatches.map((d) => `- [${d.type.toUpperCase()}] ${d.text}`).join('\n')}`
        : '';

      const result = await miniAdhyIntelligence.execute({
        userInput: prompt,
        history: nextHistory,
        systemPrompt: `${compiled.systemPrompt}${ragBlock}`,
        activeMode: 'beta',
        speakerName: speaker.displayName,
        skipCache: Boolean(speaker.hasKnownName)
      });

      const rawReply = result?.text || 'Mini-Adhy is temporarily offline. Reach Adhithya directly at adhithyamohan2312@gmail.com.';
      const cmdRegex = /\[CMD:([^:]+):?([^\]]*)\]/g;
      const VISITOR_SAFE_CMDS = new Set(['SCROLL', 'SECTION', 'MODE']);
      let match;
      while ((match = cmdRegex.exec(rawReply)) !== null) {
        const cmdType = match[1].toUpperCase();
        const cmdValue = match[2] || '';
        if (VISITOR_SAFE_CMDS.has(cmdType)) {
          executeSkillCommand(cmdType, cmdValue);
          window.dispatchEvent(new CustomEvent('ai-command', { detail: { type: cmdType, value: cmdValue } }));
        }
      }

      const replyText = rawReply.replace(/\[(?:TOOL|CMD):[^\]]+\]/g, '').trim();
      if (result?.success) {
        historyRef.current = [...nextHistory, { role: 'model', parts: [{ text: replyText }] }].slice(-16);
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: replyText, sourceType: result?.sourceType || 'unavailable' }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `[Offline Fallback]: Network probe timed out. You can inspect Adhithya's GitHub at github.com/adhy2312 or reach out directly.`
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const agentRoster = [
    { name: 'JARVIS', role: 'Operations & Dependencies', model: 'Gemini 2.5 Flash' },
    { name: 'ULTRON', role: 'Architectural Interrogation', model: 'Groq LPU Llama-70B' },
    { name: 'FRIDAY', role: 'Active Cyber Defense', model: 'Qwen-2.5-Coder' },
    { name: 'EDITH', role: 'Threat & Telemetry Audit', model: 'Distributed Fastify' }
  ];

  return (
    <section id="mini-adhy" className="beta-section">
      <div className="beta-container">
        <BetaSectionHeading
          index="05"
          topic="AUTONOMOUS INTELLIGENCE"
          rule="MULTI-AGENT ROUTING // ZERO FABRICATION"
          titleWhite="Mini-Adhy"
          titleOrange="Cognitive Monolith."
          subtitle="A sovereign dual-domain personal intelligence system. Engineered with real-time SSE streaming, rate-limited failover cascades, and zero client-side credential exposure."
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '28px',
            alignItems: 'start'
          }}
        >
          {/* Architecture Card */}
          <div
            style={{
              background: 'var(--beta-surface)',
              border: '1px solid var(--beta-surface-border)',
              borderRadius: '2px',
              padding: 'clamp(24px, 3.5vw, 36px)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <FiShield size={20} color="var(--beta-orange)" />
              <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--beta-text)' }}>
                System Architecture
              </h3>
            </div>

            <p style={{ fontSize: '0.92rem', color: 'var(--beta-text-dim)', lineHeight: 1.65, margin: '0 0 20px 0' }}>
              Unlike generic chatbot wrappers, Mini-Adhy is built upon an observable Fastify TypeScript backend.
              Every request is instrumented with W3C TraceContext headers and routed through an automated failover gateway:
            </p>

            {/* Specialist Agents Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
              {agentRoster.map((agent) => (
                <div
                  key={agent.name}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 14px',
                    background: 'var(--beta-surface-raised)',
                    border: '1px solid var(--beta-surface-border)',
                    borderRadius: '2px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="beta-pulse-dot" />
                    <strong style={{ fontFamily: 'var(--font-accent)', fontSize: '0.8rem', color: 'var(--beta-text)' }}>
                      {agent.name}
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--beta-text-dim)' }}>
                      // {agent.role}
                    </span>
                  </div>
                  <span className="beta-mono-dim" style={{ color: 'var(--beta-neon)' }}>
                    {agent.model}
                  </span>
                </div>
              ))}
            </div>

            <div
              style={{
                fontFamily: 'var(--font-accent)',
                fontSize: '0.74rem',
                color: 'var(--beta-text-muted)',
                borderTop: '1px solid var(--beta-surface-border)',
                paddingTop: '14px',
                display: 'flex',
                justifyContent: 'space-between'
              }}
            >
              <span>INVARIANTS: SERVER-ONLY AUTH</span>
              <span style={{ color: 'var(--beta-neon)' }}>ZERO-LEAK PRIVACY</span>
            </div>
          </div>

          {/* Interactive Live Terminal Console */}
          <div
            style={{
              background: '#0d0f0d',
              border: '1px solid var(--beta-surface-border-strong)',
              borderRadius: '2px',
              overflow: 'hidden',
              boxShadow: '0 20px 48px rgba(0, 0, 0, 0.6)'
            }}
          >
            {/* Terminal Header */}
            <div
              style={{
                background: 'var(--beta-surface)',
                borderBottom: '1px solid var(--beta-surface-border)',
                padding: '12px 18px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                <span
                  style={{
                    fontFamily: 'var(--font-accent)',
                    fontSize: '0.72rem',
                    color: 'var(--beta-text-dim)',
                    marginLeft: '8px'
                  }}
                >
                  mini-adhy@adhy.tech:~/console
                </span>
              </div>
              <span className="beta-mono-dim" style={{ color: 'var(--beta-orange)' }}>
                PROMPT-INJECTION FILTERED
              </span>
            </div>

            {/* Conversation Messages */}
            <div
              style={{
                padding: '20px',
                height: '300px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                fontFamily: 'var(--font-accent)',
                fontSize: '0.82rem',
                lineHeight: 1.6
              }}
            >
              {messages.map((msg, i) => (
                <div
                  key={i}
                  style={{
                    color: msg.role === 'user' ? 'var(--beta-neon)' : 'var(--beta-text)',
                    background: msg.role === 'user' ? 'rgba(196, 255, 0, 0.05)' : 'rgba(255, 255, 255, 0.02)',
                    padding: '10px 14px',
                    borderRadius: '2px',
                    borderLeft: msg.role === 'user' ? '3px solid var(--beta-neon)' : '3px solid var(--beta-orange)'
                  }}
                >
                  <strong style={{ display: 'block', fontSize: '0.7rem', color: 'var(--beta-text-muted)', marginBottom: '4px' }}>
                    {msg.role === 'user' ? 'GUEST_PROMPT' : 'MINI_ADHY // CANONICAL'}
                  </strong>
                  {msg.text}
                </div>
              ))}
              {isLoading && (
                <div style={{ color: 'var(--beta-orange)', fontStyle: 'italic', padding: '6px' }}>
                  Thinking across neural bridge...
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSend}
              style={{
                display: 'flex',
                borderTop: '1px solid var(--beta-surface-border)',
                background: 'var(--beta-surface)'
              }}
            >
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Ask Mini-Adhy about hardware, software, or leadership..."
                disabled={isLoading}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  padding: '14px 18px',
                  color: 'var(--beta-text)',
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.82rem',
                  outline: 'none'
                }}
              />
              <button
                type="submit"
                disabled={isLoading || !queryInput.trim()}
                style={{
                  background: 'var(--beta-orange)',
                  border: 'none',
                  color: '#ffffff',
                  padding: '0 20px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontFamily: 'var(--font-accent)',
                  fontSize: '0.74rem',
                  fontWeight: 700
                }}
              >
                <span>SEND</span>
                <FiCornerDownLeft size={14} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
