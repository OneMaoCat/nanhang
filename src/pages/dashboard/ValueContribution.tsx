import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import {
  DashboardPageLayout,
  DashboardSection,
  DEFAULT_FILTERS,
  type DashboardFilters,
} from './components/DashboardPageLayout';
import { cn } from '@/lib/utils';
import {
  VALUE_CONTRIBUTION,
  type ValueContributionRow,
} from '@/mocks/dashboard';

/**
 * 看板 #8 — 价值贡献排行
 *
 * 一期以展示结果为主，不展开复杂计算逻辑
 * 筛选：方法 / 时间窗 / scope
 * 字段：名称 / ID / 类型 / 方法 / 价值分 / 占比 / 排名 / 趋势
 */
export default function ValueContribution() {
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);
  const [method, setMethod] = useState<ValueContributionRow['method'] | 'all'>('all');
  const [scope, setScope] = useState<'all' | 'experience' | 'skill'>('all');
  const navigate = useNavigate();

  const rows = useMemo(() => {
    let r = VALUE_CONTRIBUTION;
    if (method !== 'all') r = r.filter((x) => x.method === method);
    if (scope !== 'all') r = r.filter((x) => x.kind === scope);
    return [...r].sort((a, b) => b.score - a.score);
  }, [method, scope]);

  return (
    <DashboardPageLayout
      title="价值贡献排行"
      description="按价值分倒序展示资产贡献度（一期展示结果，不展开计算细节）"
      crumb={['看板', '价值贡献排行']}
      dataUpdatedAt={new Date(Date.now() - 10 * 60000).toISOString()}
      filters={filters}
      onFiltersChange={setFilters}
    >
      <MethodNotice />

      <DashboardSection
        title="Top 贡献"
        description="排名 · 价值分 · 环比升降"
        action={
          <div className="flex items-center gap-2">
            <SegmentSwitch
              value={scope}
              onChange={(v) => setScope(v as typeof scope)}
              options={[
                { key: 'all', label: '全部' },
                { key: 'experience', label: 'Experience' },
                { key: 'skill', label: 'Skill' },
              ]}
            />
            <SegmentSwitch
              value={method}
              onChange={(v) => setMethod(v as typeof method)}
              options={[
                { key: 'all', label: '全部方法' },
                { key: 'reuse_frequency', label: '复用频次' },
                { key: 'trace_coverage', label: 'Trace 覆盖' },
                { key: 'outcome_impact', label: '业务影响' },
              ]}
            />
          </div>
        }
      >
        <ValueTable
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

function MethodNotice() {
  return (
    <div className="rounded border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] px-3 py-2 flex items-start gap-2">
      <Info className="h-3.5 w-3.5 text-[hsl(var(--app-primary-soft-text))] shrink-0 mt-0.5" />
      <div className="text-[11.5px] text-[hsl(var(--app-primary-soft-text))] leading-relaxed">
        一期仅呈现价值分结果。具体计算方法（复用频次 / Trace 覆盖 / 业务影响）的权重与采样窗口将在价值评估模块独立推进，此处仅用于口径切换。
      </div>
    </div>
  );
}

function SegmentSwitch({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { key: string; label: string }[];
}) {
  return (
    <div className="inline-flex items-center rounded border border-app bg-panel p-0.5">
      {options.map((o) => (
        <button
          key={o.key}
          onClick={() => onChange(o.key)}
          className={cn(
            'h-6 px-2 rounded text-[11px] transition-colors',
            value === o.key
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

const METHOD_LABEL: Record<ValueContributionRow['method'], string> = {
  reuse_frequency: '复用频次',
  trace_coverage: 'Trace 覆盖',
  outcome_impact: '业务影响',
};

function ValueTable({
  rows,
  onRowClick,
}: {
  rows: ValueContributionRow[];
  onRowClick: (r: ValueContributionRow) => void;
}) {
  const maxScore = Math.max(...rows.map((r) => r.score), 1);

  return (
    <table className="w-full text-[12px]">
      <thead>
        <tr className="text-subtle-app text-[11px]">
          <th className="text-left font-normal py-1.5 pr-2 w-10">排名</th>
          <th className="text-left font-normal py-1.5 pr-2">名称</th>
          <th className="text-left font-normal py-1.5 pr-2 w-20">ID</th>
          <th className="text-left font-normal py-1.5 pr-2 w-16">类型</th>
          <th className="text-left font-normal py-1.5 pr-2 w-20">方法</th>
          <th className="text-right font-normal py-1.5 pr-3 w-36">价值分</th>
          <th className="w-8" />
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          return (
            <tr
              key={r.id}
              className="border-t border-app hover:bg-panel-hover cursor-pointer group"
              onClick={() => onRowClick(r)}
            >
              <td className="py-2 pr-2 font-mono-oc font-semibold text-app">
                #{String(r.rank).padStart(2, '0')}
              </td>
              <td className="py-2 pr-2 text-app truncate max-w-[240px]">{r.name}</td>
              <td className="py-2 pr-2 font-mono-oc text-[hsl(var(--app-primary))]">{r.id}</td>
              <td className="py-2 pr-2">
                <span
                  className={cn(
                    'inline-flex items-center h-4 px-1 rounded text-[10.5px]',
                    r.kind === 'skill'
                      ? 'bg-[hsl(var(--app-warning-soft-bg))] border border-[hsl(var(--app-warning-soft-border))] text-[hsl(var(--app-warning))]'
                      : 'bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]',
                  )}
                >
                  {r.kind === 'skill' ? 'Skill' : 'Experience'}
                </span>
              </td>
              <td className="py-2 pr-2 text-muted-app">{METHOD_LABEL[r.method]}</td>
              <td className="py-2 pr-3 text-right">
                <span className="inline-flex items-center gap-2 justify-end">
                  <span className="relative h-1.5 w-20 rounded-sm bg-[hsl(var(--app-neutral-soft-bg))] overflow-hidden">
                    <span
                      className="absolute inset-y-0 left-0 bg-[hsl(var(--app-primary))]"
                      style={{ width: `${(r.score / maxScore) * 100}%` }}
                    />
                  </span>
                  <span className="font-mono-oc font-semibold text-app tabular-nums w-10">
                    {r.score.toFixed(1)}
                  </span>
                </span>
              </td>
              <td className="py-2 text-right">
                <ArrowRight className="h-3.5 w-3.5 text-subtle-app opacity-0 group-hover:opacity-100 transition-opacity inline-block" />
              </td>
            </tr>
          );
        })}
        {rows.length === 0 && (
          <tr>
            <td colSpan={7} className="py-8 text-center text-muted-app text-[12px]">
              当前筛选条件下暂无价值贡献数据
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}