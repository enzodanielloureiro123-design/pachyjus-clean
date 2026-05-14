// Motor de Auto-Cloze (geração automática de lacunas) para a Revisão.
//
// `CONCURSO_KEYWORDS` lista termos vitais em provas jurídicas — sempre que o
// texto contiver um deles, ele vira lacuna. Se nenhum for encontrado,
// escolhemos 1–2 palavras "longas" aleatórias para garantir o exercício.

export const CONCURSO_KEYWORDS: string[] = [
  "imprescritível",
  "inafiançável",
  "privativo",
  "vedado",
  "vedada",
  "salvo",
  "exclusivo",
  "exclusiva",
  "obrigatório",
  "obrigatória",
  "facultativo",
  "facultativa",
  "anos",
  "dias",
  "meses",
  "horas",
  "brasileiros",
  "estrangeiros",
  "homens",
  "mulheres",
  "irrevogável",
  "inviolável",
  "conceder-se-á",
  "livre",
  "iguais",
  "flagrante",
  "judicial",
  "reclusão",
  "detenção",
  "multa",
];

export type ClozeSegment =
  | { type: "text"; value: string }
  | { type: "blank"; index: number; answer: string };

export interface ClozeResult {
  segments: ClozeSegment[];
  answers: string[];
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const KEYWORD_SET = new Set(CONCURSO_KEYWORDS.map(normalize));

// Captura palavras (incluindo letras acentuadas, hífen e apóstrofos).
const WORD_RE = /[\p{L}][\p{L}\p{N}'’\-]*/gu;

interface WordMatch {
  start: number;
  end: number;
  word: string;
}

export function generateClozeText(text: string): ClozeResult {
  const words: WordMatch[] = [];
  for (const m of text.matchAll(WORD_RE)) {
    words.push({
      start: m.index ?? 0,
      end: (m.index ?? 0) + m[0].length,
      word: m[0],
    });
  }

  // 1) Palavras-gatilho do dicionário.
  const chosen = new Set<number>();
  words.forEach((w, i) => {
    if (KEYWORD_SET.has(normalize(w.word))) chosen.add(i);
  });

  // 2) Fallback determinístico (sem Math.random — evita hydration mismatch):
  // pega as 2 palavras mais longas (>5 letras), em posições espaçadas.
  if (chosen.size === 0) {
    const candidates = words
      .map((w, i) => ({ w, i }))
      .filter(({ w }) => w.word.length > 5)
      .sort((a, b) => b.w.word.length - a.w.word.length || a.i - b.i);
    const take = Math.min(2, candidates.length);
    for (let k = 0; k < take; k++) chosen.add(candidates[k].i);
  }

  // 3) Monta os segmentos preservando texto, espaços e pontuação originais.
  const segments: ClozeSegment[] = [];
  const answers: string[] = [];
  let cursor = 0;
  words.forEach((w, i) => {
    if (w.start > cursor) {
      segments.push({ type: "text", value: text.slice(cursor, w.start) });
    }
    if (chosen.has(i)) {
      const idx = answers.length;
      answers.push(w.word);
      segments.push({ type: "blank", index: idx, answer: w.word });
    } else {
      segments.push({ type: "text", value: w.word });
    }
    cursor = w.end;
  });
  if (cursor < text.length) {
    segments.push({ type: "text", value: text.slice(cursor) });
  }

  return { segments, answers };
}

// Gera 4 alternativas (combinações de preenchimento) a partir do gabarito.
// Determinístico: usa um hash simples do texto como seed.
export function generateChoiceOptions(
  answers: string[],
  seedText: string,
): { options: string[][]; correctIndex: number } {
  if (answers.length === 0) return { options: [], correctIndex: 0 };

  let h = 5381;
  for (let i = 0; i < seedText.length; i++) h = ((h << 5) + h + seedText.charCodeAt(i)) | 0;
  const rand = (n: number) => {
    h = (h * 1103515245 + 12345) | 0;
    return Math.abs(h) % n;
  };

  const pool = Array.from(new Set([...CONCURSO_KEYWORDS, ...answers]));
  const correct = [...answers];

  const makeDistractor = (): string[] =>
    answers.map((a) => {
      if (rand(10) < 6) {
        let pick = pool[rand(pool.length)];
        if (pick === a && pool.length > 1)
          pick = pool[(rand(pool.length - 1) + 1) % pool.length];
        return pick;
      }
      return a;
    });

  const eq = (a: string[], b: string[]) =>
    a.length === b.length && a.every((v, i) => v === b[i]);

  const options: string[][] = [correct];
  let safety = 40;
  while (options.length < 4 && safety-- > 0) {
    const d = makeDistractor();
    if (!options.some((o) => eq(o, d))) options.push(d);
  }
  while (options.length < 4) {
    const filler = correct.map((c, i) => (i === 0 ? pool[(options.length + i) % pool.length] : c));
    if (!options.some((o) => eq(o, filler))) options.push(filler);
    else break;
  }

  const indices = options.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const shuffled = indices.map((i) => options[i]);
  const correctIndex = indices.indexOf(0);
  return { options: shuffled, correctIndex };
}

// Compara resposta do usuário com o gabarito (case e acento-insensível).
export function isClozeAnswerCorrect(user: string, expected: string): boolean {
  const u = normalize(user.trim());
  if (!u) return false;
  return u === normalize(expected);
}
