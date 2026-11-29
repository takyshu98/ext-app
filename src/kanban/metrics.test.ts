import { describe, expect, it } from "vitest";
import { addCard } from "./board";
import { computeBoardMetrics } from "./metrics";
import type { Board } from "./types";

const empty: Board = { cards: [] };

describe("computeBoardMetrics", () => {
  it("returns zeros when the board is empty", () => {
    const m = computeBoardMetrics(empty);
    expect(m.total).toBe(0);
    expect(m.counts).toEqual({ todo: 0, doing: 0, done: 0 });
    expect(m.completionRate).toBe(0);
    expect(m.inProgressRate).toBe(0);
    expect(m.backlogRate).toBe(0);
  });

  it("counts cards per column", () => {
    let board = empty;
    board = addCard(board, "todo", "a");
    board = addCard(board, "todo", "b");
    board = addCard(board, "doing", "c");
    board = addCard(board, "done", "d");

    const m = computeBoardMetrics(board);
    expect(m.total).toBe(4);
    expect(m.counts).toEqual({ todo: 2, doing: 1, done: 1 });
    expect(m.completionRate).toBe(0.25);
    expect(m.inProgressRate).toBe(0.25);
    expect(m.backlogRate).toBe(0.5);
  });

  it("yields 100% completion when every card is done", () => {
    let board = empty;
    board = addCard(board, "done", "x");
    board = addCard(board, "done", "y");
    const m = computeBoardMetrics(board);
    expect(m.completionRate).toBe(1);
    expect(m.backlogRate).toBe(0);
    expect(m.inProgressRate).toBe(0);
  });

  it("builds segment shares that sum to 1", () => {
    let board = empty;
    board = addCard(board, "todo", "a");
    board = addCard(board, "done", "b");
    const m = computeBoardMetrics(board);
    const sum = m.segments.reduce((acc, s) => acc + s.share, 0);
    expect(sum).toBeCloseTo(1);
  });
});