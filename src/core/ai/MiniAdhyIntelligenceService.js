/**
 * ════════════════════════════════════════════════════════════════════════
 *  MINI-ADHY CANONICAL INTELLIGENCE SERVICE
 * ════════════════════════════════════════════════════════════════════════
 * Single authoritative execution pipeline shared by Floating Mini-Adhy
 * and BetaMiniAdhy:
 *   1. Intent & Complexity Classification (task-based, not length-only)
 *   2. Dynamic Token Budget Allocation (conservative ~4 chars/token est.)
 *   3. History Normalization & Continuity Trimming
 *   4. Scoped Cache Check (never caches emotional/owner/threaded turns)
 *   5. Provider Cascade: Gemini (Primary) -> Groq -> HuggingFace -> Local
 *   6. Explicit Response Metadata & Observability
 */

import { queryGroqLpu, GROQ_MODELS } from './GroqLpuBridge';
import { queryHuggingFace } from './HuggingFaceBridge';
import { responseLRUCache, portfolioRagIndex } from './PortfolioRagAndCache';
import { backendClient } from '../../api/backendClient';

export const PROMPT_POLICY_VERSION = '2.2.0';
export const CONTRACT_VERSION = '2026.12';

/**
 * Conservative token estimator (~4 chars per token for English/code).
 * Limitation: approximates subword tokenization without bundling a heavy tokenizer.
 */
export function estimateTokens(text = '') {
  if (!text) return 0;
  return Math.ceil(String(text).length / 4);
}

/**
 * Classify user intent and reasoning requirements based on semantics.
 */
