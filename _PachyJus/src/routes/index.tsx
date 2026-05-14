import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Flame, Droplet, Repeat, Target, Trophy } from "lucide-react";
import { toast } from "sonner";
import { BottomNav } from "@/components/BottomNav";
import { useStreak } from "@/hooks/use-streak";
import { useGoal } from "@/hooks/use-goal";
import { useSrs } from "@/hooks/use-srs";
import { useXp } from "@/hooks/use-xp";
import { usePachyMood } from "@/hooks/use-pachy-mood";
import { leisMock } from "@/data/lawsData";

const TRILHAS = [
  { sigla: "CF", nome: "CONSTITUIÇÃO", totalEsperado: 156 },
  { sigla: "CP", nome: "PENAL", totalEsperado: 240 },
  { sigla: "CPP", nome: "PROC. PENAL", totalEsperado: 180 },
  { sigla: "CC", nome: "CIVIL", totalEsperado: 200 },
  { sigla: "LEP", nome: "EXECUÇÃO", totalEsperado: 90 },
  { sigla: "CTN", nome: "TRIBUTÁRIO", totalEsperado: 120 },
] as const;


export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "PachyJus — Hidrate sua memória de Lei Seca" },
      {
        name: "description",
        content:
          "PachyJus: o mentor implacável que transforma a lei seca em memória de longo prazo para Magistratura, MP, Defensoria e Delegado.",
      },
    ],
  }),
});

function Index() {
  const { streak } = useStreak();
  const { goal, readToday, readCountByCode } = useGoal();
  const { dueCount } = useSrs();
  const { xp, level } = useXp();
  const mood = usePachyMood();
  const navigate = useNavigate();
  const progress = Math.min(100, Math.round((readToday / Math.max(1, goal)) * 100));

  return (
    <div className={`min-h-screen pb-28 ${mood.pageBg}`}>
      <main className="mx-auto max-w-md px-5 pt-6">
        {/* Greeting card with dynamic mood */}
        <section
          className={`relative overflow-hidden rounded-3xl p-5 shadow-[var(--shadow-soft)] ${mood.cardBg}`}
        >
          <div className="absolute -right-2 -top-2 h-32 w-32 rounded-full bg-cyan-300/10 blur-2xl" />
          <div className="relative flex items-start gap-3">
            <div className="flex-1">
              <p className={`text-xs font-medium uppercase tracking-wider ${mood.accent}`}>
                {mood.showAlert && "⚠ "}Pachy {mood.label}
              </p>
              <h1 className={`mt-1 text-2xl font-bold leading-tight ${mood.textMain}`}>
                {level.greeting}
              </h1>
              <p className={`mt-3 text-sm ${mood.textMuted}`}>
                {mood.phrase}
              </p>
            </div>
            <img
              src={mood.image}
              alt="PachyJus, mascote elefante de toga e óculos"
              width={120}
              height={120}
              className="h-28 w-28 shrink-0 animate-float bg-transparent object-contain drop-shadow-md"
            />
          </div>
        </section>

        {/* Chips: streak + level + xp progress */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold shadow-[var(--shadow-bubble)] ${mood.cardBg} ${mood.cardBorder} ${mood.textMain}`}>
            <Flame className={`h-4 w-4 ${mood.state === "petrificado" ? "text-orange-300" : "text-orange-500"}`} />
            Ofensiva: {streak} {streak === 1 ? "dia" : "dias"}
          </span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${mood.chip}`}>
            <Droplet className="h-3.5 w-3.5" />
            {mood.label}
          </span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${mood.chip}`}>
            <Trophy className="h-3.5 w-3.5" />
            {xp} XP
          </span>
        </div>

        {/* Level bar */}
        <div className={`mt-3 rounded-2xl p-3 shadow-[var(--shadow-bubble)] ${mood.cardBg} ${mood.cardBorder}`}>
          <div className="flex items-baseline justify-between">
            <span className={`text-xs font-bold uppercase tracking-wider ${mood.accent}`}>{level.name}</span>
            <span className={`text-[10px] ${mood.textMuted}`}>
              {level.nextName ? `${level.toNext} XP até ${level.nextName}` : "Topo da carreira"}
            </span>
          </div>
          <div className={`mt-1.5 h-2 w-full overflow-hidden rounded-full ${mood.progressTrack}`}>
            <div
              className={`h-full transition-all ${mood.progressBar}`}
              style={{ width: `${level.pct}%` }}
            />
          </div>
        </div>

        {/* Daily ring */}
        <section className={`mt-4 flex items-center gap-4 rounded-3xl p-5 shadow-[var(--shadow-soft)] ${mood.cardBg} ${mood.cardBorder}`}>
          <DailyRing progress={progress} mood={mood} />
          <div className="flex-1">
            <div className={`text-xs font-medium uppercase tracking-wider ${mood.textMuted}`}>
              Meta do dia
            </div>
            <div className={`text-xl font-bold ${mood.textMain}`}>
              {readToday}/{goal} <span className={`text-sm font-medium ${mood.textMuted}`}>artigos lidos</span>
            </div>
            <Link
              to="/meta"
              className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold hover:underline ${mood.accent}`}
            >
              <Target className="h-3 w-3" />
              Ajustar intensidade
            </Link>
          </div>
        </section>

        {/* CTAs */}
        <section className="mt-5 space-y-3">
          <Link
            to="/leitura"
            className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-4 text-sm font-bold uppercase tracking-wide shadow-[var(--shadow-soft)] hover:brightness-110 active:scale-[0.98] ${mood.btnPrimary}`}
          >
            <Droplet className="h-4 w-4" />
            Iniciar leitura do dia
          </Link>
          <Link
            to="/revisao"
            className={`inline-flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold shadow-[var(--shadow-bubble)] hover:brightness-105 active:scale-[0.99] ${mood.cardBg} ${mood.cardBorder} ${mood.textMain}`}
          >
            <span className="inline-flex items-center gap-2">
              <Repeat className={`h-4 w-4 ${mood.iconAccent}`} />
              Revisões pendentes
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${mood.chip}`}>
              {dueCount}
            </span>
          </Link>
        </section>

        {/* Trilhas dinâmicas — conectadas ao leisMock */}
        <section className="mt-6">
          <h2 className={`mb-2 text-xs font-bold uppercase tracking-wider ${mood.textMuted}`}>
            Trilhas
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {TRILHAS.map((trilha) => {
              const itensDaTrilha = leisMock.filter(
                (l) => l.trilhaSigla === trilha.sigla,
              );
              // Conta ARTIGOS únicos (base "Art. Xº"), não dispositivos.
              const artigosUnicos = new Set(
                itensDaTrilha.map((l) => l.artigo.split(",")[0].trim()),
              );
              const totalNoMock = artigosUnicos.size;
              const temArtigos = totalNoMock > 0;
              const lidos = Math.min(readCountByCode(trilha.sigla), totalNoMock);
              const pct = temArtigos
                ? Math.min(100, Math.round((lidos / totalNoMock) * 100))
                : 0;

              const baseClasses = `rounded-2xl p-3 text-center shadow-[var(--shadow-bubble)] transition-colors duration-700 ease-in-out ${mood.cardBg} ${mood.cardBorder}`;

              const inner = (
                <>
                  <div className={`text-base font-bold ${mood.accent}`}>{trilha.sigla}</div>
                  <div className={`text-[10px] font-medium uppercase tracking-wider ${mood.textMuted}`}>
                    {trilha.nome}
                  </div>
                  <div className={`mt-1.5 h-1 w-full overflow-hidden rounded-full ${mood.progressTrack}`}>
                    {temArtigos && (
                      <div
                        className={`h-full ${mood.progressBar}`}
                        style={{ width: `${pct}%` }}
                      />
                    )}
                  </div>
                  <div className={`mt-1 text-[9px] ${mood.textMuted}`}>
                    {temArtigos ? `${lidos}/${totalNoMock}` : "Em breve"}
                  </div>
                </>
              );

              if (!temArtigos) {
                return (
                  <button
                    key={trilha.sigla}
                    type="button"
                    onClick={() =>
                      toast.info(
                        `🚧 Trilha em construção! Os artigos de ${trilha.nome} serão adicionados em breve.`,
                      )
                    }
                    className={`${baseClasses} opacity-70 hover:opacity-90 active:scale-[0.98]`}
                  >
                    {inner}
                  </button>
                );
              }

              return (
                <button
                  key={trilha.sigla}
                  type="button"
                  onClick={() =>
                    navigate({ to: "/leitura", search: { trilha: trilha.sigla } })
                  }
                  className={`${baseClasses} hover:brightness-105 active:scale-[0.98]`}
                >
                  {inner}
                </button>
              );
            })}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}

