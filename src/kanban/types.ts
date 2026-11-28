export const COLUMN_IDS = ["todo", "doing", "done"] as const;
export type ColumnId = (typeof COLUMN_IDS)[number];

export type Card = {
  id: string;
  title: string;
  columnId: ColumnId;
};

export type Board = {
  cards: Card[];
};

export const COLUMN_LABELS: Record<ColumnId, string> = {
  todo: "未着手",
  doing: "進行中",
  done: "完了",
};

export const STORAGE_KEY = "kanban-local-v1";