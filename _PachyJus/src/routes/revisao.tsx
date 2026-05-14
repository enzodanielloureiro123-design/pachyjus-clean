import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { leisMock, type LawArticle } from "@/data/lawsData";
import { useSrs, type SrsQuality } from "@/hooks/use-srs";
import { useXp } from "@/hooks/use-xp";
import { useGoal } from "@/hooks/use-goal";
import { usePachyMood, type PachyMood } from "@/hooks/use-pachy-mood";
import { playDing, playFail, playSoft } from "@/lib/sound";
import {
  generateChoiceOptions,
  generateClozeText,
  type ClozeResult,
} from "@/lib/concursoKeywords";

type StudyMode = "lacuna" | "flashcard";

export const Route = createFileRoute("/revisao")({
  component: RevisaoPage,
  head: () => ({
    meta: [
      { title: "Revisão Espaçada — PachyJus" },
      { name: "description", content: "Flashcards e lacunas para memorizar Lei Seca." },
    ],
  }),
});

function RevisaoPage() {
  const { review } = useSrs();
  const { award, awardXp } = useXp();
  const { readIds } = useGoal();
  const mood = usePachyMood();
  const navigate = useNavigate();
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState<StudyMode>("lacuna");

  const queue = useMemo<LawArticle[]>(() => {
    const lidos = leisMock.filter((l) => readIds.includes(l.id));
    return lidos.length > 0 ? lidos : leisMock;
  }, [readIds]);
  const article = queue[idx % Math.max(1, queue.length)];

  const advance = () => {
    if (idx + 1 >= queue.length) navigate({ to: "/" });
    else setIdx(idx + 1);
  };

  const handleQuality = (q: SrsQuality) => {
    if (article) {
      review(article.id, q);
      if (q === 5) award("review_ok");
      else if (q === 3) award("review_partial");
      else awardXp(-3);
    }
    if (q === 5) playDing();
    else if (q === 3) playSoft();
    else playFail();
    // Avança automaticamente — sem modal intermediário.
    setTimeout(advance, 450);
  };

  if (!article) {
    return (
      <div className={`min-h-screen pb-32 transition-colors duration-700 ease-in-out ${mood.pageBg}`}>
        <main className="mx-auto max-w-md px-5 pt-10 text-center">
          <p className={`text-sm ${mood.textMuted}`}>
            Nenhum artigo cadastrado em <code>src/data/lawsData.ts</code>.
          </p>
          <Link to="/" className={`mt-4 inline-block underline ${mood.accent}`}>
            Voltar
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className={`min-h-screen pb-32 transition-colors duration-700 ease-in-out ${mood.pageBg}`}>
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-5">
        <Link
          to="/"
          className={`rounded-full p-2 shadow-[var(--shadow-bubble)] transition-colors duration-700 ease-in-out ${mood.cardBg} ${mood.cardBorder}`}
        >
          <ChevronLeft className={`h-5 w-5 ${mood.textMain}`} />
        </Link>
        <div className={`text-xs ${mood.textMuted}`}>
          {idx + 1} / {queue.length}
        </div>
      </header>

      <main className="mx-auto mt-5 max-w-md px-5">
        <ModeSwitch mode={mode} onChange={setMode} mood={mood} />

        <div className={`mb-3 mt-4 flex items-center justify-between text-xs ${mood.textMuted}`}>
          <span className={`rounded-full px-2 py-0.5 font-bold uppercase ${mood.chip}`}>
            {article.diploma}
          </span>
          <span className={mood.textMain}>{article.artigo}</span>
        </div>

        {mode === "lacuna" ? (
          <LacunaCard key={"l-" + article.id + idx} article={article} mood={mood} onResult={handleQuality} />
        ) : (
          <FlashcardCard key={"f-" + article.id + idx} article={article} mood={mood} onResult={handleQuality} />
        )}
      </main>
    </div>
  );
}

function ModeSwitch({
  mode,
  onChange,
  mood,
}: {
  mode: StudyMode;
  onChange: (m: StudyMode) => void;
  mood: PachyMood;
}) {
  const opts: { id: StudyMode; label: string }[] = [
    { id: "lacuna", label: "Lacuna" },
    { id: "flashcard", label: "Flashcard" },
  ];
  return (
    <div
      role="tablist"
      className={`relative flex items-center gap-1 rounded-full p-1 shadow-[var(--shadow-soft)] ${mood.chip}`}
    >
      {opts.map((o) => {
        const active = mode === o.id;
        return (
          <button
            key={o.id}
            role="tab"
            aria-pressed={active}
            onClick={() => onChange(o.id)}
            className={`flex-1 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide transition-all ${
              active ? `${mood.btnPrimary} shadow` : `${mood.textMuted} hover:opacity-80`
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// Botão de autoavaliação com legenda secundária (estágio de hidratação).
function QualityButton({
  label,
  sub,
  variant,
  disabled,
  onClick,
}: {
  label: string;
  sub: string;
  variant: "rose" | "amber" | "emerald";
  disabled: boolean;
  onClick: () => void;
}) {
  const variants: Record<typeof variant, string> = {
    rose: "bg-rose-400 hover:bg-rose-500 text-white",
    amber: "bg-amber-300 hover:bg-amber-400 text-amber-950",
    emerald: "bg-emerald-300 hover:bg-emerald-400 text-emerald-950",
  };
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-3 shadow transition disabled:opacity-50 ${variants[variant]}`}
    >
      <span className="text-xs font-bold uppercase tracking-wide leading-tight">{label}</span>
      <span className="text-[10px] font-medium opacity-80 leading-tight">({sub})</span>
    </button>
  );
}

function FlashcardCard({
  article,
  mood,
  onResult,
}: {
  article: LawArticle;
  mood: PachyMood;
  onResult: (q: SrsQuality) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [answered, setAnswered] = useState(false);

  const choose = (q: SrsQuality) => {
    if (answered) return;
    setAnswered(true);
    onResult(q);
  };

  return (
    <div className="[perspective:1200px]">
      <div
        className={`relative min-h-[280px] w-full transition-transform duration-500 [transform-style:preserve-3d] ${
          flipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        <button
          type="button"
          onClick={() => setFlipped(true)}
          className={`absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl p-6 text-center shadow-[var(--shadow-soft)] [backface-visibility:hidden] ${mood.cardBg} ${mood.cardBorder}`}
        >
          <span className={`text-xs uppercase tracking-wider ${mood.textMuted}`}>
            {article.diploma}
          </span>
          <span className={`text-2xl font-bold ${mood.textMain}`}>{article.artigo}</span>
          <span className={`mt-2 text-xs ${mood.textMuted}`}>Toque para revelar 👆</span>
        </button>

        <div
          className={`absolute inset-0 flex flex-col rounded-3xl p-6 shadow-[var(--shadow-soft)] [backface-visibility:hidden] [transform:rotateY(180deg)] ${mood.cardBg} ${mood.cardBorder}`}
        >
          <p className={`flex-1 overflow-auto text-base leading-relaxed ${mood.textMain}`}>
            {article.textoCompleto}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2">
            <QualityButton label="Esqueci" sub="secou" variant="rose" disabled={answered} onClick={() => choose(0)} />
            <QualityButton label="Esforço" sub="úmido" variant="amber" disabled={answered} onClick={() => choose(3)} />
            <QualityButton label="Fácil" sub="hidratado" variant="emerald" disabled={answered} onClick={() => choose(5)} />
          </div>
        </div>
      </div>
    </div>
  );
}

function LacunaCard({
  article,
  mood,
  onResult,
}: {
  article: LawArticle;
  mood: PachyMood;
  onResult: (q: SrsQuality) => void;
}) {
  const { segments, answers }: ClozeResult = useMemo(
    () => generateClozeText(article.textoCompleto),
    [article],
  );
  const { options, correctIndex } = useMemo(
    () => generateChoiceOptions(answers, article.id),
    [answers, article.id],
  );

  const [picked, setPicked] = useState<number | null>(null);
  // Render apenas no cliente para evitar hydration mismatch dos inputs/segments.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const submitted = picked !== null;
  const isOk = picked === correctIndex;
  const revealAnswers = submitted ? options[picked!] : null;

  const choose = (i: number) => {
    if (submitted) return;
    setPicked(i);
    setTimeout(() => {
      const q: SrsQuality = i === correctIndex ? 5 : 0;
      onResult(q);
    }, 700);
  };

  if (!mounted) {
    return (
      <article className={`rounded-3xl p-6 shadow-[var(--shadow-soft)] ${mood.cardBg} ${mood.cardBorder}`}>
        <p className={`text-sm ${mood.textMuted}`}>Carregando…</p>
      </article>
    );
  }

  return (
    <article
      className={`rounded-3xl p-6 shadow-[var(--shadow-soft)] transition-colors duration-700 ease-in-out ${mood.cardBg} ${mood.cardBorder}`}
    >
      <p className={`text-lg leading-relaxed ${mood.textMain}`}>
        {segments.map((seg, i) => {
          if (seg.type === "text") return <span key={i}>{seg.value}</span>;
          const filled = revealAnswers?.[seg.index];
          const correct = filled ? filled === seg.answer : null;
          let cls =
            "mx-1 inline-block min-w-[110px] rounded-md border-2 px-2 py-0.5 text-base font-bold align-middle transition";
          if (!submitted) cls += ` ${mood.chip} border-current/30`;
          else if (correct)
            cls += " border-leaf bg-leaf/25 text-[oklch(0.4_0.15_155)]";
          else cls += " border-destructive bg-destructive/10 text-destructive";
          return (
            <span key={i} className={cls}>
              {filled ?? "______"}
            </span>
          );
        })}
      </p>

      <div className="mt-6 grid gap-2">
        {options.map((opt, i) => {
          const active = picked === i;
          let cls =
            "w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold shadow-[var(--shadow-soft)] transition disabled:cursor-not-allowed";
          if (!submitted) cls += ` ${mood.cardBg} ${mood.cardBorder} ${mood.textMain} hover:brightness-95`;
          else if (i === correctIndex)
            cls += " bg-emerald-300 text-emerald-950 border border-emerald-500";
          else if (active)
            cls += " bg-rose-300 text-rose-950 border border-rose-500";
          else cls += ` ${mood.cardBg} ${mood.cardBorder} ${mood.textMuted} opacity-60`;
          return (
            <button
              key={i}
              disabled={submitted}
              onClick={() => choose(i)}
              className={cls}
            >
              <span className={`mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${mood.chip}`}>
                {String.fromCharCode(65 + i)}
              </span>
              {opt.join(" · ")}
            </button>
          );
        })}
      </div>

      {submitted && (
        <div
          className={`mt-4 rounded-2xl p-3 text-xs ${
            isOk ? "bg-emerald-100 text-emerald-900" : "bg-rose-100 text-rose-900"
          }`}
        >
          {isOk ? "Memória de elefante! 🌊" : "Revisão necessária. Gabarito: "}
          {!isOk && <strong>{answers.join(" · ")}</strong>}
        </div>
      )}
    </article>
  );
}
