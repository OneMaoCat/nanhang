import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Boxes,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Columns3,
  Download,
  Edit3,
  Filter,
  GitMerge,
  History,
  MoreHorizontal,
  Plus,
  Search,
  ShieldAlert,
  Tag,
  Tags,
  ToggleLeft,
  ToggleRight,
  Workflow,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SideDrawer } from '@/components/common/SideDrawer';
import {
  EVENT_TAG_STATUS_LABEL,
  EVENT_TAG_TYPE_LABEL,
  EVENT_TAGS,
  type EventTag,
  type EventTagScope,
  type EventTagStatus,
  type EventTagType,
} from '@/mocks/eventTags';

type TabKey = 'all' | EventTagType;
type ScopeFilter = 'all' | EventTagScope;
type StatusFilter = 'all' | EventTagStatus;

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: '全部标签' },
  { key: 'business_domain', label: '业务领域' },
  { key: 'task_event', label: '任务事件' },
  { key: 'governance_status', label: '治理状态' },
  { key: 'exception_issue', label: '异常问题' },
];

const TYPE_TONE: Record<EventTagType, string> = {
  business_domain:
    'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))]',
  task_event:
    'border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] text-[hsl(var(--app-success-soft-text))]',
  governance_status:
    'border-[hsl(var(--app-warning-soft-border))] bg-[hsl(var(--app-warning-soft-bg))] text-[hsl(var(--app-warning))]',
  exception_issue:
    'border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] text-[hsl(var(--app-danger-soft-text))]',
};

const STATUS_TONE: Record<EventTagStatus, string> = {
  active:
    'border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] text-[hsl(var(--app-success-soft-text))]',
  disabled:
    'border-[hsl(var(--app-neutral-soft-border))] bg-[hsl(var(--app-neutral-soft-bg))] text-muted-app',
  review:
    'border-[hsl(var(--app-warning-soft-border))] bg-[hsl(var(--app-warning-soft-bg))] text-[hsl(var(--app-warning))]',
};

const SCOPE_LABEL: Record<EventTagScope, string> = {
  Trace: 'Trace',
  Experience: 'Experience',
  Skill: 'Skill',
  DynamicChain: '动态业务链',
};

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

function createEmptyTag(): EventTag {
  const now = new Date().toISOString();
  return {
    id: `TAG-CUSTOM-${Math.floor(100 + Math.random() * 900)}`,
    name: '新建事件标签',
    type: 'task_event',
    status: 'review',
    scopes: ['Trace', 'Experience'],
    description: '用于标识待归类的资产治理事件，提交后由业务专家完善定义和适用范围。',
    owner: '李婉清',
    updatedAt: now,
    assetCount: 0,
    traceCount: 0,
    mergeSuggestions: [],
    relatedAssets: [],
    audits: [
      {
        at: now,
        actor: '李婉清',
        action: '创建标签',
        detail: '通过事件标签管理页面手动创建',
      },
    ],
  };
}

