import type { CSSProperties } from "react";
import { clipHeatScore, clipTier } from "../clips/scoring";
import type { WebClip } from "../clips/types";

type Props = {
  clip: WebClip;
  onOpen: (id: string) => void;
  onTogglePin: (id: string) => void;
};

export function ClipCard({ clip, onOpen, onTogglePin }: Props) {
  const now = Date.now();
  const heat = clipHeatScore(clip, now);
  const tier = clipTier(clip, now);
  const glow = 0.15 + heat * 0.85;

  return (
    <article
      className={`clip-card clip-card--${tier}`}
      style={
        {
          "--heat": heat,
          "--glow": glow,
        } as CSSProperties
      }
    >
      <div className="clip-card__glow" aria-hidden />
      <header className="clip-card__head">
        <span className="clip-card__category">{clip.category}</span>
        <button
          type="button"
          className={`clip-card__pin ${clip.pinned ? "is-on" : ""}`}
          onClick={() => onTogglePin(clip.id)}
          aria-label={clip.pinned ? "ピン留めを外す" : "ピン留めする"}
          title={clip.pinned ? "ピン留めを外す" : "ピン留め"}
        >
          {clip.pinned ? "★" : "☆"}
        </button>
      </header>
      <h3 className="clip-card__title">{clip.title}</h3>
      {clip.excerpt ? <p className="clip-card__excerpt">{clip.excerpt}</p> : null}
      <ButtonRow clip={clip} onOpen={onOpen} />
    </article>
  );
}

function ButtonRow({ clip, onOpen }: { clip: WebClip; onOpen: (id: string) => void }) {
  return (
    <footer className="clip-card__foot">
      <ClipMeta clip={clip} />
      <button type="button" className="clip-card__open" onClick={() => onOpen(clip.id)}>
        開く ↗
      </button>
    </footer>
  );
}

function ClipMeta({ clip }: { clip: WebClip }) {
  const recency =
    clip.lastOpenedAt == null
      ? "未開封"
      : formatRelativeJa(clip.lastOpenedAt);
  return (
    <div className="clip-card__meta">
      <span className="clip-card__opens" title="累計オープン">
        🔥 {clip.openCount}
      </span>
      <span className="clip-card__time">{recency}</span>
      {clip.tags.length > 0 && (
        <div className="clip-card__tags">
          {clip.tags.slice(0, 3).map((t) => (
            <span key={t} className="tag-pill">
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function formatRelativeJa(ts: number): string {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60_000);
  if (min < 60) return `${min}分前`;
  const h = Math.floor(min / 60);
  if (h < 48) return `${h}時間前`;
  const d = Math.floor(h / 24);
  return `${d}日前`;
}