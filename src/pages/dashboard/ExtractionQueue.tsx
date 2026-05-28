import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import {
  DashboardPageLayout,
  DashboardSection,
  KpiCard,
  DEFAULT_FILTERS,
  type DashboardFilters,
} from './components/DashboardPageLayout';
import { cn } from '@/lib/utils';
import {
  EXTRACTION_QUEUE,
  type ExtractionStatus,
} from '@/mocks/dashboard';

/**
 * 看板 #7 — 经验提取队列状态
 *
 * 饼图：待提取 / 提取中 / 已完成 / 失败
 * 失败列表：可跳 Trace 详情，admin 可重试
 */
export default function ExtractionQueue() {
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);
  const navigate = useNavigate();
  const stats = EXTRACTION_QUEUE;

  // Role-gate flag (admin-only retry) — framework stage uses a static flag.
  // In real integration this should come from the auth context.
  const isAdmin = true;

  const now = Date.now();
  const fmtTimeAgo = (iso: string) => {
    const diffMin = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
    if (diffMin < 1) return '刚刚';
    if (diffMin < 60) return `${diffMin} 分钟前`;
    const h = Math.floor(diffMin / 60);
    if (h < 24) return `${h} 小时前`;
    return `${Math.floor(h / 24)} 天前`;
  };

  return (
    <DashboardPageLayout
      title="经验提取队列"
      description="从 Trace 提取 Experience 的运营效率与异常积压情况"
      crumb={['看板', '经验提取队列']}
      dataUpdatedAt={stats.dataUpdatedAt}
      filters={filters}
      onFiltersChange={setFilters}
    >
      {/* KPI 行 */}
      <div className="grid grid-cols-4 gap-3">
        <KpiCard
          label="待提取"
          value={stats.queueDistribution.queued}
          hint={`最长等待 ${stats.oldestQueuedMinutes} 分钟`}
          tone={stats.oldestQueuedMinutes > 60 ? 'warning' : 'default'}
        />
        <KpiCard
          label="提取中"
          value={stats.queueDistribution.running}
          hint={`平均耗时 ${stats.avgDurationSec}s`}
        />
        <KpiCard
          label="已完成"
          value={stats.queueDistribution.completed}
          tone="success"
        />
        <KpiCard
          label="失败"
          value={stats.queueDistribution.failed}
          hint="点击下方查看详情"
          tone="danger"
        />
      </div>

      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-2">
          <DashboardSection title="队列状态分布" span="half">
            <QueuePie dist={stats.queueDistribution} />
          </DashboardSection>
        </div>

        <div className="col-span-3">
          <DashboardSection
            title="近期失败"
            description={`共 ${stats.failed.length} 条 · 按失败时间倒序`}
            span="half"
          >
            <table className="w-full text-[12px]">
              <thead>
                <tr className="text-subtle-app text-[11px]">
                  <th className="text-left font-normal py-1.5 pr-2 w-24">Trace ID</th>
                  <th className="text-left font-normal py-1.5 pr-2">标题</th>
                  <th className="text-left font-normal py-1.5 pr-2">失败原因</th>
                  <th className="text-right font-normal py-1.5 pr-2 w-14">重试</th>
                  <th className="text-right font-normal py-1.5 pr-2 w-20">失败时间</th>
                  {isAdmin && <th className="w-16 text-right font-normal py-1.5">操作</th>}
                </tr>
              </thead>
              <tbody>
                {stats.failed.map((r) => (
                  <tr
                    key={r.id}
                    className="border-t border-app hover:bg-panel-hover cursor-pointer"
                    onClick={() => navigate(`/trace/${r.traceId}`)}
                  >
                    <td className="py-2 pr-2 font-mono-oc text-[hsl(var(--app-primary))]">
                      {r.traceId}
                    </td>
                    <td className="py-2 pr-2 text-app truncate max-w-[220px]">{r.traceTitle}</td>
                    <td className="py-2 pr-2 text-[hsl(var(--app-danger))] truncate max-w-[200px]">
                      {r.reason}
                    </td>
                    <td
                      className={cn(
                        'py-2 pr-2 text-right font-mono-oc',
                        r.retries >= 3 ? 'text-[hsl(var(--app-danger))]' : 'text-muted-app',
                      )}
                    >
                      {r.retries}/3
                    </td>
                    <td className="py-2 pr-2 text-right text-[11px] text-subtle-app font-mono-oc">
                      {fmtTimeAgo(r.failedAt)}
                    </td>
                    {isAdmin && (
                      <td className="py-2 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          className="inline-flex items-center gap-1 h-6 px-1.5 rounded border border-app bg-panel text-[11px] text-muted-app hover:text-app hover:border-app-strong transition-colors"
                        >
                          <RefreshCw className="h-3 w-3" />
                          重试
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 text-[11px] text-subtle-app border-t border-app pt-2 flex items-center justify-between">
              <span>失败任务点击行可跳转到对应 Trace 详情</span>
              {isAdmin ? (
                <span className="inline-flex items-center gap-1 text-[hsl(var(--app-warning))]">
                  <span className="h-1 w-1 rounded-full bg-current" />
                  admin 可触发重试
                </span>
              ) : (
                <span>非 admin 用户不展示重试按钮</span>
              )}
            </div>
          </DashboardSection>
        </div>
      </div>
    </DashboardPageLayout>
  );
}

const QUEUE_META: Record<ExtractionStatus, { label: string; color: string }> = {
  queued: { label: '待提取', color: 'hsl(var(--app-warning))' },
  running: { label: '提取中', color: 'hsl(var(--app-primary))' },
  completed: { label: '已完成', color: 'hsl(var(--app-success))' },
  failed: { label: '失败', color: 'hsl(var(--app-danger))' },
};

function QueuePie({ dist }: { dist: Record<ExtractionStatus, number> }) {
  const order: ExtractionStatus[] = ['queued', 'running', 'completed', 'failed'];
  const items = order.map((k) => ({
    key: k,
    count: dist[k],
    meta: QUEUE_META[k],
  }));
  const total = items.reduce((s, i) => s + i.count, 0) || 1;
  const size = 140;
  const cx = size / 2;
  const cy = size / 2;
  const r = 55;
  const rInner = 35;
  let acc = 0;
  const arcs = items.map((it) => {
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
    const path =
      it.count === 0
        ? ''
        : [
            `M ${x1} ${y1}`,
            `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
            `L ${xi2} ${yi2}`,
            `A ${rInner} ${rInner} 0 ${largeArc} 0 ${xi1} ${yi1}`,
            'Z',
          ].join(' ');
    return { ...it, path };
  });

  return (
    <div className="flex items-center gap-5">
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="shrink-0">
        {arcs.map((a) => (
          <path key={a.key} d={a.path} fill={a.meta.color} />
        ))}
        <text
          x={cx}
          y={cy - 2}
          fontSize="18"
          textAnchor="middle"
          fill="hsl(var(--app-text))"
          fontFamily="var(--font-mono)"
          fontWeight="600"
        >
          {total}
        </text>
        <text x={cx} y={cy + 12} fontSize="9" textAnchor="middle" fill="hsl(var(--app-text-subtle))">
          任务
        </text>
      </svg>
      <ul className="flex-1 space-y-1">
        {items.map((it) => {
          const pct = ((it.count / total) * 100).toFixed(1);
          return (
            <li key={it.key} className="flex items-center gap-2 py-1 px-1.5">
              <span
                className="h-1.5 w-1.5 rounded-sm shrink-0"
                style={{ background: it.meta.color }}
              />
              <span className="text-[11.5px] text-muted-app flex-1">{it.meta.label}</span>
              <span className="text-[12px] font-mono-oc font-semibold text-app">{it.count}</span>
              <span className="text-[10.5px] text-subtle-app font-mono-oc w-10 text-right">
                {pct}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}