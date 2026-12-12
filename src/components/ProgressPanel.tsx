import { useMemo } from "react";
import { computeBoardMetrics } from "../kanban/metrics";
import { COLUMN_IDS, COLUMN_LABELS, type Board } from "../kanban/types";
import "./ProgressPanel.css";

const COLUMN_COLOR: Record<(typeof COLUMN_IDS)[number], string> = {
  todo: "var(--todo)",
  doing: "var(--doing)",
  done: "var(--done)",
};

type Props = {
  board: Board;
};

export function ProgressPanel({ board }: Props) {
  const metrics = useMemo(() => computeBoardMetrics(board), [board]);
  const completionPct = Math.round(metrics.completionRate * 100);

  const donutBackground =
    metrics.total === 0
      ? "conic-gradient(var(--fill-quaternary) 0deg 360deg)"
      : (() => {
          let angle = 0;
          const stops: string[] = [];
          for (const seg of metrics.segments) {
            if (seg.count === 0) continue;
            const next = angle + seg.share * 360;
            stops.push(
              `${COLUMN_COLOR[seg.id]} ${angle}deg ${next}deg`
            );
            angle = next;
          }
          if (stops.length === 0) {
            return "conic-gradient(var(--fill-quaternary) 0deg 360deg)";
          }
          return `conic-gradient(${stops.join(", ")})`;
        })();

  return (
    <section className="progress" aria-labelledby="progress-heading">
      <div className="progress__head">
        <h2 id="progress-heading">進捗</h2>
        <p className="progress__summary">
          {metrics.total === 0
            ? "カードがありません"
            : `全 ${metrics.total} 件 · 完了 ${completionPct}%`}
        </p>
      </div>

      <div className="progress__body">
        <div className="progress__donut-wrap">
          <div
            className="progress__donut"
            style={{ background: donutBackground }}
            role="img"
            aria-label={`完了率 ${completionPct}パーセント`}
          >
            <div className="progress__donut-hole">
              <span className="progress__donut-value">{completionPct}%</span>
              <span className="progress__donut-label">完了</span>
            </div>
          </div>
        </div>

        <div className="progress__details">
          <div
            className="progress__stacked"
            role="img"
            aria-label="列ごとのカード数の比率"
          >
            {metrics.segments.map((seg) =>
              seg.share > 0 ? (
                <StackedSegment
                  key={seg.id}
                  color={COLUMN_COLOR[seg.id]}
                  widthPct={seg.share * 100}
                  label={COLUMN_LABELS[seg.id]}
                />
              ) : null
            )}
            {metrics.total === 0 ? (
              <span className="progress__stacked-empty" />
            ) : null}
          </div>

          <ul className="progress__stats">
            {COLUMN_IDS.map((id) => (
              <li key={id} className={`progress__stat progress__stat--${id}`}>
                <span className="progress__stat-label">
                  {COLUMN_LABELS[id]}
                </span>
                <span className="progress__stat-value">{metrics.counts[id]}</span>
                <span className="progress__stat-pct">
                  {metrics.total === 0
                    ? "—"
                    : `${Math.round(rateDisplay(metrics.counts[id], metrics.total))}%`}
                </span>
              </li>
            ))}
          </ul>

          <dl className="progress__rates">
            <div>
              <dt>完了率</dt>
              <dd>{formatPct(metrics.completionRate)}</dd>
            </div>
            <div>
              <dt>進行中の割合</dt>
              <dd>{formatPct(metrics.inProgressRate)}</dd>
            </div>
            <div>
              <dt>未着手の割合</dt>
              <dd>{formatPct(metrics.backlogRate)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function rateDisplay(count: number, total: number): number {
  if (total === 0) return 0;
  return (count / total) * 100;
}

function formatPct(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}

function StackedSegment({
  color,
  widthPct,
  label,
}: {
  color: string;
  widthPct: number;
  label: string;
}) {
  return (
    <span
      className="progress__stacked-segment"
      style={{ width: `${widthPct}%`, backgroundColor: color }}
      title={`${label} ${Math.round(widthPct)}%`}
    />
  );
}