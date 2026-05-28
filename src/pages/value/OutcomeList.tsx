import { useMemo, useState } from 'react';
import { Upload, FileText, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  BUSINESS_OUTCOMES,
  OUTCOME_SCOPE_LABEL,
  OUTCOME_TYPE_LABEL,
  type BusinessOutcome,
  type OutcomeScope,
  type OutcomeType,
} from '@/mocks/value';
import { OutcomeImportDrawer } from './components/OutcomeImportDrawer';

/**
 * 价值评估 / 业务结果 — 列表 + 导入入口。
 *
 * 列表列：范围 / 类型 / 价值 / 度量时间 / 上传人 / 上传时间 / 操作
 * 顶部 KPI：累计条数、累计成本节约、累计收入、效率提升条数
 */
export default function OutcomeList() {
  const [scope, setScope] = useState<'all' | OutcomeScope>('all');
  const [outcomeType, setOutcomeType] = useState<'all' | OutcomeType>('all');
  const [q, setQ] = useState('');
  const [openImport, setOpenImport] = useState(false);
  // 本地新增条目（由导入抽屉写入）
  const [localOutcomes, setLocalOutcomes] = useState<BusinessOutcome[]>([]);

  const all = useMemo(
    () => [...localOutcomes, ...BUSINESS_OUTCOMES],
    [localOutcomes],
  );

  const filtered = useMemo(() => {
    return all.filter((o) => {
      if (scope !== 'all' && o.scope !== scope) return false;
      if (outcomeType !== 'all' && o.outcomeType !== outcomeType) return false;
      if (q.trim()) {
        const k = q.trim().toLowerCase();
        const hay = [
          o.id,
          o.scopeLabel ?? '',
          o.scopeId ?? '',
          o.customTypeName ?? '',
          o.remark ?? '',
          o.sourceFile,
          o.uploader,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(k)) return false;
      }
      return true;
    });
  }, [all, scope, outcomeType, q]);

  const kpis = useMemo(() => {
    const totalCount = all.length;
    const costSum = all
      .filter((o) => o.outcomeType === 'cost_saving')
      .reduce((acc, o) => acc + o.value, 0);
    const revenueSum = all
      .filter((o) => o.outcomeType === 'revenue')
      .reduce((acc, o) => acc + o.value, 0);
    const efficiencyCnt = all.filter(
      (o) => o.outcomeType === 'efficiency',
    ).length;
    return { totalCount, costSum, revenueSum, efficiencyCnt };
  }, [all]);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Page header */}
      <header className="border-b border-app bg-panel px-6 pt-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-[11.5px] text-subtle-app mb-1">
              <span>价值评估</span>
              <span className="text-subtle-app">/</span>
              <span>业务结果</span>
            </div>
            <h1 className="text-[18px] font-semibold text-app leading-tight">
              业务结果
            </h1>
            <p className="mt-1 text-[12.5px] text-muted-app leading-relaxed">
              业务方通过文件上传业务侧度量结果（成本 / 收入 / 效率 / 自定义），系统以此为输入计算资产价值
            </p>
          </div>
          <button
            onClick={() => setOpenImport(true)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded bg-[hsl(var(--app-primary))] text-white text-[12px] font-medium hover:opacity-90 transition-opacity shrink-0"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
            导入业务结果
          </button>
        </div>

        {/* KPI 行 */}
        <div className="mt-3 grid grid-cols-4 gap-3">
          <KpiSmall label="累计条目" value={kpis.totalCount} unit="条" />
          <KpiSmall
            label="累计成本节约"
            value={formatCurrency(kpis.costSum)}
            tone="success"
          />
          <KpiSmall
            label="累计收入"
            value={formatCurrency(kpis.revenueSum)}
            tone="primary"
          />
          <KpiSmall
            label="效率提升条目"
            value={kpis.efficiencyCnt}
            unit="条"
          />
        </div>
      </header>

      {/* Filters */}
      <div className="border-b border-app bg-panel px-6 py-2.5 flex items-center gap-2 flex-wrap">
        <FilterLabel>scope</FilterLabel>
        <Segmented
          value={scope}
          onChange={(v) => setScope(v as typeof scope)}
          options={[
            { value: 'all', label: '全部' },
            { value: 'global', label: '全局' },
            { value: 'scenario', label: '场景' },
            { value: 'task', label: '任务' },
          ]}
        />
        <div className="w-px h-4 bg-[hsl(var(--app-border))] mx-1" />
        <FilterLabel>类型</FilterLabel>
        <Segmented
          value={outcomeType}
          onChange={(v) => setOutcomeType(v as typeof outcomeType)}
          options={[
            { value: 'all', label: '全部' },
            { value: 'cost_saving', label: '成本节约' },
            { value: 'revenue', label: '收入' },
            { value: 'efficiency', label: '效率提升' },
            { value: 'custom', label: '自定义' },
          ]}
        />
        <div className="flex-1" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索 ID / 范围 / 上传人 / 备注"
          className="h-7 w-[240px] px-2 rounded border border-app bg-app text-[12px] text-app placeholder:text-subtle-app focus:outline-none focus:border-app-strong"
        />
      </div>

      {/* Table */}
      <div className="flex-1 min-h-0 overflow-auto bg-app">
        <table className="w-full text-[12.5px]">
          <thead className="sticky top-0 z-10 bg-panel border-b border-app">
            <tr className="text-left text-subtle-app">
              <th className="h-9 px-4 font-medium w-[220px]">范围</th>
              <th className="h-9 px-4 font-medium w-[140px]">类型</th>
              <th className="h-9 px-4 font-medium w-[180px]">价值</th>
              <th className="h-9 px-4 font-medium w-[200px]">度量时间</th>
              <th className="h-9 px-4 font-medium w-[140px]">上传人</th>
              <th className="h-9 px-4 font-medium w-[140px]">上传时间</th>
              <th className="h-9 px-4 font-medium">备注 / 文件</th>
              <th className="h-9 px-4 font-medium w-[60px]"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr
                key={o.id}
                className="border-b border-app hover:bg-panel-hover transition-colors"
              >
                <td className="px-4 py-2.5 align-top">
                  <ScopeCell outcome={o} />
                </td>
                <td className="px-4 py-2.5 align-top">
                  <TypeBadge outcome={o} />
                </td>
                <td className="px-4 py-2.5 align-top">
                  <ValueCell outcome={o} />
                </td>
                <td className="px-4 py-2.5 align-top text-muted-app font-mono-oc text-[11.5px]">
                  {formatDateOnly(o.measureStart)} ~ {formatDateOnly(o.measureEnd)}
                </td>
                <td className="px-4 py-2.5 align-top text-app">{o.uploader}</td>
                <td className="px-4 py-2.5 align-top text-muted-app font-mono-oc text-[11.5px]">
                  {formatDateOnly(o.uploadedAt)}
                </td>
                <td className="px-4 py-2.5 align-top">
                  <div className="text-[12px] text-app line-clamp-1">
                    {o.remark ?? <span className="text-subtle-app">—</span>}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 text-[11px] text-subtle-app">
                    <FileText className="h-3 w-3" />
                    <span className="truncate max-w-[240px]">
                      {o.sourceFile}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-2.5 align-top">
                  <button
                    className="h-6 w-6 rounded hover:bg-panel-hover text-subtle-app hover:text-app inline-flex items-center justify-center"
                    title="更多"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8}>
                  <div className="text-center text-subtle-app py-16 text-[12.5px]">
                    当前筛选下暂无业务结果
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <OutcomeImportDrawer
        open={openImport}
        onClose={() => setOpenImport(false)}
        onSubmitted={(newRow) => {
          setLocalOutcomes((prev) => [newRow, ...prev]);
          setOpenImport(false);
        }}
      />
    </div>
  );
}

