export type SyllableResult =
  | {
      status: 'available';
      originalWord: string;
      cleanedWord: string;
      parts: string[][];
      display: string;
      confidence: 'high' | 'approximate';
      source: 'lexicon' | 'rules';
    }
  | {
      status: 'multi-word' | 'uncertain' | 'unavailable';
      originalWord: string;
      reason: string;
    };

/**
 * Curated English syllabification dictionary for academic, dyslexia-challenging,
 * silent-letter, and irregular-hiatus words.
 */
const VERIFIED_SYLLABLES: Record<string, string[]> = {
  accessibility: ['ac', 'ces', 'si', 'bil', 'i', 'ty'],
  accommodation: ['ac', 'com', 'mo', 'da', 'tion'],
  algorithm: ['al', 'go', 'rithm'],
  ambiguous: ['am', 'big', 'u', 'ous'],
  ambiguity: ['am', 'bi', 'gu', 'i', 'ty'],
  answer: ['an', 'swer'],
  area: ['a', 're', 'a'],
  arithmetic: ['a', 'rith', 'me', 'tic'],
  assignment: ['as', 'sign', 'ment'],
  audio: ['au', 'di', 'o'],
  automatically: ['au', 'to', 'mat', 'i', 'cal', 'ly'],
  available: ['a', 'vail', 'a', 'ble'],
  beautiful: ['beau', 'ti', 'ful'],
  biology: ['bi', 'ol', 'o', 'gy'],
  castle: ['cas', 'tle'],
  chaos: ['cha', 'os'],
  characteristic: ['char', 'ac', 'ter', 'is', 'tic'],
  chemistry: ['chem', 'is', 'try'],
  communication: ['com', 'mu', 'ni', 'ca', 'tion'],
  comprehension: ['com', 'pre', 'hen', 'sion'],
  condition: ['con', 'di', 'tion'],
  confidence: ['con', 'fi', 'dence'],
  context: ['con', 'text'],
  create: ['cre', 'ate'],
  creative: ['cre', 'a', 'tive'],
  curious: ['cu', 'ri', 'ous'],
  curriculum: ['cur', 'ric', 'u', 'lum'],
  debt: ['debt'],
  decision: ['de', 'ci', 'sion'],
  definition: ['def', 'i', 'ni', 'tion'],
  deliverable: ['de', 'liv', 'er', 'a', 'ble'],
  denominator: ['de', 'nom', 'i', 'na', 'tor'],
  dependency: ['de', 'pen', 'den', 'cy'],
  different: ['dif', 'fer', 'ent'],
  difficult: ['dif', 'fi', 'cult'],
  directed: ['di', 'rec', 'ted'],
  documentation: ['doc', 'u', 'men', 'ta', 'tion'],
  dyslexia: ['dys', 'lex', 'i', 'a'],
  dyslexic: ['dys', 'lex', 'ic'],
  education: ['ed', 'u', 'ca', 'tion'],
  engineering: ['en', 'gi', 'neer', 'ing'],
  enough: ['e', 'nough'],
  environment: ['en', 'vi', 'ron', 'ment'],
  equation: ['e', 'qua', 'tion'],
  example: ['ex', 'am', 'ple'],
  explanation: ['ex', 'pla', 'na', 'tion'],
  fraction: ['frac', 'tion'],
  gnome: ['gnome'],
  honest: ['hon', 'est'],
  humidity: ['hu', 'mid', 'i', 'ty'],
  hypothesis: ['hy', 'poth', 'e', 'sis'],
  idea: ['i', 'de', 'a'],
  implementation: ['im', 'ple', 'men', 'ta', 'tion'],
  independent: ['in', 'de', 'pen', 'dent'],
  information: ['in', 'for', 'ma', 'tion'],
  instruction: ['in', 'struc', 'tion'],
  integration: ['in', 'te', 'gra', 'tion'],
  island: ['is', 'land'],
  knight: ['knight'],
  knowledge: ['knowl', 'edge'],
  known: ['known'],
  language: ['lan', 'guage'],
  library: ['li', 'brar', 'y'],
  listen: ['lis', 'ten'],
  making: ['mak', 'ing'],
  mandatory: ['man', 'da', 'to', 'ry'],
  mathematics: ['math', 'e', 'mat', 'ics'],
  meaningful: ['mean', 'ing', 'ful'],
  muscle: ['mus', 'cle'],
  necessary: ['nec', 'es', 'sar', 'y'],
  neurodiversity: ['neu', 'ro', 'di', 'ver', 'si', 'ty'],
  numerator: ['nu', 'mer', 'a', 'tor'],
  oasis: ['o', 'a', 'sis'],
  obvious: ['ob', 'vi', 'ous'],
  optional: ['op', 'tion', 'al'],
  organism: ['or', 'gan', 'ism'],
  organization: ['or', 'gan', 'i', 'za', 'tion'],
  paragraph: ['par', 'a', 'graph'],
  particularly: ['par', 'tic', 'u', 'lar', 'ly'],
  percentage: ['per', 'cen', 'tage'],
  philosophy: ['phi', 'los', 'o', 'phy'],
  phonological: ['pho', 'no', 'log', 'i', 'cal'],
  photosynthesis: ['pho', 'to', 'syn', 'the', 'sis'],
  poetry: ['po', 'et', 'ry'],
  previous: ['pre', 'vi', 'ous'],
  pronunciation: ['pro', 'nun', 'ci', 'a', 'tion'],
  psychology: ['psy', 'chol', 'o', 'gy'],
  queue: ['queue'],
  ratio: ['ra', 'ti', 'o'],
  reading: ['read', 'ing'],
  requirement: ['re', 'quire', 'ment'],
  responsibility: ['re', 'spon', 'si', 'bil', 'i', 'ty'],
  rhythm: ['rhythm'],
  science: ['sci', 'ence'],
  selection: ['se', 'lec', 'tion'],
  self: ['self'],
  sentence: ['sen', 'tence'],
  serious: ['se', 'ri', 'ous'],
  specifically: ['spe', 'cif', 'i', 'cal', 'ly'],
  structure: ['struc', 'ture'],
  subtle: ['sub', 'tle'],
  summary: ['sum', 'ma', 'ry'],
  syllable: ['syl', 'la', 'ble'],
  technology: ['tech', 'nol', 'o', 'gy'],
  temperature: ['tem', 'per', 'a', 'ture'],
  though: ['though'],
  thought: ['thought'],
  through: ['through'],
  unavailable: ['un', 'a', 'vail', 'a', 'ble'],
  understand: ['un', 'der', 'stand'],
  understanding: ['un', 'der', 'stand', 'ing'],
  university: ['u', 'ni', 'ver', 'si', 'ty'],
  various: ['va', 'ri', 'ous'],
  verification: ['ver', 'i', 'fi', 'ca', 'tion'],
  vocabulary: ['vo', 'cab', 'u', 'lar', 'y'],
  well: ['well'],
  write: ['write'],
};

