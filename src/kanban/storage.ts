import { type Board, STORAGE_KEY, type Card } from "./types";

function isCard(value: unknown): value is Card {
  if (typeof value !== "object" || value === null) return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.id === "string" &&
    typeof c.title === "string" &&
    (c.columnId === "todo" || c.columnId === "doing" || c.columnId === "done")
  );
}

function parseBoard(raw: string): Board | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return null;
    const cards = (data as { cards?: unknown }).cards;
    if (!Array.isArray(cards) || !cards.every(isCard)) return null;
    return { cards };
  } catch {
    return null;
  }
}

export function loadBoard(): Board {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { cards: [] };
  return parseBoard(raw) ?? { cards: [] };
}

export function saveBoard(board: Board): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
}