import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowRight } from 'lucide-react';
import {
  DashboardPageLayout,
  DashboardSection,
  DEFAULT_FILTERS,
  type DashboardFilters,
} from './components/DashboardPageLayout';
import { cn } from '@/lib/utils';
import {
  USAGE_RANKING_SKILL,
  USAGE_RANKING_EXPERIENCE,
  type UsageRankRow,
} from '@/mocks/dashboard';

/**
 * 看板 #4 — 复用排行（Usage Ranking）
 *
 * 双 Tab 表格：Skill / Experience，按使用次数倒序
 * 字段：名称 / ID / 类型 / 使用次数 / 与上一周期对比 / 跳转入口
 */
export default function UsageRanking() {
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);
  const [tab, setTab] = useState<'skill' | 'experience'>('skill');
  const navigate = useNavigate();

  const rows = useMemo(() => {
    const source = tab === 'skill' ? USAGE_RANKING_SKILL : USAGE_RANKING_EXPERIENCE;
    let filtered = source;
    if (filters.domains.length > 0) {
      filtered = filtered.filter((r) => filters.domains.includes(r.domain));
    }
    return [...filtered].sort((a, b) => b.callCount - a.callCount);
  }, [tab, filters.domains]);

  return (
    <DashboardPageLayout
      title="复用排行"
      description="按使用次数倒序展示 Top 资产，识别真正被高频调用的沉淀"
      crumb={['看板', '复用排行']}
      dataUpdatedAt={new Date(Date.now() - 2 * 60000).toISOString()}
      filters={filters}
      onFiltersChange={setFilters}
    >
      <DashboardSection
        title="Top 排行"
        description={`按${
          filters.range === '7d'
            ? '近 7 天'
            : filters.range === '30d'
              ? '近 30 天'
              : filters.range === '90d'
                ? '近 90 天'
                : '自定义区间'
        }调用量倒序`}
        action={<KindTabs value={tab} onChange={setTab} />}
      >
        <RankingTable
          rows={rows}
          onRowClick={(r) =>
            navigate(
              r.kind === 'skill'
                ? `/assets/skill?open=${r.id}`
                : `/assets/experience?open=${r.id}`,
            )
          }
        />
      </DashboardSection>
    </DashboardPageLayout>
  );
}

function KindTabs({
  value,
  onChange,
}: {
  value: 'skill' | 'experience';
  onChange: (v: 'skill' | 'experience') => void;
}) {
  return (
    <div className="inline-flex items-center rounded border border-app bg-panel p-0.5">
      {(
        [
          { k: 'skill', label: 'Skill' },
          { k: 'experience', label: 'Experience' },
        ] as const
      ).map((o) => (
        <button
          key={o.k}
          onClick={() => onChange(o.k)}
          className={cn(
            'h-6 px-2.5 rounded text-[11.5px] transition-colors',
            value === o.k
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

function RankingTable({
  rows,
  onRowClick,
}: {
  rows: UsageRankRow[];
  onRowClick: (r: UsageRankRow) => void;
}) {
  const now = Date.now();
  const fmtTimeAgo = (iso: string) => {
    const diffMin = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
    if (diffMin < 1) return '刚刚';
    if (diffMin < 60) return `${diffMin} 分钟前`;
    const h = Math.floor(diffMin / 60);
    if (h < 24) return `${h} 小时前`;
    return `${Math.floor(h / 24)} 天前`;
  };

  const maxCall = Math.max(...rows.map((r) => r.callCount), 1);

  return (
    <table className="w-full text-[12px]">
      <thead>
        <tr className="text-subtle-app text-[11px]">
          <th className="text-left font-normal py-1.5 pr-2 w-10">#</th>
          <th className="text-left font-normal py-1.5 pr-2">名称</th>
          <th className="text-left font-normal py-1.5 pr-2 w-20">ID</th>
          <th className="text-left font-normal py-1.5 pr-2 w-16">领域</th>
          <th className="text-right font-normal py-1.5 pr-3 w-28">使用次数</th>
          <th className="text-right font-normal py-1.5 pr-3 w-24">环比</th>
          <th className="text-right font-normal py-1.5 pr-2 w-24">最近调用</th>
          <th className="w-8" />
        </tr>
      </thead>
      <tbody>
        {rows.map((r, idx) => {
          const delta = r.callCount - r.prevCallCount;
          const deltaPct = r.prevCallCount
            ? Math.round((delta / r.prevCallCount) * 100)
            : 0;
          const up = delta > 0;
          const flat = delta === 0;
          return (
            <tr
              key={r.id}
              className="border-t border-app hover:bg-panel-hover cursor-pointer group"
              onClick={() => onRowClick(r)}
            >
              <td className="py-2 pr-2 font-mono-oc text-subtle-app">
                {String(idx + 1).padStart(2, '0')}
              </td>
              <td className="py-2 pr-2 text-app truncate max-w-[260px]">{r.name}</td>
              <td className="py-2 pr-2 font-mono-oc text-[hsl(var(--app-primary))]">
                {r.id}
              </td>
              <td className="py-2 pr-2 text-muted-app">{r.domain}</td>
              <td className="py-2 pr-3 text-right">
                <span className="inline-flex items-center gap-2 justify-end">
                  <span className="relative h-1.5 w-16 rounded-sm bg-[hsl(var(--app-neutral-soft-bg))] overflow-hidden">
                    <span
                      className="absolute inset-y-0 left-0 bg-[hsl(var(--app-primary))]"
                      style={{ width: `${(r.callCount / maxCall) * 100}%` }}
                    />
                  </span>
                  <span className="font-mono-oc font-semibold text-app tabular-nums w-10">
                    {r.callCount}
                  </span>
                </span>
              </td>
              <td
                className={cn(
                  'py-2 pr-3 text-right font-mono-oc',
                  flat
                    ? 'text-subtle-app'
                    : up
                      ? 'text-[hsl(var(--app-success))]'
                      : 'text-[hsl(var(--app-danger))]',
                )}
              >
                {flat ? '±0' : `${up ? '↑' : '↓'} ${Math.abs(deltaPct)}%`}
              </td>
              <td className="py-2 pr-2 text-right text-[11px] text-subtle-app font-mono-oc">
                {fmtTimeAgo(r.lastCalledAt)}
              </td>
              <td className="py-2 text-right">
                <ArrowRight className="h-3.5 w-3.5 text-subtle-app opacity-0 group-hover:opacity-100 transition-opacity inline-block" />
              </td>
            </tr>
          );
        })}
        {rows.length === 0 && (
          <tr>
            <td colSpan={8} className="py-8 text-center text-muted-app text-[12px]">
              当前筛选条件下暂无排行数据
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

// Suppress unused import warning - ChevronRight kept for future use
void ChevronRight;