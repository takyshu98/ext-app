import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  exportBookmarksHtml,
  exportClipsJson,
  exportClipsMarkdown,
  importBookmarksHtml,
  importClipsJson,
  importClipsMarkdown,
} from "./clips/importExport";
import { sortByHeat } from "./clips/scoring";
import { loadClips, recordClipOpen, saveClips } from "./clips/storage";
import { activitySummary, categoryBreakdown, tagClusters } from "./clips/stats";
import { createClipId, type WebClip } from "./clips/types";
import { CategoryBars, DonutChart, FrequencyChart, TagCluster } from "./components/Charts";
import { ClipCard } from "./components/ClipCard";
import "./App.css";

const CATEGORY_COLORS = ["#007AFF", "#5856D6", "#FF9500", "#FF2D55", "#00C7BE", "#AF52DE"];
type ThemeMode = "system" | "light" | "dark";
const THEME_KEY = "web-clip-theme";

export default function App() {
  const [clips, setClips] = useState<WebClip[]>(() => loadClips());
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("すべて");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [importMode, setImportMode] = useState<"json" | "md" | "html" | null>(null);
  const [importText, setImportText] = useState("");
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem(THEME_KEY);
    return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
  });

  useEffect(() => {
    saveClips(clips);
  }, [clips]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const cycleTheme = () => {
    setTheme((t) => (t === "system" ? "light" : t === "light" ? "dark" : "system"));
  };

  const themeLabel =
    theme === "system" ? "外観: 自動" : theme === "light" ? "外観: ライト" : "外観: ダーク";

  useEffect(() => {
    const onTag = (e: Event) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-tag]")?.dataset.tag;
      if (t) setTagFilter((cur) => (cur === t ? null : t));
    };
    document.addEventListener("click", onTag);
    return () => document.removeEventListener("click", onTag);
  }, []);

  const categories = useMemo(() => {
    const set = new Set(clips.map((c) => c.category));
    return ["すべて", ...[...set].sort()];
  }, [clips]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clips.filter((c) => {
      if (categoryFilter !== "すべて" && c.category !== categoryFilter) return false;
      if (tagFilter && !c.tags.includes(tagFilter)) return false;
      if (!q) return true;
      const hay = `${c.title} ${c.excerpt} ${c.url} ${c.tags.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [clips, query, categoryFilter, tagFilter]);

  const spotlight = useMemo(
    () => sortByHeat(clips.filter((c) => c.pinned || c.openCount >= 10)).slice(0, 6),
    [clips],
  );

  const stats = useMemo(() => activitySummary(clips), [clips]);
  const catStats = useMemo(() => categoryBreakdown(clips), [clips]);
  const tags = useMemo(() => tagClusters(clips), [clips]);

  const freqBuckets = useMemo(() => {
    const bins = [
      { label: "0", value: 0 },
      { label: "1-4", value: 0 },
      { label: "5-14", value: 0 },
      { label: "15+", value: 0 },
    ];
    for (const c of clips) {
      if (c.openCount === 0) bins[0].value += 1;
      else if (c.openCount < 5) bins[1].value += 1;
      else if (c.openCount < 15) bins[2].value += 1;
      else bins[3].value += 1;
    }
    return bins;
  }, [clips]);

  const donutSegments = useMemo(
    () =>
      catStats.slice(0, 5).map((c, i) => ({
        label: c.category,
        value: c.count,
        color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
      })),
    [catStats],
  );

  const handleOpen = useCallback((id: string) => {
    setClips((prev) => {
      const next = recordClipOpen(prev, id);
      const clip = next.find((c) => c.id === id);
      if (clip) window.open(clip.url, "_blank", "noopener,noreferrer");
      return next;
    });
  }, []);

  const handleTogglePin = useCallback((id: string) => {
    setClips((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, pinned: !c.pinned, updatedAt: Date.now() } : c,
      ),
    );
  }, []);

  const handleAdd = (
    draft: Omit<WebClip, "id" | "createdAt" | "updatedAt" | "openCount" | "lastOpenedAt">,
  ) => {
    const now = Date.now();
    setClips((prev) => [
      {
        ...draft,
        id: createClipId(),
        openCount: 0,
        lastOpenedAt: null,
        createdAt: now,
        updatedAt: now,
      },
      ...prev,
    ]);
    setShowForm(false);
  };

  const runImport = () => {
    if (!importMode || !importText.trim()) return;
    let imported: WebClip[] = [];
    if (importMode === "json") imported = importClipsJson(importText);
    else if (importMode === "md") imported = importClipsMarkdown(importText);
    else imported = importBookmarksHtml(importText);
    if (imported.length) setClips((prev) => [...imported, ...prev]);
    setImportText("");
    setImportMode(null);
  };

  const download = (name: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <header className="hero">
        <div className="hero__top">
          <div className="hero__inner">
            <p className="hero__kicker">タブ減らし、視界ひろく。</p>
            <h1 className="hero__title">
              ウェブクリップ
              <span className="hero__title-accent">コックピット</span>
            </h1>
            <p className="hero__sub">
              保存したリンクを、熱量とビジュアルで一望。よく開くクリップは光って、すぐ手が届きます。
            </p>
          </div>
          <button type="button" className="theme-toggle" onClick={cycleTheme} aria-label={themeLabel}>
            {themeLabel}
          </button>
        </div>
        <div className="hero__stats">
          <StatPill label="クリップ" value={stats.total} />
          <StatPill label="今週アクティブ" value={stats.active} accent="cyan" />
          <StatPill label="未開封" value={stats.unread} accent="violet" />
          <StatPill label="累計オープン" value={stats.totalOpens} accent="gold" />
        </div>
      </header>

      <div className="toolbar">
        <label className="search">
          <span className="visually-hidden">検索</span>
          <input
            type="search"
            placeholder="タイトル・メモ・タグで検索…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="カテゴリで絞り込み"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {tagFilter && (
          <button type="button" className="tag-filter-chip" onClick={() => setTagFilter(null)}>
            タグ: {tagFilter} ×
          </button>
        )}
        <button type="button" className="btn btn--primary" onClick={() => setShowForm((v) => !v)}>
          ＋ クリップを追加
        </button>
        <div className="toolbar__io">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => download("clips.json", exportClipsJson(clips), "application/json")}
          >
            JSON出力
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => download("clips.md", exportClipsMarkdown(clips), "text/markdown")}
          >
            MD出力
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setImportMode("json")}>
            インポート
          </button>
        </div>
      </div>

      {showForm && <AddClipForm onSubmit={handleAdd} onCancel={() => setShowForm(false)} />}

      {importMode && (
        <dialog open className="import-dialog">
          <h2>クリップをインポート</h2>
          <div className="import-dialog__modes">
            {(["json", "md", "html"] as const).map((m) => (
              <button
                key={m}
                type="button"
                className={importMode === m ? "is-active" : ""}
                onClick={() => setImportMode(m)}
              >
                {m === "json" ? "JSON" : m === "md" ? "Markdown" : "ブックマークHTML"}
              </button>
            ))}
          </div>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={8}
            placeholder="ここに貼り付け…"
          />
          <div className="import-dialog__actions">
            <button type="button" onClick={() => setImportMode(null)}>
              キャンセル
            </button>
            <button type="button" className="btn btn--primary" onClick={runImport}>
              取り込む
            </button>
          </div>
        </dialog>
      )}

      <section className="spotlight" aria-labelledby="spotlight-heading">
        <div className="spotlight__header">
          <h2 id="spotlight-heading">スポットライト棚</h2>
          <p>ピン留め＆よく開くクリップ — いちばん明るいゾーン</p>
        </div>
        <div className="spotlight__shelf">
          {spotlight.map((clip) => (
            <div key={clip.id} className="spotlight__item">
              <ClipCard clip={clip} onOpen={handleOpen} onTogglePin={handleTogglePin} />
            </div>
          ))}
          {spotlight.length === 0 && (
            <p className="spotlight__empty">まだスポットライト候補がありません。</p>
          )}
        </div>
      </section>

      <section className="viz-grid" aria-label="俯瞰ビジュアル">
        <CategoryBars items={catStats} label="カテゴリ内訳" />
        <FrequencyChart buckets={freqBuckets} title="オープン頻度の分布" />
        <DonutChart segments={donutSegments} title="ドメイン構成" />
        <TagCluster tags={tags} />
      </section>

      <main className="clip-grid" aria-label="すべてのクリップ">
        {sortByHeat(filtered).map((clip) => (
          <ClipCard key={clip.id} clip={clip} onOpen={handleOpen} onTogglePin={handleTogglePin} />
        ))}
        {filtered.length === 0 && (
          <p className="empty">該当するクリップがありません。検索条件を変えてみてください。</p>
        )}
      </main>

      <footer className="footer">
        <p>データはこのブラウザの localStorage に保存されます。</p>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => download("bookmarks.html", exportBookmarksHtml(clips), "text/html")}
        >
          ブックマーク HTML を書き出す
        </button>
      </footer>
    </div>
  );
}

function StatPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: "cyan" | "violet" | "gold";
}) {
  return (
    <div className={`stat-pill stat-pill--${accent ?? "default"}`}>
      <span className="stat-pill__value">{value}</span>
      <span className="stat-pill__label">{label}</span>
    </div>
  );
}

function AddClipForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (
    clip: Omit<WebClip, "id" | "createdAt" | "updatedAt" | "openCount" | "lastOpenedAt">,
  ) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [tags, setTags] = useState("");
  const [category, setCategory] = useState("未分類");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    try {
      new URL(url);
    } catch {
      return;
    }
    onSubmit({
      title: title.trim() || url,
      url,
      excerpt,
      tags: tags
        .split(/[,、\s]+/)
        .map((t) => t.trim())
        .filter(Boolean),
      category: category.trim() || "未分類",
      pinned: false,
    });
  };

  return (
    <form className="add-form" onSubmit={submit}>
      <h2>新しいクリップ</h2>
      <label>
        タイトル
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </label>
      <label>
        URL
        <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} required />
      </label>
      <label>
        メモ / 抜粋
        <textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={3} />
      </label>
      <label>
        タグ（カンマ区切り）
        <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="React, ドキュメント" />
      </label>
      <label>
        カテゴリ / コレクション
        <input value={category} onChange={(e) => setCategory(e.target.value)} />
      </label>
      <div className="add-form__actions">
        <button type="button" onClick={onCancel}>
          キャンセル
        </button>
        <button type="submit" className="btn btn--primary">
          保存する
        </button>
      </div>
    </form>
  );
}