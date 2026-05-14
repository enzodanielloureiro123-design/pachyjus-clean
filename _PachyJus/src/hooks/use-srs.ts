// SM-2 (simplified) Spaced Repetition System for PachyJus.
// Quality scale used by the UI: 0 = Secou, 3 = Úmido, 5 = Hidratado.
// Persisted in localStorage as a map keyed by articleId.
import { useCallback, useEffect, useState } from "react";

export type SrsQuality = 0 | 3 | 5;

export type SrsCard = {
  id: string;
  easeFactor: number; // SM-2 EF, starts at 2.5
  interval: number; // days
  repetitions: number;
  nextReviewAt: number; // ms epoch
  lastReviewedAt: number | null;
};

const KEY = "pachyjus.srs.v1";

function loadAll(): Record<string, SrsCard> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}
function saveAll(map: Record<string, SrsCard>) {
  localStorage.setItem(KEY, JSON.stringify(map));
}

function newCard(id: string): SrsCard {
  return {
    id,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReviewAt: Date.now(), // due immediately on first seed
    lastReviewedAt: null,
  };
}

// SM-2 update step.
function applyQuality(card: SrsCard, q: SrsQuality): SrsCard {
  let { easeFactor, interval, repetitions } = card;
  if (q < 3) {
    repetitions = 0;
    interval = 1; // see again tomorrow
  } else {
    repetitions += 1;
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 3;
    else interval = Math.round(interval * easeFactor);
  }
  easeFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)),
  );
  const now = Date.now();
  return {
    ...card,
    easeFactor,
    interval,
    repetitions,
    lastReviewedAt: now,
    nextReviewAt: now + interval * 86400000,
  };
}

export function useSrs() {
  const [cards, setCards] = useState<Record<string, SrsCard>>({});

  useEffect(() => {
    setCards(loadAll());
  }, []);

  const persist = (next: Record<string, SrsCard>) => {
    saveAll(next);
    setCards(next);
  };

  const seed = useCallback((id: string) => {
    const map = loadAll();
    if (!map[id]) {
      map[id] = newCard(id);
      persist(map);
    }
  }, []);

  const review = useCallback((id: string, quality: SrsQuality) => {
    const map = loadAll();
    const card = map[id] ?? newCard(id);
    map[id] = applyQuality(card, quality);
    persist(map);
  }, []);

  const dueIds = useCallback(() => {
    const now = Date.now();
    return Object.values(cards)
      .filter((c) => c.nextReviewAt <= now)
      .sort((a, b) => a.nextReviewAt - b.nextReviewAt)
      .map((c) => c.id);
  }, [cards]);

  const dueCount = Object.values(cards).filter((c) => c.nextReviewAt <= Date.now()).length;

  return { cards, seed, review, dueIds, dueCount };
}
