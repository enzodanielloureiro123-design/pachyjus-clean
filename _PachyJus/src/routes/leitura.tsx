import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronLeft, Droplet } from "lucide-react";
import { leisMock, type LawArticle } from "@/data/lawsData";
import { useGoal } from "@/hooks/use-goal";
import { useStreak } from "@/hooks/use-streak";
import { useSrs } from "@/hooks/use-srs";
import { useXp, XP_PER_ITEM } from "@/hooks/use-xp";
import { usePachyMood } from "@/hooks/use-pachy-mood";
import { playDing } from "@/lib/sound";
import { toast } from "sonner";

export const Route = createFileRoute("/leitura")({
  component: LeituraPage,
  validateSearch: (search: Record<string, unknown>) => ({
    trilha: typeof search.trilha === "string" ? search.trilha : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Leitura do Dia — PachyJus" },
      {
        name: "description",
        content: "Sequência diária de artigos de Lei Seca para memorização.",
      },
    ],
  }),
});

type ItemKind = "caput" | "inciso" | "paragrafo" | "alinea";

interface DisplayItem extends LawArticle {
  kind: ItemKind;
  label: string; // ex.: "I", "§ 1º", "a)"
}

interface ArticleGroup {
  base: string; // ex.: "Art. 5º"
  diploma: string;
  materia: string;
  items: DisplayItem[];
}

// Extrai o "Art. Xº" base e classifica o sub-item para renderização.
function classifyItem(a: LawArticle): { base: string; kind: ItemKind; label: string } {
  const parts = a.artigo.split(",").map((p) => p.trim());
  const base = parts[0]; // "Art. 5º"
  const tail = parts.slice(1).join(", "); // "I" | "§ 1º" | "LXXVI, a)" | "caput"

  if (!tail || tail.toLowerCase() === "caput") {
    return { base, kind: "caput", label: "caput" };
  }
  if (tail.startsWith("§") || /^Parágrafo/i.test(tail)) {
    return { base, kind: "paragrafo", label: tail };
  }
  // Alínea final: termina com "a)", "b)" etc.
  const aliMatch = tail.match(/([a-z])\)\s*$/i);
  if (aliMatch) {
    return { base, kind: "alinea", label: `${aliMatch[1]})` };
  }
  return { base, kind: "inciso", label: tail };
}

function groupByArticle(list: LawArticle[]): ArticleGroup[] {
  const map = new Map<string, ArticleGroup>();
  for (const a of list) {
    const { base, kind, label } = classifyItem(a);
    if (!map.has(base)) {
      map.set(base, { base, diploma: a.diploma, materia: a.materia, items: [] });
    }
    map.get(base)!.items.push({ ...a, kind, label });
  }
  return Array.from(map.values());
}

