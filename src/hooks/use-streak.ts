import { useEffect, useState } from "react";

const KEY_STREAK = "pachyjus.streak";
const KEY_LAST = "pachyjus.lastStudy";
const KEY_GOAL = "pachyjus.dailyProgress";

function ymd(d = new Date()) {
  return d.toISOString().slice(0, 10);
}
function daysBetween(a: string, b: string) {
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return Math.floor(ms / 86400000);
}

export function useStreak() {
  const [streak, setStreak] = useState(0);
  const [lastStudy, setLastStudy] = useState<string | null>(null);
  const [dailyProgress, setDailyProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const s = Number(localStorage.getItem(KEY_STREAK) || "0");
    const l = localStorage.getItem(KEY_LAST);
    const g = Number(localStorage.getItem(KEY_GOAL) || "0");
    let cur = s;
    if (l) {
      const d = daysBetween(l, ymd());
      if (d >= 2) cur = 0; // streak broken
    }
    setStreak(cur);
    setLastStudy(l);
    setDailyProgress(g);
  }, []);

  const recordStudy = (progressInc = 25) => {
    const today = ymd();
    let next = streak;
    if (lastStudy !== today) {
      const diff = lastStudy ? daysBetween(lastStudy, today) : 1;
      next = diff === 1 ? streak + 1 : 1;
      localStorage.setItem(KEY_STREAK, String(next));
      localStorage.setItem(KEY_LAST, today);
      setStreak(next);
      setLastStudy(today);
    }
    const np = Math.min(100, dailyProgress + progressInc);
    localStorage.setItem(KEY_GOAL, String(np));
    setDailyProgress(np);
  };

  const daysSinceLastStudy = lastStudy ? Math.max(0, daysBetween(lastStudy, ymd())) : 99;

  return { streak, lastStudy, daysSinceLastStudy, dailyProgress, recordStudy };
}
