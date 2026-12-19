import { createSampleClips } from "./sampleData";
import type { ClipStore, WebClip } from "./types";
import { validateClip } from "./types";

const STORAGE_KEY = "web-clip-dashboard-v1";

export function loadClips(): WebClip[] {
  if (typeof localStorage === "undefined") {
    return createSampleClips();
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const sample = createSampleClips();
      saveClips(sample);
      return sample;
    }
    const parsed = JSON.parse(raw) as ClipStore;
    if (parsed?.version !== 1 || !Array.isArray(parsed.clips)) {
      const sample = createSampleClips();
      saveClips(sample);
      return sample;
    }
    const clips = parsed.clips.map(validateClip).filter((c): c is WebClip => c !== null);
    if (clips.length === 0) {
      const sample = createSampleClips();
      saveClips(sample);
      return sample;
    }
    return clips;
  } catch {
    const sample = createSampleClips();
    saveClips(sample);
    return sample;
  }
}

export function saveClips(clips: WebClip[]): void {
  const store: ClipStore = { version: 1, clips };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function recordClipOpen(clips: WebClip[], id: string): WebClip[] {
  const now = Date.now();
  return clips.map((c) =>
    c.id === id
      ? { ...c, openCount: c.openCount + 1, lastOpenedAt: now, updatedAt: now }
      : c,
  );
}