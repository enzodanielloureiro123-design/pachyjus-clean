import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, Droplet, Lightbulb, X } from "lucide-react";
import type { Article } from "@/data/articles";
import { useGoal } from "@/hooks/use-goal";
import { useStreak } from "@/hooks/use-streak";
import { useSrs } from "@/hooks/use-srs";
import { useXp } from "@/hooks/use-xp";
import { usePachyMood } from "@/hooks/use-pachy-mood";
import { playDing } from "@/lib/sound";

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function highlight(text: string, terms: string[], accentClass: string) {
  if (!terms.length) return text;
  const pattern = new RegExp(`(${terms.map(escapeRegex).join("|")})`, "gi");
  const parts = text.split(pattern);
  return parts.map((part, i) =>
    terms.some((t) => t.toLowerCase() === part.toLowerCase()) ? (
      <strong key={i} className={`font-bold ${accentClass}`}>{part}</strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

export function ReadingSession({
  queue,
  backTo = "/",
  title,
}: {
  queue: Article[];
  backTo?: string;
  title?: string;
}) {
  const { goal, readToday, markGroupRead } = useGoal();
  const { recordStudy } = useStreak();
  const { seed } = useSrs();
  const { award } = useXp();
  const mood = usePachyMood();
  const navigate = useNavigate();
  const [idx, setIdx] = useState(0);
  const [showMnemonic, setShowMnemonic] = useState(false);

  const safeQueue = useMemo<Article[]>(() => (queue.length ? queue : []), [queue]);
  const article = safeQueue[idx];
  const remaining = safeQueue.length - idx;
  const progress = Math.min(100, Math.round((readToday / Math.max(1, goal)) * 100));

  if (!article) {
    return (
      <div className={`min-h-screen pb-32 ${mood.pageBg}`}>
        <main className="mx-auto max-w-md px-5 pt-10 text-center">
          <p className={`text-sm ${mood.textMuted}`}>Trilha vazia. Volte ao início.</p>
          <Link to={backTo} className={`mt-4 inline-block underline ${mood.accent}`}>Voltar</Link>
        </main>
      </div>
    );
  }

  const handleNext = () => {
    markGroupRead(article.code, article.reference, [article.id]);
    seed(article.id);
    recordStudy(Math.round(100 / Math.max(1, goal)));
    award("read");
    playDing();
    if (idx + 1 >= safeQueue.length) {
      navigate({ to: backTo });
    } else {
      setIdx(idx + 1);
      setShowMnemonic(false);
    }
  };

  return (
    <div className={`min-h-screen pb-32 ${mood.pageBg}`}>
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-5">
        <Link to={backTo} className={`rounded-full p-2 shadow-[var(--shadow-bubble)] ${mood.cardBg} ${mood.cardBorder}`}>
          <ChevronLeft className={`h-5 w-5 ${mood.textMain}`} />
        </Link>
        <div className="text-right">
          <div className={`text-[10px] uppercase tracking-wider ${mood.textMuted}`}>
            {title ?? "Hidratação de hoje"}
          </div>
          <div className={`text-sm font-bold ${mood.accent}`}>
            {readToday}/{goal} artigos
          </div>
        </div>
      </header>

      <div className="mx-auto mt-3 max-w-md px-5">
        <div className={`relative h-3 w-full overflow-hidden rounded-full ${mood.progressTrack}`}>
          <div
            className={`absolute inset-y-0 left-0 rounded-full transition-all ${mood.progressBar}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <main className="mx-auto mt-5 max-w-md px-5">
        <article className={`relative overflow-hidden rounded-3xl p-6 shadow-[var(--shadow-soft)] ${mood.cardBg} ${mood.cardBorder}`}>
          <div className="flex items-center justify-between">
            <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${mood.chip}`}>
              {article.code}
            </span>
            <span className={`text-xs ${mood.textMuted}`}>
              {idx + 1} / {safeQueue.length}
            </span>
          </div>
          <h1 className={`mt-3 text-base font-semibold ${mood.textMain}`}>{article.reference}</h1>
          <p className={`text-xs ${mood.textMuted}`}>{article.title}</p>
          <p className={`mt-5 text-lg leading-relaxed ${mood.textMain}`}>
            {highlight(article.text, article.highlights, mood.accent)}
          </p>
        </article>

        <button
          onClick={handleNext}
          className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-4 text-sm font-bold uppercase tracking-wide shadow-[var(--shadow-soft)] hover:brightness-110 active:scale-[0.98] ${mood.btnPrimary}`}
        >
          <Droplet className="h-4 w-4" />
          {remaining <= 1 ? "Finalizar Hidratação" : "Marcar como Lido / Próximo"}
        </button>
      </main>

      <button
        onClick={() => setShowMnemonic(true)}
        aria-label="Mnemônico do PachyJus"
        className={`fixed bottom-8 right-5 z-50 flex h-16 w-16 items-center justify-center rounded-full shadow-[var(--shadow-soft)] ring-2 active:scale-95 ${mood.cardBg} ${mood.cardBorder}`}
      >
        <img src={mood.image} alt="" className="h-12 w-12 bg-transparent object-contain" />
        <span className={`absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${mood.btnPrimary}`}>
          Mnemônico
        </span>
      </button>

      {showMnemonic && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4"
          onClick={() => setShowMnemonic(false)}
        >
          <div
            className={`relative w-full max-w-md rounded-3xl p-5 shadow-[var(--shadow-soft)] ${mood.cardBg} ${mood.cardBorder}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowMnemonic(false)}
              className={`absolute right-3 top-3 rounded-full p-1 ${mood.textMuted}`}
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-start gap-3">
              <img src={mood.image} alt="" className="h-16 w-16 shrink-0 bg-transparent object-contain" />
              <div>
                <div className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${mood.chip}`}>
                  <Lightbulb className="h-3 w-3" />
                  Macete do PachyJus
                </div>
                <p className={`mt-2 text-sm leading-relaxed ${mood.textMain}`}>{article.mnemonic}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
