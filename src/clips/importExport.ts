import type { WebClip } from "./types";
import { createClipId, validateClip } from "./types";

export function exportClipsJson(clips: WebClip[]): string {
  return JSON.stringify({ version: 1, clips }, null, 2);
}

export function importClipsJson(text: string): WebClip[] {
  const parsed = JSON.parse(text) as unknown;
  if (!parsed || typeof parsed !== "object") return [];
  const obj = parsed as Record<string, unknown>;
  const list = Array.isArray(obj.clips) ? obj.clips : Array.isArray(parsed) ? parsed : [];
  const now = Date.now();
  return list
    .map((item) => {
      const v = validateClip(item);
      if (!v) return null;
      return { ...v, id: createClipId(), createdAt: now, updatedAt: now };
    })
    .filter((c): c is WebClip => c !== null);
}

export function exportClipsMarkdown(clips: WebClip[]): string {
  return clips
    .map((c) => {
      const tags = c.tags.length ? `\ntags: [${c.tags.map((t) => `"${t}"`).join(", ")}]` : "";
      const cat = `\ncategory: "${c.category}"`;
      const url = `\nurl: ${c.url}`;
      const excerpt = c.excerpt ? `\n\n${c.excerpt}` : "";
      return `---\ntitle: "${c.title.replace(/"/g, '\\"')}"${cat}${tags}${url}\n---\n\n# ${c.title}${excerpt}\n\n[開く](${c.url})\n`;
    })
    .join("\n");
}

function parseFrontmatterBlock(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of block.split("\n")) {
    const m = line.match(/^(\w+):\s*(.+)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
  return out;
}

export function importClipsMarkdown(text: string): WebClip[] {
  const now = Date.now();
  const parts = text.split(/^---\s*$/m);
  const clips: WebClip[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const fm = parseFrontmatterBlock(parts[i] ?? "");
    const body = parts[i + 1] ?? "";
    const titleFromFm = fm.title;
    const titleFromHeading = body.match(/^#\s+(.+)/m)?.[1];
    const title = titleFromFm || titleFromHeading || "無題のクリップ";
    const url = fm.url || body.match(/\]\((https?:\/\/[^)]+)\)/)?.[1];
    if (!url) continue;
    const tagsRaw = fm.tags;
    let tags: string[] = [];
    if (tagsRaw) {
      const inner = tagsRaw.replace(/^\[|\]$/g, "");
      tags = inner.split(",").map((t) => t.trim().replace(/^"|"$/g, "")).filter(Boolean);
    }
    const excerpt = body.replace(/^#\s+.+/m, "").replace(/\[開く\]\([^)]+\)/, "").trim();
    clips.push({
      id: createClipId(),
      title,
      url,
      excerpt: excerpt.slice(0, 500),
      tags,
      category: fm.category || "未分類",
      pinned: false,
      openCount: 0,
      lastOpenedAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }
  return clips;
}

function decodeBookmarksHtmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"');
}

export function importBookmarksHtml(html: string): WebClip[] {
  const now = Date.now();
  const clips: WebClip[] = [];
  const re = /<a\s+href="([^"]+)"[^>]*>([^<]*)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const url = decodeBookmarksHtmlEntities(m[1]);
    const title = decodeBookmarksHtmlEntities(m[2].trim()) || url;
    try {
      new URL(url);
    } catch {
      continue;
    }
    clips.push({
      id: createClipId(),
      title,
      url,
      excerpt: "",
      tags: [],
      category: "インポート",
      pinned: false,
      openCount: 0,
      lastOpenedAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }
  return clips;
}

export function exportBookmarksHtml(clips: WebClip[]): string {
  const items = clips
    .map(
      (c) =>
        `    <dt><a href="${c.url.replace(/"/g, "&quot;")}">${c.title.replace(/</g, "&lt;")}</a></dt>`,
    )
    .join("\n");
  return `<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<meta charset="UTF-8">\n<title>ウェブクリップ</title>\n<h1>ウェブクリップ</h1>\n<dl>\n${items}\n</dl>\n`;
}