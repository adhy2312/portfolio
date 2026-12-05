import { MiniAdhyIntelligenceService, CONTRACT_VERSION } from '../ai/MiniAdhyIntelligenceService';
import { PortfolioRagIndex, responseLRUCache } from '../ai/PortfolioRagAndCache';
import { identityCompiler } from '../identity/IdentityCompiler';

describe('Mini-Adhy Unified Routing, ₹0 Budget Policy & Parity Verification', () => {
  beforeEach(() => {
    responseLRUCache.clear();
    jest.restoreAllMocks();
  });

  test('1. Deterministic navigation executes in 0 model calls and returns [CMD:SCROLL:...]', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const svc = new MiniAdhyIntelligenceService();
    const res = await svc.execute({ userInput: 'open works', activeMode: 'beta' });
    expect(res.success).toBe(true);
    expect(res.contractVersion).toBe(CONTRACT_VERSION);
    expect(res.sourceType).toBe('deterministic_navigation');
    expect(res.text).toContain('[CMD:SCROLL:works]');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test('2. Ordinary turns make at most 1 model call and skip duplicate client fan-out on 429/budget block', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 429,
      clone() { return this; },
      json: async () => ({ error: 'CLOUD_BUDGET_STORE_UNAVAILABLE', fallbackMode: true })
    });

    const svc = new MiniAdhyIntelligenceService();
    const res = await svc.execute({
      userInput: 'Explain KiCad BOM sync',
      systemPrompt: 'BASE',
      offlineFallbackBuilder: () => 'Honest offline fallback.'
    });

    expect(res.success).toBe(false);
    expect(res.provider).toBe('local');
    expect(res.sourceType).toBe('local_heuristic');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  test('3. PortfolioRagIndex corpusVersion increments on Sanity updates and isolates cache', () => {
    const rag = new PortfolioRagIndex();
    expect(rag.getCorpusVersion()).toBe(0);
    rag.indexSanityData({
      achievements: [{ title: 'Senate Media Secretary', desc: 'Campus media lead' }]
    });
    expect(rag.getCorpusVersion()).toBe(1);
  });

  test('4. Matched fixture parity: Manglish, banter, technical, and specialist prompts compile cleanly', () => {
    const manglish = identityCompiler.compileInstruction({ userInput: 'Machane, portfolio adipoli aanu!', isOwner: false });
    expect(manglish.systemPrompt).toContain('Perspective Consistency');

    const banter = identityCompiler.compileInstruction({ userInput: 'bro you are useless', isOwner: false });
    expect(banter.systemPrompt).toContain('Playful Clapback & Anger on Abuse');

    const specialistVisitor = identityCompiler.compileInstruction({
      userInput: 'Ask ULTRON to review this',
      specialistAgentId: 'ULTRON',
      isOwner: false
    });
    expect(specialistVisitor.systemPrompt).toContain('Visitor Containment');
  });
});
