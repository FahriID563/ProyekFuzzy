/**
 * fuzzy.ts — Fuzzy Logic Engine (Metode Mamdani)
 * Modul inti sistem inferensi fuzzy untuk Toximeter.
 */

export interface FuzzySet {
  [setName: string]: (x: number) => number;
}

export interface FuzzyVariable {
  name: string;
  range: [number, number];
  sets: FuzzySet;
  setColors: { [setName: string]: string };
}

export interface FuzzyRule {
  id: number;
  conditions: { [varName: string]: string };
  output: string;
}

export interface EvaluatedRule {
  ruleId: number;
  conditions: { [varName: string]: string };
  conditionStrengths: { [varName: string]: number };
  firingStrength: number;
  outputSet: string;
}

export interface FuzzyResult {
  inputs: { [varName: string]: number };
  fuzzified: { [varName: string]: { [setName: string]: number } };
  evaluatedRules: EvaluatedRule[];
  aggregatedShape: { x: number; y: number }[];
  crispOutput: number;
}

/* =========================================
   FUNGSI KEANGGOTAAN (Membership Functions)
   ========================================= */

export function triangular(x: number, a: number, b: number, c: number): number {
  if (x <= a || x >= c) return 0;
  if (x <= b) return (x - a) / (b - a);
  return (c - x) / (c - b);
}

export function leftShoulder(x: number, a: number, b: number): number {
  if (x <= a) return 1;
  if (x >= b) return 0;
  return (b - x) / (b - a);
}

export function rightShoulder(x: number, a: number, b: number): number {
  if (x <= a) return 0;
  if (x >= b) return 1;
  return (x - a) / (b - a);
}

/* =========================================
   VARIABEL & RULE DEFINITIONS
   ========================================= */

export const inputVariables: { [key: string]: FuzzyVariable } = {
  kata_intensity: {
    name: 'Intensitas Kata',
    range: [0, 10],
    sets: {
      NETRAL: (x: number) => leftShoulder(x, 0, 4),
      SEDANG: (x: number) => triangular(x, 2, 5, 8),
      KASAR: (x: number) => rightShoulder(x, 6, 10),
    },
    setColors: { NETRAL: '#22c55e', SEDANG: '#eab308', KASAR: '#ef4444' },
  },
  message_frequency: {
    name: 'Frekuensi Pesan',
    range: [0, 10],
    sets: {
      JARANG: (x: number) => leftShoulder(x, 0, 4),
      SEDANG: (x: number) => triangular(x, 2, 5, 8),
      SPAM: (x: number) => rightShoulder(x, 6, 10),
    },
    setColors: { JARANG: '#22c55e', SEDANG: '#eab308', SPAM: '#ef4444' },
  },
  round_context: {
    name: 'Konteks Ronde',
    range: [0, 10],
    sets: {
      MENANG: (x: number) => leftShoulder(x, 0, 4),
      NETRAL: (x: number) => triangular(x, 2, 5, 8),
      ECO_KALAH: (x: number) => rightShoulder(x, 6, 10),
    },
    setColors: { MENANG: '#22c55e', NETRAL: '#eab308', ECO_KALAH: '#ef4444' },
  },
};

export const outputVariable: FuzzyVariable = {
  name: 'Skor Toksisitas',
  range: [0, 100],
  sets: {
    SANGAT_RENDAH: (x: number) => triangular(x, 0, 10, 25),
    RENDAH: (x: number) => triangular(x, 10, 25, 45),
    SEDANG: (x: number) => triangular(x, 30, 50, 70),
    TINGGI: (x: number) => triangular(x, 55, 72, 85),
    SANGAT_TINGGI: (x: number) => triangular(x, 75, 92, 100),
  },
  setColors: {
    SANGAT_RENDAH: '#22c55e',
    RENDAH: '#4ade80',
    SEDANG: '#eab308',
    TINGGI: '#f97316',
    SANGAT_TINGGI: '#ef4444',
  },
};