function DailyRing({ progress, mood }: { progress: number; mood: ReturnType<typeof usePachyMood> }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const off = c - (progress / 100) * c;
  const palette =
    mood.state === "petrificado"
      ? { track: "oklch(0.32 0.06 50)", from: "oklch(0.65 0.15 50)", to: "oklch(0.55 0.18 45)" }
      : mood.state === "ressecado"
      ? { track: "oklch(0.85 0.03 70)", from: "oklch(0.6 0.06 70)", to: "oklch(0.45 0.06 70)" }
      : mood.state === "umido"
      ? { track: "oklch(0.9 0.01 240)", from: "oklch(0.7 0.04 240)", to: "oklch(0.5 0.05 240)" }
      : { track: "oklch(0.92 0.04 220)", from: "oklch(0.78 0.14 220)", to: "oklch(0.5 0.18 230)" };
  return (
    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
      <svg viewBox="0 0 70 70" className="h-20 w-20 -rotate-90">
        <circle cx="35" cy="35" r={r} stroke={palette.track} strokeWidth="7" fill="none" />
        <circle
          cx="35"
          cy="35"
          r={r}
          stroke="url(#g)"
          strokeWidth="7"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
        />
        <defs>
          <linearGradient id="g" x1="0" x2="1">
            <stop offset="0%" stopColor={palette.from} />
            <stop offset="100%" stopColor={palette.to} />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center leading-tight">
        <div className={`text-[9px] font-medium uppercase ${mood.textMuted}`}>Hoje</div>
        <div className={`text-base font-bold ${mood.textMain}`}>{progress}%</div>
      </div>
    </div>
  );
}
