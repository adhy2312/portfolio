import { checkSharedBudget, getClientIp, verifyOwnerRequest, attachDisconnectAbort, buildTrustedServerSystemPrompt } from './shared/providerPolicy.js';

// Curated mapping of model aliases and legacy identifiers to live, supported models
// on the modern Hugging Face Inference Providers Router (router.huggingface.co).
const MODEL_MAPPINGS = {
  // Qwen Family (Code & Architecture)
  'qwen-coder': 'Qwen/Qwen2.5-72B-Instruct',
  'qwen-72b': 'Qwen/Qwen2.5-72B-Instruct',
  'Qwen/Qwen2.5-Coder-7B-Instruct': 'Qwen/Qwen2.5-72B-Instruct',
  'Qwen/Qwen2.5-Coder-32B-Instruct': 'Qwen/Qwen2.5-72B-Instruct',

  // Llama Family (Reasoning, Security & Defense)
  'llama-3.1': 'meta-llama/Llama-3.1-8B-Instruct',
  'llama-3.2': 'meta-llama/Llama-3.1-8B-Instruct',
  'meta-llama/Llama-3.2-3B-Instruct': 'meta-llama/Llama-3.1-8B-Instruct',
  'meta-llama/Llama-3.2-1B-Instruct': 'meta-llama/Llama-3.1-8B-Instruct',
  'llama-3.3': 'meta-llama/Llama-3.3-70B-Instruct',
  'mistral-7b': 'meta-llama/Llama-3.1-8B-Instruct',
  'mistralai/Mistral-7B-Instruct-v0.3': 'meta-llama/Llama-3.1-8B-Instruct',

  // Gemma Family (Fast Neural Dialogue)
  'gemma-3': 'google/gemma-3-4b-it',
  'google/gemma-2-2b-it': 'google/gemma-3-4b-it',

  // DeepSeek, Hermes & Specialized
  'deepseek-v3': 'deepseek-ai/DeepSeek-V3',
  'deepseek-r1': 'deepseek-ai/DeepSeek-R1',
  'hermes-3': 'NousResearch/Hermes-3-Llama-3.1-8B',
  'NousResearch/Hermes-3-Llama-3.1-8B': 'NousResearch/Hermes-3-Llama-3.1-8B',
  'phi-4': 'microsoft/phi-4',

  // Embeddings (Native Task Pipeline)
  'minilm-embed': 'sentence-transformers/all-MiniLM-L6-v2'
};

const ALLOWED_HF_MODELS = new Set(Object.values(MODEL_MAPPINGS));

