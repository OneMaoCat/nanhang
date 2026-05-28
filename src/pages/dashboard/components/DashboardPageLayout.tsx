import { useState } from 'react';
import { RefreshCw, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Shared dashboard page layout.
 * All dashboard sub-pages reuse this skeleton to keep styling consistent
 * with the asset governance backend's restrained, dark professional look.
 *
 * Intentionally NOT a big-screen layout:
 *  - Compact header, no giant hero KPIs
 *  - No auto-carousel, no glow, no neon decorations
 *  - Filters live in a single line, consistent with list pages
 */

export type RangeKey = '7d' | '30d' | '90d' | 'custom';
export type AssetTypeKey = 'all' | 'experience' | 'skill';

export interface DashboardFilters {
  range: RangeKey;
  assetType: AssetTypeKey;
  domains: string[];
  scenarios: string[];
}

export const DEFAULT_FILTERS: DashboardFilters = {
  range: '30d',
  assetType: 'all',
  domains: [],
  scenarios: [],
};

export const DOMAINS = ['运控', '客服', '机务', '货运', '地服', '安保'];
export const SCENARIOS = [
  '归因',
  '排班',
  '放行',
  '改签',
  '收运',
  '通知',
  '应急',
];

interface DashboardPageLayoutProps {
  title: string;
  description: string;
  crumb: string[];
  dataUpdatedAt: string; // ISO
  filters: DashboardFilters;
  onFiltersChange: (f: DashboardFilters) => void;
  children: React.ReactNode;
}

export function DashboardPageLayout({
  title,
  description,
  crumb,
  dataUpdatedAt,
  filters,
  onFiltersChange,
  children,
}: DashboardPageLayoutProps) {
  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Page header */}
      <header className="border-b border-app bg-panel px-6 pt-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-[11.5px] text-subtle-app mb-1">
              {crumb.map((c, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {i > 0 && <span className="text-subtle-app">/</span>}
                  <span>{c}</span>
                </span>
              ))}
            </div>
            <h1 className="text-[18px] font-semibold text-app leading-tight">
              {title}
            </h1>
            <p className="mt-1 text-[12.5px] text-muted-app leading-relaxed">
              {description}
            </p>
          </div>
          <DataFreshness updatedAt={dataUpdatedAt} />
        </div>
      </header>

      {/* Global filter bar */}
      <FilterBar filters={filters} onChange={onFiltersChange} />

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-auto px-6 py-5 bg-app">
        <div className="space-y-5 max-w-[1400px]">{children}</div>
      </div>
    </div>
  );
}

function DataFreshness({ updatedAt }: { updatedAt: string }) {
  const now = Date.now();
  const diffMin = Math.max(0, Math.round((now - new Date(updatedAt).getTime()) / 60000));
  const text =
    diffMin < 1 ? '刚刚' : diffMin < 60 ? `${diffMin} 分钟前` : `${Math.round(diffMin / 60)} 小时前`;
  return (
    <div className="flex items-center gap-2 shrink-0 pt-1">
      <div className="flex items-center gap-1.5 text-[11.5px] text-muted-app">
        <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--app-success))]" />
        <span>数据更新于 {text}</span>
      </div>
      <button
        title="刷新数据"
        className="h-7 w-7 rounded border border-app bg-panel hover:border-app-strong text-muted-app hover:text-app transition-colors inline-flex items-center justify-center"
      >
        <RefreshCw className="h-3.5 w-3.5" />
      </button>
      <button
        className="flex items-center gap-1.5 h-7 px-2.5 rounded border border-app bg-panel text-[11.5px] text-muted-app hover:text-app hover:border-app-strong transition-colors"
        title="导出 CSV"
      >
        <Download className="h-3.5 w-3.5" />
        导出
      </button>
    </div>
  );
}

/* ============ Filter Bar ============ */
function FilterBar({
  filters,
  onChange,
}: {
  filters: DashboardFilters;
  onChange: (f: DashboardFilters) => void;
}) {
  return (
    <div className="border-b border-app bg-panel px-6 py-2.5 flex items-center gap-2 flex-wrap">
      {/* Range */}
      <FilterGroup label="时间范围">
        <RangeSwitch
          value={filters.range}
          onChange={(v) => onChange({ ...filters, range: v })}
        />
      </FilterGroup>

      <FilterDivider />

      {/* Asset type */}
      <FilterGroup label="对象">
        <SegmentedSwitch
          value={filters.assetType}
          onChange={(v) => onChange({ ...filters, assetType: v })}
          options={[
            { value: 'all', label: '全部' },
            { value: 'experience', label: 'Experience' },
            { value: 'skill', label: 'Skill' },
          ]}
        />
      </FilterGroup>

      <FilterDivider />

      {/* Domain multi-select */}
      <FilterGroup label="领域">
        <MultiSelect
          placeholder="全部领域"
          options={DOMAINS}
          value={filters.domains}
          onChange={(v) => onChange({ ...filters, domains: v })}
        />
      </FilterGroup>

      <FilterGroup label="场景">
        <MultiSelect
          placeholder="全部场景"
          options={SCENARIOS}
          value={filters.scenarios}
          onChange={(v) => onChange({ ...filters, scenarios: v })}
        />
      </FilterGroup>

      <div className="flex-1" />

      {(filters.domains.length > 0 ||
        filters.scenarios.length > 0 ||
        filters.assetType !== 'all' ||
        filters.range !== '30d') && (
        <button
          onClick={() => onChange(DEFAULT_FILTERS)}
          className="text-[11.5px] text-muted-app hover:text-app transition-colors h-7 px-2 rounded"
        >
          重置筛选
        </button>
      )}
    </div>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11.5px] text-subtle-app">{label}</span>
      {children}
    </div>
  );
}

