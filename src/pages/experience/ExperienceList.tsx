import { useMemo, useState } from 'react';
import {
  Search,
  Filter,
  Download,
  ChevronDown,
  MoreHorizontal,
  ArrowUpDown,
  Columns3,
  X,
  Calendar,
  Tag,
  Layers,
  Sparkles,
  Inbox,
  Workflow,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  EXPERIENCES,
  type Experience,
  type LifecycleStatus,
} from '@/mocks/experiences';
import { LifecycleBadge, ValidationBadge } from '@/components/common/StatusBadge';
import ExperienceDetailDrawer from './ExperienceDetailDrawer';

type TabKey = 'all' | LifecycleStatus;

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'candidate', label: '候选' },
  { key: 'active', label: '生效中' },
  { key: 'retired', label: '已失效' },
];

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diffMs / 3600_000);
  if (h < 1) return '刚刚';
  if (h < 24) return `${h} 小时前`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} 天前`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w} 周前`;
  return new Date(iso).toLocaleDateString('zh-CN');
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

export default function ExperienceList() {
  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const pageSize = 12;

  // 详情抽屉
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const openDetail = (id: string) => {
    setDetailId(id);
    setDetailOpen(true);
  };
  const closeDetail = () => setDetailOpen(false);

  const tabCounts = useMemo(() => {
    const counts = { all: EXPERIENCES.length, candidate: 0, active: 0, retired: 0 };
    EXPERIENCES.forEach((e) => {
      counts[e.lifecycle] += 1;
    });
    return counts;
  }, []);

  const filtered = useMemo(() => {
    return EXPERIENCES.filter((e) => {
      if (tab !== 'all' && e.lifecycle !== tab) return false;
      if (search) {
        const q = search.toLowerCase();
        if (
          !e.title.toLowerCase().includes(q) &&
          !e.id.toLowerCase().includes(q) &&
          !e.tags.some((t) => t.toLowerCase().includes(q))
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
    if (paged.every((e) => selectedIds.has(e.id))) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paged.forEach((e) => next.delete(e.id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paged.forEach((e) => next.add(e.id));
        return next;
      });
    }
  };

  const allOnPageSelected =
    paged.length > 0 && paged.every((e) => selectedIds.has(e.id));
  const someOnPageSelected = paged.some((e) => selectedIds.has(e.id));

  // KPI 概览数据（mock）
  const pendingReview = EXPERIENCES.filter(
    (e) => e.validation === 'unverified',
  ).length;

  return (
    <div className="flex flex-col h-full">
      {/* 页头 */}
      <div className="px-6 pt-5 pb-0 border-b border-app bg-panel">
        <div className="flex items-center gap-1 text-[12px] text-subtle-app mb-2">
          <span>AI 资产管理</span>
          <span>/</span>
          <span className="text-muted-app">经验资产</span>
        </div>
        <div className="flex items-end justify-between pb-4">
          <div>
            <h1 className="text-[20px] font-semibold text-app leading-tight">
              经验资产
            </h1>
            <p className="mt-1 text-[12px] text-muted-app">
              由 AI 从任务中自动提取的可复用经验单元；新建以 AI 自动提取为主
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
              <Workflow className="h-3.5 w-3.5" />
              查看 AI 提取流水线
              <ArrowUpRight className="h-3 w-3" />
            </button>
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
            icon={<Layers className="h-3.5 w-3.5" />}
            label="资产总量"
            value={EXPERIENCES.length.toLocaleString()}
            suffix="条"
          />
          <KpiCell
            icon={<TrendingUp className="h-3.5 w-3.5" />}
            label="本月新增"
            value="128"
            suffix="条"
            delta="+12.4%"
            deltaTone="positive"
          />
          <KpiCell
            icon={<Sparkles className="h-3.5 w-3.5" />}
            label="本月 AI 自动提取"
            value="93"
            suffix="条"
            sublabel="占新增 72.7%"
            accent
          />
          <KpiCell
            icon={<Inbox className="h-3.5 w-3.5" />}
            label="待审核"
            value={pendingReview.toString()}
            suffix="条"
            sublabel="前往待审中心"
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
        <div className="flex items-center gap-2 h-8 w-[260px] px-2.5 rounded border border-app bg-panel focus-within:border-[hsl(var(--app-primary))] transition-colors">
          <Search className="h-3.5 w-3.5 text-subtle-app" />
          <input
            className="flex-1 bg-transparent outline-none text-[12px] text-app placeholder:text-subtle-app"
            placeholder="搜索 ID / 标题 / 标签"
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

        <FilterDropdown label="领域" icon={Layers} />
        <FilterDropdown label="验证状态" icon={Filter} />
        <FilterDropdown label="来源任务" icon={Tag} />
        <FilterDropdown label="标签" icon={Tag} />
        <FilterDropdown label="时间" icon={Calendar} value="最近 30 天" />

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
                    if (el) el.indeterminate = someOnPageSelected && !allOnPageSelected;
                  }}
                  onChange={toggleAll}
                  className="cursor-pointer accent-[hsl(var(--app-primary))]"
                />
              </th>
              <Th width="110px" sortable>ID</Th>
              <Th>标题</Th>
              <Th width="90px">领域</Th>
              <Th width="100px">生效状态</Th>
              <Th width="100px">验证状态</Th>
              <Th width="80px" sortable>版本</Th>
              <Th width="130px">来源</Th>
              <Th width="120px" sortable>更新时间</Th>
              <Th width="100px">更新人</Th>
              <Th width="80px" className="text-right pr-4">
                <Columns3 className="h-3.5 w-3.5 text-subtle-app ml-auto cursor-pointer hover:text-app" />
              </Th>
            </tr>
          </thead>
          <tbody>
            {paged.map((exp, idx) => (
              <ExperienceRow
                key={exp.id}
                data={exp}
                selected={selectedIds.has(exp.id)}
                onToggle={() => toggleRow(exp.id)}
                onOpen={() => openDetail(exp.id)}
                isAlt={idx % 2 === 1}
              />
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={11} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-12 w-12 rounded-full bg-panel-alt border border-app flex items-center justify-center">
                      <Search className="h-5 w-5 text-subtle-app" />
                    </div>
                    <p className="text-[13px] text-muted-app">未匹配到符合条件的经验</p>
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

      {/* 批量操作栏（审核动作下放到"待审中心"，此处不包含） */}
      {selectedIds.size > 0 && (
        <div className="px-6 py-2.5 border-t border-app bg-[hsl(var(--app-primary-soft-bg))] flex items-center gap-3">
          <span className="text-[12px] text-app">
            已选 <span className="font-mono-oc font-semibold">{selectedIds.size}</span> 项
          </span>
          <div className="flex items-center gap-2">
            <button className="h-7 px-2.5 rounded border border-app bg-panel text-[11px] text-muted-app hover:text-app transition-colors">
              批量打标签
            </button>
            <button className="h-7 px-2.5 rounded border border-app bg-panel text-[11px] text-muted-app hover:text-app transition-colors">
              归档
            </button>
            <button className="h-7 px-2.5 rounded border border-app bg-panel text-[11px] text-muted-app hover:text-app transition-colors">
              导出
            </button>
          </div>
          <div className="ml-2 text-[11px] text-subtle-app">
            · 审核动作请前往
            <button className="ml-1 text-[hsl(var(--app-primary))] hover:text-[hsl(var(--app-primary-hover))] transition-colors">
              待审中心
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

      {/* 分页 */}
      <div className="px-6 py-3 border-t border-app bg-panel flex items-center gap-4 text-[12px] text-muted-app">
        <span>
          共 <span className="text-app font-mono-oc font-medium">{filtered.length.toLocaleString()}</span> 条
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

      {/* 详情抽屉 */}
      <ExperienceDetailDrawer
        experienceId={detailId}
        open={detailOpen}
        onClose={closeDetail}
      />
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
  accent,
  actionable,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  suffix?: string;
  sublabel?: string;
  delta?: string;
  deltaTone?: 'positive' | 'negative';
  accent?: boolean;
  actionable?: boolean;
}) {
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
          accent
            ? 'bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]'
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
          <div
            className={cn(
              'mt-1 text-[11px] flex items-center gap-0.5',
              actionable
                ? 'text-[hsl(var(--app-primary))]'
                : 'text-subtle-app',
            )}
          >
            {sublabel}
            {actionable && <ArrowUpRight className="h-3 w-3" />}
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

function ExperienceRow({
  data,
  selected,
  onToggle,
  onOpen,
  isAlt,
}: {
  data: Experience;
  selected: boolean;
  onToggle: () => void;
  onOpen: () => void;
  isAlt: boolean;
}) {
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
      <td className="px-3 py-3 min-w-[280px]">
        <div className="text-[13px] text-app font-medium truncate max-w-[420px]">
          {data.title}
        </div>
        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
          {data.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center h-4 px-1.5 rounded text-[10.5px] text-muted-app bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))]"
            >
              {tag}
            </span>
          ))}
          {data.tags.length > 3 && (
            <span className="text-[10.5px] text-subtle-app">+{data.tags.length - 3}</span>
          )}
        </div>
      </td>
      <td className="px-3 py-3 text-[12.5px] text-muted-app">{data.domain}</td>
      <td className="px-3 py-3">
        <LifecycleBadge status={data.lifecycle} />
      </td>
      <td className="px-3 py-3">
        <ValidationBadge status={data.validation} />
      </td>
      <td className="px-3 py-3">
        <span className="font-mono-oc text-[12px] text-app">{data.version}</span>
      </td>
      <td className="px-3 py-3">
        <div className="flex items-center gap-1">
          <button className="font-mono-oc text-[12px] text-[hsl(var(--app-primary))] hover:text-[hsl(var(--app-primary-hover))]">
            {data.sourceTraces[0]}
          </button>
          {data.sourceTraces.length > 1 && (
            <span className="text-[10.5px] text-subtle-app">+{data.sourceTraces.length - 1}</span>
          )}
        </div>
      </td>
      <td className="px-3 py-3 text-[12px] text-muted-app font-mono-oc">
        {relativeTime(data.updatedAt)}
      </td>
      <td className="px-3 py-3">
        <div className="flex items-center gap-1.5">
          <div className="h-5 w-5 rounded-full bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] flex items-center justify-center text-[10px] font-semibold text-app">
            {data.updatedBy.name.slice(0, 1)}
          </div>
          <span className="text-[12px] text-muted-app truncate">
            {data.updatedBy.name}
          </span>
        </div>
      </td>
      <td
        className="px-3 py-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={onOpen}
            className="h-6 px-2 text-[11px] text-[hsl(var(--app-primary))] hover:text-[hsl(var(--app-primary-hover))] transition-colors"
          >
            查看
          </button>
          <button className="h-6 w-6 rounded hover:bg-panel-hover flex items-center justify-center text-subtle-app hover:text-app transition-colors">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}