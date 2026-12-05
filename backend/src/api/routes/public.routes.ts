import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { SupabaseAdapter } from '../../auth/supabase.js';
import { CognitiveOrchestrator } from '../../cognitive-core/orchestrator.js';
import { ProviderGateway } from '../../providers/gateway.js';
import { VisitorSessionService } from '../../conversations/visitorSessionService.js';
import { AppConfig } from '../../config/env.js';

const CreateConversationSchema = z.object({
  title: z.string().max(100).optional()
});

const SendMessageSchema = z.object({
  content: z.string().trim().min(1, 'Message cannot be empty').max(2000)
});

const PublicChatSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(2000),
  sessionId: z.string().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant', 'model']),
        content: z.string().trim().min(1).max(2000)
      })
    )
    .max(20)
    .optional(),
  language: z.string().max(20).optional(),
  activeSection: z.string().max(40).optional()
});

export const publicRoutes: FastifyPluginAsync<{
  dbAdapter: SupabaseAdapter;
  orchestrator?: CognitiveOrchestrator;
  providerGateway?: ProviderGateway;
  visitorSessionService?: VisitorSessionService;
  config?: AppConfig;
}> = async (fastify: FastifyInstance, opts) => {
  const visitorService =
    opts.visitorSessionService ||
    new VisitorSessionService(opts.config || ({} as any), opts.dbAdapter);
  // 1. Read approved public portfolio knowledge (Domain A)
  fastify.get(
    '/api/v1/public/knowledge',
    {
      schema: {
        description: 'Read approved public portfolio knowledge items (Domain A)',
        tags: ['Public'],
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              knowledge: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    topic: { type: 'string' },
                    title: { type: 'string' },
                    content: { type: 'string' }
                  }
                }
              }
            }
          }
        }
      }
    },
    async (_request, reply) => {
      const defaultKnowledge = [
        {
          id: 'k1',
          topic: 'Identity',
          title: 'Adhithya Mohan',
          content: 'Full-stack software architect, hardware engineer, and creator of Mini-Adhy AI Ecosystem.'
        },
        {
          id: 'k2',
          topic: 'Architecture',
          title: 'Mini-Adhy Architecture',
          content: 'Dual-domain personal intelligence system featuring single shared cognitive core and specialist agents (JARVIS, FRIDAY, ULTRON).'
        },
        {
          id: 'k3',
          topic: 'Portfolio',
          title: 'Projects & Experience',
          content: 'Interactive 3D Quantum Arc-Reactor visualizer, React Three Fiber, Sanity CMS Studio, Fastify backend, and Supabase PostgreSQL persistence.'
        }
      ];

      return reply.status(200).send({
        success: true,
        knowledge: defaultKnowledge
      });
    }
  );

  // 2. Start a public assistant conversation session with cryptographically secure visitor session token
  fastify.post(
    '/api/v1/public/conversations',
    {
      schema: {
        description: 'Start public assistant conversation session with cryptographically bound visitor session scoping',
        tags: ['Public'],
        body: {
          type: 'object',
          properties: {
            title: { type: 'string' }
          }
        }
      }
    },
    async (request, reply) => {
      const parseResult = CreateConversationSchema.safeParse(request.body || {});
      const title = parseResult.success && parseResult.data.title ? parseResult.data.title : 'Public Portfolio Inquiry';

      const sessionHeader = request.headers['x-visitor-session-id'] as string;
      let visitorSessionId = sessionHeader;

      // Cryptographic session verification: Do not trust arbitrary unverified tokens
      if (!sessionHeader || !(await visitorService.verifySessionToken(sessionHeader))) {
        visitorSessionId = visitorService.generateSessionToken();
      }

      const conv = await visitorService.createConversation(visitorSessionId, title);

      return reply.status(201).send({
        success: true,
        conversationId: conv.id,
        visitorSessionId,
        visitorSessionToken: visitorSessionId,
        title: conv.title
      });
    }
  );

  // 3. Read visitor conversation history (strictly scoped to verified visitor session token)
  fastify.get(
    '/api/v1/public/conversations/:id',
    {
      schema: {
        description: 'Read visitor conversation history (strictly authenticated against caller session token)',
        tags: ['Public'],
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string' }
          }
        }
      }
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const sessionHeader = request.headers['x-visitor-session-id'] as string;

      // Unverified or missing session token is rejected
      if (!sessionHeader || !(await visitorService.verifySessionToken(sessionHeader))) {
        return reply.status(401).send({
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Invalid, missing, or revoked visitor session token.'
        });
      }

      const access = await visitorService.getConversation(id, sessionHeader);
      if (access.status === 'NOT_FOUND') {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: 'Conversation not found.'
        });
      }

      if (access.status === 'FORBIDDEN') {
        return reply.status(403).send({
          statusCode: 403,
          error: 'Forbidden',
          message: 'Access denied: You do not own this public conversation session.'
        });
      }

      return reply.status(200).send({
        success: true,
        conversation: access.conversation
      });
    }
  );

  // 4. Send message to public assistant conversation (Durable storage)
  fastify.post(
    '/api/v1/public/conversations/:id/messages',
    {
      schema: {
        description: 'Send message to public assistant conversation',
        tags: ['Public'],
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string' }
          }
        },
        body: {
          type: 'object',
          required: ['content'],
          properties: {
            content: { type: 'string', minLength: 1, maxLength: 2000 }
          }
        }
      }
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const sessionHeader = request.headers['x-visitor-session-id'] as string;

      if (!sessionHeader || !(await visitorService.verifySessionToken(sessionHeader))) {
        return reply.status(401).send({
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Invalid, missing, or revoked visitor session token.'
        });
      }

      const access = await visitorService.getConversation(id, sessionHeader);
      if (access.status === 'NOT_FOUND') {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: 'Conversation not found.'
        });
      }

      if (access.status === 'FORBIDDEN') {
        return reply.status(403).send({
          statusCode: 403,
          error: 'Forbidden',
          message: 'Access denied: You do not own this public conversation session.'
        });
      }

      const parseResult = SendMessageSchema.safeParse(request.body);
      if (!parseResult.success) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: parseResult.error.issues.map((i) => i.message).join(', ')
        });
      }

      // Append user message
      await visitorService.appendMessage(id, sessionHeader, 'user', parseResult.data.content);

      let assistantReply = `I received your inquiry: "${parseResult.data.content}". Adhithya specializes in full-stack architecture, cognitive agent systems, and reactive UI design.`;
      let providerName = 'public-knowledge-baseline';
      let modelName = 'mini-adhy-v1';

      if (opts.orchestrator) {
        try {
          const res = await opts.orchestrator.handleRequest({
            message: parseResult.data.content,
            isOwnerAuthenticated: false,
            visitorSessionId: sessionHeader,
            conversationId: id,
            history: (access.conversation?.messages || []).map((m) => ({ role: m.role as any, content: m.content }))
          });
          assistantReply = res.reply;
          providerName = res.provider;
          modelName = res.model;
        } catch {
          // Graceful fallback preserves truthfulness without crash
        }
      }

      // Append assistant message
      await visitorService.appendMessage(id, sessionHeader, 'assistant', assistantReply, {
        provider: providerName,
        model: modelName
      });

      return reply.status(200).send({
        success: true,
        reply: assistantReply,
        conversationId: id,
        provider: providerName,
        model: modelName
      });
    }
  );

  // 4b. Explicit Visitor Session Revocation
  fastify.post(
    '/api/v1/public/sessions/revoke',
    {
      schema: {
        description: 'Revoke an active visitor session token',
        tags: ['Public']
      }
    },
    async (request, reply) => {
      const sessionHeader = request.headers['x-visitor-session-id'] as string;
      if (!sessionHeader) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Missing x-visitor-session-id header.'
        });
      }

      await visitorService.revokeSessionToken(sessionHeader);
      return reply.status(200).send({
        success: true,
        message: 'Visitor session revoked successfully.'
      });
    }
  );

  // 5. Backwards-compatible single turn chat
  fastify.post(
    '/api/v1/public/chat',
    {
      config: {
        rateLimit: {
          max: 30,
          timeWindow: '1 minute'
        }
      },
      schema: {
        description: 'Single turn inquiry to public assistant',
        tags: ['Public'],
        body: {
          type: 'object',
          required: ['message'],
          properties: {
            message: { type: 'string', minLength: 1, maxLength: 2000 },
            sessionId: { type: 'string' }
          }
        }
      }
    },
    async (request, reply) => {
      const parseResult = PublicChatSchema.safeParse(request.body);
      if (!parseResult.success) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: parseResult.error.issues.map((i) => i.message).join(', ')
        });
      }

      const { message, sessionId, history } = parseResult.data;
      const activeSessionId = sessionId || `pub_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

      let replyContent = `Hello! I am Mini-Adhy, Adhithya's AI companion. You asked: "${message}". I am operating securely in public visitor mode with access to Adhithya's projects, experience, and technical portfolio.`;
      let providerName = 'public-knowledge-baseline';
      let modelName = 'mini-adhy-v1';

      if (opts.orchestrator) {
        try {
          const normalizedHistory = Array.isArray(history)
            ? history.map((h) => ({
                role: (h.role === 'model' || h.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
                content: h.content
              }))
            : undefined;
          const res = await opts.orchestrator.handleRequest({
            message,
            isOwnerAuthenticated: false,
            visitorSessionId: activeSessionId,
            history: normalizedHistory
          });
          replyContent = res.reply;
          providerName = res.provider;
          modelName = res.model;
        } catch {
          return reply.status(503).send({
            success: false,
            degraded: true,
            sourceType: 'unavailable',
            error: 'Backend AI providers are currently unavailable.',
            sessionId: activeSessionId
          });
        }
      }

      return reply.status(200).send({
        success: true,
        reply: replyContent,
        sessionId: activeSessionId,
        provider: providerName,
        model: modelName,
        domain: 'PUBLIC_VISITOR_SANDBOX',
        timestamp: new Date().toISOString()
      });
    }
  );

  // 6. Server-Sent Events (SSE) Streaming endpoint — real progressive response
  fastify.get(
    '/api/v1/public/chat/stream',
    {
      config: {
        rateLimit: {
          max: 20,
          timeWindow: '1 minute'
        }
      },
      schema: {
        description: 'SSE Streaming chat — real-time progressive token delivery to the browser',
        tags: ['Public'],
        querystring: {
          type: 'object',
          required: ['message'],
          properties: {
            message: { type: 'string', minLength: 1, maxLength: 1000 },
            sessionId: { type: 'string' }
          }
        }
      }
    },
    async (request, reply) => {
      const { message, sessionId } = request.query as { message: string; sessionId?: string };
      const activeSessionId = sessionId || `pub_sse_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

      // SSE headers (include CORS headers explicitly because reply.hijack() bypasses Fastify's onSend hooks)
      reply.hijack();
      const reqOrigin = request.headers.origin;
      if (reqOrigin) {
        const allowed = opts.config?.allowedOriginsList || [];
        const originAllowed = allowed.some((a) => a === '*' || a === reqOrigin);
        if (originAllowed) {
          reply.raw.setHeader('Access-Control-Allow-Origin', reqOrigin);
          reply.raw.setHeader('Access-Control-Allow-Credentials', 'true');
          reply.raw.setHeader('Vary', 'Origin');
        }
      }
      reply.raw.setHeader('Content-Type', 'text/event-stream');
      reply.raw.setHeader('Cache-Control', 'no-cache, no-transform');
      reply.raw.setHeader('Connection', 'keep-alive');
      reply.raw.setHeader('X-Accel-Buffering', 'no');
      reply.raw.flushHeaders?.();

      let clientClosed = false;
      request.raw.on('close', () => {
        clientClosed = true;
      });

      const sendEvent = (data: object) => {
        if (clientClosed || reply.raw.writableEnded) return;
        reply.raw.write(`data: ${JSON.stringify(data)}\n\n`);
      };

      // Signal stream start to the client
      sendEvent({ type: 'start', sessionId: activeSessionId });

      if (!opts.providerGateway) {
        // Graceful degradation: echo back without AI
        sendEvent({ type: 'delta', delta: `Echo (no AI configured): ${message}` });
        sendEvent({ type: 'done', provider: 'echo', model: 'none' });
        return reply.raw.end();
      }

      const systemPrompt = opts.orchestrator
        ? opts.orchestrator.buildPublicSystemPrompt(message)
        : [
            'You are Mini-Adhy, the official AI representative for Adhithya Mohan (adhy.tech).',
            'You are interacting with a PUBLIC VISITOR. Respond progressively and naturally.',
            'Knowledge boundary: Discuss only public engineering achievements, software, robotics, and published portfolio projects.',
            'Never disclose private credentials, owner conversations, or internal security tokens.',
            'Be concise, visionary, and engaging.'
          ].join('\n');

      try {
        await opts.providerGateway.stream(
          {
            messages: [{ role: 'user', content: message }],
            systemPrompt,
            privacyClass: 'PUBLIC',
            taskType: 'general',
            visitorSessionId: activeSessionId
          },
          (chunk) => {
            if (chunk.delta) {
              sendEvent({ type: 'delta', delta: chunk.delta });
            }
            if (chunk.done) {
              sendEvent({ type: 'done', provider: chunk.providerId });
            }
          }
        );
      } catch (err: any) {
        sendEvent({ type: 'error', message: 'The AI gateway encountered an issue. Please try again.' });
        request.log.error({ err: err.message, sessionId: activeSessionId }, 'SSE stream error');
      } finally {
        if (!reply.raw.writableEnded) {
          reply.raw.end();
        }
      }
    }
  );

  // Unified Portfolio Semantic Search Endpoint (#40)
  const SEARCH_INDEX = [
    { id: 'proj-iste', type: 'project', title: 'ISTE MBCET Portal', summary: 'Next.js + Sanity CMS + Supabase portal for 300+ members.', section: 'works', tags: ['Next.js', 'Sanity', 'Supabase', 'GSAP'] },
    { id: 'proj-cert', type: 'project', title: 'Automated Certificate Gen', summary: 'Bulk template rendering & automated SMTP dispatch.', section: 'works', tags: ['React', 'Node.js', 'Express'] },
    { id: 'proj-odoo', type: 'project', title: 'Odoo - KiCad BOM Sync', summary: 'Python XML-RPC daemon syncing KiCad BOMs into Odoo ERP.', section: 'works', tags: ['Python', 'Odoo', 'KiCad', 'ERP'] },
    { id: 'proj-esp32', type: 'project', title: 'Smart Lighting System (IoT)', summary: 'Closed-loop ESP32 PWM dimming with LDR & BLE.', section: 'works', tags: ['ESP32', 'Embedded C', 'IoT'] },
    { id: 'proj-miniadhy', type: 'project', title: 'Portfolio & Mini-Adhy AI', summary: 'React 19 + Fastify 10-agent cognitive monolith with W3C tracing.', section: 'works', tags: ['React 19', 'Fastify', 'Gemini', 'Groq', 'GSAP'] },
    { id: 'exp-senate', type: 'experience', title: 'Media Secretary, MBCET Senate', summary: 'Official campus communications & digital media strategy.', section: 'experience', tags: ['Leadership', 'Senate', 'Media'] },
    { id: 'exp-finance', type: 'experience', title: 'Co-Founder, Finance Club MBCET', summary: 'Director of External Affairs & financial literacy.', section: 'experience', tags: ['Finance', 'Leadership'] },
    { id: 'exp-iste', type: 'experience', title: 'Ex-Chairperson, ISTE SC MBCET', summary: 'Led 300+ student members and technical conventions.', section: 'experience', tags: ['ISTE', 'Leadership'] },
    { id: 'exp-frames', type: 'experience', title: 'Lead Photographer, FRAMES MBCET', summary: 'Documentary, portrait & institutional photography.', section: 'creative', tags: ['Photography', 'Lightroom', 'FRAMES'] },
    { id: 'skill-ece', type: 'skill', title: 'Electronics, IoT & DSP', summary: 'Arduino, ESP32, STM32 ARM, KiCad PCB, MATLAB, Simulink, GNU Radio.', section: 'skills', tags: ['STM32', 'KiCad', 'MATLAB', 'GNU Radio'] }
  ];

  fastify.get(
    '/api/search',
    {
      schema: {
        description: 'Search portfolio projects, experiences, and capabilities',
        tags: ['Public']
      }
    },
    async (request, reply) => {
      const parsed = z.object({ q: z.string().trim().min(1).max(120) }).safeParse(request.query);
      if (!parsed.success) {
        return reply.status(400).send({ success: false, error: 'Query parameter "q" is required (1-120 chars).' });
      }
      const terms = parsed.data.q.toLowerCase().split(/\s+/).filter(Boolean);
      const results = SEARCH_INDEX
        .map((item) => {
          const hay = `${item.title} ${item.summary} ${item.tags.join(' ')} ${item.type}`.toLowerCase();
          const score = terms.reduce((acc, term) => acc + (hay.includes(term) ? (item.title.toLowerCase().includes(term) ? 3 : 1) : 0), 0);
          return { ...item, score };
        })
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score);

      return reply.status(200).send({
        success: true,
        query: parsed.data.q,
        total: results.length,
        results
      });
    }
  );
};