const resolveModelId = (inputModel) => {
  if (!inputModel || typeof inputModel !== 'string') return 'Qwen/Qwen2.5-72B-Instruct';
  const mapped = MODEL_MAPPINGS[inputModel] || inputModel;
  return ALLOWED_HF_MODELS.has(mapped) ? mapped : 'Qwen/Qwen2.5-72B-Instruct';
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const clientIp = getClientIp(req);
  const budget = await checkSharedBudget(clientIp, { route: 'huggingface', estimatedTokens: 450 });
  if (budget.limited) {
    return res.status(budget.budgetUnavailable ? 503 : 429).json({
      error: budget.error || 'HuggingFace inference rate limit reached. Please wait a moment before sending another query.',
      fallbackMode: true
    });
  }

  const API_KEY = process.env.HUGGINGFACE_API_KEY || process.env.HF_TOKEN;

  const payloadStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  if (payloadStr.length > 65536) {
    return res.status(413).json({ error: 'Payload exceeds security limits.' });
  }

  // Prototype Pollution Key Injection Guard (safely ignores conversational prose)
  if (/(["'])(?:__proto__|constructor)\1\s*:\s*\{/i.test(payloadStr)) {
    return res.status(400).json({ error: 'Invalid payload structure' });
  }

  let bodyData;
  try {
    bodyData = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ error: 'Malformed JSON payload' });
  }

  const { model = 'qwen-coder', prompt, history, systemPrompt, agentId = 'MINI_ADHY', maxTokens = 512, temperature = 0.6 } = bodyData || {};

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt must be a non-empty string' });
  }

  const isOwner = verifyOwnerRequest(req);
  const normalizedAgent = String(agentId || 'MINI_ADHY').toUpperCase();
  if (['JARVIS', 'ULTRON', 'FRIDAY'].includes(normalizedAgent) && !isOwner) {
    return res.status(403).json({
      error: `Forbidden: Specialist agent '${normalizedAgent}' is restricted to authenticated owner sessions.`
    });
  }

  const resolvedModelId = resolveModelId(model);

  // If no HuggingFace token is set in environment, return a truthful unavailable fallback
  if (!API_KEY) {
    return res.status(200).json({
      success: false,
      sourceType: 'unavailable',
      model: resolvedModelId,
      agentId,
      fallbackMode: true,
      text: `[HuggingFace Router Bridge: Simulated Response - Unavailable (${resolvedModelId})]\nNo HUGGINGFACE_API_KEY or HF_TOKEN is configured. Remote inference was not executed.`,
      metrics: {
        latencyMs: 0,
        tokensGenerated: 0,
        costEstimateUSD: 0.000000
      }
    });
  }

  const startTime = Date.now();
  const FALLBACK_KEY = process.env.HUGGINGFACE_FALLBACK_KEY;
  let activeKey = API_KEY;
  let hfResponse = null;
  let generatedText = '';
  let activeModelUsed = resolvedModelId;

  const isEmbeddingTask = resolvedModelId.includes('sentence-transformers') || resolvedModelId.includes('embed');
  const trustedSystemPrompt = buildTrustedServerSystemPrompt({
    isOwner,
    requestedAgent: normalizedAgent,
    speakerName: bodyData?.speakerName || null,
    activeSection: bodyData?.activeSection || null,
    voiceLang: bodyData?.voiceLang || 'en-IN',
    fallbackReason: bodyData?.fallbackReason || null,
    activeProvider: 'HuggingFace Router',
    untrustedClientContext: typeof systemPrompt === 'string' ? systemPrompt : ''
  });

  try {
    // 1. Primary Route: Modern OpenAI-compatible Chat Completions on router.huggingface.co
    if (!isEmbeddingTask) {
      const chatEndpoint = 'https://router.huggingface.co/v1/chat/completions';
      const messages = [{ role: 'system', content: trustedSystemPrompt }];
      if (Array.isArray(history)) {
        for (const h of history.slice(-10)) {
          const text = typeof h?.content === 'string'
            ? h.content
            : (Array.isArray(h?.parts) ? h.parts.map((p) => p?.text || '').join('') : '');
          if (text.trim()) {
            messages.push({ role: h.role === 'model' || h.role === 'assistant' ? 'assistant' : 'user', content: text.trim() });
          }
        }
      }
      const lastMsg = messages[messages.length - 1];
      if (!lastMsg || lastMsg.role !== 'user' || lastMsg.content !== prompt.trim()) {
        messages.push({ role: 'user', content: prompt.trim() });
      }

      const chatPayload = {
        model: activeModelUsed,
        messages,
        max_tokens: Math.min(maxTokens, 1500),
        temperature: Math.max(0.1, Math.min(temperature, 1.2))
      };

      const hfTimeoutFetch = (url, init, ms = 7500) => {
        const controller = new AbortController();
        const detach = attachDisconnectAbort(req, controller, res);
        const timer = setTimeout(() => controller.abort(), ms);
        return fetch(url, { ...init, signal: controller.signal }).finally(() => {
          clearTimeout(timer);
          detach();
        });
      };

      const requestDeadline = Date.now() + 8800;
      const hfCandidateModels = [...new Set([
        resolvedModelId,
        'meta-llama/Llama-3.1-8B-Instruct',
        'google/gemma-3-4b-it',
        'NousResearch/Hermes-3-Llama-3.1-8B',
        'Qwen/Qwen2.5-72B-Instruct',
        'microsoft/phi-4'
      ])];
      for (const candidateModel of hfCandidateModels) {
        const remainingMs = requestDeadline - Date.now();
        if (remainingMs < 1100) break;
        try {
          hfResponse = await hfTimeoutFetch(chatEndpoint, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${activeKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ...chatPayload, model: candidateModel })
          }, Math.min(3000, remainingMs - 300));

          // Key fallback on auth/permission rejection if fallback key configured
          if ((hfResponse.status === 401 || hfResponse.status === 403) && FALLBACK_KEY && FALLBACK_KEY !== activeKey) {
            activeKey = FALLBACK_KEY;
            const retryRemaining = requestDeadline - Date.now();
            if (retryRemaining >= 1100) {
              hfResponse = await hfTimeoutFetch(chatEndpoint, {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${activeKey}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({ ...chatPayload, model: candidateModel })
              }, Math.min(3000, retryRemaining - 300));
            }
          }

          if (hfResponse.ok) {
            const chatData = await hfResponse.json();
            generatedText = (chatData.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>\s*/gi, '');
            if (generatedText.trim()) {
              activeModelUsed = candidateModel;
              break;
            }
          }
        } catch (chatErr) {
          // Try next HF model
        }
      }
    }

    // 2. Secondary Fallback: Pipeline endpoint on router.huggingface.co
    if (!generatedText && (!hfResponse || !hfResponse.ok) && (Date.now() - startTime) < 6800) {
      try {
        const formattedInput = `<s>[SYSTEM]\n${trustedSystemPrompt}\n[/SYSTEM]\n[USER]\n${prompt}\n[/USER]\n[ASSISTANT]\n`;

        const pipelineEndpoint = `https://router.huggingface.co/hf-inference/models/${resolvedModelId}`;
        const pipeController = new AbortController();
        const pipeTimer = setTimeout(() => pipeController.abort(), 7500);
        const pipelineRes = await fetch(pipelineEndpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${activeKey}`,
            'Content-Type': 'application/json'
          },
          signal: pipeController.signal,
          body: JSON.stringify({
            inputs: formattedInput,
            parameters: {
              max_new_tokens: Math.min(maxTokens, 1500),
              temperature: Math.max(0.1, Math.min(temperature, 1.2)),
              return_full_text: false
            }
          })
        }).finally(() => clearTimeout(pipeTimer));

        if (pipelineRes.ok) {
          hfResponse = pipelineRes;
          const data = await pipelineRes.json();
          if (Array.isArray(data) && data[0]?.generated_text) {
            generatedText = data[0].generated_text;
          } else if (typeof data === 'string') {
            generatedText = data;
          } else if (data?.generated_text) {
            generatedText = data.generated_text;
          } else {
            generatedText = JSON.stringify(data);
          }
        } else if (!hfResponse) {
          hfResponse = pipelineRes;
        }
      } catch (pipelineErr) {
        // Fallback below
      }
    }

    const latencyMs = Date.now() - startTime;

    // 3. Fallback response if remote inference failed or returned non-ok
    if (!generatedText) {
      const status = hfResponse ? hfResponse.status : 503;
      return res.status(200).json({
        success: false,
        sourceType: 'unavailable',
        fallbackMode: true,
        model: activeModelUsed,
        agentId,
        text: `[Hugging Face Provider Notice]\nRemote inference temporarily unavailable (${status}).\n\nFalling back to local heuristic response for: "${prompt.slice(0, 80)}..."`,
        metrics: {
          latencyMs,
          tokensGenerated: 0,
          costEstimateUSD: 0.000000
        }
      });
    }

    return res.status(200).json({
      success: true,
      sourceType: 'real_inference',
      fallbackMode: false,
      model: activeModelUsed,
      agentId,
      text: generatedText.trim(),
      metrics: {
        latencyMs,
        tokensGenerated: Math.round(generatedText.length / 4),
        costEstimateUSD: 0.000000
      }
    });
  } catch {
    return res.status(500).json({
      error: 'HuggingFace inference failure'
    });
  }
}
