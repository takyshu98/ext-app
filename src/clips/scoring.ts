import type { WebClip } from "./types";

const MS_PER_DAY = 86_400_000;

/** 0–1 heat from opens and recency; pinned clips get a floor boost. */
export function clipHeatScore(clip: WebClip, now = Date.now()): number {
  const openPart = Math.min(1, Math.log1p(clip.openCount) / Math.log1p(40));
  let recencyPart = 0;
  if (clip.lastOpenedAt != null) {
    const days = (now - clip.lastOpenedAt) / MS_PER_DAY;
    recencyPart = Math.exp(-days / 14);
  }
  const raw = openPart * 0.55 + recencyPart * 0.45;
  const pinBoost = clip.pinned ? 0.15 : 0;
  return Math.min(1, raw + pinBoost);
}

export function isHotClip(clip: WebClip, now = Date.now()): boolean {
  return clipHeatScore(clip, now) >= 0.45 || clip.pinned;
}

export function isColdClip(clip: WebClip, now = Date.now()): boolean {
  return clipHeatScore(clip, now) < 0.2 && !clip.pinned && clip.openCount < 2;
}

export type ClipTier = "spotlight" | "warm" | "neutral" | "cold";

export function clipTier(clip: WebClip, now = Date.now()): ClipTier {
  const h = clipHeatScore(clip, now);
  if (clip.pinned || h >= 0.72) return "spotlight";
  if (h >= 0.45) return "warm";
  if (h < 0.2) return "cold";
  return "neutral";
}

export function sortByHeat(clips: WebClip[], now = Date.now()): WebClip[] {
  return [...clips].sort((a, b) => clipHeatScore(b, now) - clipHeatScore(a, now));
}