/* ============ Cell 子组件 ============ */

function ScopeCell({ outcome }: { outcome: BusinessOutcome }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5">
        <span className="inline-flex items-center h-4 px-1.5 rounded text-[10.5px] font-mono-oc bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app">
          {OUTCOME_SCOPE_LABEL[outcome.scope]}
        </span>
        <span className="text-[12.5px] text-app truncate">
          {outcome.scope === 'global'
            ? '平台范围'
            : outcome.scopeLabel ?? outcome.scopeId ?? '—'}
        </span>
      </div>
      <div className="mt-0.5 text-[11px] text-subtle-app font-mono-oc truncate">
        {outcome.id}
      </div>
    </div>
  );
}

function TypeBadge({ outcome }: { outcome: BusinessOutcome }) {
  const tone =
    outcome.outcomeType === 'cost_saving'
      ? 'success'
      : outcome.outcomeType === 'revenue'
        ? 'primary'
        : outcome.outcomeType === 'efficiency'
          ? 'warning'
          : 'neutral';
  const toneClass =
    tone === 'success'
      ? 'bg-[hsl(var(--app-success-soft-bg))] border-[hsl(var(--app-success-soft-border))] text-[hsl(var(--app-success))]'
      : tone === 'primary'
        ? 'bg-[hsl(var(--app-primary-soft-bg))] border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]'
        : tone === 'warning'
          ? 'bg-[hsl(var(--app-warning-soft-bg))] border-[hsl(var(--app-warning-soft-border))] text-[hsl(var(--app-warning))]'
          : 'bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))] text-muted-app';

  return (
    <span
      className={cn(
        'inline-flex items-center h-5 px-1.5 rounded border text-[11px]',
        toneClass,
      )}
    >
      {outcome.outcomeType === 'custom' && outcome.customTypeName
        ? outcome.customTypeName
        : OUTCOME_TYPE_LABEL[outcome.outcomeType]}
    </span>
  );
}

