import { useCallback, useEffect, useState } from "react";
import {
  addCard,
  cardsInColumn,
  deleteCard,
  moveCard,
  reorderWithinColumn,
} from "./kanban/board";
import { loadBoard, saveBoard } from "./kanban/storage";
import {
  COLUMN_IDS,
  COLUMN_LABELS,
  type Board,
  type ColumnId,
} from "./kanban/types";
import { ProgressPanel } from "./components/ProgressPanel";
import "./App.css";

type DragPayload = { cardId: string; fromColumn: ColumnId };

export default function App() {
  const [board, setBoard] = useState<Board>(() => loadBoard());
  const [drafts, setDrafts] = useState<Record<ColumnId, string>>({
    todo: "",
    doing: "",
    done: "",
  });
  const [dragging, setDragging] = useState<DragPayload | null>(null);

  useEffect(() => {
    saveBoard(board);
  }, [board]);

  const commit = useCallback((next: Board) => setBoard(next), []);

  const onAdd = (columnId: ColumnId) => {
    const next = addCard(board, columnId, drafts[columnId]);
    if (next === board) return;
    commit(next);
    setDrafts((d) => ({ ...d, [columnId]: "" }));
  };

  const onDragStart = (cardId: string, fromColumn: ColumnId) => {
    setDragging({ cardId, fromColumn });
  };

  const onDragEnd = () => setDragging(null);

  const dropOnColumn = (columnId: ColumnId, index: number) => {
    if (!dragging) return;
    const next = moveCard(board, dragging.cardId, columnId, index);
    commit(next);
    setDragging(null);
  };

  const dropOnCard = (targetColumn: ColumnId, targetIndex: number) => {
    if (!dragging) return;
    if (dragging.fromColumn === targetColumn) {
      const fromIndex = cardsInColumn(board, targetColumn).findIndex(
        (c) => c.id === dragging.cardId
      );
      if (fromIndex >= 0) {
        commit(reorderWithinColumn(board, targetColumn, fromIndex, targetIndex));
      }
    } else {
      commit(moveCard(board, dragging.cardId, targetColumn, targetIndex));
    }
    setDragging(null);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>カンバン</h1>
        <p className="subtitle">ローカル保存 · ドラッグで列を移動</p>
      </header>

      <ProgressPanel board={board} />

      <div className="board">
        {COLUMN_IDS.map((columnId) => (
          <Column
            key={columnId}
            columnId={columnId}
            cards={cardsInColumn(board, columnId)}
            draft={drafts[columnId]}
            onDraftChange={(v) => setDrafts((d) => ({ ...d, [columnId]: v }))}
            onAdd={() => onAdd(columnId)}
            onDelete={(id) => commit(deleteCard(board, id))}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onDropColumn={(index) => dropOnColumn(columnId, index)}
            onDropCard={(index) => dropOnCard(columnId, index)}
            isDragging={dragging !== null}
          />
        ))}
      </div>
    </div>
  );
}

function Column({
  columnId,
  cards,
  draft,
  onDraftChange,
  onAdd,
  onDelete,
  onDragStart,
  onDragEnd,
  onDropColumn,
  onDropCard,
  isDragging,
}: {
  columnId: ColumnId;
  cards: ReturnType<typeof cardsInColumn>;
  draft: string;
  onDraftChange: (v: string) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
  onDragStart: (cardId: string, from: ColumnId) => void;
  onDragEnd: () => void;
  onDropColumn: (index: number) => void;
  onDropCard: (index: number) => void;
  isDragging: boolean;
}) {
  return (
    <section
      className={`column column--${columnId}`}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
      }}
      onDrop={(e) => {
        e.preventDefault();
        onDropColumn(cards.length);
      }}
    >
      <div className="column__head">
        <h2>{COLUMN_LABELS[columnId]}</h2>
        <span className="count">{cards.length}</span>
      </div>

      <div className={`card-list${isDragging ? " card-list--active" : ""}`}>
        {cards.map((card, index) => (
          <article
            key={card.id}
            className="card"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              onDragStart(card.id, columnId);
            }}
            onDragEnd={onDragEnd}
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDropCard(index);
            }}
          >
            <p className="card__title">{card.title}</p>
            <button
              type="button"
              className="card__delete"
              aria-label="カードを削除"
              onClick={() => onDelete(card.id)}
            >
              ×
            </button>
          </article>
        ))}
      </div>

      <form
        className="add-form"
        onSubmit={(e) => {
          e.preventDefault();
          onAdd();
        }}
      >
        <input
          type="text"
          placeholder="カードを追加…"
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
        />
        <button type="submit" disabled={!draft.trim()}>
          追加
        </button>
      </form>
    </section>
  );
}