export default function EventTagManagement() {
  const [tags, setTags] = useState<EventTag[]>(EVENT_TAGS);
  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [batchNotice, setBatchNotice] = useState<string | null>(null);

  const tabCounts = useMemo(() => {
    const counts: Record<TabKey, number> = {
      all: tags.length,
      business_domain: 0,
      task_event: 0,
      governance_status: 0,
      exception_issue: 0,
    };
    tags.forEach((tag) => {
      counts[tag.type] += 1;
    });
    return counts;
  }, [tags]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tags.filter((tag) => {
      if (tab !== 'all' && tag.type !== tab) return false;
      if (scopeFilter !== 'all' && !tag.scopes.includes(scopeFilter)) return false;
      if (statusFilter !== 'all' && tag.status !== statusFilter) return false;
      if (q) {
        const haystack = [
          tag.id,
          tag.name,
          tag.description,
          tag.owner,
          EVENT_TAG_TYPE_LABEL[tag.type],
          EVENT_TAG_STATUS_LABEL[tag.status],
          ...tag.scopes,
          ...tag.mergeSuggestions,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [tags, tab, scopeFilter, statusFilter, search]);

  const selectedTag = tags.find((tag) => tag.id === detailId) ?? null;
  const allFilteredSelected =
    filtered.length > 0 && filtered.every((tag) => selectedIds.has(tag.id));
  const someFilteredSelected = filtered.some((tag) => selectedIds.has(tag.id));

  const enabledCount = tags.filter((tag) => tag.status === 'active').length;
  const reviewCount = tags.filter((tag) => tag.status === 'review').length;
  const linkedAssetCount = tags.reduce((sum, tag) => sum + tag.assetCount, 0);
  const linkedTraceCount = tags.reduce((sum, tag) => sum + tag.traceCount, 0);

  const openDetail = (id: string) => {
    setDetailId(id);
    setEditMode(false);
  };

  const closeDetail = () => {
    setDetailId(null);
    setEditMode(false);
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        filtered.forEach((tag) => next.delete(tag.id));
      } else {
        filtered.forEach((tag) => next.add(tag.id));
      }
      return next;
    });
  };

  const appendAudit = (
    tag: EventTag,
    action: string,
    detail: string,
  ): EventTag => ({
    ...tag,
    updatedAt: new Date().toISOString(),
    audits: [
      {
        at: new Date().toISOString(),
        actor: '李婉清',
        action,
        detail,
      },
      ...tag.audits,
    ],
  });

  const addTag = () => {
    const next = createEmptyTag();
    setTags((prev) => [next, ...prev]);
    setDetailId(next.id);
    setEditMode(true);
    setBatchNotice(null);
  };

  const updateTag = (id: string, patch: Partial<EventTag>, auditDetail: string) => {
    setTags((prev) =>
      prev.map((tag) =>
        tag.id === id ? appendAudit({ ...tag, ...patch }, '编辑标签', auditDetail) : tag,
      ),
    );
  };

  const toggleStatus = (id: string) => {
    setTags((prev) =>
      prev.map((tag) => {
        if (tag.id !== id) return tag;
        const nextStatus: EventTagStatus = tag.status === 'disabled' ? 'active' : 'disabled';
        return appendAudit(
          { ...tag, status: nextStatus },
          EVENT_TAG_STATUS_LABEL[nextStatus],
          `${tag.name} 已${nextStatus === 'disabled' ? '停用' : '启用'}`,
        );
      }),
    );
  };

  const batchDisable = () => {
    setTags((prev) =>
      prev.map((tag) =>
        selectedIds.has(tag.id)
          ? appendAudit({ ...tag, status: 'disabled' }, '批量停用', '通过批量操作停用标签')
          : tag,
      ),
    );
    setBatchNotice(`已停用 ${selectedIds.size} 个标签`);
    setSelectedIds(new Set());
  };

  const batchMerge = () => {
    setBatchNotice(`已生成 ${selectedIds.size} 个标签的合并建议，等待治理确认`);
  };

  const resetFilters = () => {
    setSearch('');
    setTab('all');
    setScopeFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-app bg-panel px-6 pb-0 pt-5">
        <div className="mb-2 flex items-center gap-1 text-[12px] text-subtle-app">
          <span>AI 资产管理</span>
          <span>/</span>
          <span className="text-muted-app">事件标签管理</span>
        </div>
        <div className="flex items-end justify-between gap-4 pb-4">
          <div>
            <h1 className="text-[20px] font-semibold leading-tight text-app">
              事件标签管理
            </h1>
            <p className="mt-1 text-[12px] text-muted-app">
              统一维护 Trace、Experience、Skill 等资产治理中的标签口径、适用范围和关联对象
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={addTag}
              className="flex h-8 items-center gap-1.5 rounded bg-[hsl(var(--app-primary))] px-3 text-[12px] font-medium text-white transition-colors hover:bg-[hsl(var(--app-primary-hover))]"
            >
              <Plus className="h-3.5 w-3.5" />
              新建标签
            </button>
            <button className="flex h-8 items-center gap-1.5 rounded border border-app bg-panel px-3 text-[12px] text-muted-app transition-colors hover:border-app-strong hover:text-app">
              <Download className="h-3.5 w-3.5" />
              导出
            </button>
            <button className="flex h-8 items-center gap-1.5 rounded border border-app bg-panel px-3 text-[12px] text-muted-app transition-colors hover:border-app-strong hover:text-app">
              批量操作
              <ChevronDown className="h-3 w-3" />
            </button>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-4 overflow-hidden rounded border border-app bg-panel-alt">
          <KpiCell
            icon={<Tags className="h-3.5 w-3.5" />}
            label="标签总数"
            value={tags.length.toLocaleString()}
            suffix="个"
          />
          <KpiCell
            icon={<CheckCircle2 className="h-3.5 w-3.5" />}
            label="启用标签"
            value={enabledCount.toString()}
            suffix="个"
            accent
          />
          <KpiCell
            icon={<Boxes className="h-3.5 w-3.5" />}
            label="关联资产"
            value={linkedAssetCount.toLocaleString()}
            suffix="条"
            sublabel={`${linkedTraceCount.toLocaleString()} 条 Trace`}
          />
          <KpiCell
            icon={<ShieldAlert className="h-3.5 w-3.5" />}
            label="待治理标签"
            value={reviewCount.toString()}
            suffix="个"
            sublabel="含近义标签建议"
            warn
          />
        </div>

        <div className="flex items-center gap-0">
          {TABS.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={cn(
                  'relative px-4 py-2.5 text-[13px] transition-colors',
                  active ? 'font-medium text-app' : 'text-muted-app hover:text-app',
                )}
              >
                {item.label}
                <span className="ml-1.5 font-mono-oc text-[11px] text-subtle-app">
                  ({tabCounts[item.key].toLocaleString()})
                </span>
                {active && (
                  <span
                    className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full"
                    style={{ background: 'hsl(var(--app-nav-indicator))' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-app bg-panel-alt px-6 py-3">
        <div className="flex h-8 w-[280px] items-center gap-2 rounded border border-app bg-panel px-2.5 transition-colors focus-within:border-[hsl(var(--app-primary))]">
          <Search className="h-3.5 w-3.5 text-subtle-app" />
          <input
            className="flex-1 bg-transparent text-[12px] text-app outline-none placeholder:text-subtle-app"
            placeholder="搜索标签 / ID / 负责人 / 近义词"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search && (
            <X
              className="h-3 w-3 cursor-pointer text-subtle-app hover:text-app"
              onClick={() => setSearch('')}
            />
          )}
        </div>

        <SelectFilter
          label="适用对象"
          icon={<Workflow className="h-3.5 w-3.5" />}
          value={scopeFilter}
          options={[
            { value: 'all', label: '全部对象' },
            { value: 'Trace', label: 'Trace' },
            { value: 'Experience', label: 'Experience' },
            { value: 'Skill', label: 'Skill' },
            { value: 'DynamicChain', label: '动态业务链' },
          ]}
          onChange={(value) => setScopeFilter(value as ScopeFilter)}
        />
        <SelectFilter
          label="状态"
          icon={<Filter className="h-3.5 w-3.5" />}
          value={statusFilter}
          options={[
            { value: 'all', label: '全部状态' },
            { value: 'active', label: '启用' },
            { value: 'review', label: '待治理' },
            { value: 'disabled', label: '停用' },
          ]}
          onChange={(value) => setStatusFilter(value as StatusFilter)}
        />
        <button className="flex h-8 items-center gap-1.5 rounded border border-app bg-panel px-2.5 text-[12px] text-muted-app transition-colors hover:border-app-strong hover:text-app">
          <Calendar className="h-3.5 w-3.5" />
          最近 30 天
          <ChevronDown className="h-3 w-3" />
        </button>
        <div className="flex-1" />
        {batchNotice && (
          <span className="rounded border border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] px-2 py-1 text-[11px] text-[hsl(var(--app-success-soft-text))]">
            {batchNotice}
          </span>
        )}
        <button
          onClick={resetFilters}
          className="h-8 rounded px-3 text-[12px] text-muted-app transition-colors hover:text-app"
        >
          重置
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-auto bg-panel">
        <table className="w-full border-collapse text-[12.5px]">
          <thead className="sticky top-0 z-10 bg-panel-alt">
            <tr className="border-b border-app">
              <th className="w-10 px-3 py-2.5 text-left">
                <input
                  type="checkbox"
                  checked={allFilteredSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someFilteredSelected && !allFilteredSelected;
                  }}
                  onChange={toggleAll}
                  className="cursor-pointer accent-[hsl(var(--app-primary))]"
                />
              </th>
              <Th width="140px">标签名称</Th>
              <Th width="120px">标签类型</Th>
              <Th>定义说明</Th>
              <Th width="170px">适用对象</Th>
              <Th width="110px" sortable>
                关联资产
              </Th>
              <Th width="100px" sortable>
                Trace
              </Th>
              <Th width="90px">状态</Th>
              <Th width="90px">负责人</Th>
              <Th width="120px" sortable>
                最近更新
              </Th>
              <Th width="70px" className="text-right pr-4">
                <Columns3 className="ml-auto h-3.5 w-3.5 cursor-pointer text-subtle-app hover:text-app" />
              </Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((tag, index) => (
              <EventTagRow
                key={tag.id}
                tag={tag}
                selected={selectedIds.has(tag.id)}
                isAlt={index % 2 === 1}
                onToggle={() => toggleRow(tag.id)}
                onOpen={() => openDetail(tag.id)}
                onToggleStatus={() => toggleStatus(tag.id)}
              />
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={11} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-app bg-panel-alt">
                      <Search className="h-5 w-5 text-subtle-app" />
                    </div>
                    <p className="text-[13px] text-muted-app">未匹配到符合条件的标签</p>
                    <button
                      onClick={resetFilters}
                      className="mt-1 h-7 rounded border border-app bg-panel px-3 text-[11px] text-muted-app transition-colors hover:border-app-strong hover:text-app"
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

      {selectedIds.size > 0 && (
        <div className="flex items-center gap-3 border-t border-app bg-[hsl(var(--app-primary-soft-bg))] px-6 py-2.5">
          <span className="text-[12px] text-app">
            已选 <span className="font-mono-oc font-semibold">{selectedIds.size}</span> 项
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={batchMerge}
              className="flex h-7 items-center gap-1 rounded border border-app bg-panel px-2.5 text-[11px] text-muted-app transition-colors hover:text-app"
            >
              <GitMerge className="h-3.5 w-3.5" />
              批量合并
            </button>
            <button
              onClick={batchDisable}
              className="h-7 rounded border border-app bg-panel px-2.5 text-[11px] text-muted-app transition-colors hover:text-app"
            >
              批量停用
            </button>
            <button className="h-7 rounded border border-app bg-panel px-2.5 text-[11px] text-muted-app transition-colors hover:text-app">
              批量导出
            </button>
          </div>
          <div className="ml-2 text-[11px] text-subtle-app">
            · 合并仅生成治理建议，不自动改写历史资产
          </div>
          <button
            onClick={() => setSelectedIds(new Set())}
            className="ml-auto text-[11px] text-subtle-app transition-colors hover:text-app"
          >
            取消选中
          </button>
        </div>
      )}

      <div className="flex items-center gap-4 border-t border-app bg-panel px-6 py-3 text-[12px] text-muted-app">
        <span>
          共 <span className="font-mono-oc font-medium text-app">{filtered.length.toLocaleString()}</span> 个标签
        </span>
        <span>
          当前展示 <span className="font-mono-oc text-app">{tab === 'all' ? '全部' : EVENT_TAG_TYPE_LABEL[tab]}</span>
        </span>
        <div className="flex-1" />
        <span className="text-subtle-app">第一期为前端 mock，真实合并与同步后续接入治理接口</span>
      </div>

      <TagDetailDrawer
        tag={selectedTag}
        open={Boolean(selectedTag)}
        editMode={editMode}
        onClose={closeDetail}
        onEdit={() => setEditMode(true)}
        onSave={(patch) => {
          if (!selectedTag) return;
          updateTag(selectedTag.id, patch, '通过详情抽屉更新标签定义');
          setEditMode(false);
        }}
        onToggleStatus={() => {
          if (selectedTag) toggleStatus(selectedTag.id);
        }}
      />
    </div>
  );
}

function EventTagRow({
  tag,
  selected,
  isAlt,
  onToggle,
  onOpen,
  onToggleStatus,
}: {
  tag: EventTag;
  selected: boolean;
  isAlt: boolean;
  onToggle: () => void;
  onOpen: () => void;
  onToggleStatus: () => void;
}) {
  return (
    <tr
      className={cn(
        'group border-b border-app transition-colors hover:bg-panel-hover',
        isAlt && 'bg-panel-alt/40',
        selected && 'bg-[hsl(var(--app-primary-soft-bg))]',
      )}
    >
      <td className="px-3 py-3">
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          onClick={(event) => event.stopPropagation()}
          className="cursor-pointer accent-[hsl(var(--app-primary))]"
        />
      </td>
      <td className="px-3 py-3">
        <button onClick={onOpen} className="text-left">
          <div className="flex items-center gap-2">
            <span className="font-medium text-app">{tag.name}</span>
            {tag.mergeSuggestions.length > 0 && (
              <span className="rounded border border-[hsl(var(--app-warning-soft-border))] bg-[hsl(var(--app-warning-soft-bg))] px-1.5 py-0.5 text-[10.5px] text-[hsl(var(--app-warning))]">
                建议合并
              </span>
            )}
          </div>
          <div className="mt-1 font-mono-oc text-[11px] text-subtle-app">{tag.id}</div>
        </button>
      </td>
      <td className="px-3 py-3">
        <Badge className={TYPE_TONE[tag.type]}>{EVENT_TAG_TYPE_LABEL[tag.type]}</Badge>
      </td>
      <td className="max-w-[360px] px-3 py-3">
        <p className="line-clamp-2 text-[12px] leading-relaxed text-muted-app">
          {tag.description}
        </p>
      </td>
      <td className="px-3 py-3">
        <ScopePills scopes={tag.scopes} />
      </td>
      <td className="px-3 py-3">
        <span className="font-mono-oc text-[13px] font-medium text-app">
          {tag.assetCount.toLocaleString()}
        </span>
      </td>
      <td className="px-3 py-3">
        <span className="font-mono-oc text-[13px] text-muted-app">
          {tag.traceCount.toLocaleString()}
        </span>
      </td>
      <td className="px-3 py-3">
        <Badge className={STATUS_TONE[tag.status]}>{EVENT_TAG_STATUS_LABEL[tag.status]}</Badge>
      </td>
      <td className="px-3 py-3 text-muted-app">{tag.owner}</td>
      <td className="px-3 py-3 text-muted-app">{relativeTime(tag.updatedAt)}</td>
      <td className="px-3 py-3 text-right">
        <div className="flex items-center justify-end gap-1 opacity-75 group-hover:opacity-100">
          <button
            onClick={onToggleStatus}
            className="flex h-7 w-7 items-center justify-center rounded text-subtle-app transition-colors hover:bg-panel hover:text-app"
            aria-label={tag.status === 'disabled' ? '启用标签' : '停用标签'}
          >
            {tag.status === 'disabled' ? (
              <ToggleLeft className="h-4 w-4" />
            ) : (
              <ToggleRight className="h-4 w-4" />
            )}
          </button>
          <button
            onClick={onOpen}
            className="flex h-7 w-7 items-center justify-center rounded text-subtle-app transition-colors hover:bg-panel hover:text-app"
            aria-label="查看标签详情"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function TagDetailDrawer({
  tag,
  open,
  editMode,
  onClose,
  onEdit,
  onSave,
  onToggleStatus,
}: {
  tag: EventTag | null;
  open: boolean;
  editMode: boolean;
  onClose: () => void;
  onEdit: () => void;
  onSave: (patch: Partial<EventTag>) => void;
  onToggleStatus: () => void;
}) {
  const [draftName, setDraftName] = useState('');
  const [draftDescription, setDraftDescription] = useState('');
  const [draftOwner, setDraftOwner] = useState('');

  useEffect(() => {
    if (!tag) return;
    setDraftName(tag.name);
    setDraftDescription(tag.description);
    setDraftOwner(tag.owner);
  }, [tag]);

  if (!tag) return null;

  return (
    <SideDrawer open={open} onClose={onClose} width={760}>
      <div className="flex items-start justify-between gap-4 border-b border-app px-5 py-4">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <Badge className={TYPE_TONE[tag.type]}>{EVENT_TAG_TYPE_LABEL[tag.type]}</Badge>
            <Badge className={STATUS_TONE[tag.status]}>{EVENT_TAG_STATUS_LABEL[tag.status]}</Badge>
          </div>
          <h2 className="truncate text-[18px] font-semibold text-app">{tag.name}</h2>
          <div className="mt-1 font-mono-oc text-[11px] text-subtle-app">{tag.id}</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleStatus}
            className="flex h-8 items-center gap-1.5 rounded border border-app bg-panel px-3 text-[12px] text-muted-app transition-colors hover:border-app-strong hover:text-app"
          >
            {tag.status === 'disabled' ? (
              <ToggleLeft className="h-3.5 w-3.5" />
            ) : (
              <ToggleRight className="h-3.5 w-3.5" />
            )}
            {tag.status === 'disabled' ? '启用' : '停用'}
          </button>
          <button
            onClick={editMode ? () => onSave({ name: draftName, description: draftDescription, owner: draftOwner }) : onEdit}
            className="flex h-8 items-center gap-1.5 rounded bg-[hsl(var(--app-primary))] px-3 text-[12px] font-medium text-white transition-colors hover:bg-[hsl(var(--app-primary-hover))]"
          >
            <Edit3 className="h-3.5 w-3.5" />
            {editMode ? '保存' : '编辑'}
          </button>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded text-subtle-app transition-colors hover:bg-panel-hover hover:text-app"
            aria-label="关闭"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <section className="border-b border-app px-5 py-4">
          <div className="grid grid-cols-3 gap-3">
            <MetricBlock label="关联资产" value={tag.assetCount.toLocaleString()} />
            <MetricBlock label="关联 Trace" value={tag.traceCount.toLocaleString()} />
            <MetricBlock label="近义标签" value={tag.mergeSuggestions.length.toString()} />
          </div>
        </section>

        <section className="space-y-4 border-b border-app px-5 py-4">
          <SectionTitle icon={<Tag className="h-4 w-4" />} title="基础信息" />
          {editMode ? (
            <div className="grid gap-3">
              <label className="grid gap-1.5 text-[12px] text-muted-app">
                标签名称
                <input
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                  className="h-9 rounded border border-app bg-panel-alt px-3 text-[12px] text-app outline-none focus:border-[hsl(var(--app-primary))]"
                />
              </label>
              <label className="grid gap-1.5 text-[12px] text-muted-app">
                定义说明
                <textarea
                  value={draftDescription}
                  onChange={(event) => setDraftDescription(event.target.value)}
                  className="min-h-[92px] resize-none rounded border border-app bg-panel-alt px-3 py-2 text-[12px] leading-relaxed text-app outline-none focus:border-[hsl(var(--app-primary))]"
                />
              </label>
              <label className="grid gap-1.5 text-[12px] text-muted-app">
                负责人
                <input
                  value={draftOwner}
                  onChange={(event) => setDraftOwner(event.target.value)}
                  className="h-9 rounded border border-app bg-panel-alt px-3 text-[12px] text-app outline-none focus:border-[hsl(var(--app-primary))]"
                />
              </label>
            </div>
          ) : (
            <div className="space-y-3 text-[12px]">
              <p className="leading-relaxed text-muted-app">{tag.description}</p>
              <div className="grid grid-cols-2 gap-3">
                <InfoLine label="负责人" value={tag.owner} />
                <InfoLine label="最近更新" value={relativeTime(tag.updatedAt)} />
              </div>
            </div>
          )}
          <div>
            <div className="mb-2 text-[11px] text-subtle-app">适用对象</div>
            <ScopePills scopes={tag.scopes} />
          </div>
          {tag.mergeSuggestions.length > 0 && (
            <div className="rounded border border-[hsl(var(--app-warning-soft-border))] bg-[hsl(var(--app-warning-soft-bg))] px-3 py-2">
              <div className="text-[11px] text-[hsl(var(--app-warning))]">近义标签建议</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {tag.mergeSuggestions.map((suggestion) => (
                  <span
                    key={suggestion}
                    className="rounded border border-[hsl(var(--app-warning-soft-border))] bg-panel px-2 py-1 text-[11px] text-muted-app"
                  >
                    {suggestion}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="space-y-4 border-b border-app px-5 py-4">
          <SectionTitle icon={<Boxes className="h-4 w-4" />} title="关联明细" />
          <div className="divide-y divide-app rounded border border-app">
            {tag.relatedAssets.length > 0 ? (
              tag.relatedAssets.map((asset) => (
                <div key={asset.id} className="flex items-center gap-3 px-3 py-2.5">
                  <span className="rounded border border-app bg-panel-alt px-2 py-1 font-mono-oc text-[11px] text-subtle-app">
                    {asset.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-medium text-app">{asset.name}</div>
                    <div className="mt-0.5 text-[11px] text-subtle-app">
                      {asset.type} · {asset.status}
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-subtle-app" />
                </div>
              ))
            ) : (
              <div className="px-3 py-6 text-center text-[12px] text-subtle-app">
                暂无关联资产，标签启用后可在资产页批量绑定
              </div>
            )}
          </div>
        </section>

        <section className="space-y-4 px-5 py-4">
          <SectionTitle icon={<History className="h-4 w-4" />} title="治理记录" />
          <div className="space-y-3">
            {tag.audits.map((audit, index) => (
              <div key={`${audit.at}-${audit.action}-${index}`} className="flex gap-3">
                <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded border border-app bg-panel-alt">
                  <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--app-primary))]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-medium text-app">{audit.action}</span>
                    <span className="text-[11px] text-subtle-app">{relativeTime(audit.at)}</span>
                  </div>
                  <div className="mt-0.5 text-[12px] leading-relaxed text-muted-app">
                    {audit.actor} · {audit.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </SideDrawer>
  );
}

function SelectFilter({
  label,
  icon,
  value,
  options,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const selected = options.find((option) => option.value === value);
  return (
    <label className="flex h-8 items-center gap-1.5 rounded border border-app bg-panel px-2.5 text-[12px] text-muted-app transition-colors hover:border-app-strong hover:text-app">
      {icon}
      <span>{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="cursor-pointer bg-transparent text-app outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="sr-only">{selected?.label}</span>
    </label>
  );
}

function KpiCell({
  icon,
  label,
  value,
  suffix,
  sublabel,
  accent,
  warn,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  suffix?: string;
  sublabel?: string;
  accent?: boolean;
  warn?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 border-r border-app bg-panel px-4 py-3 last:border-r-0">
      <div
        className={cn(
          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded border',
          accent &&
            'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))]',
          warn &&
            'border-[hsl(var(--app-warning-soft-border))] bg-[hsl(var(--app-warning-soft-bg))] text-[hsl(var(--app-warning))]',
          !accent &&
            !warn &&
            'border-[hsl(var(--app-neutral-soft-border))] bg-[hsl(var(--app-neutral-soft-bg))] text-muted-app',
        )}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11.5px] text-subtle-app">{label}</div>
        <div className="mt-0.5 flex items-baseline gap-1.5">
          <span className="font-mono-oc text-[20px] font-semibold leading-none text-app">
            {value}
          </span>
          {suffix && <span className="text-[11px] text-subtle-app">{suffix}</span>}
        </div>
        {sublabel && <div className="mt-1 text-[11px] text-subtle-app">{sublabel}</div>}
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
      style={{ width }}
      className={cn(
        'px-3 py-2.5 text-left text-[11px] font-medium text-subtle-app',
        className,
      )}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        {sortable && <ChevronDown className="h-3 w-3" />}
      </span>
    </th>
  );
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center rounded border px-1.5 text-[11px] font-medium',
        className,
      )}
    >
      {children}
    </span>
  );
}

function ScopePills({ scopes }: { scopes: EventTagScope[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {scopes.map((scope) => (
        <span
          key={scope}
          className="rounded border border-app bg-panel-alt px-1.5 py-0.5 text-[11px] text-muted-app"
        >
          {SCOPE_LABEL[scope]}
        </span>
      ))}
    </div>
  );
}

function MetricBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-app bg-panel-alt px-3 py-2">
      <div className="text-[11px] text-subtle-app">{label}</div>
      <div className="mt-1 font-mono-oc text-[18px] font-semibold text-app">{value}</div>
    </div>
  );
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 text-[13px] font-semibold text-app">
      <span className="flex h-6 w-6 items-center justify-center rounded border border-app bg-panel-alt text-muted-app">
        {icon}
      </span>
      {title}
    </div>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-app bg-panel-alt px-3 py-2">
      <div className="text-[11px] text-subtle-app">{label}</div>
      <div className="mt-1 text-[12px] text-app">{value}</div>
    </div>
  );
}
