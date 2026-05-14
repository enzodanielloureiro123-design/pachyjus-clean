import { createFileRoute } from "@tanstack/react-router";
import { BottomNav } from "@/components/BottomNav";
import { useStreak } from "@/hooks/use-streak";
import { useXp } from "@/hooks/use-xp";
import { useSrs } from "@/hooks/use-srs";
import { usePachyMood } from "@/hooks/use-pachy-mood";
import { Flame, Droplet, BookOpen, Trophy, Repeat } from "lucide-react";


export const Route = createFileRoute("/perfil")({ component: Page });

function Page() {
  const { streak, dailyProgress, daysSinceLastStudy } = useStreak();
  const { xp, level } = useXp();
  const { dueCount, cards } = useSrs();
  const mood = usePachyMood();
  const seeded = Object.keys(cards).length;

  return (
    <div className={`min-h-screen pb-28 ${mood.pageBg}`}>
      <main className="mx-auto max-w-md px-5 pt-8">
        <div className="flex items-center gap-3">
          <img
            src={mood.image}
            alt=""
            className="h-16 w-16 bg-transparent object-contain"
          />
          <div>
            <h1 className={`text-2xl font-bold ${mood.textMain}`}>Perfil</h1>
            <p className={`text-sm ${mood.textMuted}`}>{level.greeting}</p>
          </div>
        </div>

        {/* Level card */}
        <div className={`mt-6 rounded-2xl p-4 shadow-[var(--shadow-bubble)] ${mood.cardBg}`}>
          <div className="flex items-baseline justify-between">
            <span className={`inline-flex items-center gap-1.5 text-sm font-bold ${mood.accent}`}>
              <Trophy className="h-4 w-4" /> {level.name}
            </span>
            <span className={`text-xs font-semibold ${mood.textMain}`}>{xp} XP</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-black/10">
            <div
              className="h-full bg-gradient-to-r from-[var(--primary-glow)] to-[var(--water-deep)] transition-all"
              style={{ width: `${level.pct}%` }}
            />
          </div>
          <div className={`mt-1 text-[11px] ${mood.textMuted}`}>
            {level.nextName ? `Faltam ${level.toNext} XP até ${level.nextName}.` : "Topo da carreira jurídica. Pachy aplaude (de toga)."}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <Stat mood={mood} icon={<Flame className="h-4 w-4 text-orange-500" />} label="Ofensiva" value={`${streak}d`} />
          <Stat mood={mood} icon={<Droplet className="h-4 w-4 text-cyan-500" />} label="Hidratação" value={`${dailyProgress}%`} />
          <Stat mood={mood} icon={<BookOpen className="h-4 w-4 text-primary" />} label="Última" value={daysSinceLastStudy >= 99 ? "—" : `${daysSinceLastStudy}d`} />
          <Stat mood={mood} icon={<Repeat className="h-4 w-4 text-cyan-700" />} label="Revisões" value={`${dueCount}`} />
          <Stat mood={mood} icon={<Trophy className="h-4 w-4 text-amber-500" />} label="Cards SRS" value={`${seeded}`} />
          <Stat mood={mood} icon={<Droplet className="h-4 w-4 text-cyan-700" />} label="Estado" value={mood.label} />
        </div>

        <p className={`mt-6 rounded-2xl p-4 text-sm shadow-[var(--shadow-bubble)] ${mood.cardBg} ${mood.textMain}`}>
          {mood.phrase}
        </p>
      </main>
      <BottomNav />
    </div>
  );
}

function Stat({ icon, label, value, mood }: { icon: React.ReactNode; label: string; value: string; mood: ReturnType<typeof usePachyMood> }) {
  return (
    <div className={`rounded-2xl p-3 text-center shadow-[var(--shadow-bubble)] ${mood.cardBg}`}>
      <div className="flex justify-center">{icon}</div>
      <div className={`mt-1 text-lg font-bold ${mood.textMain}`}>{value}</div>
      <div className={`text-[10px] uppercase tracking-wider ${mood.textMuted}`}>{label}</div>
    </div>
  );
}
