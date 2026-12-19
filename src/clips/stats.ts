import type { WebClip } from "./types";

export type CategoryStat = { category: string; count: number; opens: number };

export function categoryBreakdown(clips: WebClip[]): CategoryStat[] {
  const map = new Map<string, CategoryStat>();
  for (const c of clips) {
    const cur = map.get(c.category) ?? { category: c.category, count: 0, opens: 0 };
    cur.count += 1;
    cur.opens += c.openCount;
    map.set(c.category, cur);
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

export function tagClusters(clips: WebClip[]): { tag: string; count: number }[] {
  const map = new Map<string, number>();
  for (const c of clips) {
    for (const t of c.tags) {
      map.set(t, (map.get(t) ?? 0) + 1);
    }
  }
  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);
}

export function activitySummary(clips: WebClip[], now = Date.now()) {
  const unread = clips.filter((c) => c.openCount === 0).length;
  const active = clips.filter(
    (c) => c.lastOpenedAt != null && now - c.lastOpenedAt < 7 * 86_400_000,
  ).length;
  const pinned = clips.filter((c) => c.pinned).length;
  const totalOpens = clips.reduce((s, c) => s + c.openCount, 0);
  return { unread, active, pinned, total: clips.length, totalOpens };
}