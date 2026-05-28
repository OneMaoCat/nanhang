import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Download,
  ChevronDown,
  X,
  Calendar,
  Layers,
  Inbox,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  CornerUpLeft,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  REVIEW_TICKETS,
  ACTION_LABEL,
  STATUS_LABEL,
  PRIORITY_LABEL,
  type ReviewTicket,
  type ReviewTicketStatus,
} from '@/mocks/reviews';

type TabKey = 'all' | ReviewTicketStatus;

const TABS: { key: TabKey; label: string }[] = [
  { key: 'pending', label: '待审核' },
  { key: 'approved', label: '已通过' },
  { key: 'rejected', label: '已驳回' },
  { key: 'returned', label: '退回修改' },
  { key: 'all', label: '全部' },
];

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diffMs / 3600_000);
  if (h < 1) return '刚刚';
  if (h < 24) return `${h} 小时前`;
  const d = Math.floor(h / 24);
  return `${d} 天前`;
}

function FilterDropdown({
  label,
  icon: Icon,
  value,
}: {
  label: string;
  icon?: typeof Search;
  value?: string;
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
      {value && <span className="text-app">: {value}</span>}
      {!value && <ChevronDown className="h-3 w-3" />}
    </button>
  );
}

export default function ReviewList() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabKey>('pending');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const tabCounts = useMemo(() => {
    const counts = {
      all: REVIEW_TICKETS.length,
      pending: 0,
      approved: 0,
      rejected: 0,
      returned: 0,
    };
    REVIEW_TICKETS.forEach((t) => {
      counts[t.status] += 1;
    });
    return counts;
  }, []);

  const filtered = useMemo(() => {
    return REVIEW_TICKETS.filter((t) => {
      if (tab !== 'all' && t.status !== tab) return false;
      if (search) {
        const q = search.toLowerCase();
        if (
          !t.id.toLowerCase().includes(q) &&
          !t.assetTitle.toLowerCase().includes(q) &&
          !t.assetId.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [tab, search]);

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const overdue = REVIEW_TICKETS.filter(
    (t) => t.status === 'pending' && t.slaHours <= 6,
  ).length;
  const todayApproved = REVIEW_TICKETS.filter((t) => t.status === 'approved')
    .length;

  return (
    <div className="flex flex-col h-full">
      {/* 页头 */}
      <div className="px-6 pt-5 pb-0 border-b border-app bg-panel">
        <div className="flex items-center gap-1 text-[12px] text-subtle-app mb-2">
          <span>治理</span>
          <span>/</span>
          <span className="text-muted-app">待审中心</span>
        </div>
        <div className="flex items-end justify-between pb-4">
          <div>
            <h1 className="text-[20px] font-semibold text-app leading-tight">
              待审中心
            </h1>
            <p className="mt-1 text-[12px] text-muted-app">
              统一承载 Experience / Skill 的审核工单；对 admin 角色开放通过 / 驳回动作
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
              <Download className="h-3.5 w-3.5" />
              导出
            </button>
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
              批量操作
              <ChevronDown className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* KPI 条 */}
        <div className="grid grid-cols-4 gap-0 border border-app rounded mb-4 bg-panel-alt overflow-hidden">
          <KpiCell
            icon={<Inbox className="h-3.5 w-3.5" />}
            label="待审核"
            value={tabCounts.pending.toString()}
            suffix="单"
          />
          <KpiCell
            icon={<AlertTriangle className="h-3.5 w-3.5" />}
            label="临期 / 超期"
            value={overdue.toString()}
            suffix="单"
            sublabel="SLA ≤ 6h"
            warn
          />
          <KpiCell
            icon={<CheckCircle2 className="h-3.5 w-3.5" />}
            label="今日通过"
            value={todayApproved.toString()}
            suffix="单"
            delta="+2"
            deltaTone="positive"
          />
          <KpiCell
            icon={<TrendingUp className="h-3.5 w-3.5" />}
            label="平均审核时长"
            value="4.2"
            suffix="h"
            sublabel="近 7 日"
          />
        </div>

        {/* Tab */}
        <div className="flex items-center gap-0">
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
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
        <div className="flex items-center gap-2 h-8 w-[260px] px-2.5 rounded border border-app bg-panel focus-within:border-[hsl(var(--app-primary))] transition-colors">
          <Search className="h-3.5 w-3.5 text-subtle-app" />
          <input
            className="flex-1 bg-transparent outline-none text-[12px] text-app placeholder:text-subtle-app"
            placeholder="搜索 工单号 / 资产 ID / 标题"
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

        <FilterDropdown label="资产类型" icon={Layers} />
        <FilterDropdown label="动作" icon={Filter} />
        <FilterDropdown label="领域" icon={Layers} />
        <FilterDropdown label="优先级" icon={AlertTriangle} />
        <FilterDropdown label="时间" icon={Calendar} value="最近 7 天" />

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
              <th className="w-10 px-3 py-2.5 text-left" />
              <Th width="110px">工单号</Th>
              <Th width="90px">资产类型</Th>
              <Th>标题</Th>
              <Th width="80px">动作</Th>
              <Th width="70px">优先级</Th>
              <Th width="100px">状态</Th>
              <Th width="100px">提交人</Th>
              <Th width="120px">提交时间</Th>
              <Th width="90px">SLA</Th>
              <Th width="80px" className="text-right pr-4" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((t, idx) => (
              <TicketRow
                key={t.id}
                data={t}
                selected={selectedIds.has(t.id)}
                onToggle={() => toggleRow(t.id)}
                onOpen={() => navigate(`/review/${t.id}`)}
                isAlt={idx % 2 === 1}
              />
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={11} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-12 w-12 rounded-full bg-panel-alt border border-app flex items-center justify-center">
                      <Search className="h-5 w-5 text-subtle-app" />
                    </div>
                    <p className="text-[13px] text-muted-app">暂无工单</p>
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
            已选 <span className="font-mono-oc font-semibold">{selectedIds.size}</span> 单
          </span>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1 h-7 px-2.5 rounded border border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] text-[11px] text-[hsl(var(--app-success))] hover:border-[hsl(var(--app-success))] transition-colors">
              <CheckCircle2 className="h-3 w-3" />
              批量通过
            </button>
            <button className="flex items-center gap-1 h-7 px-2.5 rounded border border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] text-[11px] text-[hsl(var(--app-danger))] hover:border-[hsl(var(--app-danger))] transition-colors">
              <XCircle className="h-3 w-3" />
              批量驳回
            </button>
            <button className="flex items-center gap-1 h-7 px-2.5 rounded border border-app bg-panel text-[11px] text-muted-app hover:text-app transition-colors">
              <CornerUpLeft className="h-3 w-3" />
              退回修改
              <span className="ml-0.5 text-[9.5px] text-subtle-app">[待确认]</span>
            </button>
          </div>
          <button
            onClick={() => setSelectedIds(new Set())}
            className="ml-auto text-[11px] text-subtle-app hover:text-app transition-colors"
          >
            取消选中
          </button>
        </div>
      )}
    </div>
  );
}

function KpiCell({
  icon,
  label,
  value,
  suffix,
  sublabel,
  delta,
  deltaTone,
  warn,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  suffix?: string;
  sublabel?: string;
  delta?: string;
  deltaTone?: 'positive' | 'negative';
  warn?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 border-r border-app last:border-r-0 bg-panel">
      <div
        className={cn(
          'h-7 w-7 rounded flex items-center justify-center shrink-0 mt-0.5',
          warn
            ? 'bg-[hsl(var(--app-warning-soft-bg))] border border-[hsl(var(--app-warning-soft-border))] text-[hsl(var(--app-warning))]'
            : 'bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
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
          {delta && (
            <span
              className={cn(
                'text-[11px] font-mono-oc ml-0.5',
                deltaTone === 'positive'
                  ? 'text-[hsl(var(--app-success))]'
                  : 'text-[hsl(var(--app-danger))]',
              )}
            >
              {delta}
            </span>
          )}
        </div>
        {sublabel && (
          <div className="mt-1 text-[11px] text-subtle-app">{sublabel}</div>
        )}
      </div>
    </div>
  );
}

function Th({
  children,
  width,
  className,
}: {
  children?: React.ReactNode;
  width?: string;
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
      {children}
    </th>
  );
}

function TicketRow({
  data,
  selected,
  onToggle,
  onOpen,
  isAlt,
}: {
  data: ReviewTicket;
  selected: boolean;
  onToggle: () => void;
  onOpen: () => void;
  isAlt: boolean;
}) {
  const overdue = data.status === 'pending' && data.slaHours <= 6;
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
      <td
        className="px-3 py-3 relative"
        onClick={(e) => e.stopPropagation()}
      >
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
      <td className="px-3 py-3 font-mono-oc text-[12px] text-[hsl(var(--app-primary))]">
        {data.id}
      </td>
      <td className="px-3 py-3">
        <span className="inline-flex items-center h-5 px-1.5 rounded text-[11px] bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app">
          {data.assetType === 'skill' ? 'Skill' : 'Experience'}
        </span>
      </td>
      <td className="px-3 py-3">
        <div className="text-[13px] text-app font-medium truncate max-w-[360px]">
          {data.assetTitle}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-subtle-app">
          <span className="font-mono-oc">{data.assetId}</span>
          <span>·</span>
          <span>{data.domain}</span>
        </div>
      </td>
      <td className="px-3 py-3 text-[12px] text-muted-app">
        {ACTION_LABEL[data.action]}
      </td>
      <td className="px-3 py-3">
        <PriorityBadge priority={data.priority} />
      </td>
      <td className="px-3 py-3">
        <StatusBadge status={data.status} />
      </td>
      <td className="px-3 py-3">
        <div className="flex items-center gap-1.5">
          <div className="h-5 w-5 rounded-full bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] flex items-center justify-center text-[10px] font-semibold text-app">
            {data.submittedBy.name.slice(0, 1)}
          </div>
          <span className="text-[12px] text-muted-app truncate">
            {data.submittedBy.name}
          </span>
        </div>
      </td>
      <td className="px-3 py-3 text-[12px] text-muted-app font-mono-oc">
        {relativeTime(data.submittedAt)}
      </td>
      <td className="px-3 py-3">
        {data.status === 'pending' ? (
          <span
            className={cn(
              'inline-flex items-center gap-1 text-[11.5px] font-mono-oc',
              overdue
                ? 'text-[hsl(var(--app-danger))]'
                : data.slaHours <= 12
                ? 'text-[hsl(var(--app-warning))]'
                : 'text-muted-app',
            )}
          >
            <Clock className="h-3 w-3" />
            {data.slaHours}h
          </span>
        ) : (
          <span className="text-[11.5px] text-subtle-app">—</span>
        )}
      </td>
      <td
        className="px-3 py-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={onOpen}
            className="flex items-center gap-0.5 h-6 px-2 text-[11px] text-[hsl(var(--app-primary))] hover:text-[hsl(var(--app-primary-hover))] transition-colors"
          >
            审核
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function PriorityBadge({
  priority,
}: {
  priority: ReviewTicket['priority'];
}) {
  const tone =
    priority === 'high'
      ? 'text-[hsl(var(--app-danger))] bg-[hsl(var(--app-danger-soft-bg))] border-[hsl(var(--app-danger-soft-border))]'
      : priority === 'normal'
      ? 'text-[hsl(var(--app-neutral-soft-text))] bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))]'
      : 'text-[hsl(var(--app-text-subtle))] bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))]';
  return (
    <span
      className={cn(
        'inline-flex items-center h-5 px-1.5 rounded text-[11px] font-medium border',
        tone,
      )}
    >
      {PRIORITY_LABEL[priority]}
    </span>
  );
}

function StatusBadge({ status }: { status: ReviewTicketStatus }) {
  const tone =
    status === 'pending'
      ? 'text-[hsl(var(--app-warning))] bg-[hsl(var(--app-warning-soft-bg))] border-[hsl(var(--app-warning-soft-border))]'
      : status === 'approved'
      ? 'text-[hsl(var(--app-success))] bg-[hsl(var(--app-success-soft-bg))] border-[hsl(var(--app-success-soft-border))]'
      : status === 'rejected'
      ? 'text-[hsl(var(--app-danger))] bg-[hsl(var(--app-danger-soft-bg))] border-[hsl(var(--app-danger-soft-border))]'
      : 'text-[hsl(var(--app-neutral-soft-text))] bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))]';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 h-5 px-1.5 rounded text-[11px] font-medium border',
        tone,
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          status === 'pending' && 'bg-[hsl(var(--app-warning))]',
          status === 'approved' && 'bg-[hsl(var(--app-success))]',
          status === 'rejected' && 'bg-[hsl(var(--app-danger))]',
          status === 'returned' && 'bg-[hsl(var(--app-text-muted))]',
        )}
      />
      {STATUS_LABEL[status]}
    </span>
  );
}