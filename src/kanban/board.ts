import { COLUMN_IDS, type Board, type Card, type ColumnId } from "./types";

export function newCardId(): string {
  return crypto.randomUUID();
}

export function cardsInColumn(board: Board, columnId: ColumnId): Card[] {
  return board.cards.filter((c) => c.columnId === columnId);
}

export function addCard(board: Board, columnId: ColumnId, title: string): Board {
  const trimmed = title.trim();
  if (!trimmed) return board;
  const card: Card = { id: newCardId(), title: trimmed, columnId };
  return { cards: [...board.cards, card] };
}

export function deleteCard(board: Board, cardId: string): Board {
  return { cards: board.cards.filter((c) => c.id !== cardId) };
}

function columnsToFlat(byColumn: Map<ColumnId, Card[]>): Card[] {
  const out: Card[] = [];
  for (const id of COLUMN_IDS) {
    out.push(...(byColumn.get(id) ?? []));
  }
  return out;
}

function boardToColumns(board: Board): Map<ColumnId, Card[]> {
  const map = new Map<ColumnId, Card[]>();
  for (const id of COLUMN_IDS) {
    map.set(id, cardsInColumn(board, id));
  }
  return map;
}

export function moveCard(
  board: Board,
  cardId: string,
  toColumn: ColumnId,
  indexInColumn: number
): Board {
  const card = board.cards.find((c) => c.id === cardId);
  if (!card) return board;

  const byColumn = boardToColumns(board);
  for (const id of COLUMN_IDS) {
    byColumn.set(
      id,
      (byColumn.get(id) ?? []).filter((c) => c.id !== cardId)
    );
  }

  const target = [...(byColumn.get(toColumn) ?? [])];
  const clamped = Math.max(0, Math.min(indexInColumn, target.length));
  const updated: Card = { ...card, columnId: toColumn };
  target.splice(clamped, 0, updated);
  byColumn.set(toColumn, target);

  return { cards: columnsToFlat(byColumn) };
}

export function reorderWithinColumn(
  board: Board,
  columnId: ColumnId,
  fromIndex: number,
  toIndex: number
): Board {
  const byColumn = boardToColumns(board);
  const list = [...(byColumn.get(columnId) ?? [])];
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return board;
  if (fromIndex >= list.length || toIndex >= list.length) return board;

  const [moved] = list.splice(fromIndex, 1);
  list.splice(toIndex, 0, moved);
  byColumn.set(columnId, list);

  return { cards: columnsToFlat(byColumn) };
}