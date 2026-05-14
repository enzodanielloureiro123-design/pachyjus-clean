// Mock dataset of "Lei Seca" articles for PachyJus.
// Each article exposes the full text plus structured "blanks" used by the
// Revisão Espaçada (fill-in-the-blank) screen, and a list of `highlights`
// so the Reading screen can emphasize prazos / verbos / palavras-chave.

export type ArticleBlank = {
  // Token to remove from the text (must appear in `text` exactly once).
  answer: string;
  // Distractors shown together with the correct answer as chips.
  options: string[];
};

export type Article = {
  id: string;
  code: "CF" | "CP" | "CPP" | "CC" | "LEP" | "CTN";
  reference: string; // e.g. "Art. 5º, IV"
  title: string;
  text: string;
  highlights: string[]; // substrings to bold/destacar in reading mode
  blanks: ArticleBlank[];
  mnemonic: string; // dica do PachyJus
  flashcard?: { front: string; back: string };
};

export const ARTICLES: Article[] = [
  {
    id: "cf-5-iv",
    code: "CF",
    reference: "CF/88 — Art. 5º, IV",
    title: "Liberdade de manifestação",
    text: "É livre a manifestação do pensamento, sendo vedado o anonimato.",
    highlights: ["livre", "vedado", "anonimato"],
    blanks: [
      { answer: "vedado", options: ["vedado", "permitido", "tolerado", "facultado"] },
    ],
    mnemonic:
      "Pode falar à vontade — mas com a cara à mostra. Anonimato é VEDADO (não é só desaconselhado).",
    flashcard: {
      front: "O anonimato na manifestação do pensamento é permitido?",
      back: "Não. A CF assegura a livre manifestação, mas VEDA o anonimato (Art. 5º, IV).",
    },
  },
  {
    id: "cf-5-xi",
    code: "CF",
    reference: "CF/88 — Art. 5º, XI",
    title: "Inviolabilidade do domicílio",
    text:
      "A casa é asilo inviolável do indivíduo, ninguém nela podendo penetrar sem consentimento do morador, salvo em caso de flagrante delito ou desastre, ou para prestar socorro, ou, durante o dia, por determinação judicial.",
    highlights: ["inviolável", "flagrante delito", "desastre", "prestar socorro", "durante o dia", "determinação judicial"],
    blanks: [
      { answer: "flagrante delito", options: ["flagrante delito", "fundada suspeita", "investigação", "denúncia anônima"] },
      { answer: "durante o dia", options: ["durante o dia", "a qualquer hora", "à noite", "em horário comercial"] },
    ],
    mnemonic:
      "FDS — Flagrante, Desastre, Socorro entram a qualquer hora. Ordem judicial? Só DURANTE O DIA. Polícia não é vampiro.",
    flashcard: {
      front: "Ordem judicial autoriza ingresso domiciliar à noite?",
      back: "Não. Apenas DURANTE O DIA. À noite, só com flagrante, desastre, socorro ou consentimento.",
    },
  },
  {
    id: "cp-121",
    code: "CP",
    reference: "CP — Art. 121",
    title: "Homicídio simples",
    text: "Matar alguém. Pena: reclusão, de 6 a 20 anos.",
    highlights: ["Matar alguém", "reclusão", "6 a 20 anos"],
    blanks: [
      { answer: "6 a 20 anos", options: ["6 a 20 anos", "4 a 12 anos", "12 a 30 anos", "8 a 16 anos"] },
    ],
    mnemonic: "6 a 20 = base. Hediondo só no qualificado. Não confunda com latrocínio (20 a 30).",
    flashcard: {
      front: "Pena do homicídio simples?",
      back: "Reclusão de 6 a 20 anos.",
    },
  },
  {
    id: "cpp-283",
    code: "CPP",
    reference: "CPP — Art. 283",
    title: "Prisão",
    text:
      "Ninguém poderá ser preso senão em flagrante delito ou por ordem escrita e fundamentada da autoridade judiciária competente, em decorrência de prisão cautelar ou em virtude de condenação criminal transitada em julgado.",
    highlights: ["flagrante delito", "ordem escrita e fundamentada", "autoridade judiciária", "transitada em julgado"],
    blanks: [
      { answer: "escrita e fundamentada", options: ["escrita e fundamentada", "verbal", "sigilosa", "administrativa"] },
      { answer: "transitada em julgado", options: ["transitada em julgado", "de 2ª instância", "recorrível", "provisória"] },
    ],
    mnemonic: "Sem flagrante? Só com papel assinado pelo juiz. Condenação solta gente só depois do trânsito em julgado.",
  },
  {
    id: "cc-104",
    code: "CC",
    reference: "CC — Art. 104",
    title: "Validade do negócio jurídico",
    text:
      "A validade do negócio jurídico requer agente capaz; objeto lícito, possível, determinado ou determinável; e forma prescrita ou não defesa em lei.",
    highlights: ["agente capaz", "lícito", "possível", "determinado ou determinável", "forma prescrita", "não defesa em lei"],
    blanks: [
      { answer: "capaz", options: ["capaz", "maior", "habilitado", "registrado"] },
      { answer: "lícito", options: ["lícito", "moral", "oneroso", "consensual"] },
    ],
    mnemonic: "AOF: Agente (capaz), Objeto (LPD — lícito/possível/determinável), Forma (livre, salvo exigência legal).",
    flashcard: {
      front: "Requisitos de validade do negócio jurídico (Art. 104, CC)?",
      back: "Agente capaz; objeto lícito, possível, determinado ou determinável; forma prescrita ou não defesa em lei.",
    },
  },
  {
    id: "cpp-temporaria",
    code: "CPP",
    reference: "Lei 7.960/89 — Prisão Temporária",
    title: "Prazo da prisão temporária",
    text:
      "A prisão temporária terá o prazo de 5 dias, prorrogável por igual período em caso de extrema e comprovada necessidade. Em crimes hediondos, o prazo é de 30 dias, prorrogável por igual período.",
    highlights: ["5 dias", "30 dias", "prorrogável por igual período", "extrema e comprovada necessidade"],
    blanks: [
      { answer: "30 dias", options: ["30 dias", "60 dias", "15 dias", "90 dias"] },
      { answer: "5 dias", options: ["5 dias", "10 dias", "15 dias", "30 dias"] },
    ],
    mnemonic: "Comum: 5 + 5. Hediondo: 30 + 30. Decore como '5/30' — não invente meio termo.",
    flashcard: {
      front: "Prazo da prisão temporária em crime hediondo?",
      back: "30 dias, prorrogáveis por igual período (total: 60 dias).",
    },
  },
  {
    id: "cf-5-lxxiii",
    code: "CF",
    reference: "CF/88 — Art. 5º, LXXIII",
    title: "Ação Popular",
    text:
      "Qualquer cidadão é parte legítima para propor ação popular que vise a anular ato lesivo ao patrimônio público, à moralidade administrativa, ao meio ambiente e ao patrimônio histórico e cultural.",
    highlights: ["cidadão", "ação popular", "patrimônio público", "moralidade administrativa", "meio ambiente"],
    blanks: [
      { answer: "cidadão", options: ["cidadão", "brasileiro", "eleitor maior", "qualquer pessoa"] },
    ],
    mnemonic: "Ação popular = CIDADÃO (com título de eleitor). Estrangeiro e PJ não entram nesse barco.",
  },
  {
    id: "cp-155",
    code: "CP",
    reference: "CP — Art. 155",
    title: "Furto",
    text: "Subtrair, para si ou para outrem, coisa alheia móvel. Pena: reclusão, de 1 a 4 anos, e multa.",
    highlights: ["Subtrair", "coisa alheia móvel", "reclusão", "1 a 4 anos"],
    blanks: [
      { answer: "1 a 4 anos", options: ["1 a 4 anos", "2 a 8 anos", "4 a 10 anos", "6 meses a 2 anos"] },
    ],
    mnemonic: "Furto = sem violência. Roubo = com violência/ameaça (4 a 10). Não troque os prazos.",
  },
];

export function articlesByCode(code: Article["code"]) {
  return ARTICLES.filter((a) => a.code === code);
}

// Metadados por código: nome longo e tamanho-alvo da trilha (para cálculo de progresso).
export const CODE_META: Record<
  Article["code"],
  { label: string; long: string; total: number }
> = {
  CF: { label: "Constituição", long: "CF/88 — Direitos e Garantias", total: 156 },
  CP: { label: "Penal", long: "Código Penal — Parte Especial", total: 240 },
  CPP: { label: "Proc. Penal", long: "Código de Processo Penal", total: 180 },
  CC: { label: "Civil", long: "Código Civil — Negócios Jurídicos", total: 200 },
  LEP: { label: "Execução", long: "Lei de Execução Penal", total: 90 },
  CTN: { label: "Tributário", long: "Código Tributário Nacional", total: 120 },
};

