import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Download,
  ChevronDown,
  ArrowUpDown,
  Columns3,
  X,
  Calendar,
  User,
  Bot,
  Workflow,
  Activity,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  TRACES,
  TRACE_STATS,
  EXTRACTION_LABEL,
  type TraceRow,
  type ExtractionStatus,
} from '@/mocks/traces';

type TabKey = 'all' | ExtractionStatus;

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'success', label: '已完成' },
  { key: 'running', label: '提取中' },
  { key: 'pending', label: '待提取' },
  { key: 'failed', label: '失败' },
];

// 假定当前登录角色 —— 与 TopBar 保持一致
const CURRENT_ROLE: 'admin' | 'algo_dev' | 'business' = 'admin';

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3600_000);
  if (h < 1) {
    const m = Math.max(1, Math.floor(diff / 60_000));
    return `${m} 分钟前`;
  }
  if (h < 24) return `${h} 小时前`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} 天前`;
  return new Date(iso).toLocaleDateString('zh-CN');
}

function formatDuration(ms: number): string {
  if (!ms) return '—';
  if (ms < 1000) return `${ms}ms`;
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  const rs = Math.round(s - m * 60);
  return `${m}m ${rs}s`;
}

function ExtractionBadge({ status }: { status: ExtractionStatus }) {
  const map: Record<
    ExtractionStatus,
    { icon: typeof CheckCircle2; cls: string }
  > = {
    success: {
      icon: CheckCircle2,
      cls: 'border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] text-[hsl(var(--app-success-soft-text))]',
    },
    running: {
      icon: Loader2,
      cls: 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))]',
    },
    pending: {
      icon: Clock,
      cls: 'border-[hsl(var(--app-neutral-soft-border))] bg-[hsl(var(--app-neutral-soft-bg))] text-muted-app',
    },
    failed: {
      icon: XCircle,
      cls: 'border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] text-[hsl(var(--app-danger-soft-text))]',
    },
  };
  const { icon: Icon, cls } = map[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 h-5 px-1.5 rounded border text-[11px] font-medium',
        cls,
      )}
    >
      <Icon
        className={cn('h-3 w-3', status === 'running' && 'animate-spin')}
      />
      {EXTRACTION_LABEL[status]}
    </span>
  );
}

function FilterDropdown({
  label,
  icon: Icon,
  value,
  onClear,
}: {
  label: string;
  icon?: typeof Search;
  value?: string;
  onClear?: () => void;
}) {
  const active = Boolean(value);
  return (
    <button
      className={cn(
        'flex items-center gap-1.5 h-8 px-2.5 rounded border text-[12px] transition-colors',
        active
          ? 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))]'
          : 'border-app bg-panel text-muted-app hover:border-app-strong hover:text-app',
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5" />}
      <span>{label}</span>
      {value && (
        <>
          <span className="text-app">: {value}</span>
          {onClear && (
            <X
              className="h-3 w-3 hover:text-[hsl(var(--app-danger))]"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
            />
          )}
        </>
      )}
      {!value && <ChevronDown className="h-3 w-3" />}
    </button>
  );
}

export default function TraceList() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const tabCounts = useMemo(() => {
    const counts: Record<TabKey, number> = {
      all: TRACES.length,
      success: 0,
      running: 0,
      pending: 0,
      failed: 0,
    };
    TRACES.forEach((t) => {
      counts[t.extraction] += 1;
    });
    return counts;
  }, []);

  const filtered = useMemo(() => {
    return TRACES.filter((t) => {
      if (tab !== 'all' && t.extraction !== tab) return false;
      if (search) {
        const q = search.toLowerCase();
        if (
          !t.taskName.toLowerCase().includes(q) &&
          !t.id.toLowerCase().includes(q) &&
          !t.agent.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [tab, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (paged.every((t) => selectedIds.has(t.id))) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paged.forEach((t) => next.delete(t.id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paged.forEach((t) => next.add(t.id));
        return next;
      });
    }
  };

  const allOnPageSelected =
    paged.length > 0 && paged.every((t) => selectedIds.has(t.id));
  const someOnPageSelected = paged.some((t) => selectedIds.has(t.id));

  const openDetail = (id: string) => {
    // 详情页后续实现
    navigate(`/trace/${id}`);
  };

  const jumpToExperiences = (traceId: string) => {
    navigate(`/assets/experience?sourceTrace=${encodeURIComponent(traceId)}`);
  };

  return (
    <div className="flex flex-col h-full">
      {/* 页头 */}
      <div className="px-6 pt-5 pb-0 border-b border-app bg-panel">
        <div className="flex items-center gap-1 text-[12px] text-subtle-app mb-2">
          <span>AI 资产管理</span>
          <span>/</span>
          <span className="text-muted-app">任务追溯</span>
        </div>
        <div className="flex items-end justify-between pb-4">
          <div>
            <h1 className="text-[20px] font-semibold text-app leading-tight">
              任务追溯
            </h1>
            <p className="mt-1 text-[12px] text-muted-app">
              查看 Agent 执行过程及资产提取来源，定位经验 / 技能的产生链路
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
              <Workflow className="h-3.5 w-3.5" />
              查看提取流水线
            </button>
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
              <Download className="h-3.5 w-3.5" />
              导出
            </button>
          </div>
        </div>

        {/* KPI 条 */}
        <div className="grid grid-cols-4 gap-0 border border-app rounded mb-4 bg-panel-alt overflow-hidden">
          <KpiCell
            icon={<Activity className="h-3.5 w-3.5" />}
            label="今日任务数"
            value={TRACE_STATS.today.toLocaleString()}
            suffix="条"
          />
          <KpiCell
            icon={<CheckCircle2 className="h-3.5 w-3.5" />}
            label="提取成功"
            value={TRACE_STATS.successToday.toLocaleString()}
            suffix="条"
            sublabel={`成功率 ${Math.round(
              (TRACE_STATS.successToday /
                Math.max(1, TRACE_STATS.successToday + TRACE_STATS.failedToday)) *
                100,
            )}%`}
            tone="success"
          />
          <KpiCell
            icon={<XCircle className="h-3.5 w-3.5" />}
            label="提取失败"
            value={TRACE_STATS.failedToday.toLocaleString()}
            suffix="条"
            sublabel="查看失败原因"
            tone="danger"
            actionable
          />
          <KpiCell
            icon={<Sparkles className="h-3.5 w-3.5" />}
            label="已产出经验"
            value={TRACE_STATS.producedExperiences.toLocaleString()}
            suffix="条"
            sublabel="前往经验资产"
            accent
            actionable
          />
        </div>

        {/* Tab */}
        <div className="flex items-center gap-0">
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => {
                  setTab(t.key);
                  setPage(1);
                }}
                className={cn(
                  'relative px-4 py-2.5 text-[13px] transition-colors',
                  active
                    ? 'text-app font-medium'
                    : 'text-muted-app hover:text-app',
                )}
              >
                {t.label}
                <span className="ml-1.5 text-[11px] text-subtle-app font-mono-oc">
                  ({tabCounts[t.key].toLocaleString()})
                </span>
                {active && (
                  <span
                    className="absolute left-3 right-3 bottom-0 h-0.5 rounded-full"
                    style={{ background: 'hsl(var(--app-nav-indicator))' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="px-6 py-3 border-b border-app bg-panel-alt flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-2 h-8 w-[280px] px-2.5 rounded border border-app bg-panel focus-within:border-[hsl(var(--app-primary))] transition-colors">
          <Search className="h-3.5 w-3.5 text-subtle-app" />
          <input
            className="flex-1 bg-transparent outline-none text-[12px] text-app placeholder:text-subtle-app"
            placeholder="搜索任务 ID / 任务名称 / Agent"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <X
              className="h-3 w-3 text-subtle-app hover:text-app cursor-pointer"
              onClick={() => setSearch('')}
            />
          )}
        </div>

        <FilterDropdown label="时间" icon={Calendar} value="最近 7 天" />
        <FilterDropdown label="发起人" icon={User} />
        <FilterDropdown label="提取状态" icon={Filter} />
        <FilterDropdown label="任务类型" icon={Workflow} />
        <FilterDropdown label="Agent" icon={Bot} />

        <button className="flex items-center gap-1 h-8 px-2 text-[12px] text-muted-app hover:text-app transition-colors">
          更多
          <ChevronDown className="h-3 w-3" />
        </button>

        <div className="flex-1" />

        <button className="h-8 px-3 rounded text-[12px] text-muted-app hover:text-app transition-colors">
          重置
        </button>
        <button className="h-8 px-3 rounded bg-[hsl(var(--app-primary))] text-[12px] font-medium text-white hover:bg-[hsl(var(--app-primary-hover))] transition-colors">
          筛选
        </button>
      </div>

      {/* 表格 */}
      <div className="flex-1 min-h-0 overflow-auto bg-panel">
        <table className="w-full text-[12.5px] border-collapse">
          <thead className="sticky top-0 z-10 bg-panel-alt">
            <tr className="border-b border-app">
              <th className="w-10 px-3 py-2.5 text-left">
                <input
                  type="checkbox"
                  checked={allOnPageSelected}
                  ref={(el) => {
                    if (el)
                      el.indeterminate = someOnPageSelected && !allOnPageSelected;
                  }}
                  onChange={toggleAll}
                  className="cursor-pointer accent-[hsl(var(--app-primary))]"
                />
              </th>
              <Th width="120px" sortable>任务 ID</Th>
              <Th>任务名称</Th>
              <Th width="110px">发起人</Th>
              <Th width="130px" sortable>开始时间</Th>
              <Th width="90px" sortable>执行时长</Th>
              <Th width="100px">提取状态</Th>
              <Th width="110px" sortable>产出经验</Th>
              <Th width="120px" className="text-right pr-4">
                <Columns3 className="h-3.5 w-3.5 text-subtle-app ml-auto cursor-pointer hover:text-app" />
              </Th>
            </tr>
          </thead>
          <tbody>
            {paged.map((row, idx) => (
              <TraceTableRow
                key={row.id}
                data={row}
                selected={selectedIds.has(row.id)}
                onToggle={() => toggleRow(row.id)}
                onOpen={() => openDetail(row.id)}
                onJumpExperiences={() => jumpToExperiences(row.id)}
                isAlt={idx % 2 === 1}
              />
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={9} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-12 w-12 rounded-full bg-panel-alt border border-app flex items-center justify-center">
                      <Search className="h-5 w-5 text-subtle-app" />
                    </div>
                    <p className="text-[13px] text-muted-app">
                      未匹配到符合条件的任务
                    </p>
                    <button
                      onClick={() => {
                        setSearch('');
                        setTab('all');
                      }}
                      className="mt-1 h-7 px-3 rounded border border-app bg-panel text-[11px] text-muted-app hover:text-app hover:border-app-strong transition-colors"
                    >
                      重置筛选
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 批量操作栏 */}
      {selectedIds.size > 0 && (
        <div className="px-6 py-2.5 border-t border-app bg-[hsl(var(--app-primary-soft-bg))] flex items-center gap-3">
          <span className="text-[12px] text-app">
            已选{' '}
            <span className="font-mono-oc font-semibold">
              {selectedIds.size}
            </span>{' '}
            项
          </span>
          <div className="flex items-center gap-2">
            <button className="h-7 px-2.5 rounded border border-app bg-panel text-[11px] text-muted-app hover:text-app transition-colors">
              导出
            </button>
            {CURRENT_ROLE === 'admin' && (
              <button className="h-7 px-2.5 rounded border border-app bg-panel text-[11px] text-muted-app hover:text-app transition-colors flex items-center gap-1">
                <RefreshCw className="h-3 w-3" />
                批量重试提取
              </button>
            )}
          </div>
          <button
            onClick={() => setSelectedIds(new Set())}
            className="ml-auto text-[11px] text-subtle-app hover:text-app transition-colors"
          >
            取消选中
          </button>
        </div>
      )}

      {/* 分页 */}
      <div className="px-6 py-3 border-t border-app bg-panel flex items-center gap-4 text-[12px] text-muted-app">
        <span>
          共{' '}
          <span className="text-app font-mono-oc font-medium">
            {filtered.length.toLocaleString()}
          </span>{' '}
          条
        </span>
        <div className="flex items-center gap-1.5">
          <span>每页</span>
          <button className="flex items-center gap-1 h-6 px-2 rounded border border-app bg-panel hover:border-app-strong transition-colors">
            <span className="font-mono-oc">{pageSize}</span>
            <ChevronDown className="h-3 w-3" />
          </button>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-1">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-7 w-7 rounded border border-app bg-panel hover:border-app-strong disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            ‹
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
            const pg = i + 1;
            const active = pg === page;
            return (
              <button
                key={pg}
                onClick={() => setPage(pg)}
                className={cn(
                  'h-7 min-w-7 px-2 rounded border font-mono-oc transition-colors',
                  active
                    ? 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))]'
                    : 'border-app bg-panel text-muted-app hover:border-app-strong hover:text-app',
                )}
              >
                {pg}
              </button>
            );
          })}
          {totalPages > 5 && <span className="text-subtle-app px-1">…</span>}
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="h-7 w-7 rounded border border-app bg-panel hover:border-app-strong disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}

function KpiCell({
  icon,
  label,
  value,
  suffix,
  sublabel,
  tone,
  accent,
  actionable,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  suffix?: string;
  sublabel?: string;
  tone?: 'success' | 'danger';
  accent?: boolean;
  actionable?: boolean;
}) {
  const iconWrap = accent
    ? 'bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]'
    : tone === 'success'
      ? 'bg-[hsl(var(--app-success-soft-bg))] border border-[hsl(var(--app-success-soft-border))] text-[hsl(var(--app-success-soft-text))]'
      : tone === 'danger'
        ? 'bg-[hsl(var(--app-danger-soft-bg))] border border-[hsl(var(--app-danger-soft-border))] text-[hsl(var(--app-danger-soft-text))]'
        : 'bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app';

  return (
    <div
      className={cn(
        'flex items-start gap-3 px-4 py-3 border-r border-app last:border-r-0 bg-panel',
        actionable && 'cursor-pointer hover:bg-panel-hover transition-colors',
      )}
    >
      <div
        className={cn(
          'h-7 w-7 rounded flex items-center justify-center shrink-0 mt-0.5',
          iconWrap,
        )}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[11.5px] text-subtle-app">{label}</div>
        <div className="mt-0.5 flex items-baseline gap-1.5">
          <span className="text-[20px] font-semibold text-app font-mono-oc leading-none">
            {value}
          </span>
          {suffix && (
            <span className="text-[11px] text-subtle-app">{suffix}</span>
          )}
        </div>
        {sublabel && (
          <div
            className={cn(
              'mt-1 text-[11px]',
              actionable ? 'text-[hsl(var(--app-primary))]' : 'text-subtle-app',
            )}
          >
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
}

function Th({
  children,
  width,
  sortable,
  className,
}: {
  children: React.ReactNode;
  width?: string;
  sortable?: boolean;
  className?: string;
}) {
  return (
    <th
      className={cn(
        'px-3 py-2.5 text-left text-[11.5px] font-semibold text-muted-app uppercase tracking-wider',
        className,
      )}
      style={{ width }}
    >
      {sortable ? (
        <button className="flex items-center gap-1 hover:text-app transition-colors">
          {children}
          <ArrowUpDown className="h-3 w-3" />
        </button>
      ) : (
        children
      )}
    </th>
  );
}

function TraceTableRow({
  data,
  selected,
  onToggle,
  onOpen,
  onJumpExperiences,
  isAlt,
}: {
  data: TraceRow;
  selected: boolean;
  onToggle: () => void;
  onOpen: () => void;
  onJumpExperiences: () => void;
  isAlt: boolean;
}) {
  const failed = data.extraction === 'failed';

  return (
    <tr
      onClick={onOpen}
      className={cn(
        'group border-b border-app transition-colors relative cursor-pointer',
        isAlt ? 'bg-panel-alt' : 'bg-panel',
        'hover:bg-panel-hover',
        selected && 'bg-[hsl(var(--app-primary-soft-bg))]',
      )}
    >
      <td className="px-3 py-3 relative" onClick={(e) => e.stopPropagation()}>
        {selected && (
          <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-[hsl(var(--app-primary))]" />
        )}
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          className="cursor-pointer accent-[hsl(var(--app-primary))]"
        />
      </td>
      <td className="px-3 py-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          className="font-mono-oc text-[12px] text-[hsl(var(--app-primary))] hover:text-[hsl(var(--app-primary-hover))] transition-colors"
        >
          {data.id}
        </button>
      </td>
      <td className="px-3 py-3 min-w-[260px]">
        <div className="text-[13px] text-app font-medium truncate max-w-[380px]">
          {data.taskName}
        </div>
        {failed && data.failureReason && (
          <div className="mt-0.5 text-[11px] text-[hsl(var(--app-danger-soft-text))] truncate max-w-[380px]">
            失败原因：{data.failureReason}
          </div>
        )}
      </td>
      <td className="px-3 py-3">
        <div className="flex items-center gap-1.5">
          <div className="h-5 w-5 rounded-full bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] flex items-center justify-center text-[10px] font-semibold text-app">
            {data.initiator.name.slice(0, 1)}
          </div>
          <span className="text-[12px] text-muted-app truncate">
            {data.initiator.name}
          </span>
        </div>
      </td>
      <td className="px-3 py-3 text-[12px] text-muted-app font-mono-oc">
        {relativeTime(data.startedAt)}
      </td>
      <td className="px-3 py-3 text-[12px] text-app font-mono-oc">
        {formatDuration(data.durationMs)}
      </td>
      <td className="px-3 py-3">
        <ExtractionBadge status={data.extraction} />
      </td>
      <td className="px-3 py-3">
        {data.extractedExperiences > 0 ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onJumpExperiences();
            }}
            className="inline-flex items-center gap-1 h-5 px-1.5 rounded text-[11.5px] font-mono-oc text-[hsl(var(--app-primary))] hover:text-[hsl(var(--app-primary-hover))] hover:bg-[hsl(var(--app-primary-soft-bg))] transition-colors"
          >
            <Sparkles className="h-3 w-3" />
            {data.extractedExperiences}
            {data.extractedSkills ? (
              <span className="text-subtle-app ml-1">
                · 技能 {data.extractedSkills}
              </span>
            ) : null}
          </button>
        ) : (
          <span className="text-[11.5px] text-subtle-app font-mono-oc">—</span>
        )}
      </td>
      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={onOpen}
            className="h-6 px-2 text-[11px] text-[hsl(var(--app-primary))] hover:text-[hsl(var(--app-primary-hover))] transition-colors"
          >
            查看
          </button>
          {CURRENT_ROLE === 'admin' && failed && (
            <button
              className="h-6 px-2 text-[11px] text-muted-app hover:text-app transition-colors flex items-center gap-1"
              title="重试提取"
            >
              <RefreshCw className="h-3 w-3" />
              重试
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}