import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  DashboardPageLayout,
  DashboardSection,
  KpiCard,
  DEFAULT_FILTERS,
  type DashboardFilters,
} from './components/DashboardPageLayout';
import { cn } from '@/lib/utils';
import { TRACE_STATS } from '@/mocks/dashboard';

/**
 * 看板 #6 — Trace 统计
 *
 * A. 数量趋势（折线 + 卡片）
 * B. 按场景分布（饼图）
 * C. 按发起人 Top N（表格）
 */
export default function TraceStats() {
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);
  const navigate = useNavigate();
  const stats = TRACE_STATS;

  return (
    <DashboardPageLayout
      title="Trace 统计"
      description="Agent 执行轨迹的沉淀与分布，支撑 Trace → Experience 提取的运营节奏"
      crumb={['看板', 'Trace 统计']}
      dataUpdatedAt={stats.dataUpdatedAt}
      filters={filters}
      onFiltersChange={setFilters}
    >
      {/* A. 数量卡片 + 趋势 */}
      <div className="grid grid-cols-4 gap-3">
        <KpiCard label="Trace 总数" value={stats.totalTraces.toLocaleString()} />
        <KpiCard
          label="本期新增"
          value={stats.addedInPeriod}
          delta={{ value: 18 }}
        />
        <KpiCard
          label="已提取 Experience"
          value={stats.extractedExperienceCount}
          hint="由本期 Trace 提取"
          tone="success"
        />
        <KpiCard
          label="提取转化率"
          value={`${(stats.extractionRate * 100).toFixed(1)}%`}
          tone={stats.extractionRate < 0.15 ? 'warning' : 'default'}
        />
      </div>

      <DashboardSection title="数量趋势" description="每日 Trace 产生量">
        <TraceTrendLine points={stats.countTrend} />
      </DashboardSection>

      <div className="grid grid-cols-2 gap-4">
        {/* B. 场景分布 */}
        <DashboardSection title="按场景分布" description="基于 scene 字段自动分桶" span="half">
          <ScenePie
            items={stats.sceneDistribution}
            onClick={(s) =>
              navigate(`/trace?scene=${encodeURIComponent(s)}`)
            }
          />
        </DashboardSection>

        {/* C. 按发起人 Top N */}
        <DashboardSection title="发起人 Top 5" description="本期产出最多的用户" span="half">
          <ActorTable
            actors={stats.actorTopN}
            onClick={(a) =>
              navigate(`/trace?actor=${encodeURIComponent(a)}`)
            }
          />
        </DashboardSection>
      </div>
    </DashboardPageLayout>
  );
}

