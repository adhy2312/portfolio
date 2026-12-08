import {
  checkSharedBudget,
  getClientIp,
  verifyOwnerRequest,
  attachDisconnectAbort,
  buildTrustedServerSystemPrompt
} from './shared/providerPolicy.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const clientIp = getClientIp(req);
  const budget = await checkSharedBudget(clientIp, { route: 'groq', estimatedTokens: 450 });
  if (budget.limited) {
    return res.status(budget.budgetUnavailable ? 503 : 429).json({
      error: budget.error || 'Groq LPU rate limit reached. Please wait a moment before sending another query.',
      fallbackMode: true
    });
  }

  const groqKeys = [...new Set([process.env.GROQ_API_KEY, process.env.GROQ_API_KEY_2].filter(Boolean))];
  if (groqKeys.length === 0) {
    return res.status(503).json({ error: 'Groq LPU Engine offline' });
  }

  const payloadStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  if (payloadStr.length > 65536) {
    return res.status(413).json({ error: 'Payload exceeds security limits.' });
  }

  if (/(["'])(?:__proto__|constructor)\1\s*:\s*\{/i.test(payloadStr)) {
    return res.status(400).json({ error: 'Invalid payload structure' });
  }

  let bodyObj = {};
  try {
    bodyObj = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ error: 'Malformed JSON' });
  }

  const isOwner = verifyOwnerRequest(req);

  const requestedAgent = typeof bodyObj.agent === 'string' ? bodyObj.agent.toUpperCase() : 'MINI_ADHY';
  if (['JARVIS', 'ULTRON', 'FRIDAY'].includes(requestedAgent) && !isOwner) {
    return res.status(403).json({
      error: `Forbidden: Specialist agent '${requestedAgent}' is restricted to authenticated owner sessions.`
    });
  }

  const rawMessages = Array.isArray(bodyObj.messages) ? bodyObj.messages : [];
  const rawSystemCtx = typeof bodyObj.systemInstruction === 'string'
    ? bodyObj.systemInstruction
    : (rawMessages.find((m) => m && m.role === 'system' && typeof m.content === 'string')?.content || '');

  const systemInstruction = buildTrustedServerSystemPrompt({
    isOwner,
    requestedAgent,
    speakerName: bodyObj.speakerName || null,
    activeSection: bodyObj.activeSection || null,
    voiceLang: bodyObj.voiceLang || 'en-IN',
    fallbackReason: bodyObj.fallbackReason || null,
    activeProvider: 'Groq LPU',
    untrustedClientContext: rawSystemCtx
  });

  const ALLOWED_MODELS = new Set(['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'qwen/qwen3-32b']);
  const requestedModel = typeof bodyObj.model === 'string' && ALLOWED_MODELS.has(bodyObj.model)
    ? bodyObj.model
    : 'llama-3.3-70b-versatile';
  const uniqueModels = [...new Set([requestedModel, 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'qwen/qwen3-32b'])];

  // Strip any client-supplied system messages to prevent prompt hijacking
  const sanitizedHistory = rawMessages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-14)
    .map((m) => ({ role: m.role, content: m.content }));

  if (sanitizedHistory.length === 0 && typeof bodyObj.prompt === 'string' && bodyObj.prompt.trim()) {
    sanitizedHistory.push({ role: 'user', content: bodyObj.prompt.trim() });
  }

  const messages = [{ role: 'system', content: systemInstruction }, ...sanitizedHistory];
  const clampedTemp = Math.min(1.4, Math.max(0.0, Number(bodyObj.temperature ?? 0.7)));
  const clampedMaxTokens = Math.min(isOwner ? 2000 : 1400, Math.max(1, Math.floor(Number(bodyObj.max_tokens ?? 1000))));

  const controller = new AbortController();
  const detachDisconnect = attachDisconnectAbort(req, controller, res);
  const requestDeadline = Date.now() + 8800;
  const timeout = setTimeout(() => controller.abort(), 8800);
  const startTime = Date.now();
  let lastStatus = 502;

  try {
    groqLoop:
    for (const API_KEY of groqKeys) {
      for (const modelName of uniqueModels) {
        if (requestDeadline - Date.now() < 1200) break groqLoop;
        try {
          const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${API_KEY}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: modelName,
              messages,
              temperature: clampedTemp,
              max_tokens: clampedMaxTokens,
              top_p: 0.95
            }),
            signal: controller.signal
          });

          lastStatus = groqRes.status;
          if (groqRes.ok) {
            const data = await groqRes.json();
            const rawContent = data?.choices?.[0]?.message?.content;
            if (rawContent) {
              const cleaned = rawContent.replace(/<think>[\s\S]*?<\/think>\s*/gi, '').trim();
              if (cleaned) {
                data.choices[0].message.content = cleaned;
                clearTimeout(timeout);
                detachDisconnect();
                return res.status(200).json({
                  ...data,
                  _provider: 'groq',
                  _activeModel: modelName,
                  _latencyMs: Date.now() - startTime
                });
              }
            }
          }
          if (groqRes.status === 401 || groqRes.status === 403) break;
        } catch (err) {
          if (err.name === 'AbortError') throw err;
        }
      }
    }
    clearTimeout(timeout);
    detachDisconnect();
    return res.status(lastStatus).json({ error: 'Groq LPU inference cascade exhausted' });
  } catch (err) {
    clearTimeout(timeout);
    detachDisconnect();
    const isTimeout = err.name === 'AbortError';
    return res.status(isTimeout ? 504 : 500).json({
      error: isTimeout ? 'Groq LPU timeout' : 'Groq LPU error'
    });
  }
}
