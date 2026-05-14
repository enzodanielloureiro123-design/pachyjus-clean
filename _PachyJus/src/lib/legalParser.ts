// Parser de texto bruto da legislação (ex.: copiado do Planalto) para o
// formato `LawArticle` consumido pelo app. Faz uma faxina prévia removendo
// metadados oficiais (Vide / Incluído / Redação / Revogado), fatia por
// linhas, ignora itens revogados e aplica herança hierárquica
// (Artigo → Parágrafo / Inciso / Alínea).

import type { LawArticle } from "@/data/lawsData";

// Remove anotações entre parênteses do tipo "(Vide ...)", "(Incluído ...)",
// "(Redação ...)" e "(Revogado ...)" — case-insensitive, multilinha.
const META_RE =
  /\((?:vide|incluíd[oa]|inclu[ií]d[oa]|reda[çc][ãa]o|revogad[oa])[^)]*\)/gi;

function sanitize(raw: string): string {
  return raw
    .replace(META_RE, "")
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n");
}

// Slug simples para compor IDs estáveis.
function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

type LineKind = "artigo" | "paragrafo" | "inciso" | "alinea" | "texto";

interface Classified {
  kind: LineKind;
  label: string; // rótulo curto (ex.: "Art. 5º", "I", "§ 1º", "a")
  body: string; // texto restante após o rótulo
}

// Detecta o tipo da linha e separa rótulo + corpo.
function classify(line: string): Classified {
  // Artigo: "Art. 5º ...", "Art 5 ...", "Artigo 5º ..."
  const mArt = line.match(/^(Art(?:igo)?\.?\s*\d+[ºo]?(?:-[A-Z])?)\s*[-–.]?\s*(.*)$/i);
  if (mArt) return { kind: "artigo", label: normalizeArt(mArt[1]), body: mArt[2] };

  // Parágrafo: "§ 1º ..." ou "Parágrafo único ..."
  const mPar = line.match(/^(§\s*\d+[ºo]?|Parágrafo\s+único)\s*[-–.]?\s*(.*)$/i);
  if (mPar) return { kind: "paragrafo", label: mPar[1].replace(/\s+/g, " "), body: mPar[2] };

  // Inciso (romanos): "I - ...", "XLII - ..."
  const mInc = line.match(/^([IVXLCDM]+)\s*[-–]\s*(.*)$/);
  if (mInc) return { kind: "inciso", label: mInc[1], body: mInc[2] };

  // Alínea: "a) ..."
  const mAli = line.match(/^([a-z])\)\s*(.*)$/);
  if (mAli) return { kind: "alinea", label: mAli[1], body: mAli[2] };

  return { kind: "texto", label: "", body: line };
}

function normalizeArt(label: string): string {
  // Padroniza "Art 5" / "Artigo 5" → "Art. 5º"
  const m = label.match(/(\d+)([ºo]?)(-[A-Z])?/i);
  if (!m) return label;
  const sup = m[2] ? "º" : "º";
  return `Art. ${m[1]}${sup}${m[3] ?? ""}`;
}

function isRevogado(body: string): boolean {
  return /^revogad[oa]\.?$/i.test(body.trim());
}

export function parseLegalText(
  rawText: string,
  trilhaSigla: string,
  materia: string,
  diploma: string,
): LawArticle[] {
  const cleaned = sanitize(rawText);
  const lines = cleaned
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const out: LawArticle[] = [];
  let currentArt: string | null = null;
  let currentInciso: string | null = null;

  lines.forEach((line, i) => {
    const { kind, label, body } = classify(line);
    const text = body.trim();

    if (kind === "artigo") {
      currentArt = label;
      currentInciso = null;
      if (!text || isRevogado(text)) return;
      const artigo = `${label}, caput`;
      out.push({
        id: `${slugify(diploma)}-${slugify(artigo)}-${i}`,
        trilhaSigla,
        materia,
        diploma,
        artigo,
        textoCompleto: text,
      });
      return;
    }

    if (!currentArt) return; // linha antes de qualquer artigo: ignora
    if (!text || isRevogado(text)) return;

    let artigo = currentArt;
    if (kind === "paragrafo") {
      currentInciso = null;
      artigo = `${currentArt}, ${label}`;
    } else if (kind === "inciso") {
      currentInciso = label;
      artigo = `${currentArt}, ${label}`;
    } else if (kind === "alinea") {
      artigo = currentInciso
        ? `${currentArt}, ${currentInciso}, ${label})`
        : `${currentArt}, ${label})`;
    } else {
      // continuação de texto — anexa ao último item, se houver
      const last = out[out.length - 1];
      if (last) last.textoCompleto = `${last.textoCompleto} ${text}`.trim();
      return;
    }

    out.push({
      id: `${slugify(diploma)}-${slugify(artigo)}-${i}`,
      trilhaSigla,
      materia,
      diploma,
      artigo,
      textoCompleto: text,
    });
  });

  return out;
}
