import { describe, expect, it } from "vitest";
import { clipHeatScore, clipTier, isHotClip, isColdClip, sortByHeat } from "./scoring";
import type { WebClip } from "./types";

const now = Date.UTC(2026, 5, 1);

function make(partial: Partial<WebClip> & Pick<WebClip, "id" | "title" | "url">): WebClip {
  return {
    excerpt: "",
    tags: [],
    category: "テスト",
    pinned: false,
    openCount: 0,
    lastOpenedAt: null,
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

describe("clipHeatScore", () => {
  it("ranks frequent recent opens higher than dormant links", () => {
    const hot = make({
      id: "1",
      title: "H",
      url: "https://a.com",
      openCount: 30,
      lastOpenedAt: now - 3_600_000,
    });
    const cold = make({ id: "2", title: "C", url: "https://b.com", openCount: 0 });
    expect(clipHeatScore(hot, now)).toBeGreaterThan(clipHeatScore(cold, now));
  });

  it("pinned clips surface in spotlight tier", () => {
    const pinned = make({
      id: "3",
      title: "P",
      url: "https://c.com",
      pinned: true,
      openCount: 0,
    });
    expect(clipTier(pinned, now)).toBe("spotlight");
    expect(isHotClip(pinned, now)).toBe(true);
  });

  it("sortByHeat orders hottest first", () => {
    const a = make({ id: "a", title: "a", url: "https://a.com", openCount: 1 });
    const b = make({
      id: "b",
      title: "b",
      url: "https://b.com",
      openCount: 50,
      lastOpenedAt: now,
    });
    expect(sortByHeat([a, b], now)[0].id).toBe("b");
  });

  it("detects cold clips", () => {
    const cold = make({ id: "z", title: "z", url: "https://z.com" });
    expect(isColdClip(cold, now)).toBe(true);
  });
});