function ValueCell({ outcome }: { outcome: BusinessOutcome }) {
  const isMoney = outcome.unit === '¥' || outcome.unit.toUpperCase() === 'CNY';
  const valueText = isMoney
    ? formatCurrency(outcome.value)
    : `${outcome.value.toLocaleString()} ${outcome.unit}`;
  return (
    <div className="font-mono-oc text-[13px] text-app">{valueText}</div>
  );
}

/* ============ UI primitives ============ */

function FilterLabel({ children }: { children: React.ReactNode }) {
  return <span className="text-[11.5px] text-subtle-app">{children}</span>;
}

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

function KpiSmall({
  label,
  value,
  unit,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  unit?: string;
  tone?: 'default' | 'success' | 'primary' | 'warning';
}) {
  const toneClass =
    tone === 'success'
      ? 'text-[hsl(var(--app-success))]'
      : tone === 'primary'
        ? 'text-[hsl(var(--app-primary-soft-text))]'
        : tone === 'warning'
          ? 'text-[hsl(var(--app-warning))]'
          : 'text-app';
  return (
    <div className="rounded border border-app bg-panel px-3 py-2">
      <div className="text-[11px] text-subtle-app">{label}</div>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className={cn('text-[18px] font-mono-oc font-semibold leading-none', toneClass)}>
          {value}
        </span>
        {unit && <span className="text-[11px] text-subtle-app">{unit}</span>}
      </div>
    </div>
  );
}

/* ============ formatters ============ */

function formatCurrency(n: number) {
  if (n >= 100_000_000) return `¥${(n / 100_000_000).toFixed(2)} 亿`;
  if (n >= 10_000) return `¥${(n / 10_000).toFixed(1)} 万`;
  return `¥${n.toLocaleString()}`;
}

function formatDateOnly(iso: string) {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}