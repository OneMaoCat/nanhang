import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  ASSET_VALUE_ROWS,
  VALUE_METHOD_LABEL,
  type AssetValueRow,
  type ValueMethod,
} from '@/mocks/value';

/**
 * 价值评估 / 资产价值 — 排行列表
 *
 * 顶部 KPI：资产总数 / 平台总价值分 / 本期最大贡献者 / 本期上升最快
 * 表格列：排名 / 资产 / 领域 / 主方法 / 最新分 / 占比 / 环比 / Spark / 操作
 */
export default function AssetValueList() {
  const navigate = useNavigate();
  const [method, setMethod] = useState<'all' | ValueMethod>('all');
  const [kind, setKind] = useState<'all' | 'experience' | 'skill'>('all');
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    const filtered = ASSET_VALUE_ROWS.filter((r) => {
      if (method !== 'all' && r.primaryMethod !== method) return false;
      if (kind !== 'all' && r.assetKind !== kind) return false;
      if (q.trim()) {
        const k = q.trim().toLowerCase();
        if (!r.assetName.toLowerCase().includes(k) && !r.domain.includes(q))
          return false;
      }
      return true;
    });
    return filtered.sort((a, b) => a.rank - b.rank);
  }, [method, kind, q]);

  const totalScore = ASSET_VALUE_ROWS.reduce(
    (acc, r) => acc + r.latestScore,
    0,
  );
  const top = ASSET_VALUE_ROWS.find((r) => r.rank === 1)!;
  const biggestClimber = [...ASSET_VALUE_ROWS].sort(
    (a, b) => b.prevRank - b.rank - (a.prevRank - a.rank),
  )[0];

  return (
    <div className="flex flex-col h-full min-h-0">
      <header className="border-b border-app bg-panel px-6 pt-4 pb-3">
        <div className="flex items-center gap-1.5 text-[11.5px] text-subtle-app mb-1">
          <span>价值评估</span>
          <span className="text-subtle-app">/</span>
          <span>资产价值</span>
        </div>
        <h1 className="text-[18px] font-semibold text-app leading-tight">
          资产价值
        </h1>
        <p className="mt-1 text-[12.5px] text-muted-app leading-relaxed">
          按平台当前主方法（Shapley / 使用次数）输出的资产相对价值排行，支持点击进入完整价值详情
        </p>

        <div className="mt-3 grid grid-cols-4 gap-3">
          <KpiSmall label="资产总数" value={ASSET_VALUE_ROWS.length} unit="个" />
          <KpiSmall
            label="平台总价值分"
            value={totalScore.toLocaleString()}
            unit="分"
            tone="primary"
          />
          <KpiSmall
            label="Top 1 贡献者"
            value={top.assetName}
            hint={`${(top.share * 100).toFixed(1)}% · ${VALUE_METHOD_LABEL[top.primaryMethod]}`}
          />
          <KpiSmall
            label="本期上升最快"
            value={biggestClimber.assetName}
            hint={`${biggestClimber.prevRank} → ${biggestClimber.rank}`}
            tone="success"
          />
        </div>
      </header>

      <div className="border-b border-app bg-panel px-6 py-2.5 flex items-center gap-2 flex-wrap">
        <span className="text-[11.5px] text-subtle-app">主方法</span>
        <Segmented
          value={method}
          onChange={(v) => setMethod(v as typeof method)}
          options={[
            { value: 'all', label: '全部' },
            { value: 'shapley', label: 'Shapley' },
            { value: 'usage', label: '使用次数' },
          ]}
        />
        <div className="w-px h-4 bg-[hsl(var(--app-border))] mx-1" />
        <span className="text-[11.5px] text-subtle-app">对象</span>
        <Segmented
          value={kind}
          onChange={(v) => setKind(v as typeof kind)}
          options={[
            { value: 'all', label: '全部' },
            { value: 'experience', label: 'Experience' },
            { value: 'skill', label: 'Skill' },
          ]}
        />
        <div className="flex-1" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索资产 / 领域"
          className="h-7 w-[220px] px-2 rounded border border-app bg-app text-[12px] text-app placeholder:text-subtle-app focus:outline-none focus:border-app-strong"
        />
      </div>

      <div className="flex-1 min-h-0 overflow-auto bg-app">
        <table className="w-full text-[12.5px]">
          <thead className="sticky top-0 z-10 bg-panel border-b border-app">
            <tr className="text-left text-subtle-app">
              <th className="h-9 px-4 font-medium w-[70px]">#</th>
              <th className="h-9 px-4 font-medium">资产</th>
              <th className="h-9 px-4 font-medium w-[90px]">领域</th>
              <th className="h-9 px-4 font-medium w-[140px]">主方法</th>
              <th className="h-9 px-4 font-medium w-[120px] text-right">最新分</th>
              <th className="h-9 px-4 font-medium w-[100px] text-right">占比</th>
              <th className="h-9 px-4 font-medium w-[110px]">排名变化</th>
              <th className="h-9 px-4 font-medium w-[120px]">近期趋势</th>
              <th className="h-9 px-4 font-medium w-[60px]"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.assetId}
                onClick={() => navigate(`/value/assets/${r.assetId}`)}
                className="border-b border-app hover:bg-panel-hover transition-colors cursor-pointer"
              >
                <td className="px-4 py-2.5 align-middle">
                  <RankChip rank={r.rank} />
                </td>
                <td className="px-4 py-2.5 align-middle">
                  <div className="text-app">{r.assetName}</div>
                  <div className="text-[11px] text-subtle-app font-mono-oc mt-0.5">
                    {r.assetKind === 'experience' ? 'Experience' : 'Skill'} · {r.assetId}
                  </div>
                </td>
                <td className="px-4 py-2.5 align-middle text-muted-app">
                  {r.domain}
                </td>
                <td className="px-4 py-2.5 align-middle">
                  <MethodBadge method={r.primaryMethod} />
                </td>
                <td className="px-4 py-2.5 align-middle text-right font-mono-oc text-[13px] text-app">
                  {r.latestScore.toLocaleString()}
                </td>
                <td className="px-4 py-2.5 align-middle text-right font-mono-oc text-muted-app">
                  {(r.share * 100).toFixed(1)}%
                </td>
                <td className="px-4 py-2.5 align-middle">
                  <RankDelta prev={r.prevRank} curr={r.rank} />
                </td>
                <td className="px-4 py-2.5 align-middle">
                  <Sparkline points={r.spark} />
                </td>
                <td className="px-4 py-2.5 align-middle text-right">
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-subtle-app"
                    strokeWidth={1.75}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============ sub ============ */