const VALID_ONSETS = new Set([
  'bl', 'br', 'ch', 'cl', 'cr', 'dr', 'dw', 'fl', 'fr', 'gh', 'gl', 'gn', 'gr',
  'kn', 'ph', 'pl', 'pr', 'ps', 'qu', 'rh', 'sc', 'sh', 'sk', 'sl', 'sm', 'sn',
  'sp', 'st', 'sw', 'th', 'tr', 'tw', 'wh', 'wr',
  'chr', 'phr', 'sch', 'scr', 'shr', 'spl', 'spr', 'str', 'thr',
]);

const SINGLE_VOWEL_DIGRAPHS = new Set([
  'ai', 'au', 'aw', 'ay', 'ea', 'ee', 'ei', 'eu', 'ew', 'ey',
  'ie', 'oa', 'oe', 'oi', 'oo', 'ou', 'ow', 'oy', 'ui',
]);

function isVowel(ch: string): boolean {
  return ch === 'a' || ch === 'e' || ch === 'i' || ch === 'o' || ch === 'u' || ch === 'y';
}

function hasCoreVowel(text: string): boolean {
  return /[aeiouy]/i.test(text);
}

/**
 * Finds vowel-nucleus spans in a lowercase ASCII word, treating trailing silent -e
 * (except -Cle endings like -ble, -tle) as part of the final syllable rather than its own nucleus.
 */
function findNucleusSpans(lower: string): Array<{ start: number; end: number }> | 'uncertain' {
  const spans: Array<{ start: number; end: number }> = [];
  let i = 0;

  while (i < lower.length) {
    // Treat 'qu' as consonant onset, skipping the 'u' if followed by a vowel.
    if (lower[i] === 'q' && lower[i + 1] === 'u' && i + 2 < lower.length && isVowel(lower[i + 2]!)) {
      i += 2;
      continue;
    }

    if (!isVowel(lower[i]!)) {
      i += 1;
      continue;
    }

    // Leading 'y' acts as a consonant (yes, yellow).
    if (lower[i] === 'y' && i === 0 && lower.length > 1 && isVowel(lower[1]!)) {
      i += 1;
      continue;
    }

    const start = i;
    while (i < lower.length && isVowel(lower[i]!)) {
      i += 1;
    }
    const cluster = lower.slice(start, i);

    if (cluster.length >= 3) {
      return 'uncertain';
    }
    if (cluster.length === 2 && !SINGLE_VOWEL_DIGRAPHS.has(cluster)) {
      // Vowel hiatus (e.g. io, ia, ua, eo) can split differently across English words.
      return 'uncertain';
    }

    spans.push({ start, end: i });
  }

  // Drop trailing silent 'e' nucleus if preceded by a consonant + earlier nucleus,
  // except for syllabic -Cle endings (table, little, subtle).
  if (spans.length >= 2) {
    const last = spans[spans.length - 1]!;
    if (
      last.start === lower.length - 1 &&
      lower[last.start] === 'e' &&
      last.start >= 2
    ) {
      const prev = lower[last.start - 1]!;
      const prev2 = lower[last.start - 2]!;
      const isSyllabicLe = prev === 'l' && !isVowel(prev2);
      if (!isSyllabicLe) {
        spans.pop();
      }
    }
  }

  return spans;
}

