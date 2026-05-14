// XP e níveis do PachyJus.
import { useCallback, useEffect, useState } from "react";

const KEY = "pachyjus.xp.v1";

export const LEVELS = [
  { name: "Estagiário", min: 0 },
  { name: "Bacharel", min: 200 },
  { name: "Aprovado", min: 600 },
  { name: "Excelentíssimo", min: 1500 },
  { name: "Ministro", min: 4000 },
] as const;

export type XpAction = "read" | "review_ok" | "review_partial" | "review_fail";

export const XP_PER_ITEM = 5;

const REWARDS: Record<XpAction, number> = {
  read: XP_PER_ITEM,
  review_ok: 12,
  review_partial: 6,
  review_fail: 1,
};

export function levelFor(xp: number) {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].min) idx = i;
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1];
  const into = xp - current.min;
  const span = next ? next.min - current.min : 1;
  const pct = next ? Math.min(100, Math.round((into / span) * 100)) : 100;
  const greeting =
    idx === 0 ? "Bem-vindo(a), Concurseiro!" : next ? `Futuro ${next.name}!` : `${current.name}!`;
  return { index: idx, name: current.name, nextName: next?.name, pct, toNext: next ? next.min - xp : 0, greeting };
}

export function useXp() {
  const [xp, setXp] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setXp(Number(localStorage.getItem(KEY) || "0"));
  }, []);

  const award = useCallback((action: XpAction) => {
    setXp((cur) => {
      const next = cur + REWARDS[action];
      localStorage.setItem(KEY, String(next));
      return next;
    });
  }, []);

  const awardXp = useCallback((amount: number) => {
    setXp((cur) => {
      const next = Math.max(0, cur + Math.round(amount));
      localStorage.setItem(KEY, String(next));
      return next;
    });
  }, []);

  return { xp, award, awardXp, level: levelFor(xp) };
}