export function classifyConversationTask(input = '', history = []) {
  const text = String(input || '').trim();
  const lower = text.toLowerCase();
  const isFollowUp = Array.isArray(history) && history.length > 2;

  if (/\b(roast|mess with|useless|dumb|stupid|fake|trash|mid|overrated|clown|shut up|loser|idiot|moron|pathetic|suck|worst|fuck|shit|bitch|asshole|bs)\b/i.test(lower)) {
    return {
      category: 'banter_defense',
      temperature: 0.85,
      maxPromptChars: 3400,
      maxHistoryTokens: 1400,
      maxOutputTokens: 900,
      allowCache: false,
      reason: 'High-intelligence witty clapback & anger response'
    };
  }

  if (/\b(stressed|tired|anxious|overwhelmed|sad|frustrated|burnt out|burnout|lonely|worried|exhausted|upset)\b/i.test(lower)) {
    return {
      category: 'emotional',
      temperature: 0.78,
      maxPromptChars: 3200,
      maxHistoryTokens: 1500,
      maxOutputTokens: 750,
      allowCache: false,
      reason: 'Emotional awareness & continuity prioritized'
    };
  }

  if (/\b(architect|architecture|system design|tradeoff|trade-off|debug|failing|failure|latency|bottleneck|refactor|security|audit|pipeline|distributed|stm32|kicad|pcb|dsp|sdr|simulink|matlab|fastify|supabase|websocket|oauth|token)\b/i.test(lower)) {
    return {
      category: 'technical',
      temperature: 0.62,
      maxPromptChars: 5200,
      maxHistoryTokens: 1800,
      maxOutputTokens: 1400,
      allowCache: false,
      reason: 'Deep technical reasoning & full context required'
    };
  }

  if (/^(hi|hello|hey|yo|hola|namaste|sup|how are you|what'?s up|thanks|thank you|ok|okay|bye)\b/i.test(lower) && text.length < 40) {
    return {
      category: 'casual',
      temperature: 0.76,
      maxPromptChars: 1600,
      maxHistoryTokens: 600,
      maxOutputTokens: 380,
      allowCache: !isFollowUp,
      reason: 'Low-token warm conversational turn'
    };
  }

  return {
    category: isFollowUp ? 'contextual' : 'factual',
    temperature: 0.7,
    maxPromptChars: 3600,
    maxHistoryTokens: 1300,
    maxOutputTokens: 850,
    allowCache: !isFollowUp,
    reason: isFollowUp ? 'Multi-turn follow-up context preserved' : 'Standard portfolio inquiry'
  };
}

/**
 * Trim Gemini-format history to fit within token budget while keeping recent turns intact
 * and compacting older turns to preserve continuity at minimal token cost.
 */
export function trimHistoryToBudget(history = [], maxHistoryTokens = 1400) {
  if (!Array.isArray(history) || history.length === 0) return [];

  const clean = [];
  for (const turn of history) {
    const text = turn?.parts?.[0]?.text;
    if (!text || typeof text !== 'string' || !text.trim()) continue;
    const role = turn.role === 'model' ? 'model' : 'user';
    const prev = clean[clean.length - 1];
    if (prev && prev.role === role && prev.parts[0].text === text) continue;
    clean.push({ role, parts: [{ text: text.trim() }] });
  }

  const kept = [];
  let used = 0;
  for (let i = clean.length - 1; i >= 0; i--) {
    const isRecent = clean.length - 1 - i < 4;
    const rawText = clean[i].parts[0].text;
    const text = isRecent || rawText.length <= 160 ? rawText : `${rawText.slice(0, 150).trim()}…`;
    const cost = estimateTokens(text) + 6;
    if (kept.length >= 2 && used + cost > maxHistoryTokens) break;
    kept.unshift({ role: clean[i].role, parts: [{ text }] });
    used += cost;
    if (kept.length >= 12) break;
  }

  // Ensure Gemini history starts with a user turn when non-empty
  while (kept.length > 1 && kept[0].role !== 'user') {
    kept.shift();
  }
  return kept;
}

function makeScopedCacheKey({ query, mode, voiceLang, taskCategory, isFreshTurn, ownerActive = false, corpusVersion = 0 }) {
  const scope = `${ownerActive ? 'owner' : 'visitor'}:${mode || 'beta'}:${voiceLang || 'en-IN'}:${taskCategory}:${isFreshTurn ? 'fresh' : 'thread'}:c${corpusVersion}:v${PROMPT_POLICY_VERSION}`;
  return responseLRUCache.makeKey(query, scope);
}

/**
 * Deterministic 0-call resolver for exact section navigation commands
 */
function tryDeterministicNavigation(input = '') {
  const clean = String(input || '').trim().toLowerCase();
  const navMatch = clean.match(/^(?:please\s+)?(?:go\s+to|jump\s+to|scroll\s+to|navigate\s+to|open|show\s+me)\s+(?:the\s+)?(about|skills?|experience|works?|projects?|process|timeline|photography|creative|recognition|achievements?|testimonials?|contact)(?:\s+section)?[.!?]*$/i);
  if (!navMatch) return null;
  const raw = navMatch[1].toLowerCase().replace(/s$/, '');
  const map = {
    skill: 'skills',
    work: 'works',
    project: 'works',
    photography: 'creative',
    achievement: 'recognition',
    testimonial: 'recognition'
  };
  const target = map[raw] || raw;
  return {
    target,
    text: `Jumping straight to **${target.toUpperCase()}**. [CMD:SCROLL:${target}]`
  };
}

export class MiniAdhyIntelligenceService {
  constructor() {
    this.recentTelemetry = [];
    this._providerHealth = new Map();
    this._circuitCooldownMs = 25000;
    this._telemetrySink = null;
  }

  setTelemetrySink(fn) {
    this._telemetrySink = typeof fn === 'function' ? fn : null;
  }

  _isCircuitOpen(provider) {
    const state = this._providerHealth.get(provider);
    if (!state) return false;
    if (state.openUntil && Date.now() < state.openUntil) return true;
    if (state.openUntil && Date.now() >= state.openUntil) {
      this._providerHealth.set(provider, { failures: 0, openUntil: 0 });
    }
    return false;
  }

  _recordProviderSuccess(provider) {
    this._providerHealth.set(provider, { failures: 0, openUntil: 0 });
  }

  _recordProviderFailure(provider) {
    const prev = this._providerHealth.get(provider) || { failures: 0, openUntil: 0 };
    const failures = prev.failures + 1;
    // Open 60s circuit only after 3 consecutive non-rate-limit failures so Gemini free tier isn't prematurely bypassed
    const openUntil = failures >= 3 ? Date.now() + this._circuitCooldownMs : 0;
    this._providerHealth.set(provider, { failures, openUntil });
  }

  recordTelemetry(entry) {
    this.recentTelemetry.unshift(entry);
    if (this.recentTelemetry.length > 30) {
      this.recentTelemetry.length = 30;
    }
    if (this._telemetrySink) {
      try {
        this._telemetrySink({
          requestId: `ma_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: Date.now(),
          provider: entry.provider,
          model: entry.model,
          taskCategory: entry.taskCategory,
          latencyMs: entry.latencyMs,
          fallbackUsed: Boolean(entry.fallbackUsed),
          cacheHit: Boolean(entry.cacheHit),
          success: Boolean(entry.success)
        });
      } catch {}
    }
  }

  /**
   * Unified request execution across Gemini -> Groq -> HuggingFace.
   * Returns { success, text, provider, model, fallbackUsed, fallbackReason, latencyMs, cacheHit, usage }.
   */
  async execute({
    userInput = '',
    history = [],
    systemPrompt = '',
    activeMode = 'beta',
    voiceLang = 'en-IN',
    maxTokensOverride = null,
    summonedAgents = [],
    ownerActive = false,
    skipCache = false,
    speakerName = null,
    activeSection = null,
    offlineFallbackBuilder = null
  } = {}) {
    const startMs = Date.now();
    const task = classifyConversationTask(userInput, history);
    const maxOutputTokens = Math.min(2000, Math.max(350, maxTokensOverride || task.maxOutputTokens));
    const trimmedHistory = trimHistoryToBudget(history, task.maxHistoryTokens || 1300);

    // 0. Deterministic exact navigation fast-path (0 model calls)
    const navFast = tryDeterministicNavigation(userInput);
    if (navFast && !ownerActive) {
      const meta = {
        success: true,
        contractVersion: CONTRACT_VERSION,
        text: navFast.text,
        provider: 'local-router',
        model: 'deterministic-navigation',
        sourceType: 'deterministic_navigation',
        fallbackUsed: false,
        fallbackReason: null,
        cacheHit: false,
        latencyMs: Date.now() - startMs,
        taskCategory: 'navigation',
        usage: { inputTokensEst: 0, outputTokensEst: estimateTokens(navFast.text), estimated: true }
      };
      this.recordTelemetry(meta);
      return meta;
    }

    // Preserve BOTH core identity (head) and appended live context / RAG / overrides (tail)
    const rawPrompt = String(systemPrompt || '');
    const maxChars = Math.max(5600, task.maxPromptChars || 5600);
    let boundedPrompt = rawPrompt;
    if (rawPrompt.length > maxChars) {
      const headLen = Math.floor(maxChars * 0.55);
      const tailLen = maxChars - headLen - 12;
      boundedPrompt = `${rawPrompt.slice(0, headLen)}\n…\n${rawPrompt.slice(-tailLen)}`;
    }
    const inputTokensEst =
      estimateTokens(boundedPrompt) +
      trimmedHistory.reduce((acc, t) => acc + estimateTokens(t.parts[0].text), 0);

    const canUseCache =
      !skipCache &&
      task.allowCache &&
      !ownerActive &&
      (!summonedAgents || summonedAgents.length === 0) &&
      trimmedHistory.length <= 1;

    const cacheKey = makeScopedCacheKey({
      query: userInput,
      mode: activeMode,
      voiceLang,
      taskCategory: task.category,
      isFreshTurn: trimmedHistory.length <= 1,
      ownerActive,
      corpusVersion: portfolioRagIndex.getCorpusVersion()
    });

    if (canUseCache) {
      const cached = responseLRUCache.get(cacheKey);
      if (cached) {
        const meta = {
          success: true,
          text: cached,
          provider: 'cache',
          model: 'lru-session-cache',
          sourceType: 'cached_output',
          fallbackUsed: false,
          fallbackReason: null,
          cacheHit: true,
          latencyMs: Date.now() - startMs,
          taskCategory: task.category,
          usage: { inputTokensEst: 0, outputTokensEst: estimateTokens(cached), estimated: true }
        };
        this.recordTelemetry(meta);
        return meta;
      }
    }

    let lastFailureReason = null;
    let budgetBlocked = false;

    // ── TIER 0: Fastify Backend (when REACT_APP_BACKEND_URL is explicitly configured & reachable) ──
    const configuredBackendUrl =
      typeof process !== 'undefined' && process.env ? process.env.REACT_APP_BACKEND_URL : '';
    const isLocalBackendUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(configuredBackendUrl || '');
    const isLocalBrowser =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const hasConfiguredBackend =
      Boolean(configuredBackendUrl) && (!isLocalBackendUrl || isLocalBrowser) && !this._isCircuitOpen('backend');

    if (hasConfiguredBackend && !ownerActive && (!summonedAgents || summonedAgents.length === 0)) {
      try {
        const backendRes = await backendClient.queryPublicChat({
          message: userInput,
          language: (voiceLang || 'en').split('-')[0],
          history: trimmedHistory
        });
        if (backendRes?.success && backendRes.reply && !backendRes.degraded) {
          this._recordProviderSuccess('backend');
          if (canUseCache) responseLRUCache.set(cacheKey, backendRes.reply);
          const meta = {
            success: true,
            text: backendRes.reply,
            provider: 'fastify-backend',
            model: 'fastify-orchestrator',
            sourceType: 'real_inference',
            fallbackUsed: false,
            fallbackReason: null,
            cacheHit: false,
            latencyMs: Date.now() - startMs,
            taskCategory: task.category,
            usage: {
              inputTokensEst,
              outputTokensEst: estimateTokens(backendRes.reply),
              estimated: true
            }
          };
          this.recordTelemetry(meta);
          return meta;
        }
        this._recordProviderFailure('backend');
        lastFailureReason = backendRes?.reason || 'BACKEND_UNAVAILABLE';
      } catch {
        this._recordProviderFailure('backend');
        lastFailureReason = 'BACKEND_ERROR';
      }
    }

    // ── TIER 1: Unified Backend Gateway (/api/gemini with server-side Gemini -> Groq -> HF fallback) ──
    if (!this._isCircuitOpen('gemini')) {
      try {
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 15000) : null;
        try {
          const res = await fetch('/api/gemini', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller ? controller.signal : undefined,
            body: JSON.stringify({
              agent: 'MINI_ADHY',
              model: 'gemini-2.5-flash',
              speakerName: speakerName || undefined,
              activeSection: activeSection || undefined,
              voiceLang: voiceLang || 'en-IN',
              system_instruction: { parts: [{ text: boundedPrompt }] },
              contents: trimmedHistory.length > 0 ? trimmedHistory : [{ role: 'user', parts: [{ text: userInput }] }],
              generationConfig: {
                temperature: task.temperature,
                maxOutputTokens
              }
            })
          });

          if (res && res.ok) {
            const contentType = res.headers.get('content-type') || '';
            if (contentType.includes('application/json')) {
              const data = await res.json();
              const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text && text.trim()) {
                this._recordProviderSuccess('gemini');
                if (canUseCache) responseLRUCache.set(cacheKey, text);
                const meta = {
                  success: true,
                  contractVersion: CONTRACT_VERSION,
                  text,
                  provider: data._provider || 'gemini',
                  model: data._activeModel || 'gemini-2.5-flash',
                  sourceType: 'real_inference',
                  fallbackUsed: Boolean(data._fallbackUsed),
                  fallbackReason: data._fallbackReason || null,
                  cacheHit: false,
                  latencyMs: Date.now() - startMs,
                  taskCategory: task.category,
                  usage: {
                    inputTokensEst,
                    outputTokensEst: estimateTokens(text),
                    estimated: true
                  }
                };
                this.recordTelemetry(meta);
                return meta;
              }
            }
            this._recordProviderFailure('gemini');
            lastFailureReason = 'GATEWAY_EMPTY_RESPONSE';
          } else {
            const status = res ? res.status : 0;
            const errJson = await res.clone().json().catch(() => ({}));
            // Preserve distributed fail-closed invariant when gateway budget store or shared rate limiter rejects
            const isSharedBudgetLimit =
              errJson.error === 'CLOUD_BUDGET_STORE_UNAVAILABLE' ||
              errJson.error === 'GLOBAL_RATE_LIMITER_OUTAGE_FAIL_CLOSED' ||
              (status === 429 && (errJson.retryAfterSeconds !== undefined || Boolean(errJson.storage) || Boolean(errJson.budgetExceeded)));
            if (isSharedBudgetLimit) {
              budgetBlocked = true;
            }
            if (status !== 429) {
              this._recordProviderFailure('gemini');
            }
            lastFailureReason = `GATEWAY_HTTP_${status || 'ERR'}`;
          }
        } finally {
          if (timer) clearTimeout(timer);
        }
      } catch (err) {
        this._recordProviderFailure('gemini');
        lastFailureReason = err?.name === 'AbortError' ? 'GATEWAY_TIMEOUT' : 'GATEWAY_NETWORK_ERROR';
      }
    } else {
      lastFailureReason = 'GEMINI_CIRCUIT_OPEN';
    }

    const buildFailoverPrompt = (providerName) =>
      `${boundedPrompt}\n\n[FAILOVER CONTEXT]: Primary Gemini failed (${lastFailureReason || 'UNAVAILABLE'}). You are now running on ${providerName}. Maintain Mini-Adhy's exact personality, wit, jokes, anger/banter defense, and full conversation memory without breaking character.`;

    // ── TIER 2: Groq LPU Fallback (always try unless shared budget blocked cloud inference) ──
    if (!budgetBlocked) {
    try {
      const groqModel = task.category === 'casual' ? GROQ_MODELS.FAST : GROQ_MODELS.PRIMARY;
      const groqRes = await queryGroqLpu(
        'MINI_ADHY',
        userInput,
        {},
        {
          activePrompt: buildFailoverPrompt('Groq LPU'),
          history: trimmedHistory,
          model: groqModel,
          temperature: task.temperature,
          max_tokens: maxOutputTokens,
          speakerName: speakerName || undefined,
          activeSection: activeSection || undefined,
          voiceLang: voiceLang || 'en-IN',
          fallbackReason: lastFailureReason || 'GEMINI_UNAVAILABLE'
        }
      );

      if (
        groqRes &&
        groqRes.response &&
        !groqRes.fallbackMode &&
        !groqRes.response.includes('GROQ LPU]: Real-time neural inference verified')
      ) {
        if (canUseCache) responseLRUCache.set(cacheKey, groqRes.response);
        const meta = {
          success: true,
          text: groqRes.response,
          provider: 'groq',
          model: groqRes.model || groqModel,
          sourceType: 'real_inference',
          fallbackUsed: true,
          fallbackReason: lastFailureReason,
          cacheHit: false,
          latencyMs: Date.now() - startMs,
          taskCategory: task.category,
          usage: {
            inputTokensEst,
            outputTokensEst: estimateTokens(groqRes.response),
            estimated: true
          }
        };
        this.recordTelemetry(meta);
        return meta;
      }
      lastFailureReason = `${lastFailureReason || 'GEMINI_FAIL'} -> GROQ_UNAVAILABLE`;
    } catch {
      lastFailureReason = `${lastFailureReason || 'GEMINI_FAIL'} -> GROQ_ERROR`;
    }
    }

    // ── TIER 3: Hugging Face Serverless Fallback ──
    if (!budgetBlocked) {
    try {
      const hfAgent = ownerActive ? (summonedAgents?.[0] || 'MINI_ADHY') : 'MINI_ADHY';
      const hfRes = await queryHuggingFace(hfAgent, userInput, {
        systemPrompt: buildFailoverPrompt('HuggingFace Router'),
        history: trimmedHistory,
        maxTokens: Math.min(maxOutputTokens, 1200),
        speakerName: speakerName || undefined,
        activeSection: activeSection || undefined,
        voiceLang: voiceLang || 'en-IN',
        fallbackReason: lastFailureReason || 'GEMINI_GROQ_UNAVAILABLE'
      });
      if (
        hfRes &&
        hfRes.success &&
        hfRes.text &&
        !hfRes.fallbackMode &&
        !hfRes.isFallback &&
        !hfRes.text.includes('[Hugging Face Provider Notice]') &&
        !hfRes.text.includes('Falling back to local heuristic response')
      ) {
        if (canUseCache) responseLRUCache.set(cacheKey, hfRes.text);
        const meta = {
          success: true,
          text: hfRes.text,
          provider: 'huggingface',
          model: hfRes.model || 'hf-serverless',
          sourceType: 'real_inference',
          fallbackUsed: true,
          fallbackReason: lastFailureReason,
          cacheHit: false,
          latencyMs: Date.now() - startMs,
          taskCategory: task.category,
          usage: {
            inputTokensEst,
            outputTokensEst: estimateTokens(hfRes.text),
            estimated: true
          }
        };
        this.recordTelemetry(meta);
        return meta;
      }
      lastFailureReason = `${lastFailureReason} -> HF_UNAVAILABLE`;
    } catch {
      lastFailureReason = `${lastFailureReason} -> HF_ERROR`;
    }
    }

    // ── TIER 3.5: OpenRouter Failover Gateway (includes Hermes-3 / Llama-3.3 / Gemini) ──
    if (!budgetBlocked) {
      try {
        const orCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const orTimer = orCtrl ? setTimeout(() => orCtrl.abort(), 11000) : null;
        try {
          const orMessages = trimmedHistory.map((t) => ({
            role: t.role === 'model' ? 'assistant' : 'user',
            content: t.parts?.[0]?.text || ''
          })).filter((m) => m.content);
          const orRes = await fetch('/api/openrouter', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: orCtrl ? orCtrl.signal : undefined,
            body: JSON.stringify({
              agent: ownerActive ? (summonedAgents?.[0] || 'MINI_ADHY') : 'MINI_ADHY',
              model: 'openrouter/auto',
              speakerName: speakerName || undefined,
              activeSection: activeSection || undefined,
              voiceLang: voiceLang || 'en-IN',
              fallbackReason: lastFailureReason || 'GEMINI_GROQ_HF_UNAVAILABLE',
              systemPrompt: buildFailoverPrompt('OpenRouter'),
              messages: orMessages.length > 0 ? orMessages : [{ role: 'user', content: userInput }],
              prompt: userInput,
              temperature: task.temperature,
              max_tokens: Math.min(maxOutputTokens, 1200)
            })
          });
          if (orRes && orRes.ok && (orRes.headers.get('content-type') || '').includes('application/json')) {
            const orData = await orRes.json();
            const orText = orData?.text || orData?.response || orData?.choices?.[0]?.message?.content;
            if (orText && orText.trim()) {
              if (canUseCache) responseLRUCache.set(cacheKey, orText);
              const meta = {
                success: true,
                text: orText,
                provider: 'openrouter',
                model: orData._activeModel || 'openrouter/auto',
                sourceType: 'real_inference',
                fallbackUsed: true,
                fallbackReason: lastFailureReason,
                cacheHit: false,
                latencyMs: Date.now() - startMs,
                taskCategory: task.category,
                usage: {
                  inputTokensEst,
                  outputTokensEst: estimateTokens(orText),
                  estimated: true
                }
              };
              this.recordTelemetry(meta);
              return meta;
            }
          }
          lastFailureReason = `${lastFailureReason} -> OPENROUTER_UNAVAILABLE`;
        } finally {
          if (orTimer) clearTimeout(orTimer);
        }
      } catch {
        lastFailureReason = `${lastFailureReason} -> OPENROUTER_ERROR`;
      }
    }

    // ── TIER 4: Deterministic Offline Fallback (Explicitly Marked) ──
    if (typeof console !== 'undefined' && lastFailureReason) {
      console.warn('[MiniAdhy] Falling back to local brain. Reason:', lastFailureReason);
    }
    const hasOfflineBuilder = typeof offlineFallbackBuilder === 'function';
    const offlineText = hasOfflineBuilder
      ? offlineFallbackBuilder(userInput, lastFailureReason)
      : "I'm currently in offline standby because cloud AI providers are unreachable, though I can still help you navigate Adhithya's projects, ECE work, or contact details.";

    const meta = {
      success: false,
      text: offlineText,
      provider: 'local',
      model: 'deterministic-offline',
      sourceType: hasOfflineBuilder ? 'local_heuristic' : 'unavailable',
      fallbackUsed: true,
      fallbackReason: lastFailureReason || 'ALL_CLOUD_PROVIDERS_EXHAUSTED',
      cacheHit: false,
      latencyMs: Date.now() - startMs,
      taskCategory: task.category,
      usage: { inputTokensEst: 0, outputTokensEst: estimateTokens(offlineText), estimated: true }
    };
    this.recordTelemetry(meta);
    return meta;
  }
}

export const miniAdhyIntelligence = new MiniAdhyIntelligenceService();
export default miniAdhyIntelligence;
