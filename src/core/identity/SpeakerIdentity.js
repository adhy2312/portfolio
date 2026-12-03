/**
 * ════════════════════════════════════════════════════════════════════
 *  SPEAKER IDENTITY RESOLVER — CONVERSATIONAL SELF-ID VS OWNER AUTH
 * ════════════════════════════════════════════════════════════════════
 * Single source of truth for distinguishing:
 *   1. Adhithya Mohan (Adhy) — the canonical creator Mini-Adhy represents
 *   2. The current speaker — resolved via:
 *      a) Verified owner authentication (isOwner === true) -> Adhy (owner)
 *      b) Explicit conversational self-introduction (e.g. "I'm Adhy2312" -> "Adhy",
 *         "I'm Niranjan" -> "Niranjan", "Actually, call me Niran" -> "Niran")
 *      c) Unidentified visitor -> displayName: null
 *
 * CRITICAL SECURITY INVARIANT:
 * Conversational self-identification ("Hi, I'm Adhy2312") sets conversational
 * displayName = "Adhy" for natural greeting, but NEVER grants verified owner
 * status (isVerifiedOwner remains false), owner memory, or privileged tools.
 */

const OWNER_ALIASES = new Set([
  'adhy',
  'adhithya',
  'adhithya mohan',
  'adhithya mohan s',
  'adhy2312'
]);

const NON_NAME_WORDS = new Set([
  'a', 'an', 'the', 'my', 'your', 'his', 'her', 'their', 'our', 'this', 'that', 'it',
  'good', 'fine', 'great', 'okay', 'ok', 'well', 'bad', 'doing',
  'here', 'there', 'back', 'new', 'just', 'still', 'also', 'very',
  'really', 'actually', 'basically', 'currently', 'testing', 'curious',
  'looking', 'interested', 'confused', 'lost', 'tired', 'stressed',
  'happy', 'sad', 'ready', 'sorry', 'sure', 'not', 'from', 'at', 'in',
  'on', 'with', 'for', 'to', 'of', 'trying', 'asking', 'wondering',
  'visiting', 'exploring', 'checking', 'developer', 'engineer', 'student',
  'friend', 'recruiter', 'visitor', 'human', 'person', 'someone', 'nobody', 'owner'
]);

const INTRO_PATTERNS = [
  /(?:^|[.!?,]\s*)(?:hi|hello|hey|yo|namaste|actually)?[\s,]*(?:i\s*am|i'm|im)\s+([A-Za-z][A-Za-z0-9_'-]{1,28})(?:\s+([A-Za-z][A-Za-z0-9_'-]{1,28}))?/i,
  /\bmy\s+name\s+is\s+([A-Za-z][A-Za-z0-9_'-]{1,28})(?:\s+([A-Za-z][A-Za-z0-9_'-]{1,28}))?/i,
  /\b(?:actually[\s,]*)?(?:you\s+can\s+)?call\s+me\s+([A-Za-z][A-Za-z0-9_'-]{1,28})/i,
  /\bi\s+go\s+by\s+([A-Za-z][A-Za-z0-9_'-]{1,28})/i,
  /(?:^|[.!?,]\s*)(?:hi|hello|hey|yo)?[\s,]*this\s+is\s+([A-Za-z][A-Za-z0-9_'-]{1,28})\b/i
];

function isOwnerAlias(name = '') {
  return OWNER_ALIASES.has(String(name).trim().toLowerCase());
}

function normalizeIntroducedName(rawFirst = '', rawSecond = '') {
  const first = String(rawFirst || '').trim();
  const second = rawSecond && !NON_NAME_WORDS.has(String(rawSecond).trim().toLowerCase())
    ? String(rawSecond).trim()
    : '';
  const fullCandidate = second ? `${first} ${second}` : first;

  if (isOwnerAlias(first) || isOwnerAlias(fullCandidate)) {
    return { displayName: 'Adhy', selfIdentifiedAsOwnerAlias: true };
  }

  return {
    displayName: first[0].toUpperCase() + first.slice(1),
    selfIdentifiedAsOwnerAlias: false
  };
}

/**
 * Extract an explicitly introduced speaker name from a single user message.
 * Ignores third-person references like "My friend Adhy2312".
 */
export function extractSpeakerNameFromText(text = '') {
  const input = String(text || '').trim();
  if (!input) return { name: null, selfIdentifiedAsOwnerAlias: false };

  for (const pattern of INTRO_PATTERNS) {
    const match = input.match(pattern);
    if (!match || !match[1]) continue;

    const first = match[1].trim();
    if (NON_NAME_WORDS.has(first.toLowerCase())) continue;

    const { displayName, selfIdentifiedAsOwnerAlias } = normalizeIntroducedName(first, match[2]);
    return { name: displayName, selfIdentifiedAsOwnerAlias };
  }

  return { name: null, selfIdentifiedAsOwnerAlias: false };
}

/**
 * Resolve the current speaker's identity from verified owner status,
 * current userInput, prior conversation history, and session speakerName.
 * Precedence:
 *   1. Verified owner auth -> Adhy (isVerifiedOwner: true)
 *   2. Explicit intro/correction in current userInput
 *   3. Most recent intro in conversation history
 *   4. Session-stored speakerName
 *   5. Unidentified visitor (displayName: null)
 */
export function resolveSpeakerIdentity({
  isOwner = false,
  speakerName = null,
  userInput = '',
  history = []
} = {}) {
  const verifiedOwner = isOwner === true;

  if (verifiedOwner) {
    return {
      role: 'owner',
      isVerifiedOwner: true,
      displayName: 'Adhy',
      hasKnownName: true,
      selfIdentifiedAsOwnerAlias: false
    };
  }

  // 1. Current user turn (allows explicit name introductions & corrections like "Actually, call me Niran")
  const currentExtract = extractSpeakerNameFromText(userInput);
  if (currentExtract.name) {
    return {
      role: 'visitor',
      isVerifiedOwner: false,
      displayName: currentExtract.name,
      hasKnownName: true,
      selfIdentifiedAsOwnerAlias: currentExtract.selfIdentifiedAsOwnerAlias
    };
  }

  // 2. Scan prior user turns in current conversation history (newest to oldest)
  if (Array.isArray(history)) {
    for (let i = history.length - 1; i >= 0; i--) {
      const turn = history[i];
      if (!turn || turn.role !== 'user') continue;
      const turnText = turn.parts?.[0]?.text || turn.content || turn.text || '';
      const histExtract = extractSpeakerNameFromText(turnText);
      if (histExtract.name) {
        return {
          role: 'visitor',
          isVerifiedOwner: false,
          displayName: histExtract.name,
          hasKnownName: true,
          selfIdentifiedAsOwnerAlias: histExtract.selfIdentifiedAsOwnerAlias
        };
      }
    }
  }

  // 3. Fall back to session-stored participant name if provided
  if (speakerName && typeof speakerName === 'string' && speakerName.trim()) {
    const cleanExplicit = speakerName.trim();
    if (!NON_NAME_WORDS.has(cleanExplicit.toLowerCase())) {
      const { displayName, selfIdentifiedAsOwnerAlias } = normalizeIntroducedName(cleanExplicit);
      return {
        role: 'visitor',
        isVerifiedOwner: false,
        displayName,
        hasKnownName: true,
        selfIdentifiedAsOwnerAlias
      };
    }
  }

  return {
    role: 'visitor',
    isVerifiedOwner: false,
    displayName: null,
    hasKnownName: false,
    selfIdentifiedAsOwnerAlias: false
  };
}
