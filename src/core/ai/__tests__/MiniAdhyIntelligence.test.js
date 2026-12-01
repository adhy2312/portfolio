import {
  classifyConversationTask,
  trimHistoryToBudget,
  estimateTokens,
  MiniAdhyIntelligenceService
} from '../MiniAdhyIntelligenceService';
import { PortfolioRagIndex, responseLRUCache } from '../PortfolioRagAndCache';

describe('MiniAdhyIntelligenceService — Routing, Prompt Propagation & Token Budget', () => {
  beforeEach(() => {
    responseLRUCache.clear();
    jest.restoreAllMocks();
  });

  test('classifies technical, emotional, casual, and follow-up intents accurately', () => {
    expect(classifyConversationTask('My Fastify backend is failing with 502 latency', []).category).toBe('technical');
    expect(classifyConversationTask('I feel really stressed and burnt out today', []).category).toBe('emotional');
    expect(classifyConversationTask('hey', []).category).toBe('casual');
    expect(
      classifyConversationTask('tell me more about that', [
        { role: 'user', parts: [{ text: 'hi' }] },
        { role: 'model', parts: [{ text: 'hey' }] },
        { role: 'user', parts: [{ text: 'tell me more' }] }
      ]).category
    ).toBe('contextual');
  });

  test('disables caching on emotional and multi-turn follow-up queries', () => {
    expect(classifyConversationTask('I am exhausted', []).allowCache).toBe(false);
    expect(
      classifyConversationTask('why?', [
        { role: 'user', parts: [{ text: 'a' }] },
        { role: 'model', parts: [{ text: 'b' }] },
        { role: 'user', parts: [{ text: 'why?' }] }
      ]).allowCache
    ).toBe(false);
  });

  test('trims long history to fit within token budget while starting on user turn', () => {
    const longHistory = Array.from({ length: 24 }, (_, idx) => ({
      role: idx % 2 === 0 ? 'user' : 'model',
      parts: [{ text: `Turn ${idx}: ${'x'.repeat(300)}` }]
    }));
    const trimmed = trimHistoryToBudget(longHistory, 600);
    expect(trimmed.length).toBeLessThan(longHistory.length);
    expect(trimmed[0].role).toBe('user');
    const totalToks = trimmed.reduce((acc, t) => acc + estimateTokens(t.parts[0].text), 0);
    expect(totalToks).toBeLessThanOrEqual(700);
  });

  test('propagates full compiled system_instruction and generationConfig to Gemini primary', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({
        _activeModel: 'gemini-2.5-flash',
        candidates: [{ content: { parts: [{ text: 'Detailed engineering response.' }] } }]
      })
    });

    const svc = new MiniAdhyIntelligenceService();
    const res = await svc.execute({
      userInput: 'Explain STM32 DMA architecture',
      history: [{ role: 'user', parts: [{ text: 'Explain STM32 DMA architecture' }] }],
      systemPrompt: 'CANONICAL_IDENTITY_PROMPT_V2',
      activeMode: 'beta',
      voiceLang: 'en-IN'
    });

    expect(res.success).toBe(true);
    expect(res.provider).toBe('gemini');
    expect(res.fallbackUsed).toBe(false);
    const bodySent = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(bodySent.system_instruction.parts[0].text).toContain('CANONICAL_IDENTITY_PROMPT_V2');
    expect(bodySent.generationConfig.maxOutputTokens).toBeGreaterThanOrEqual(1400);
  });

  test('falls back explicitly to local deterministic mode without masking outage as cloud success', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValue(new Error('Network offline'));

    const svc = new MiniAdhyIntelligenceService();
    const res = await svc.execute({
      userInput: 'Explain KiCad BOM sync',
      history: [{ role: 'user', parts: [{ text: 'Explain KiCad BOM sync' }] }],
      systemPrompt: 'SYSTEM_PROMPT',
      offlineFallbackBuilder: () => 'Offline grounded response.'
    });

    expect(res.success).toBe(false);
    expect(res.provider).toBe('local');
    expect(res.fallbackUsed).toBe(true);
    expect(res.text).toBe('Offline grounded response.');
  });

  test('PortfolioRagIndex indexes actual Sanity schema shapes without duplicates', () => {
    const rag = new PortfolioRagIndex();
    const count = rag.indexSanityData({
      experiences: [
        {
          organization: 'ISTE SC MBCET',
          roles: [{ title: 'Ex-Chairperson', startDate: 'Aug 2026', endDate: 'Oct 2026', description: 'Led 300+ members.' }]
        }
      ],
      achievements: [{ title: 'Senate Media Secretary', desc: 'Campus media lead.' }],
      milestones: [{ year: '2026', title: 'Finance Club', description: 'Co-founded club.', memory: 'Scale' }]
    });
    expect(count).toBe(3);
    const hits = rag.search('ISTE Chairperson 300 members', 2);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].text).toContain('Ex-Chairperson');
  });
});