function RankChip({ rank }: { rank: number }) {
  const isTop3 = rank <= 3;
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center h-6 w-8 rounded font-mono-oc text-[12px] font-semibold',
        isTop3
          ? 'bg-[hsl(var(--app-warning-soft-bg))] border border-[hsl(var(--app-warning-soft-border))] text-[hsl(var(--app-warning))]'
          : 'bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
      )}
    >
      #{rank}
    </span>
  );
}

function RankDelta({ prev, curr }: { prev: number; curr: number }) {
  const diff = prev - curr; // 正数 = 排名上升
  if (diff === 0)
    return (
      <span className="text-[11.5px] text-subtle-app font-mono-oc">— 持平</span>
    );
  const up = diff > 0;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-[11.5px] font-mono-oc',
        up
          ? 'text-[hsl(var(--app-success))]'
          : 'text-[hsl(var(--app-danger))]',
      )}
    >
      {up ? '↑' : '↓'} {Math.abs(diff)} 位
    </span>
  );
}

function MethodBadge({ method }: { method: ValueMethod }) {
  return (
    <span className="inline-flex items-center h-5 px-1.5 rounded text-[11px] bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]">
      {VALUE_METHOD_LABEL[method]}
    </span>
  );
}

function Sparkline({ points }: { points: number[] }) {
  if (points.length === 0) return null;
  const w = 96;
  const h = 22;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const step = w / (points.length - 1);
  const path = points
    .map((p, i) => {
      const x = i * step;
      const y = h - ((p - min) / range) * h;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const up = points[points.length - 1] >= points[0];
  const color = up
    ? 'hsl(var(--app-success))'
    : 'hsl(var(--app-danger))';
  return (
    <svg width={w} height={h}>
      <path d={path} fill="none" stroke={color} strokeWidth={1.25} />
    </svg>
  );
}

function KpiSmall({
  label,
  value,
  unit,
  hint,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
  tone?: 'default' | 'primary' | 'success';
}) {
  const toneClass =
    tone === 'primary'
      ? 'text-[hsl(var(--app-primary-soft-text))]'
      : tone === 'success'
        ? 'text-[hsl(var(--app-success))]'
        : 'text-app';
  return (
    <div className="rounded border border-app bg-panel px-3 py-2">
      <div className="text-[11px] text-subtle-app">{label}</div>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span
          className={cn(
            'text-[14.5px] font-semibold leading-none truncate',
            toneClass,
          )}
        >
          {value}
        </span>
        {unit && <span className="text-[11px] text-subtle-app">{unit}</span>}
      </div>
      {hint && (
        <div className="mt-1 text-[11px] text-subtle-app truncate">{hint}</div>
      )}
    </div>
  );
}

/* Export shared type */
export type { AssetValueRow };

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="inline-flex items-center rounded border border-app bg-panel p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'h-6 px-2 rounded text-[11.5px] transition-colors',
            value === o.value
              ? 'bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))] font-medium'
              : 'text-muted-app hover:text-app',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}