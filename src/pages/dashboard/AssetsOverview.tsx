import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import {
  DashboardPageLayout,
  DashboardSection,
  DEFAULT_FILTERS,
  type DashboardFilters,
} from './components/DashboardPageLayout';
import { SCALE_OVERVIEW } from '@/mocks/dashboard';
import { cn } from '@/lib/utils';

/**
 * 看板 #1 — 资产规模总览（Assets Scale Overview）
 *
 * 范围（一期收敛）：
 *  - 3 张数字卡片：Skill 总数 / Experience 总数 / Trace 总数（卡片整体可点击下钻）
 *  - 1 张折线图：近 30 天每日新增（Experience / Skill / Trace 三线）
 */
export default function AssetsOverview() {
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);
  const navigate = useNavigate();
  const stats = SCALE_OVERVIEW;

  const periodLabel =
    filters.range === '7d'
      ? '近 7 天'
      : filters.range === '30d'
        ? '近 30 天'
        : filters.range === '90d'
          ? '近 90 天'
          : '自定义区间';

  return (
    <DashboardPageLayout
      title="资产规模总览"
      description="从聚合视角查看 Skill / Experience / Trace 的平台总规模与新增节奏"
      crumb={['看板', '资产规模总览']}
      dataUpdatedAt={stats.dataUpdatedAt}
      filters={filters}
      onFiltersChange={setFilters}
    >
      {/* 3 数字卡片（整卡可点击下钻） */}
      <div className="grid grid-cols-3 gap-3">
        <DrillKpiCard
          label="Skill 总数"
          value={stats.skillCount}
          delta={stats.deltas.skillCount}
          hint={`${periodLabel}新增`}
          linkHint="查看 Skill 列表"
          onClick={() => navigate('/assets/skill')}
        />
        <DrillKpiCard
          label="Experience 总数"
          value={stats.experienceCount}
          delta={stats.deltas.experienceCount}
          hint={`${periodLabel}新增`}
          linkHint="查看 Experience 列表"
          onClick={() => navigate('/assets/experience')}
        />
        <DrillKpiCard
          label="Trace 总数"
          value={stats.traceCount.toLocaleString()}
          delta={stats.deltas.traceCount}
          hint={`${periodLabel}新增`}
          linkHint="查看 Trace 列表"
          onClick={() => navigate('/trace')}
        />
      </div>

      {/* 30 天新增趋势 */}
      <DashboardSection
        title="新增趋势"
        description={`${periodLabel} · Experience / Skill / Trace`}
      >
        <TrendLine points={stats.trend} />
      </DashboardSection>
    </DashboardPageLayout>
  );
}

/* Clickable KPI card — entire card is the drill affordance */
function DrillKpiCard({
  label,
  value,
  delta,
  hint,
  linkHint,
  onClick,
}: {
  label: string;
  value: string | number;
  delta: number;
  hint: string;
  linkHint: string;
  onClick: () => void;
}) {
  const up = delta > 0;
  const flat = delta === 0;

  return (
    <button
      onClick={onClick}
      className="group text-left rounded border border-app bg-panel px-4 py-3 transition-colors hover:border-[hsl(var(--app-primary-soft-border))] hover:bg-panel-hover focus:outline-none focus-visible:ring-1 focus-visible:ring-[hsl(var(--app-primary))]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11.5px] text-subtle-app">{label}</span>
        <ArrowUpRight
          className="h-3.5 w-3.5 text-subtle-app opacity-0 group-hover:opacity-100 group-hover:text-[hsl(var(--app-primary))] transition-all"
          strokeWidth={1.75}
        />
      </div>

      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-[22px] font-mono-oc font-semibold leading-none text-app group-hover:text-[hsl(var(--app-primary))] transition-colors">
          {value}
        </span>
        <span
          className={cn(
            'inline-flex items-center h-4 px-1 rounded text-[10.5px] font-mono-oc',
            flat
              ? 'text-subtle-app bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))]'
              : up
                ? 'bg-[hsl(var(--app-success-soft-bg))] border border-[hsl(var(--app-success-soft-border))] text-[hsl(var(--app-success))]'
                : 'bg-[hsl(var(--app-danger-soft-bg))] border border-[hsl(var(--app-danger-soft-border))] text-[hsl(var(--app-danger))]',
          )}
        >
          {flat ? '±0' : `${up ? '↑' : '↓'} ${Math.abs(delta)}`}
        </span>
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="text-[11px] text-muted-app truncate">{hint}</span>
        <span className="text-[11px] text-subtle-app group-hover:text-[hsl(var(--app-primary))] transition-colors whitespace-nowrap">
          {linkHint}
        </span>
      </div>
    </button>
  );
}