function preserveCasing(original: string, syllableSlices: Array<[number, number]>): string[] {
  return syllableSlices.map(([s, e]) => original.slice(s, e));
}

function syllabifyPart(
  part: string,
): { syllables: string[]; source: 'lexicon' | 'rules'; confidence: 'high' | 'approximate' } | null {
  const lower = part.toLowerCase();
  const dictEntry = VERIFIED_SYLLABLES[lower];
  if (dictEntry) {
    // Re-apply original casing slice by slice if lengths match.
    let offset = 0;
    const cased = dictEntry.map((syl) => {
      const slice = part.slice(offset, offset + syl.length);
      offset += syl.length;
      return slice.length === syl.length ? slice : syl;
    });
    return { syllables: offset === part.length ? cased : dictEntry, source: 'lexicon', confidence: 'high' };
  }

  if (part.length <= 2) {
    return { syllables: [part], source: 'rules', confidence: 'approximate' };
  }

  if (!hasCoreVowel(lower)) {
    return null;
  }

  const spans = findNucleusSpans(lower);
  if (spans === 'uncertain' || spans.length === 0) {
    return null;
  }

  if (spans.length === 1) {
    return { syllables: [part], source: 'rules', confidence: 'approximate' };
  }

  const cuts: number[] = [0];
  for (let idx = 0; idx < spans.length - 1; idx += 1) {
    const leftEnd = spans[idx]!.end;
    const rightStart = spans[idx + 1]!.start;
    const cluster = lower.slice(leftEnd, rightStart);

    if (cluster.length === 0) {
      return null;
    }

    if (cluster.length === 1) {
      // Single consonant defaults to onset of the next syllable (V-CV).
      cuts.push(leftEnd);
      continue;
    }

    // Check if the last 2 or 3 consonants form a valid English onset cluster.
    let splitOffset = 1;
    if (cluster.length >= 3 && VALID_ONSETS.has(cluster.slice(-3))) {
      splitOffset = cluster.length - 3;
    } else if (VALID_ONSETS.has(cluster.slice(-2))) {
      splitOffset = cluster.length - 2;
    }
    if (splitOffset === 0) {
      splitOffset = 1;
    }

    cuts.push(leftEnd + splitOffset);
  }
  cuts.push(part.length);

  const slices: Array<[number, number]> = [];
  for (let i = 0; i < cuts.length - 1; i += 1) {
    const s = cuts[i]!;
    const e = cuts[i + 1]!;
    if (e <= s) return null;
    slices.push([s, e]);
  }

  return {
    syllables: preserveCasing(part, slices),
    source: 'rules',
    confidence: 'approximate',
  };
}

/**
 * Strips leading/trailing punctuation and returns a conservative English syllable breakdown
 * for a single word. Multi-word, non-Latin, acronym, or ambiguous inputs fail gracefully.
 */
export function analyzeWordSyllables(rawInput: string): SyllableResult {
  const originalWord = rawInput.trim();
  if (!originalWord) {
    return {
      status: 'unavailable',
      originalWord,
      reason: 'No word provided.',
    };
  }

  if (/\s/.test(originalWord)) {
    return {
      status: 'multi-word',
      originalWord,
      reason: 'Syllable breakdown is available for single words only.',
    };
  }

  const cleaned = originalWord.replace(/^[^A-Za-z0-9-]+|[^A-Za-z0-9-]+$/g, '');
  if (!cleaned || /\d/.test(cleaned)) {
    return {
      status: 'unavailable',
      originalWord,
      reason: 'Syllable breakdown is unavailable for numbers or symbols.',
    };
  }

  const rawParts = cleaned.split('-');
  if (rawParts.some((p) => !/^[A-Za-z]+$/.test(p))) {
    return {
      status: 'unavailable',
      originalWord,
      reason: 'Syllable breakdown supports standard English alphabetic words only.',
    };
  }

  if (rawParts.some((p) => p.length >= 2 && p === p.toUpperCase())) {
    return {
      status: 'unavailable',
      originalWord,
      reason: 'Acronyms and all-caps abbreviations are not split into syllables.',
    };
  }

  const parts: string[][] = [];
  let source: 'lexicon' | 'rules' = 'lexicon';
  let confidence: 'high' | 'approximate' = 'high';

  for (const part of rawParts) {
    const res = syllabifyPart(part);
    if (!res) {
      return {
        status: 'uncertain',
        originalWord,
        reason: 'Syllable boundaries for this word are uncertain; showing original spelling.',
      };
    }
    parts.push(res.syllables);
    if (res.source === 'rules') source = 'rules';
    if (res.confidence === 'approximate') confidence = 'approximate';
  }

  const display = parts.map((group) => group.join(' · ')).join(' - ');

  return {
    status: 'available',
    originalWord,
    cleanedWord: cleaned,
    parts,
    display,
    confidence,
    source,
  };
}
