import {
  checkSharedBudget,
  getClientIp,
  verifyOwnerRequest,
  attachDisconnectAbort,
  buildTrustedServerSystemPrompt
} from './shared/providerPolicy.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const clientIp = getClientIp(req);
  const budget = await checkSharedBudget(clientIp, { route: 'openrouter', estimatedTokens: 500 });
  if (budget.limited) {
    return res.status(budget.budgetUnavailable ? 503 : 429).json({
      error: budget.error || 'OpenRouter failover rate limit reached. Please wait a moment.',
      fallbackMode: true
    });
  }

  // Server-only key — never expose configuration details
  const API_KEY = process.env.OPENROUTER_API_KEY;
  if (!API_KEY) {
    return res.status(503).json({
      error: 'OpenRouter failover engine temporarily offline.'
    });
  }

  const payloadStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  if (payloadStr.length > 32768) {
    return res.status(413).json({ error: 'Payload exceeds security limits.' });
  }

  // Prototype pollution guard
  if (/(["'])(?:__proto__|constructor)\1\s*:\s*\{/i.test(payloadStr)) {
    return res.status(400).json({ error: 'Invalid payload structure' });
  }

  let bodyObj = {};
  try {
    bodyObj = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ error: 'Malformed JSON' });
  }

  if (bodyObj.ping) {
    return res.status(200).json({ status: 'healthy', provider: 'openrouter' });
  }

  const isOwner = verifyOwnerRequest(req);
  const requestedAgent = typeof bodyObj.agent === 'string' ? bodyObj.agent.toUpperCase() : 'MINI_ADHY';
  if (['JARVIS', 'ULTRON', 'FRIDAY', 'HERMES'].includes(requestedAgent) && !isOwner) {
    return res.status(403).json({
      error: `Forbidden: Specialist agent '${requestedAgent}' is restricted to authenticated owner sessions.`
    });
  }

  const rawClientInstruction =
    typeof bodyObj.systemInstruction === 'string'
      ? bodyObj.systemInstruction
      : (typeof bodyObj.systemPrompt === 'string' ? bodyObj.systemPrompt : '');

  const systemInstruction = buildTrustedServerSystemPrompt({
    isOwner,
    requestedAgent,
    speakerName: bodyObj.speakerName || null,
    activeSection: bodyObj.activeSection || null,
    voiceLang: bodyObj.voiceLang || 'en-IN',
    fallbackReason: bodyObj.fallbackReason || null,
    activeProvider: 'OpenRouter',
    untrustedClientContext: rawClientInstruction
  });

  // Strip any client-supplied system messages to prevent prompt hijacking
  const rawMessages = Array.isArray(bodyObj.messages) ? bodyObj.messages : [];
  const sanitizedHistory = rawMessages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-14)
    .map((m) => ({ role: m.role, content: m.content }));

  if (sanitizedHistory.length === 0 && typeof bodyObj.prompt === 'string' && bodyObj.prompt.trim()) {
    sanitizedHistory.push({ role: 'user', content: bodyObj.prompt.trim() });
  }

  const messages = [{ role: 'system', content: systemInstruction }, ...sanitizedHistory];

  const requestedModel = typeof bodyObj.model === 'string' ? bodyObj.model : 'openrouter/auto';
  const ALLOWED_MODELS = new Set([
    'openrouter/auto',
    'nousresearch/hermes-3-llama-3.1-405b:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'google/gemini-2.0-flash-001',
    'deepseek/deepseek-chat',
    'qwen/qwen-2.5-coder-32b-instruct'
  ]);
  const safeModel = ALLOWED_MODELS.has(requestedModel) ? requestedModel : 'openrouter/auto';

  const modelsToTry = [
    safeModel,
    'openrouter/auto',
    'nousresearch/hermes-3-llama-3.1-405b:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'google/gemini-2.0-flash-001',
    'deepseek/deepseek-chat'
  ];
  const uniqueModels = [...new Set(modelsToTry)];

  // Clamp parameters to prevent resource exhaustion or erratic sampling
  const clampedTemperature = Math.min(1.4, Math.max(0.0, Number(bodyObj.temperature ?? 0.7)));
  const clampedMaxTokens = Math.min(isOwner ? 2000 : 1400, Math.max(1, Math.floor(Number(bodyObj.max_tokens ?? 1000))));

  const controller = new AbortController();
  const detachDisconnect = attachDisconnectAbort(req, controller, res);
  const requestDeadline = Date.now() + 8800;
  const timeout = setTimeout(() => controller.abort(), 8800);
  const startTime = Date.now();

  try {
    for (const modelName of uniqueModels) {
      if (requestDeadline - Date.now() < 1200) break;
      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${API_KEY}`,
            'HTTP-Referer': 'https://adhy.tech',
            'X-Title': 'Mini-Adhy Portfolio Companion',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: modelName,
            messages,
            temperature: clampedTemperature,
            max_tokens: clampedMaxTokens
          }),
          signal: controller.signal
        });

        const data = await response.json();
        if (response.ok && data.choices && data.choices.length > 0) {
          clearTimeout(timeout);
          detachDisconnect();
          const elapsedMs = Date.now() - startTime;
          const replyText = (data.choices[0].message?.content || '').replace(/<think>[\s\S]*?<\/think>\s*/gi, '').trim();
          data.choices[0].message.content = replyText;

          return res.status(200).json({
            response: replyText,
            text: replyText,
            choices: data.choices,
            model: data.model || modelName,
            _activeModel: data.model || modelName,
            _provider: 'openrouter',
            _latencyMs: elapsedMs,
            usage: data.usage || null
          });
        }
      } catch (err) {
        if (err.name === 'AbortError') break;
      }
    }
  } finally {
    clearTimeout(timeout);
    detachDisconnect();
  }

  return res.status(502).json({ error: 'OpenRouter failover cascade exhausted' });
}