function FilterDivider() {
  return <span className="w-px h-4 bg-[hsl(var(--app-border))]" />;
}

function RangeSwitch({
  value,
  onChange,
}: {
  value: RangeKey;
  onChange: (v: RangeKey) => void;
}) {
  const options: { key: RangeKey; label: string }[] = [
    { key: '7d', label: '7 天' },
    { key: '30d', label: '30 天' },
    { key: '90d', label: '90 天' },
    { key: 'custom', label: '自定义' },
  ];
  return (
    <div className="inline-flex items-center rounded border border-app bg-panel p-0.5">
      {options.map((o) => (
        <button
          key={o.key}
          onClick={() => onChange(o.key)}
          className={cn(
            'h-6 px-2 rounded text-[11.5px] transition-colors font-mono-oc',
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

function SegmentedSwitch<T extends string>({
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

function MultiSelect({
  options,
  value,
  onChange,
  placeholder,
}: {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const toggle = (v: string) => {
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  };
  const label =
    value.length === 0
      ? placeholder
      : value.length <= 2
        ? value.join('、')
        : `${value.slice(0, 2).join('、')} +${value.length - 2}`;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex items-center gap-1.5 h-6 px-2 rounded border bg-panel text-[11.5px] transition-colors min-w-[110px]',
          value.length > 0
            ? 'border-[hsl(var(--app-primary-soft-border))] text-app'
            : 'border-app text-muted-app hover:text-app hover:border-app-strong',
        )}
      >
        <span className="flex-1 text-left truncate">{label}</span>
        {value.length > 0 && (
          <span className="inline-flex items-center justify-center h-4 min-w-4 px-1 rounded bg-[hsl(var(--app-primary-soft-bg))] text-[10px] font-mono-oc text-[hsl(var(--app-primary-soft-text))]">
            {value.length}
          </span>
        )}
      </button>
      {open && (
        <>
          <button
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setOpen(false)}
            tabIndex={-1}
            aria-hidden
          />
          <div className="absolute left-0 top-7 z-40 min-w-[140px] rounded border border-app bg-panel shadow-lg py-1">
            {options.map((o) => {
              const active = value.includes(o);
              return (
                <button
                  key={o}
                  onClick={() => toggle(o)}
                  className={cn(
                    'w-full flex items-center justify-between gap-2 h-7 px-2.5 text-[11.5px] transition-colors',
                    active
                      ? 'text-app bg-panel-hover'
                      : 'text-muted-app hover:text-app hover:bg-panel-hover',
                  )}
                >
                  <span>{o}</span>
                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--app-primary))]" />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ============ Shared section primitives ============ */
export function DashboardSection({
  title,
  description,
  action,
  children,
  span = 'full',
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  span?: 'full' | 'half';
}) {
  return (
    <section
      className={cn(
        'rounded border border-app bg-panel',
        span === 'half' ? 'col-span-1' : 'col-span-2',
      )}
    >
      <div className="flex items-start justify-between gap-3 px-4 h-10 border-b border-app">
        <div className="flex items-baseline gap-2 min-w-0">
          <h3 className="text-[13px] font-semibold text-app truncate">
            {title}
          </h3>
          {description && (
            <span className="text-[11px] text-subtle-app truncate">
              {description}
            </span>
          )}
        </div>
        {action && <div className="shrink-0 -my-1">{action}</div>}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function KpiCard({
  label,
  value,
  delta,
  hint,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  delta?: { value: number; positiveIsGood?: boolean };
  hint?: string;
  tone?: 'default' | 'success' | 'warning' | 'danger';
}) {
  const toneValueClass =
    tone === 'success'
      ? 'text-[hsl(var(--app-success))]'
      : tone === 'warning'
        ? 'text-[hsl(var(--app-warning))]'
        : tone === 'danger'
          ? 'text-[hsl(var(--app-danger))]'
          : 'text-app';

  return (
    <div className="rounded border border-app bg-panel px-4 py-3">
      <div className="text-[11.5px] text-subtle-app">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span
          className={cn(
            'text-[22px] font-mono-oc font-semibold leading-none',
            toneValueClass,
          )}
        >
          {value}
        </span>
        {delta && <DeltaPill delta={delta} />}
      </div>
      {hint && (
        <div className="mt-1.5 text-[11px] text-muted-app truncate">
          {hint}
        </div>
      )}
    </div>
  );
}

function DeltaPill({
  delta,
}: {
  delta: { value: number; positiveIsGood?: boolean };
}) {
  if (delta.value === 0) {
    return (
      <span className="inline-flex items-center h-4 px-1 rounded text-[10.5px] text-subtle-app bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] font-mono-oc">
        ±0
      </span>
    );
  }
  const up = delta.value > 0;
  const good = delta.positiveIsGood === false ? !up : up;
  return (
    <span
      className={cn(
        'inline-flex items-center h-4 px-1 rounded text-[10.5px] font-mono-oc',
        good
          ? 'bg-[hsl(var(--app-success-soft-bg))] border border-[hsl(var(--app-success-soft-border))] text-[hsl(var(--app-success))]'
          : 'bg-[hsl(var(--app-danger-soft-bg))] border border-[hsl(var(--app-danger-soft-border))] text-[hsl(var(--app-danger))]',
      )}
    >
      {up ? '↑' : '↓'} {Math.abs(delta.value)}
    </span>
  );
}