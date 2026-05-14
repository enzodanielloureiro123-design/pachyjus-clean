// Estado de humor do PachyJus — Efeito Tamagotchi.
// 4 estágios: Hidratado → Úmido → Ressecado → Petrificado.
// Cada estágio troca a IMAGEM do mascote (sem filtros CSS) e a paleta inteira da UI
// (fundo, cards, textos, botões, ícones e barras de progresso).
import { useStreak } from "./use-streak";
import hidratadoImg from "@/assets/pachy-hidratado.png";
import umidoImg from "@/assets/pachy-umido.png";
import ressecadoImg from "@/assets/pachy-ressecado.png";
import petrificadoImg from "@/assets/pachy-petrificado.png";

export type PachyStage = "hidratado" | "umido" | "ressecado" | "petrificado";

export type PachyMood = {
  state: PachyStage;
  label: string;
  phrase: string;
  image: string;
  // Classes Tailwind (já incluem transition-colors duration-700 ease-in-out).
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  textMain: string;
  textMuted: string;
  accent: string;
  iconAccent: string;
  btnPrimary: string;
  chip: string;
  progressTrack: string;
  progressBar: string;
  showAlert: boolean;
  // Mantido vazio para compatibilidade — sem filtros CSS no mascote.
  imgFilter: string;
};

const T = "transition-colors duration-700 ease-in-out";

export function usePachyMood(): PachyMood {
  const { daysSinceLastStudy } = useStreak();
  const d = daysSinceLastStudy;

  if (d === 0) {
    return {
      state: "hidratado",
      label: "Hidratado",
      phrase: "Seu conhecimento me enche de vida! Vamos juntos! 🐘💦",
      image: hidratadoImg,
      pageBg: `bg-cyan-50 ${T}`,
      cardBg: `bg-white ${T}`,
      cardBorder: `border border-cyan-100 ${T}`,
      textMain: `text-slate-900 ${T}`,
      textMuted: `text-slate-500 ${T}`,
      accent: `text-cyan-700 ${T}`,
      iconAccent: `text-cyan-600 ${T}`,
      btnPrimary: `bg-cyan-500 hover:bg-cyan-600 text-white ${T}`,
      chip: `bg-cyan-100 text-cyan-800 ${T}`,
      progressTrack: `bg-cyan-100 ${T}`,
      progressBar: `bg-gradient-to-r from-cyan-400 to-cyan-600 ${T}`,
      showAlert: false,
      imgFilter: "",
    };
  }
  if (d === 1) {
    return {
      state: "umido",
      label: "Úmido",
      phrase: "A água está baixando... podemos ler um pouco? 💧🥺",
      image: umidoImg,
      pageBg: `bg-slate-100 ${T}`,
      cardBg: `bg-white ${T}`,
      cardBorder: `border border-slate-200 ${T}`,
      textMain: `text-slate-800 ${T}`,
      textMuted: `text-slate-500 ${T}`,
      accent: `text-slate-700 ${T}`,
      iconAccent: `text-slate-600 ${T}`,
      btnPrimary: `bg-slate-400 hover:bg-slate-500 text-white ${T}`,
      chip: `bg-slate-200 text-slate-700 ${T}`,
      progressTrack: `bg-slate-200 ${T}`,
      progressBar: `bg-gradient-to-r from-slate-400 to-slate-600 ${T}`,
      showAlert: true,
      imgFilter: "",
    };
  }
  if (d === 2) {
    return {
      state: "ressecado",
      label: "Ressecado",
      phrase: "Estou secando... minha pele está rachando... 🍂",
      image: ressecadoImg,
      pageBg: `bg-stone-200 ${T}`,
      cardBg: `bg-stone-100 ${T}`,
      cardBorder: `border border-stone-300 ${T}`,
      textMain: `text-stone-800 ${T}`,
      textMuted: `text-stone-600 ${T}`,
      accent: `text-stone-700 ${T}`,
      iconAccent: `text-stone-600 ${T}`,
      btnPrimary: `bg-stone-500 hover:bg-stone-600 text-white ${T}`,
      chip: `bg-stone-300 text-stone-800 ${T}`,
      progressTrack: `bg-stone-300 ${T}`,
      progressBar: `bg-gradient-to-r from-stone-500 to-stone-700 ${T}`,
      showAlert: true,
      imgFilter: "",
    };
  }
  return {
    state: "petrificado",
    label: "Petrificado",
    phrase: "O Pachy petrificou. Estude para quebrar a maldição. 🪨🥀",
    image: petrificadoImg,
    pageBg: `bg-orange-950 ${T}`,
    cardBg: `bg-orange-900/60 ${T}`,
    cardBorder: `border border-orange-800/50 ${T}`,
    textMain: `text-orange-50 ${T}`,
    textMuted: `text-orange-300 ${T}`,
    accent: `text-orange-100 ${T}`,
    iconAccent: `text-orange-300 ${T}`,
    btnPrimary: `bg-orange-700 hover:bg-orange-600 text-orange-50 ${T}`,
    chip: `bg-orange-900 text-orange-100 ${T}`,
    progressTrack: `bg-orange-900 ${T}`,
    progressBar: `bg-orange-700 ${T}`,
    showAlert: true,
    imgFilter: "",
  };
}
