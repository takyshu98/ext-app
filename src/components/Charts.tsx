import type { CategoryStat } from "../clips/stats";

type BarProps = {
  items: CategoryStat[];
  label: string;
};

export function CategoryBars({ items, label }: BarProps) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <figure className="chart chart--bars" aria-label={label}>
      <figcaption className="chart__title">{label}</figcaption>
      <ul className="chart__bars">
        {items.map((item) => (
          <li key={item.category} className="chart__bar-row">
            <span className="chart__bar-label">{item.category}</span>
            <div className="chart__bar-track">
              <BarFill widthPct={(item.count / max) * 100} />
            </div>
            <span className="chart__bar-value">{item.count}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function BarFill({ widthPct }: { widthPct: number }) {
  return (
    <div
      className="chart__bar-fill"
      style={{ width: `${widthPct}%` }}
      role="presentation"
    />
  );
}

type FreqProps = { buckets: { label: string; value: number }[]; title: string };

export function FrequencyChart({ buckets, title }: FreqProps) {
  const max = Math.max(1, ...buckets.map((b) => b.value));
  const w = 280;
  const h = 100;
  const pad = 8;
  const step = buckets.length > 1 ? (w - pad * 2) / (buckets.length - 1) : 0;
  const points = buckets.map((b, i) => {
    const x = pad + i * step;
    const y = h - pad - (b.value / max) * (h - pad * 2);
    return `${x},${y}`;
  });
  return (
    <figure className="chart chart--line" aria-label={title}>
      <figcaption className="chart__title">{title}</figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} className="chart__svg" role="img">
        <polyline points={points.join(" ")} className="chart__line" fill="none" />
        {buckets.map((b, i) => {
          const x = pad + i * step;
          const y = h - pad - (b.value / max) * (h - pad * 2);
          return <circle key={b.label} cx={x} cy={y} r="4" className="chart__dot" />;
        })}
      </svg>
      <div className="chart__legend">
        {buckets.map((b) => (
          <span key={b.label}>
            {b.label}:{b.value}
          </span>
        ))}
      </div>
    </figure>
  );
}

type DonutProps = { segments: { label: string; value: number; color: string }[]; title: string };

export function DonutChart({ segments, title }: DonutProps) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  let acc = 0;
  const stops = segments
    .map((seg) => {
      const start = (acc / total) * 360;
      acc += seg.value;
      const end = (acc / total) * 360;
      return `${seg.color} ${start}deg ${end}deg`;
    })
    .join(", ");
  return (
    <figure className="chart chart--donut" aria-label={title}>
      <figcaption className="chart__title">{title}</figcaption>
      <div
        className="chart__donut"
        style={{ background: `conic-gradient(${stops})` }}
        role="presentation"
      >
        <div className="chart__donut-hole">
          <strong>{total}</strong>
          <span>クリップ</span>
        </div>
      </div>
      <ul className="chart__donut-legend">
        {segments.map((s) => (
          <li key={s.label}>
            <span className="swatch" style={{ background: s.color }} />
            {s.label}（{s.value}）
          </li>
        ))}
      </ul>
    </figure>
  );
}

type ClusterProps = { tags: { tag: string; count: number }[] };

export function TagCluster({ tags }: ClusterProps) {
  const max = Math.max(1, ...tags.map((t) => t.count));
  return (
    <div className="tag-cluster" aria-label="トピッククラスター">
      <h3 className="panel__heading">トピック・クラウド</h3>
      <TagCloud tags={tags} max={max} />
    </div>
  );
}

function TagCloud({
  tags,
  max,
}: {
  tags: { tag: string; count: number }[];
  max: number;
}) {
  return (
    <div className="tag-cluster__cloud">
      {tags.map((t, i) => {
        const scale = 0.75 + (t.count / max) * 0.9;
        const hue = (i * 47 + 280) % 360;
        return (
          <button
            type="button"
            key={t.tag}
            className="tag-bubble"
            style={{
              transform: `scale(${scale})`,
              background: `hsla(${hue}, 85%, 55%, 0.25)`,
              borderColor: `hsla(${hue}, 90%, 65%, 0.6)`,
            }}
            data-tag={t.tag}
          >
            {t.tag}
            <small>{t.count}</small>
          </button>
        );
      })}
    </div>
  );
}