export const rules: FuzzyRule[] = [
  // Original rules
  { id: 1, conditions: { kata_intensity: 'NETRAL', message_frequency: 'JARANG', round_context: 'MENANG' }, output: 'SANGAT_RENDAH' },
  { id: 2, conditions: { kata_intensity: 'NETRAL', message_frequency: 'JARANG', round_context: 'NETRAL' }, output: 'SANGAT_RENDAH' },
  { id: 3, conditions: { kata_intensity: 'NETRAL', message_frequency: 'SEDANG', round_context: 'ECO_KALAH' }, output: 'RENDAH' },
  { id: 4, conditions: { kata_intensity: 'SEDANG', message_frequency: 'JARANG', round_context: 'MENANG' }, output: 'RENDAH' },
  { id: 5, conditions: { kata_intensity: 'SEDANG', message_frequency: 'SEDANG', round_context: 'NETRAL' }, output: 'SEDANG' },
  { id: 6, conditions: { kata_intensity: 'SEDANG', message_frequency: 'SEDANG', round_context: 'ECO_KALAH' }, output: 'TINGGI' },
  { id: 7, conditions: { kata_intensity: 'KASAR', message_frequency: 'SEDANG', round_context: 'NETRAL' }, output: 'TINGGI' },
  { id: 8, conditions: { kata_intensity: 'KASAR', message_frequency: 'SPAM', round_context: 'NETRAL' }, output: 'SANGAT_TINGGI' },
  { id: 9, conditions: { kata_intensity: 'KASAR', message_frequency: 'SPAM', round_context: 'ECO_KALAH' }, output: 'SANGAT_TINGGI' },
  
  // New rules for KASAR but JARANG (Single toxic message)
  { id: 10, conditions: { kata_intensity: 'KASAR', message_frequency: 'JARANG', round_context: 'MENANG' }, output: 'SEDANG' },
  { id: 11, conditions: { kata_intensity: 'KASAR', message_frequency: 'JARANG', round_context: 'NETRAL' }, output: 'TINGGI' },
  { id: 12, conditions: { kata_intensity: 'KASAR', message_frequency: 'JARANG', round_context: 'ECO_KALAH' }, output: 'SANGAT_TINGGI' },
  
  // New rules to cover other KASAR combinations
  { id: 13, conditions: { kata_intensity: 'KASAR', message_frequency: 'SEDANG', round_context: 'MENANG' }, output: 'TINGGI' },
  { id: 14, conditions: { kata_intensity: 'KASAR', message_frequency: 'SEDANG', round_context: 'ECO_KALAH' }, output: 'SANGAT_TINGGI' },
  { id: 15, conditions: { kata_intensity: 'KASAR', message_frequency: 'SPAM', round_context: 'MENANG' }, output: 'SANGAT_TINGGI' },
];

/* =========================================
   LANGKAH 3 — FUZZIFIKASI
   ========================================= */

export function fuzzify(variableName: string, crispValue: number): { [setName: string]: number } {
  const variable = inputVariables[variableName];
  const result: { [setName: string]: number } = {};
  for (const [setName, fn] of Object.entries(variable.sets)) {
    result[setName] = parseFloat(fn(crispValue).toFixed(4));
  }
  return result;
}

export function fuzzifyAll(inputs: { [varName: string]: number }): { [varName: string]: { [setName: string]: number } } {
  const result: { [varName: string]: { [setName: string]: number } } = {};
  for (const [varName, value] of Object.entries(inputs)) {
    result[varName] = fuzzify(varName, value);
  }
  return result;
}

/* =========================================
   LANGKAH 4 — EVALUASI RULE (Inference)
   ========================================= */

export function evaluateRules(fuzzifiedInputs: { [varName: string]: { [setName: string]: number } }): EvaluatedRule[] {
  return rules.map(rule => {
    const strengths: { [varName: string]: number } = {};
    for (const [varName, setName] of Object.entries(rule.conditions)) {
      strengths[varName] = fuzzifiedInputs[varName][setName];
    }
    const firingStrength = parseFloat(Math.min(...Object.values(strengths)).toFixed(4));
    return {
      ruleId: rule.id,
      conditions: rule.conditions,
      conditionStrengths: strengths,
      firingStrength,
      outputSet: rule.output,
    };
  });
}

/* =========================================
   LANGKAH 5 — DEFUZZIFIKASI (Centroid)
   ========================================= */

export function defuzzify(evaluatedRules: EvaluatedRule[]): number {
  const step = 0.1;
  const [min, max] = outputVariable.range;
  let numerator = 0;
  let denominator = 0;

  for (let x = min; x <= max; x = parseFloat((x + step).toFixed(1))) {
    let aggregated = 0;
    for (const rule of evaluatedRules) {
      if (rule.firingStrength > 0) {
        const mu = outputVariable.sets[rule.outputSet](x);
        const clipped = Math.min(rule.firingStrength, mu);
        aggregated = Math.max(aggregated, clipped);
      }
    }
    numerator += x * aggregated;
    denominator += aggregated;
  }

  return denominator === 0 ? 0 : parseFloat((numerator / denominator).toFixed(2));
}

export function getAggregatedShape(evaluatedRules: EvaluatedRule[]): { x: number; y: number }[] {
  const step = 0.5;
  const [min, max] = outputVariable.range;
  const points: { x: number; y: number }[] = [];
  for (let x = min; x <= max; x = parseFloat((x + step).toFixed(1))) {
    let aggregated = 0;
    for (const rule of evaluatedRules) {
      if (rule.firingStrength > 0) {
        const mu = outputVariable.sets[rule.outputSet](x);
        const clipped = Math.min(rule.firingStrength, mu);
        aggregated = Math.max(aggregated, clipped);
      }
    }
    points.push({ x, y: parseFloat(aggregated.toFixed(4)) });
  }
  return points;
}

/* =========================================
   METODE UTAMA — INFERENSI LENGKAP
   ========================================= */

export function infer(inputs: { [varName: string]: number }): FuzzyResult {
  const fuzzified = fuzzifyAll(inputs);
  const evaluated = evaluateRules(fuzzified);
  const aggregatedShape = getAggregatedShape(evaluated);
  const crispOutput = defuzzify(evaluated);

  return {
    inputs,
    fuzzified,
    evaluatedRules: evaluated,
    aggregatedShape,
    crispOutput,
  };
}