function LeituraPage() {
  const { trilha } = Route.useSearch();
  const { goal, readToday, markGroupRead } = useGoal();
  const { recordStudy } = useStreak();
  const { seed } = useSrs();
  const { awardXp } = useXp();
  const mood = usePachyMood();
  const navigate = useNavigate();
  const [groupIdx, setGroupIdx] = useState(0);

  const groups = useMemo(() => {
    const filtered = trilha ? leisMock.filter((l) => l.trilhaSigla === trilha) : leisMock;
    return groupByArticle(filtered);
  }, [trilha]);

  const group = groups[groupIdx];
  const progress = Math.min(100, Math.round((readToday / Math.max(1, goal)) * 100));

  if (!group) {
    return (
      <div className={`min-h-screen pb-32 transition-colors duration-700 ease-in-out ${mood.pageBg}`}>
        <main className="mx-auto max-w-md px-5 pt-10 text-center">
          <p className={`text-sm ${mood.textMuted}`}>
            Nenhum artigo cadastrado ainda. Adicione itens em <code>src/data/lawsData.ts</code>.
          </p>
          <Link to="/" className={`mt-4 inline-block underline ${mood.accent}`}>
            Voltar
          </Link>
        </main>
      </div>
    );
  }

  const handleComplete = () => {
    const itemIds = group.items.map((i) => i.id);
    for (const item of group.items) seed(item.id);
    // 1 ARTIGO conta para a meta diária; XP escala pelo nº de itens (esforço).
    markGroupRead(group.items[0].trilhaSigla, group.base, itemIds);
    const xpGained = itemIds.length * XP_PER_ITEM;
    awardXp(xpGained);
    recordStudy(Math.round(100 / Math.max(1, goal)));
    playDing();
    const longArticle = itemIds.length >= 10;
    toast.success(`+${xpGained} XP${longArticle ? " (Artigo longo!) 🐘" : ""}`, {
      description: `${group.base} concluído · ${itemIds.length} dispositivos`,
    });
    if (groupIdx + 1 >= groups.length) {
      navigate({ to: "/" });
    } else {
      setGroupIdx(groupIdx + 1);
    }
  };

  const caput = group.items.find((i) => i.kind === "caput");
  const rest = group.items.filter((i) => i.kind !== "caput");

  return (
    <div className={`min-h-screen pb-32 transition-colors duration-700 ease-in-out ${mood.pageBg}`}>
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-5">
        <Link
          to="/"
          className={`rounded-full p-2 shadow-[var(--shadow-bubble)] transition-colors duration-700 ease-in-out ${mood.cardBg} ${mood.cardBorder}`}
        >
          <ChevronLeft className={`h-5 w-5 ${mood.textMain}`} />
        </Link>
        <div className="text-right">
          <div className={`text-[10px] uppercase tracking-wider ${mood.textMuted}`}>
            Hidratação de hoje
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
        <article
          className={`relative overflow-hidden rounded-3xl p-6 shadow-[var(--shadow-soft)] transition-colors duration-700 ease-in-out ${mood.cardBg} ${mood.cardBorder}`}
        >
          <div className="flex items-center justify-between">
            <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${mood.chip}`}>
              {group.diploma}
            </span>
            <span className={`text-xs ${mood.textMuted}`}>
              {groupIdx + 1} / {groups.length} · {group.items.length} dispositivos
            </span>
          </div>
          <h1 className={`mt-3 text-xl font-bold ${mood.textMain}`}>{group.base}</h1>
          <p className={`text-xs ${mood.textMuted}`}>{group.materia}</p>

          {/* Corpo do dispositivo, estilo documento jurídico */}
          <div className="mt-6 space-y-4 font-serif">
            {caput && (
              <p className={`text-base leading-relaxed ${mood.textMain}`}>
                {caput.textoCompleto}
              </p>
            )}

            {rest.map((it) => {
              if (it.kind === "paragrafo") {
                return (
                  <p
                    key={it.id}
                    className={`text-base leading-relaxed ${mood.textMain}`}
                  >
                    <span className="font-semibold">{it.label}</span>{" "}
                    {it.textoCompleto}
                  </p>
                );
              }
              if (it.kind === "inciso") {
                return (
                  <p
                    key={it.id}
                    className={`pl-4 text-[15px] leading-relaxed ${mood.textMain}`}
                  >
                    <span className="font-semibold">{it.label} —</span>{" "}
                    {it.textoCompleto}
                  </p>
                );
              }
              // alínea
              return (
                <p
                  key={it.id}
                  className={`pl-10 text-[14px] leading-relaxed ${mood.textMain}`}
                >
                  <span className="font-semibold">{it.label}</span>{" "}
                  {it.textoCompleto}
                </p>
              );
            })}
          </div>
        </article>

        <button
          onClick={handleComplete}
          className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-4 text-sm font-bold uppercase tracking-wide shadow-[var(--shadow-soft)] transition-colors duration-700 ease-in-out hover:brightness-110 active:scale-[0.98] ${mood.btnPrimary}`}
        >
          <Droplet className="h-4 w-4" />
          {groupIdx + 1 >= groups.length
            ? `Concluir ${group.base} e finalizar`
            : `Concluir ${group.base} (+${group.items.length}) · Próximo artigo`}
        </button>
      </main>
    </div>
  );
}
