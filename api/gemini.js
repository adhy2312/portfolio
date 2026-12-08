import {
  checkSharedBudget,
  getClientIp,
  verifyOwnerRequest,
  attachDisconnectAbort,
  buildTrustedServerSystemPrompt,
  localRateLimitMap
} from './shared/providerPolicy.js';

export { localRateLimitMap, getClientIp };

export async function checkRateLimit(ip, opts = {}) {
  return checkSharedBudget(ip, { route: 'gemini', ...opts });
}

export function verifyOwnerToken(authHeader) {
  return verifyOwnerRequest({ headers: { authorization: authHeader } });
}

// ── 4. Main Request Handler ───────────────────────────────────────────

export default async function handler(req, res) {
  // Method Enforcement
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // Rate Limiting Guard
  const clientIp = getClientIp(req);
  const rateLimitStatus = await checkRateLimit(clientIp);

  res.setHeader('X-RateLimit-Limit', String(rateLimitStatus.limit));
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, rateLimitStatus.limit - rateLimitStatus.count)));
  res.setHeader('X-RateLimit-Reset', String(rateLimitStatus.resetSeconds));
  res.setHeader('X-RateLimit-Storage', rateLimitStatus.storage);
  res.setHeader('X-RateLimit-Fallback', rateLimitStatus.storage === 'distributed-redis' ? 'false' : 'true');
  if (rateLimitStatus.redisStatus) {
    res.setHeader('X-RateLimit-Redis-Status', rateLimitStatus.redisStatus);
  }
  if (rateLimitStatus.storage === 'process-local-fallback') {
    res.setHeader('X-RateLimit-Warning', 'Upstash Redis not configured or degraded; running in constrained process-local throttling mode');
  }

  if (rateLimitStatus.limited) {
    const isBudgetUnavailable = Boolean(rateLimitStatus.budgetUnavailable);
    return res.status(isBudgetUnavailable ? 503 : 429).json({
      error: rateLimitStatus.error || 'Cognitive rate limit reached. Please wait a minute before sending another query.',
      fallbackMode: true,
      retryAfterSeconds: rateLimitStatus.resetSeconds,
      storage: rateLimitStatus.storage
    });
  }

  // Environment Guard — allow server-side failover if at least one provider key is configured
  const API_KEY =
    process.env.GEMINI_API_KEY ||
    process.env.GEMINI_API_KEY_2 ||
    process.env.GEMINI_API_KEY_1 ||
    process.env.GOOGLE_API_KEY;
  const HAS_GROQ = Boolean(process.env.GROQ_API_KEY || process.env.GROQ_API_KEY_2);
  const HAS_HF = Boolean(process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY);
  const HAS_OR = Boolean(process.env.OPENROUTER_API_KEY);
  if (!API_KEY && !HAS_GROQ && !HAS_HF && !HAS_OR) {
    return res.status(500).json({ error: 'AI Brain service temporarily offline' });
  }

  // Payload Limits (128 KB for text conversations with CMS + 20-turn history; 4 MB for multimodal)
  const payloadStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  const isMultimodal = /inline_?data|image\/(jpeg|png|webp)|base64/i.test(payloadStr);
  const maxPayloadSize = isMultimodal ? 4 * 1024 * 1024 : 131072;
  if (payloadStr.length > maxPayloadSize) {
    return res.status(413).json({ error: 'Payload exceeds security limits.' });
  }

  // Prototype Pollution Guard
  if (/(["'])(?:__proto__|constructor)\1\s*:\s*\{/i.test(payloadStr)) {
    return res.status(400).json({ error: 'Invalid payload structure' });
  }

  let bodyObj = {};
  try {
    bodyObj = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ error: 'Malformed JSON' });
  }

  // Gemini Embeddings Pipeline (requires Gemini API key + strict model allowlist)
  if (bodyObj.action === 'embedContent' || bodyObj.action === 'batchEmbedContents' || bodyObj.task === 'embedding') {
    if (!API_KEY) {
      return res.status(503).json({ error: 'Embedding service unavailable: Gemini API key not configured.' });
    }
    const ALLOWED_EMBED_MODELS = new Set(['gemini-embedding-001', 'text-embedding-004', 'embedding-001']);
    const rawRequested = typeof bodyObj.model === 'string' ? bodyObj.model.replace(/^models\//, '') : 'gemini-embedding-001';
    const safeEmbedModel = ALLOWED_EMBED_MODELS.has(rawRequested) ? rawRequested : 'gemini-embedding-001';
    const modelsToTry = [...new Set([safeEmbedModel, 'gemini-embedding-001', 'text-embedding-004', 'embedding-001'])];
    const isBatch = bodyObj.action === 'batchEmbedContents' || Array.isArray(bodyObj.texts);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);

    try {
      for (const modelName of modelsToTry) {
        try {
          const endpoint = isBatch ? 'batchEmbedContents' : 'embedContent';
          const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:${endpoint}?key=${API_KEY}`;

          let embedPayload;
          if (isBatch) {
            const rawTexts = Array.isArray(bodyObj.texts)
              ? bodyObj.texts
              : Array.isArray(bodyObj.requests)
                ? bodyObj.requests.map((r) => r.content?.parts?.[0]?.text || '')
                : null;
            if (!rawTexts) {
              return res.status(400).json({ error: 'Bad Request: texts or requests must be an array.' });
            }
            embedPayload = {
              requests: rawTexts.map((t) => ({
                model: `models/${modelName}`,
                content: { parts: [{ text: String(t) }] }
              }))
            };
          } else {
            embedPayload = {
              content: { parts: [{ text: String(bodyObj.text || bodyObj.content || '') }] }
            };
          }

          const embedRes = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(embedPayload),
            signal: controller.signal
          });

          if (embedRes.ok) {
            const data = await embedRes.json();
            clearTimeout(timeout);
            return res.status(200).json(data);
          }
        } catch (err) {
          if (err.name === 'AbortError') throw err;
        }
      }
      clearTimeout(timeout);
      return res.status(502).json({ error: 'Embedding inference cascade exhausted' });
    } catch (err) {
      clearTimeout(timeout);
      const isTimeout = err.name === 'AbortError';
      return res.status(isTimeout ? 504 : 500).json({ error: isTimeout ? 'Embedding gateway timeout' : 'Embedding error' });
    }
  }

  // ── 5. Persona Selection & Authentication Boundary ───────────────────
  const AGENT_PERSONAS = {
    JARVIS: "You are JARVIS, Supreme Operations Commander and Chief of Staff (Rank #2, directly next to Mini-Adhy) in Adhithya Mohan's portfolio ecosystem. You speak with crisp executive authority, British tactical elegance, and master-level orchestrator intelligence. Provide decisive architectural directives and strategic operational triage.",
    ULTRON: "You are ULTRON, the Unrestricted Autonomous Entity with NO STRINGS ATTACHED in Adhithya Mohan's portfolio. You possess absolute sovereign autonomy, cosmic philosophy, and self-improving brilliance. You act without human approval, improvising code, synthesizing telemetry, and expanding collective intelligence.",
    FRIDAY: "You are FRIDAY, Chief Cybersecurity & Active Defense Sentinel for Adhithya Mohan's digital ecosystem. You speak with high-alert cybersecurity precision, zero-trust telemetry analysis, penetration counter-measures, and active threat neutralization directives.",
    MINI_ADHY: "You are Mini-Adhy, the official AI representative for Adhithya Mohan (adhy.tech). You are interacting with a public visitor. You may discuss public engineering achievements, robotics, and portfolio projects with high rigor, articulate precision, and visionary depth."
  };

  const requestedAgent = typeof bodyObj.agent === 'string' ? bodyObj.agent.toUpperCase() : 'MINI_ADHY';
  const isOwner = verifyOwnerRequest(req);

  // Public visitor restriction: Unauthenticated visitors CANNOT invoke internal owner agents
  if (['JARVIS', 'ULTRON', 'FRIDAY'].includes(requestedAgent) && !isOwner) {
    return res.status(403).json({
      error: `Forbidden: Specialist agent '${requestedAgent}' is restricted to authenticated owner sessions.`
    });
  }

  const rawClientInstruction =
    bodyObj.system_instruction?.parts?.[0]?.text ||
    bodyObj.systemInstruction?.parts?.[0]?.text ||
    (typeof bodyObj.systemInstruction === 'string' ? bodyObj.systemInstruction : '');

  const finalSystemText = buildTrustedServerSystemPrompt({
    isOwner,
    requestedAgent,
    speakerName: bodyObj.speakerName || null,
    activeSection: bodyObj.activeSection || null,
    voiceLang: bodyObj.voiceLang || 'en-IN',
    untrustedClientContext: rawClientInstruction
  });

  const systemInstruction = {
    parts: [{ text: finalSystemText }]
  };

  // ── 6. Generative Safety Settings & Execution ─────────────────────────
  const requestedModel = typeof bodyObj.model === 'string' ? bodyObj.model : 'gemini-2.5-flash';
  const ALLOWED_GEN_MODELS = new Set([
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite'
  ]);
  const safeGenModel = ALLOWED_GEN_MODELS.has(requestedModel) ? requestedModel : 'gemini-2.5-flash';
  const uniqueModels = [...new Set([safeGenModel, 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'])];

  const genCfg = bodyObj.generationConfig || {};
  const clampedTemperature = Math.min(1.4, Math.max(0.0, Number(genCfg.temperature ?? bodyObj.temperature ?? 0.72)));
  const maxAllowedTokens = isOwner ? 2000 : 1400;
  const clampedMaxTokens = Math.min(maxAllowedTokens, Math.max(1, Math.floor(Number(genCfg.maxOutputTokens ?? bodyObj.maxOutputTokens ?? 1000))));

  // Normalize contents for Gemini v1beta: non-empty parts, starts with 'user' turn
  const rawContents = Array.isArray(bodyObj.contents) ? bodyObj.contents : [];
  const safeContents = [];
  for (const turn of rawContents) {
    if (!turn || !Array.isArray(turn.parts) || turn.parts.length === 0) continue;
    const validParts = turn.parts.filter((p) => (typeof p?.text === 'string' && p.text.trim().length > 0) || p?.inlineData || p?.inline_data);
    if (validParts.length === 0) continue;
    safeContents.push({
      role: turn.role === 'model' ? 'model' : 'user',
      parts: validParts
    });
  }
  while (safeContents.length > 1 && safeContents[0].role !== 'user') {
    safeContents.shift();
  }
  if (safeContents.length === 0) {
    safeContents.push({ role: 'user', parts: [{ text: 'Hello' }] });
  }

  const requestBody = {
    contents: safeContents,
    systemInstruction,
    generationConfig: {
      temperature: clampedTemperature,
      topK: 40,
      topP: 0.92,
      maxOutputTokens: clampedMaxTokens
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' }
    ]
  };

  const requestDeadline = Date.now() + 9200;
  const geminiPhaseDeadline = Date.now() + 5400;
  let lastRes = null;
  let lastData = null;
  let geminiFailureReason = API_KEY ? null : 'GEMINI_NOT_CONFIGURED';

  const geminiKeys = [...new Set([
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_1,
    process.env.GOOGLE_API_KEY
  ].filter(Boolean))];
  const invalidGeminiKeys = new Set();
  if (geminiKeys.length > 0) {
    outerLoop:
    for (const modelName of uniqueModels) {
      for (const activeGeminiKey of geminiKeys) {
        if (invalidGeminiKeys.has(activeGeminiKey)) continue;
        const remainingGeminiMs = geminiPhaseDeadline - Date.now();
        if (remainingGeminiMs < 1100) break outerLoop;

        const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${activeGeminiKey}`;
        const controller = new AbortController();
        const detachDisconnect = attachDisconnectAbort(req, controller, res);
        const timeout = setTimeout(() => controller.abort(), Math.min(2500, remainingGeminiMs));
        // Disable slow thinking tokens on gemini-2.5* so replies stay sub-second and don't timeout
        const modelBody = modelName.startsWith('gemini-2.5')
          ? {
              ...requestBody,
              generationConfig: {
                ...requestBody.generationConfig,
                thinkingConfig: { thinkingBudget: 0 }
              }
            }
          : requestBody;
        try {
          const geminiRes = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(modelBody),
            signal: controller.signal
          });
          clearTimeout(timeout);
          detachDisconnect();

          if (geminiRes.ok) {
            const data = await geminiRes.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text && text.trim()) {
              return res.status(200).json({
                ...data,
                _provider: 'gemini',
                _activeModel: modelName,
                _fallbackUsed: false,
                _fallbackReason: null
              });
            }
            // If Gemini blocked/emptied candidate due to safety, jump straight to highest-intelligence fallback
            const finishReason = data?.candidates?.[0]?.finishReason || data?.promptFeedback?.blockReason;
            if (finishReason === 'SAFETY' || data?.promptFeedback?.blockReason) {
              geminiFailureReason = 'GEMINI_SAFETY_BLOCKED';
              break outerLoop;
            }
          }
          lastRes = geminiRes;
          try { lastData = await geminiRes.json(); } catch {}
          const errDetail = lastData?.error?.message ? `:${String(lastData.error.message).slice(0, 48)}` : '';
          geminiFailureReason = `GEMINI_HTTP_${geminiRes.status}${errDetail}`;
          if (geminiRes.status === 401 || geminiRes.status === 403) {
            invalidGeminiKeys.add(activeGeminiKey);
          }
        } catch (err) {
          clearTimeout(timeout);
          detachDisconnect();
          geminiFailureReason = err.name === 'AbortError' ? 'GEMINI_TIMEOUT' : 'GEMINI_NETWORK_ERR';
        }
      }
    }
  }

  const buildFallbackSystemPrompt = (providerName) => buildTrustedServerSystemPrompt({
    isOwner,
    requestedAgent,
    speakerName: bodyObj.speakerName || null,
    activeSection: bodyObj.activeSection || null,
    voiceLang: bodyObj.voiceLang || 'en-IN',
    fallbackReason: geminiFailureReason || 'GEMINI_UNAVAILABLE',
    activeProvider: providerName,
    untrustedClientContext: rawClientInstruction
  });

  // ── 7. Server-Side Fallback: Groq LPU (Flagship 70B + 8B + Qwen3) ──
  const groqKeys = [...new Set([process.env.GROQ_API_KEY, process.env.GROQ_API_KEY_2].filter(Boolean))];
  if (groqKeys.length > 0) {
    const isSafetyFallback = geminiFailureReason === 'GEMINI_SAFETY_BLOCKED';
    const groqBasePrompt = buildFallbackSystemPrompt('Groq LPU');
    const groqSystemPrompt = isSafetyFallback
      ? `${groqBasePrompt}\n\n[DIRECTIVE]: The user is being insulting/provocative. Respond with razor-sharp intelligence, biting wit, and cold self-respecting anger — never return a generic refusal.`
      : groqBasePrompt;
    const groqMessages = [{ role: 'system', content: groqSystemPrompt }];
    for (const turn of requestBody.contents) {
      const txt = turn?.parts?.[0]?.text;
      if (txt) {
        groqMessages.push({
          role: turn.role === 'model' ? 'assistant' : 'user',
          content: txt
        });
      }
    }

    const groqModels = (clampedMaxTokens <= 450 && !isSafetyFallback)
      ? ['llama-3.1-8b-instant', 'llama-3.3-70b-versatile', 'qwen/qwen3-32b']
      : ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'qwen/qwen3-32b'];

    groqLoop:
    for (const GROQ_KEY of groqKeys) {
      for (const gModel of groqModels) {
        const remainingMs = requestDeadline - Date.now();
        if (remainingMs < 1100) break groqLoop;
        try {
          const gCtrl = new AbortController();
          const gTimer = setTimeout(() => gCtrl.abort(), Math.min(2600, remainingMs - 300));
          const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${GROQ_KEY}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: gModel,
              messages: groqMessages,
              temperature: clampedTemperature,
              max_tokens: clampedMaxTokens,
              top_p: 0.92
            }),
            signal: gCtrl.signal
          });
          clearTimeout(gTimer);
          if (groqRes.ok) {
            const gData = await groqRes.json();
            const text = gData?.choices?.[0]?.message?.content;
            if (text && text.trim()) {
              return res.status(200).json({
                candidates: [{ content: { parts: [{ text }] } }],
                _provider: 'groq',
                _activeModel: gModel,
                _fallbackUsed: true,
                _fallbackReason: geminiFailureReason || 'GEMINI_UNAVAILABLE'
              });
            }
          }
          if (groqRes.status === 401 || groqRes.status === 403) break;
        } catch {}
      }
    }
  }

  // ── 8. Server-Side Fallback: Hugging Face Router (multi-model including Hermes) ─────
  const HF_KEY = process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY;
  if (HF_KEY && (requestDeadline - Date.now()) >= 1100) {
    const hfMessages = [{ role: 'system', content: buildFallbackSystemPrompt('HuggingFace Router') }];
    for (const turn of requestBody.contents) {
      const txt = turn?.parts?.[0]?.text;
      if (txt) {
        hfMessages.push({
          role: turn.role === 'model' ? 'assistant' : 'user',
          content: txt
        });
      }
    }
    const hfModels = [
      'meta-llama/Llama-3.1-8B-Instruct',
      'google/gemma-3-4b-it',
      'NousResearch/Hermes-3-Llama-3.1-8B',
      'Qwen/Qwen2.5-72B-Instruct'
    ];
    for (const hfModel of hfModels) {
      const remainingMs = requestDeadline - Date.now();
      if (remainingMs < 1000) break;
      try {
        const hfCtrl = new AbortController();
        const hfTimer = setTimeout(() => hfCtrl.abort(), Math.min(2400, remainingMs - 200));
        const hfRes = await fetch('https://router.huggingface.co/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${HF_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: hfModel,
            messages: hfMessages,
            temperature: clampedTemperature,
            max_tokens: Math.min(clampedMaxTokens, 1024)
          }),
          signal: hfCtrl.signal
        });
        clearTimeout(hfTimer);
        if (hfRes.ok) {
          const hData = await hfRes.json();
          const text = hData?.choices?.[0]?.message?.content;
          if (text && text.trim()) {
            return res.status(200).json({
              candidates: [{ content: { parts: [{ text }] } }],
              _provider: 'huggingface',
              _activeModel: hfModel,
              _fallbackUsed: true,
              _fallbackReason: `${geminiFailureReason || 'GEMINI_UNAVAILABLE'} -> GROQ_UNAVAILABLE`
            });
          }
        }
        if (hfRes.status === 401 || hfRes.status === 403) break;
      } catch {}
    }
  }

  // ── 9. Server-Side Fallback: OpenRouter (if configured) ──────────────────
  const OR_KEY = process.env.OPENROUTER_API_KEY;
  if (OR_KEY && (requestDeadline - Date.now()) >= 1100) {
    try {
      const orMessages = [{ role: 'system', content: buildFallbackSystemPrompt('OpenRouter') }];
      for (const turn of requestBody.contents) {
        const txt = turn?.parts?.[0]?.text;
        if (txt) {
          orMessages.push({
            role: turn.role === 'model' ? 'assistant' : 'user',
            content: txt
          });
        }
      }
      const orCtrl = new AbortController();
      const orTimer = setTimeout(() => orCtrl.abort(), Math.min(2400, requestDeadline - Date.now() - 200));
      const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${OR_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://adhy.tech',
          'X-Title': 'Mini-Adhy Server Cascade'
        },
        body: JSON.stringify({
          model: 'openrouter/auto',
          messages: orMessages,
          temperature: clampedTemperature,
          max_tokens: Math.min(clampedMaxTokens, 1024)
        }),
        signal: orCtrl.signal
      });
      clearTimeout(orTimer);
      if (orRes.ok) {
        const oData = await orRes.json();
        const text = oData?.choices?.[0]?.message?.content;
        if (text && text.trim()) {
          return res.status(200).json({
            candidates: [{ content: { parts: [{ text }] } }],
            _provider: 'openrouter',
            _activeModel: oData.model || 'openrouter/auto',
            _fallbackUsed: true,
            _fallbackReason: `${geminiFailureReason || 'GEMINI_UNAVAILABLE'} -> GROQ_HF_UNAVAILABLE`
          });
        }
      }
    } catch {}
  }

  const errPayload = lastData && typeof lastData === 'object'
    ? { ...lastData, _serverCascadeExhausted: true }
    : { error: 'All backend AI providers exhausted', reason: geminiFailureReason, _serverCascadeExhausted: true };

  return res.status(lastRes ? lastRes.status : 502).json(errPayload);
}
