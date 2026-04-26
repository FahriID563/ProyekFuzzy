/**
 * preprocessing.ts — Modul Preprocessing Teks
 */

const abbreviations: Record<string, string> = {
  'njr': 'najir', 'njir': 'najir', 'njirr': 'najir',
  'ajg': 'anjing', 'anjg': 'anjing', 'anjr': 'anjing', 'anying': 'anjing',
  'bgst': 'bangsat', 'bngst': 'bangsat', 'bgsd': 'bangsat',
  'gblk': 'goblok', 'gblok': 'goblok', 'goblog': 'goblok',
  'tlol': 'tolol', 'tll': 'tolol',
  'kntl': 'kontol', 'kntol': 'kontol',
  'mmk': 'memek', 'mmek': 'memek',
  'jncuk': 'jancuk', 'jnck': 'jancuk', 'jncok': 'jancuk', 'cuk': 'jancuk',
  'ngntd': 'ngentod', 'ngtd': 'ngentod',
  'bngke': 'bangke', 'kmprt': 'kampret', 'kmpret': 'kampret',
  'bjngn': 'bajingan',
  'wtf': 'wtf', 'stfu': 'stfu', 'gtfo': 'gtfo',
  'fk': 'fuck', 'fck': 'fuck', 'fuk': 'fuck', 'fcking': 'fucking',
  'sht': 'shit', 'sh1t': 'shit',
  'nob': 'noob', 'n00b': 'noob', 'nub': 'noob',
  'a55': 'ass', 'b1tch': 'bitch', 'btch': 'bitch',
};

const dictionary: Record<string, number> = {
  // Ringan (2–3)
  'noob': 3, 'bot': 2, 'ez': 2, 'diff': 2, 'uninstall': 3, 'payah': 3,
  'lemah': 2, 'cupu': 3, 'newbie': 2, 'feeder': 3, 'inter': 3, 'thrower': 3,
  'afk': 2, 'report': 2, 'toxic': 3, 'cope': 2, 'ratio': 2, 'mad': 2, 'cry': 2,
  // Sedang (4–6)
  'bodoh': 5, 'goblok': 6, 'idiot': 5, 'stupid': 5, 'trash': 5, 'dog': 4,
  'bego': 5, 'tolol': 6, 'dungu': 5, 'sampah': 5, 'tai': 5, 'damn': 4,
  'suck': 4, 'loser': 4, 'useless': 5, 'shit': 5, 'crap': 4, 'dumb': 5,
  'retard': 6, 'najir': 5, 'kampret': 5, 'sialan': 5, 'brengsek': 6,
  'bangke': 5, 'bacot': 5, 'monyet': 5, 'babi': 5, 'ass': 5, 'jerk': 4,
  'wtf': 4, 'keparat': 6, 'setan': 4, 'geblek': 5, 'pekok': 5, 'oon': 4,
  // Berat (7–9)
  'anjing': 7, 'bangsat': 8, 'kontol': 9, 'memek': 9, 'fuck': 8, 'fucking': 9,
  'bitch': 7, 'asshole': 8, 'motherfucker': 9, 'cunt': 9, 'dick': 7, 'pussy': 7,
  'stfu': 7, 'gtfo': 7, 'jancuk': 8, 'asu': 7, 'ngentod': 9, 'pepek': 9,
  'pantek': 8, 'bajingan': 8, 'sundala': 8, 'pukimak': 9,
};

const phrases: Record<string, number> = {
  'gg ez': 3, 'skill issue': 3, 'go die': 8, 'kill yourself': 9,
  'shut up': 4, 'so bad': 4, 'ur trash': 6, 'delete game': 3, 'dog water': 5,
};

export interface MatchedWord {
  word: string;
  weight: number;
  type: 'word' | 'phrase';
}

export interface PreprocessingResult {
  originalText: string;
  normalizedText: string;
  matchedWords: MatchedWord[];
  rawScore: number;
  intensity: number;
}

function normalize(text: string): string {
  let normalized = text.toLowerCase().trim();
  normalized = normalized.replace(/(.)\1{2,}/g, '$1$1');
  const words = normalized.split(/\s+/);
  return words.map(w => abbreviations[w] || w).join(' ');
}

export function calculateIntensity(text: string): PreprocessingResult {
  const normalizedText = normalize(text);
  const words = normalizedText.split(/\s+/);
  let totalWeight = 0;
  const matchedWords: MatchedWord[] = [];

  const usedIndices = new Set<number>();
  for (const [phrase, weight] of Object.entries(phrases)) {
    const idx = normalizedText.indexOf(phrase);
    if (idx !== -1) {
      totalWeight += weight;
      matchedWords.push({ word: phrase, weight, type: 'phrase' });
      const phraseWords = phrase.split(/\s+/);
      const startIdx = normalizedText.substring(0, idx).split(/\s+/).length - 1;
      for (let i = 0; i < phraseWords.length; i++) {
        usedIndices.add(startIdx + i);
      }
    }
  }

  words.forEach((word, index) => {
    if (usedIndices.has(index)) return;
    const clean = word.replace(/[^a-z0-9]/g, '');
    if (dictionary[clean] !== undefined) {
      totalWeight += dictionary[clean];
      matchedWords.push({ word: clean, weight: dictionary[clean], type: 'word' });
    }
  });

  const intensity = Math.min(10, totalWeight);

  return {
    originalText: text,
    normalizedText,
    matchedWords,
    rawScore: totalWeight,
    intensity: parseFloat(intensity.toFixed(1)),
  };
}
