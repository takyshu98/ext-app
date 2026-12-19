import { describe, expect, it } from "vitest";
import { validateClip } from "./types";
import { createSampleClips } from "./sampleData";

describe("validateClip", () => {
  it("accepts well-formed clips", () => {
    const sample = createSampleClips()[0];
    expect(validateClip(sample)?.title).toBe(sample.title);
  });

  it("rejects invalid URLs", () => {
    expect(validateClip({ id: "a", title: "t", url: "not-a-url" })).toBeNull();
  });

  it("fills defaults for partial objects", () => {
    const c = validateClip({ id: "x", title: "  ", url: "https://example.com" });
    expect(c?.title).toBe("https://example.com");
    expect(c?.category).toBe("未分類");
    expect(c?.openCount).toBe(0);
  });
});