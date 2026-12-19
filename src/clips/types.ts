export type WebClip = {
  id: string;
  title: string;
  url: string;
  excerpt: string;
  tags: string[];
  category: string;
  pinned: boolean;
  openCount: number;
  lastOpenedAt: number | null;
  createdAt: number;
  updatedAt: number;
};

export type ClipStore = {
  version: 1;
  clips: WebClip[];
};

export function createClipId(): string {
  return `clip_${crypto.randomUUID()}`;
}

export function validateClip(raw: unknown): WebClip | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.id !== "string" || typeof o.title !== "string" || typeof o.url !== "string") {
    return null;
  }
  try {
    new URL(o.url);
  } catch {
    return null;
  }
  const now = Date.now();
  return {
    id: o.id,
    title: o.title.trim() || o.url,
    url: o.url,
    excerpt: typeof o.excerpt === "string" ? o.excerpt : "",
    tags: Array.isArray(o.tags) ? o.tags.filter((t): t is string => typeof t === "string") : [],
    category: typeof o.category === "string" && o.category ? o.category : "未分類",
    pinned: Boolean(o.pinned),
    openCount: typeof o.openCount === "number" && o.openCount >= 0 ? o.openCount : 0,
    lastOpenedAt:
      o.lastOpenedAt === null || typeof o.lastOpenedAt === "number" ? o.lastOpenedAt : null,
    createdAt: typeof o.createdAt === "number" ? o.createdAt : now,
    updatedAt: typeof o.updatedAt === "number" ? o.updatedAt : now,
  };
}