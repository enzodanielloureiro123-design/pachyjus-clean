import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Droplet, Waves, Tornado } from "lucide-react";
import { useGoal, type GoalLevel } from "@/hooks/use-goal";
import { usePachyMood } from "@/hooks/use-pachy-mood";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/meta")({
  component: MetaPage,
  head: () => ({
    meta: [
      { title: "Meta Diária — PachyJus" },
      { name: "description", content: "Escolha sua intensidade de hidratação jurídica diária." },
    ],
  }),
});

const OPTIONS: { level: GoalLevel; label: string; sub: string; icon: typeof Droplet }[] = [
  { level: 15, label: "Gota Suave", sub: "15 artigos / dia", icon: Droplet },
  { level: 30, label: "Fluxo Constante", sub: "30 artigos / dia", icon: Waves },
  { level: 50, label: "Tsunami Jurídico", sub: "50 artigos / dia", icon: Tornado },
];

function MetaPage() {
  const { goal, updateGoal } = useGoal();
  const mood = usePachyMood();
  const navigate = useNavigate();

  return (
    <div className={`min-h-screen pb-32 ${mood.pageBg}`}>
      <main className="mx-auto max-w-md px-5 pt-8">
        <h1 className={`text-2xl font-bold ${mood.textMain}`}>Sua Hidratação Diária</h1>
        <p className={`mt-1 text-sm ${mood.textMuted}`}>
          Quanto da Lei Seca você aguenta beber por dia? Escolha — e o PachyJus cobra.
        </p>

        <div className="mt-6 space-y-3">
          {OPTIONS.map(({ level, label, sub, icon: Icon }) => {
            const active = goal === level;
            return (
              <button
                key={level}
                onClick={() => {
                  updateGoal(level);
                  setTimeout(() => navigate({ to: "/leitura" }), 200);
                }}
                className={`flex w-full items-center gap-4 rounded-3xl p-4 text-left shadow-[var(--shadow-bubble)] active:scale-[0.99] hover:brightness-105 ${mood.cardBg} ${mood.cardBorder} ${
                  active ? "ring-2 ring-current/40" : ""
                }`}
              >
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-[var(--shadow-bubble)] ${mood.btnPrimary}`}>
                  <Icon className="h-7 w-7" />
                </div>
                <div className="flex-1">
                  <div className={`text-base font-bold ${mood.textMain}`}>{label}</div>
                  <div className={`text-sm ${mood.textMuted}`}>{sub}</div>
                </div>
                {active && (
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${mood.chip}`}>
                    Atual
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
