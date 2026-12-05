/**
 * ════════════════════════════════════════════════════════════════════
 *  OMNIRUTE GATEWAY SERVERLESS PROXY (/api/omniroute)
 * ════════════════════════════════════════════════════════════════════
 * Bridges client browser sessions to local or self-hosted OmniRoute gateways:
 * • Protects against browser CORS issues when querying localhost or private LANs
 * • Forwards X-OmniRoute-Compression (RTK + Caveman) & telemetry headers
 * • Enforces payload size limits and prototype pollution sanitization
 */

import {
  checkSharedBudget,
  getClientIp,
  verifyOwnerRequest,
  attachDisconnectAbort,
  buildTrustedServerSystemPrompt
} from './shared/providerPolicy.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    // Health probe (never leak internal targetUrl or raw error details)
    const targetUrl = (process.env.OMNIROUTE_URL || 'http://127.0.0.1:20128').replace(/\/+$/, '');
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2000);
      const ping = await fetch(`${targetUrl}/models`, { signal: controller.signal });
      clearTimeout(timeout);
      return res.status(ping.ok ? 200 : 503).json({
        gateway: 'OmniRoute',
        status: ping.ok ? 'connected' : 'degraded'
      });
    } catch {
      return res.status(503).json({
        gateway: 'OmniRoute',
        status: 'offline'
      });
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // Owner-only boundary: OmniRoute proxies to private/local gateway with OMNIROUTE_API_KEY
  if (!verifyOwnerRequest(req)) {
    return res.status(403).json({ error: 'Forbidden: OmniRoute gateway is restricted to authenticated owner sessions.' });
  }

  const clientIp = getClientIp(req);
  const budget = await checkSharedBudget(clientIp, { route: 'omniroute', estimatedTokens: 500 });
  if (budget.limited) {
    return res.status(budget.budgetUnavailable ? 503 : 429).json({
      error: budget.error || 'OmniRoute rate limit reached.',
      fallbackMode: true
    });
  }

  const payloadStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  if (payloadStr.length > 65536) {
    return res.status(413).json({ error: 'Payload exceeds security limits (64KB).' });
  }

  // Prototype Pollution Key Injection Guard (safely ignores conversational prose)
  if (/(["'])(?:__proto__|constructor)\1\s*:\s*\{/i.test(payloadStr)) {
    return res.status(400).json({ error: 'Invalid payload structure.' });
  }

  let bodyObj = {};
  try {
    bodyObj = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ error: 'Malformed JSON payload.' });
  }

  const targetUrl = (process.env.OMNIROUTE_URL || 'http://127.0.0.1:20128').replace(/\/+$/, '');
  const apiKey = process.env.OMNIROUTE_API_KEY || '';

  const rawMessages = Array.isArray(bodyObj.messages) ? bodyObj.messages : [];
  const sanitizedHistory = rawMessages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-14)
    .map((m) => ({ role: m.role, content: m.content }));
  if (sanitizedHistory.length === 0 && typeof bodyObj.prompt === 'string' && bodyObj.prompt.trim()) {
    sanitizedHistory.push({ role: 'user', content: bodyObj.prompt.trim() });
  }

  const systemInstruction = buildTrustedServerSystemPrompt({
    isOwner: true,
    requestedAgent: typeof bodyObj.agent === 'string' ? bodyObj.agent.toUpperCase() : 'MINI_ADHY',
    untrustedClientContext: typeof bodyObj.systemPrompt === 'string' ? bodyObj.systemPrompt : ''
  });

  const forwardPayload = {
    model: typeof bodyObj.model === 'string' ? bodyObj.model : 'auto',
    messages: [{ role: 'system', content: systemInstruction }, ...sanitizedHistory],
    temperature: Math.min(1.4, Math.max(0.0, Number(bodyObj.temperature ?? 0.7))),
    max_tokens: Math.min(2000, Math.max(1, Math.floor(Number(bodyObj.max_tokens ?? 1000))))
  };

  const forwardHeaders = {
    'Content-Type': 'application/json'
  };
  if (apiKey) forwardHeaders['Authorization'] = `Bearer ${apiKey}`;
  if (req.headers['x-omniroute-strategy']) forwardHeaders['X-OmniRoute-Strategy'] = req.headers['x-omniroute-strategy'];
  if (req.headers['x-omniroute-compression']) forwardHeaders['X-OmniRoute-Compression'] = req.headers['x-omniroute-compression'];
  if (req.headers['x-omniroute-no-cache']) forwardHeaders['X-OmniRoute-No-Cache'] = req.headers['x-omniroute-no-cache'];
  if (req.headers['x-omniroute-fallover-before-retry']) forwardHeaders['X-OmniRoute-Fallover-Before-Retry'] = req.headers['x-omniroute-fallover-before-retry'];

  const controller = new AbortController();
  const detachDisconnect = attachDisconnectAbort(req, controller);
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const gatewayRes = await fetch(`${targetUrl}/chat/completions`, {
      method: 'POST',
      headers: forwardHeaders,
      body: JSON.stringify(forwardPayload),
      signal: controller.signal
    });
    clearTimeout(timeout);
    detachDisconnect();

    // Forward OmniRoute telemetry headers back to client
    const telemetryHeaders = [
      'x-omniroute-provider',
      'x-omniroute-model',
      'x-omniroute-cache',
      'x-omniroute-tokens-saved',
      'x-omniroute-cost'
    ];
    telemetryHeaders.forEach(hdr => {
      const val = gatewayRes.headers.get(hdr);
      if (val) res.setHeader(hdr, val);
    });

    const data = await gatewayRes.json();
    return res.status(gatewayRes.status).json(data);
  } catch {
    clearTimeout(timeout);
    detachDisconnect();
    return res.status(503).json({
      error: 'OmniRoute gateway unreachable'
    });
  }
}

