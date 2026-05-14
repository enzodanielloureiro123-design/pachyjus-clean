import { useEffect, useState } from "react";

export type GoalLevel = 15 | 30 | 50;
const KEY_GOAL = "pachyjus.goalLevel";
const KEY_READ = "pachyjus.readToday"; // ARTIGOS lidos hoje (únicos)
const KEY_READ_DATE = "pachyjus.readDate";
const KEY_READ_IDS = "pachyjus.readIds.v1"; // lifetime unique ITEM ids
const KEY_READ_GROUPS = "pachyjus.readGroups.v1"; // lifetime unique "{sigla}:{base}"

function today() {
  return new Date().toISOString().slice(0, 10);
}
function loadList(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}

export function useGoal() {
  const [goal, setGoal] = useState<GoalLevel>(30);
  const [readToday, setReadToday] = useState(0); // ARTIGOS hoje
  const [readIds, setReadIds] = useState<string[]>([]);
  const [readGroups, setReadGroups] = useState<string[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const g = Number(localStorage.getItem(KEY_GOAL) || "30") as GoalLevel;
    const date = localStorage.getItem(KEY_READ_DATE);
    const r = date === today() ? Number(localStorage.getItem(KEY_READ) || "0") : 0;
    setGoal(g);
    setReadToday(r);
    setReadIds(loadList(KEY_READ_IDS));
    setReadGroups(loadList(KEY_READ_GROUPS));
  }, []);

  const updateGoal = (g: GoalLevel) => {
    setGoal(g);
    localStorage.setItem(KEY_GOAL, String(g));
  };

  // Marca um ARTIGO inteiro como lido (com seus N dispositivos).
  // Avança meta diária em +1 ARTIGO; persiste itens e grupo.
  const markGroupRead = (trilhaSigla: string, base: string, itemIds: string[]) => {
    const groupKey = `${trilhaSigla.toLowerCase()}:${base.toLowerCase()}`;
    const curGroups = loadList(KEY_READ_GROUPS);
    const isNewGroup = !curGroups.includes(groupKey);

    // Itens (lifetime)
    const curIds = loadList(KEY_READ_IDS);
    let changedIds = false;
    for (const id of itemIds) {
      if (!curIds.includes(id)) {
        curIds.push(id);
        changedIds = true;
      }
    }
    if (changedIds) {
      localStorage.setItem(KEY_READ_IDS, JSON.stringify(curIds));
      setReadIds(curIds);
    }

    // Grupo (lifetime)
    if (isNewGroup) {
      curGroups.push(groupKey);
      localStorage.setItem(KEY_READ_GROUPS, JSON.stringify(curGroups));
      setReadGroups(curGroups);
    }

    // Contador diário de ARTIGOS
    const next = readToday + 1;
    setReadToday(next);
    localStorage.setItem(KEY_READ, String(next));
    localStorage.setItem(KEY_READ_DATE, today());
  };

  // Conta ARTIGOS únicos lidos para uma trilha.
  const readCountByCode = (sigla: string) => {
    const prefix = sigla.toLowerCase() + ":";
    return readGroups.filter((k) => k.startsWith(prefix)).length;
  };

  return {
    goal,
    updateGoal,
    readToday,
    readIds,
    readGroups,
    markGroupRead,
    readCountByCode,
  };
}
