import { describe, expect, it } from "vitest";
import {
  exportClipsJson,
  exportClipsMarkdown,
  importBookmarksHtml,
  importClipsJson,
  importClipsMarkdown,
} from "./importExport";
import { createSampleClips } from "./sampleData";

describe("import/export", () => {
  const samples = createSampleClips().slice(0, 2);

  it("round-trips JSON", () => {
    const json = exportClipsJson(samples);
    const imported = importClipsJson(json);
    expect(imported).toHaveLength(2);
    expect(imported[0].title).toBe(samples[0].title);
    expect(imported[0].url).toBe(samples[0].url);
  });

  it("parses Obsidian-style markdown", () => {
    const md = exportClipsMarkdown(samples);
    const imported = importClipsMarkdown(md);
    expect(imported.length).toBeGreaterThanOrEqual(1);
    expect(imported[0].url).toContain("https://");
  });

  it("parses Netscape bookmarks HTML", () => {
    const html = `<!DOCTYPE...><a href="https://example.com/foo">サンプル</a>`;
    const clips = importBookmarksHtml(html);
    expect(clips).toHaveLength(1);
    expect(clips[0].title).toBe("サンプル");
    expect(clips[0].category).toBe("インポート");
  });
});