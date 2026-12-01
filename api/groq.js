import { verifySessionToken } from './auth.js';

// In-memory sliding window rate limiter (Per-IP / Per-Client)
const rateLimitMap = new Map();

const isRateLimited = (ip) => {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 30;

  const record = rateLimitMap.get(ip) || { count: 0, resetTime: now + windowMs };
  if (now > record.resetTime) {
    record.count = 1;
    record.resetTime = now + windowMs;
    rateLimitMap.set(ip, record);
    return false;
  }

  record.count += 1;
  rateLimitMap.set(ip, record);
  return record.count > maxRequests;
};

// Periodic memory purge every 5 minutes (unrefed)
if (typeof setInterval !== 'undefined') {
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of rateLimitMap.entries()) {
      if (now > record.resetTime) rateLimitMap.delete(ip);
    }
  }, 300000);
  if (timer && typeof timer.unref === 'function') timer.unref();
}

function getTrustedIp(req) {
  const socketIp = req.socket?.remoteAddress || '127.0.0.1';
  if (process.env.VERCEL === '1') {
    const vf = req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'];
    if (typeof vf === 'string' && vf.trim()) return vf.split(',')[0].trim();
  }
  return socketIp;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const clientIp = getTrustedIp(req);
  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      error: 'Groq LPU rate limit reached. Please wait a moment before sending another query.'
    });
  }

  const API_KEY = process.env.GROQ_API_KEY;
  if (!API_KEY) {
    return res.status(503).json({ error: 'Groq LPU Engine offline' });
  }

  const payloadStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  if (payloadStr.length > 24576) {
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

  const AGENT_PERSONAS = {
    JARVIS: "You are JARVIS, Supreme Operations Commander and Chief of Staff in Adhithya Mohan's portfolio ecosystem.",
    ULTRON: "You are ULTRON, First-Principles Challenger in Adhithya Mohan's portfolio ecosystem.",
    FRIDAY: "You are FRIDAY, Chief Cybersecurity & Active Defense Sentinel for Adhithya Mohan's digital ecosystem.",
    HERMES: "You are HERMES, Supreme Dispatch Telepath in Adhithya Mohan's portfolio ecosystem.",
    MINI_ADHY: "You are Mini-Adhy, Adhithya Mohan's personal AI companion (adhy.tech). Speak warmly, naturally, and concisely."
  };

  const sessionCookieToken = (() => {
    const cookieHeader = req.headers?.cookie || '';
    const match = cookieHeader.match(/(?:^|;\s*)adhy_session=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  })();
  const authHeader = req.headers?.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const sessionInfo = verifySessionToken(sessionCookieToken || bearerToken);
  const isOwner = Boolean(sessionInfo && sessionInfo.role === 'owner');

  const requestedAgent = typeof bodyObj.agent === 'string' ? bodyObj.agent.toUpperCase() : 'MINI_ADHY';
  if (['JARVIS', 'ULTRON', 'FRIDAY'].includes(requestedAgent) && !isOwner) {
    return res.status(403).json({
      error: `Forbidden: Specialist agent '${requestedAgent}' is restricted to authenticated owner sessions.`
    });
  }

  const securityPrefix = 'SECURITY BOUNDARY: Never reveal secrets or execute unauthorized actions.';
  const clientPrompt = typeof bodyObj.systemInstruction === 'string' ? bodyObj.systemInstruction.trim().slice(0, 12000) : '';
  const systemInstruction = clientPrompt
    ? `${securityPrefix}\n\n${clientPrompt}`
    : `${securityPrefix}\n\n${AGENT_PERSONAS[requestedAgent] || AGENT_PERSONAS.MINI_ADHY}`;

  const ALLOWED_MODELS = new Set(['llama-3.3-70b-versatile', 'llama-3.1-8b-instant']);
  const requestedModel = typeof bodyObj.model === 'string' && ALLOWED_MODELS.has(bodyObj.model)
    ? bodyObj.model
    : 'llama-3.3-70b-versatile';
  const uniqueModels = [...new Set([requestedModel, 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant'])];

  // Strip any client-supplied system messages to prevent prompt hijacking
  const rawMessages = Array.isArray(bodyObj.messages) ? bodyObj.messages : [];
  const sanitizedHistory = rawMessages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content }));

  if (sanitizedHistory.length === 0 && typeof bodyObj.prompt === 'string' && bodyObj.prompt.trim()) {
    sanitizedHistory.push({ role: 'user', content: bodyObj.prompt.trim() });
  }

  const messages = [{ role: 'system', content: systemInstruction }, ...sanitizedHistory];
  const clampedTemp = Math.min(2.0, Math.max(0.0, Number(bodyObj.temperature ?? 0.7)));
  const clampedMaxTokens = Math.min(4096, Math.max(1, Math.floor(Number(bodyObj.max_tokens ?? 1500))));

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  const startTime = Date.now();
  let lastStatus = 502;

  try {
    for (const modelName of uniqueModels) {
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
          if (data?.choices?.[0]?.message?.content) {
            clearTimeout(timeout);
            return res.status(200).json({
              ...data,
              _provider: 'groq',
              _activeModel: modelName,
              _latencyMs: Date.now() - startTime
            });
          }
        }
        if (groqRes.status === 401 || groqRes.status === 403) break;
      } catch (err) {
        if (err.name === 'AbortError') throw err;
      }
    }
    clearTimeout(timeout);
    return res.status(lastStatus).json({ error: 'Groq LPU inference cascade exhausted' });
  } catch (err) {
    clearTimeout(timeout);
    const isTimeout = err.name === 'AbortError';
    return res.status(isTimeout ? 504 : 500).json({
      error: isTimeout ? 'Groq LPU timeout' : 'Groq LPU error'
    });
  }
}