/* SVG trend line — 3 series */
function TrendLine({
  points,
}: {
  points: {
    date: string;
    experienceCount: number;
    skillCount: number;
    traceCount: number;
  }[];
}) {
  const W = 640;
  const H = 180;
  const PAD_X = 32;
  const PAD_Y = 16;

  const maxY = Math.max(
    ...points.map((p) =>
      Math.max(p.experienceCount, p.skillCount, p.traceCount),
    ),
    1,
  );
  const stepX = (W - PAD_X * 2) / Math.max(points.length - 1, 1);

  const toXY = (i: number, v: number) => ({
    x: PAD_X + i * stepX,
    y: H - PAD_Y - (v / maxY) * (H - PAD_Y * 2),
  });

  const makePath = (key: 'experienceCount' | 'skillCount' | 'traceCount') =>
    points
      .map((p, i) => {
        const { x, y } = toXY(i, p[key]);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');

  const yTicks = [0, 0.5, 1];
  const yValues = [0, Math.round(maxY / 2), maxY];

  const xLabelIdxs =
    points.length > 10
      ? [0, Math.floor(points.length / 3), Math.floor((points.length / 3) * 2), points.length - 1]
      : points.map((_, i) => i);

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        preserveAspectRatio="none"
        style={{ height: H }}
      >
        {yTicks.map((t, i) => {
          const y = H - PAD_Y - t * (H - PAD_Y * 2);
          return (
            <g key={i}>
              <line
                x1={PAD_X}
                x2={W - PAD_X}
                y1={y}
                y2={y}
                stroke="hsl(var(--app-border))"
                strokeDasharray={i === yTicks.length - 1 ? '0' : '2 3'}
                strokeWidth="1"
              />
              <text
                x={PAD_X - 6}
                y={y + 3}
                fontSize="10"
                textAnchor="end"
                fill="hsl(var(--app-text-subtle))"
                fontFamily="var(--font-mono)"
              >
                {yValues[i]}
              </text>
            </g>
          );
        })}
        {xLabelIdxs.map((i) => {
          const { x } = toXY(i, 0);
          return (
            <text
              key={i}
              x={x}
              y={H - 2}
              fontSize="10"
              textAnchor="middle"
              fill="hsl(var(--app-text-subtle))"
              fontFamily="var(--font-mono)"
            >
              {points[i].date.slice(5)}
            </text>
          );
        })}
        <path
          d={makePath('traceCount')}
          fill="none"
          stroke="hsl(var(--app-text-subtle))"
          strokeWidth="1.5"
        />
        <path
          d={makePath('experienceCount')}
          fill="none"
          stroke="hsl(var(--app-primary))"
          strokeWidth="1.5"
        />
        <path
          d={makePath('skillCount')}
          fill="none"
          stroke="hsl(var(--app-warning))"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
      </svg>

      <div className="mt-2 flex items-center gap-4 text-[11px] text-muted-app flex-wrap">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-[hsl(var(--app-primary))]" />
          Experience
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-0.5 w-4"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, hsl(var(--app-warning)) 0 3px, transparent 3px 6px)',
            }}
          />
          Skill
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-[hsl(var(--app-text-subtle))]" />
          Trace
        </span>
        <span className="text-subtle-app ml-auto font-mono-oc">
          Trace 峰值 {Math.max(...points.map((p) => p.traceCount))} / 日
        </span>
      </div>
    </div>
  );
}