/* Trend line */
function TraceTrendLine({
  points,
}: {
  points: { date: string; count: number }[];
}) {
  const W = 640;
  const H = 140;
  const PAD_X = 32;
  const PAD_Y = 14;
  const maxY = Math.max(...points.map((p) => p.count), 1);
  const stepX = (W - PAD_X * 2) / Math.max(points.length - 1, 1);
  const toXY = (i: number, v: number) => ({
    x: PAD_X + i * stepX,
    y: H - PAD_Y - (v / maxY) * (H - PAD_Y * 2),
  });

  const pathLine = points
    .map((p, i) => {
      const { x, y } = toXY(i, p.count);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const pathArea =
    pathLine +
    ` L ${(PAD_X + (points.length - 1) * stepX).toFixed(1)} ${(H - PAD_Y).toFixed(1)}` +
    ` L ${PAD_X.toFixed(1)} ${(H - PAD_Y).toFixed(1)} Z`;

  const yTicks = [0, 0.5, 1];
  const yValues = [0, Math.round(maxY / 2), maxY];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" style={{ height: H }}>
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
      <path d={pathArea} fill="hsl(var(--app-primary) / 0.08)" />
      <path d={pathLine} fill="none" stroke="hsl(var(--app-primary))" strokeWidth="1.5" />
    </svg>
  );
}

/* Scene pie */
const SCENE_COLORS = [
  'hsl(var(--app-primary))',
  'hsl(var(--app-warning))',
  'hsl(var(--app-success))',
  'hsl(var(--app-danger))',
  'hsl(var(--app-primary-soft-text))',
  'hsl(var(--app-text-subtle))',
  'hsl(var(--app-neutral-soft-border))',
];

function ScenePie({
  items,
  onClick,
}: {
  items: { scene: string; count: number }[];
  onClick?: (s: string) => void;
}) {
  const total = items.reduce((s, it) => s + it.count, 0) || 1;
  const size = 140;
  const cx = size / 2;
  const cy = size / 2;
  const r = 55;
  const rInner = 35;
  let acc = 0;
  const arcs = items.map((it, idx) => {
    const startAngle = (acc / total) * Math.PI * 2 - Math.PI / 2;
    acc += it.count;
    const endAngle = (acc / total) * Math.PI * 2 - Math.PI / 2;
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const xi1 = cx + rInner * Math.cos(startAngle);
    const yi1 = cy + rInner * Math.sin(startAngle);
    const xi2 = cx + rInner * Math.cos(endAngle);
    const yi2 = cy + rInner * Math.sin(endAngle);
    const path = [
      `M ${x1} ${y1}`,
      `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${xi2} ${yi2}`,
      `A ${rInner} ${rInner} 0 ${largeArc} 0 ${xi1} ${yi1}`,
      'Z',
    ].join(' ');
    return { ...it, path, color: SCENE_COLORS[idx % SCENE_COLORS.length] };
  });

  return (
    <div className="flex items-center gap-5">
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="shrink-0">
        {arcs.map((a) => (
          <path
            key={a.scene}
            d={a.path}
            fill={a.color}
            className="cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => onClick?.(a.scene)}
          />
        ))}
        <text
          x={cx}
          y={cy - 2}
          fontSize="16"
          textAnchor="middle"
          fill="hsl(var(--app-text))"
          fontFamily="var(--font-mono)"
          fontWeight="600"
        >
          {total.toLocaleString()}
        </text>
        <text x={cx} y={cy + 12} fontSize="9" textAnchor="middle" fill="hsl(var(--app-text-subtle))">
          Trace
        </text>
      </svg>

      <ul className="flex-1 space-y-1 min-w-0">
        {arcs.map((a) => {
          const pct = ((a.count / total) * 100).toFixed(1);
          return (
            <li key={a.scene}>
              <button
                onClick={() => onClick?.(a.scene)}
                className="w-full flex items-center gap-2 py-1 px-1.5 rounded text-left hover:bg-panel-hover transition-colors group"
              >
                <span className="h-1.5 w-1.5 rounded-sm shrink-0" style={{ background: a.color }} />
                <span className="text-[11.5px] text-muted-app group-hover:text-app flex-1 truncate transition-colors">
                  {a.scene}
                </span>
                <span className="text-[12px] font-mono-oc font-semibold text-app">{a.count}</span>
                <span className="text-[10.5px] text-subtle-app font-mono-oc w-10 text-right">{pct}%</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* Actor table */
function ActorTable({
  actors,
  onClick,
}: {
  actors: {
    actor: string;
    actorRole: string;
    traceCount: number;
    extractedExperienceCount: number;
  }[];
  onClick: (a: string) => void;
}) {
  const roleLabel = (r: string) =>
    r === 'algo_dev' ? '算法' : r === 'admin' ? '管理员' : '业务';
  return (
    <table className="w-full text-[12px]">
      <thead>
        <tr className="text-subtle-app text-[11px]">
          <th className="text-left font-normal py-1.5 pr-2 w-8">#</th>
          <th className="text-left font-normal py-1.5 pr-2">发起人</th>
          <th className="text-left font-normal py-1.5 pr-2 w-14">角色</th>
          <th className="text-right font-normal py-1.5 pr-2 w-20">Trace</th>
          <th className="text-right font-normal py-1.5 pr-2 w-24">已提取</th>
          <th className="w-8" />
        </tr>
      </thead>
      <tbody>
        {actors.map((a, i) => (
          <tr
            key={a.actor}
            className="border-t border-app hover:bg-panel-hover cursor-pointer group"
            onClick={() => onClick(a.actor)}
          >
            <td className="py-2 pr-2 font-mono-oc text-subtle-app">{String(i + 1).padStart(2, '0')}</td>
            <td className="py-2 pr-2 text-app">{a.actor}</td>
            <td className="py-2 pr-2">
              <span
                className={cn(
                  'inline-flex items-center h-4 px-1 rounded text-[10.5px]',
                  a.actorRole === 'algo_dev' &&
                    'bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]',
                  a.actorRole === 'admin' &&
                    'bg-[hsl(var(--app-warning-soft-bg))] border border-[hsl(var(--app-warning-soft-border))] text-[hsl(var(--app-warning))]',
                  a.actorRole === 'business' &&
                    'bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
                )}
              >
                {roleLabel(a.actorRole)}
              </span>
            </td>
            <td className="py-2 pr-2 text-right font-mono-oc font-semibold text-app">{a.traceCount}</td>
            <td className="py-2 pr-2 text-right font-mono-oc text-[hsl(var(--app-success))]">
              {a.extractedExperienceCount}
            </td>
            <td className="py-2 text-right">
              <ArrowRight className="h-3.5 w-3.5 text-subtle-app opacity-0 group-hover:opacity-100 transition-opacity inline-block" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}