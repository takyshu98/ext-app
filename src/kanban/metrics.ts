import { cardsInColumn } from "./board";
import { COLUMN_IDS, type Board, type ColumnId } from "./types";

export type ColumnCounts = Record<ColumnId, number>;

export type BoardMetrics = {
  total: number;
  counts: ColumnCounts;
  completionRate: number;
  inProgressRate: number;
  backlogRate: number;
  segments: { id: ColumnId; count: number; share: number }[];
};

function rate(count: number, total: number): number {
  if (total === 0) return 0;
  return count / total;
}

export function computeBoardMetrics(board: Board): BoardMetrics {
  const counts = {} as ColumnCounts;
  for (const id of COLUMN_IDS) {
    counts[id] = cardsInColumn(board, id).length;
  }

  const total = board.cards.length;
  const segments = COLUMN_IDS.map((id) => ({
    id,
    count: counts[id],
    share: rate(counts[id], total),
  }));

  return {
    total,
    counts,
    completionRate: rate(counts.done, total),
    inProgressRate: rate(counts.doing, total),
    backlogRate: rate(counts.todo, total),
    segments,
  };
}