import { useMemo, useState, useEffect } from 'react';
import {
  X,
  Copy,
  ExternalLink,
  GitBranch,
  GitCompare,
  MoreHorizontal,
  ArrowRight,
  FileEdit,
  CheckCircle2,
  XCircle,
  Archive,
  RefreshCw,
  Shield,
  Clock,
  User,
  History,
  Info,
  ChevronRight,
  Pencil,
  Send,
  Save,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SideDrawer } from '@/components/common/SideDrawer';
import {
  LifecycleBadge,
  ValidationBadge,
} from '@/components/common/StatusBadge';
import {
  buildSkillDetail,
  type SkillDetail,
  type SkillAudit,
} from '@/mocks/skills';

type DetailTab = 'overview' | 'definition' | 'version' | 'audit';

const TABS: { key: DetailTab; label: string }[] = [
  { key: 'overview', label: '概览' },
  { key: 'definition', label: '定义' },
  { key: 'version', label: '版本' },
  { key: 'audit', label: '审计' },
];

function formatTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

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

/* ============ 修订模式相关类型 ============ */
// Skill 可修订字段：name / description / markdownBody + 概览中的 summary/tags/domain
interface RevisionDraft {
  name: string;
  description: string;
  summary: string;
  markdownBody: string;
  tags: string[];
  domain: string;
}

interface FieldDiff {
  key: keyof RevisionDraft;
  label: string;
  before: string;
  after: string;
}

function toDraft(d: SkillDetail): RevisionDraft {
  return {
    name: d.name,
    description: d.description,
    summary: d.summary,
    markdownBody: d.markdownBody,
    tags: [...d.tags],
    domain: d.domain,
  };
}

function computeDiffs(
  origin: RevisionDraft,
  draft: RevisionDraft,
): FieldDiff[] {
  const diffs: FieldDiff[] = [];
  const push = (
    key: keyof RevisionDraft,
    label: string,
    before: string,
    after: string,
  ) => {
    if (before !== after) diffs.push({ key, label, before, after });
  };
  push('name', '名称', origin.name, draft.name);
  push('description', '描述', origin.description, draft.description);
  push('summary', '摘要', origin.summary, draft.summary);
  push('markdownBody', '正文', origin.markdownBody, draft.markdownBody);
  push('tags', '标签', origin.tags.join('、'), draft.tags.join('、'));
  push('domain', '领域', origin.domain, draft.domain);
  return diffs;
}

interface SkillDetailDrawerProps {
  skillId: string | null;
  open: boolean;
  onClose: () => void;
}

export default function SkillDetailDrawer({
  skillId,
  open,
  onClose,
}: SkillDetailDrawerProps) {
  const [tab, setTab] = useState<DetailTab>('overview');
  const [asAdmin, setAsAdmin] = useState<boolean>(false);

  const detail: SkillDetail | null = useMemo(
    () => (skillId ? buildSkillDetail(skillId) : null),
    [skillId],
  );

  // 修订模式状态
  const [revising, setRevising] = useState(false);
  const [draft, setDraft] = useState<RevisionDraft | null>(null);
  const [showDiff, setShowDiff] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState(false);

  // 切换资产时重置
  useEffect(() => {
    setRevising(false);
    setDraft(null);
    setShowDiff(false);
    setReason('');
    setReasonError(false);
    setTab('overview');
  }, [skillId]);

  const enterRevision = () => {
    if (!detail) return;
    setDraft(toDraft(detail));
    setRevising(true);
    setTab('overview');
  };

  const cancelRevision = () => {
    setRevising(false);
    setDraft(null);
    setShowDiff(false);
    setReason('');
    setReasonError(false);
  };

  const originDraft = detail ? toDraft(detail) : null;
  const diffs =
    originDraft && draft ? computeDiffs(originDraft, draft) : [];
  const changedKeys = new Set(diffs.map((d) => d.key));

  return (
    <SideDrawer open={open} onClose={onClose} width={720}>
      {detail && originDraft ? (
        <DrawerContent
          detail={detail}
          tab={tab}
          onTabChange={setTab}
          asAdmin={asAdmin}
          onAdminToggle={() => setAsAdmin((v) => !v)}
          onClose={onClose}
          revising={revising}
          draft={draft}
          onDraftChange={setDraft}
          onEnterRevision={enterRevision}
          onCancelRevision={cancelRevision}
          diffs={diffs}
          changedKeys={changedKeys}
          showDiff={showDiff}
          onShowDiff={() => setShowDiff(true)}
          onHideDiff={() => setShowDiff(false)}
          reason={reason}
          onReasonChange={(v) => {
            setReason(v);
            if (v.trim()) setReasonError(false);
          }}
          reasonError={reasonError}
          onSubmit={() => {
            if (!reason.trim()) {
              setReasonError(true);
              return;
            }
            setShowDiff(false);
            setRevising(false);
            setDraft(null);
            setReason('');
          }}
        />
      ) : (
        <EmptyState onClose={onClose} />
      )}
    </SideDrawer>
  );
}

function EmptyState({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-col h-full">
      <div className="h-14 border-b border-app flex items-center justify-between px-4">
        <span className="text-[13px] text-muted-app">详情</span>
        <button
          onClick={onClose}
          className="h-7 w-7 rounded hover:bg-panel-hover flex items-center justify-center text-muted-app hover:text-app"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="flex-1 flex items-center justify-center text-[12.5px] text-muted-app">
        未选中 Skill
      </div>
    </div>
  );
}

/* ============ Drawer 主体 ============ */
interface DrawerContentProps {
  detail: SkillDetail;
  tab: DetailTab;
  onTabChange: (t: DetailTab) => void;
  asAdmin: boolean;
  onAdminToggle: () => void;
  onClose: () => void;
  revising: boolean;
  draft: RevisionDraft | null;
  onDraftChange: (d: RevisionDraft) => void;
  onEnterRevision: () => void;
  onCancelRevision: () => void;
  diffs: FieldDiff[];
  changedKeys: Set<keyof RevisionDraft>;
  showDiff: boolean;
  onShowDiff: () => void;
  onHideDiff: () => void;
  reason: string;
  onReasonChange: (v: string) => void;
  reasonError: boolean;
  onSubmit: () => void;
}

function DrawerContent(props: DrawerContentProps) {
  const {
    detail,
    tab,
    onTabChange,
    asAdmin,
    onAdminToggle,
    onClose,
    revising,
    draft,
    onDraftChange,
    onEnterRevision,
    onCancelRevision,
    diffs,
    changedKeys,
    showDiff,
    onShowDiff,
    onHideDiff,
    reason,
    onReasonChange,
    reasonError,
    onSubmit,
  } = props;

  return (
    <div className="flex flex-col h-full relative">
      {/* 抽屉头 */}
      <header className="border-b border-app px-5 pt-4 pb-3 bg-panel">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-[11.5px] text-subtle-app mb-1.5">
              <span>AI 资产管理</span>
              <span>/</span>
              <span>Skill</span>
              <span>/</span>
              <span className="font-mono-oc text-[hsl(var(--app-primary))]">
                {detail.id}
              </span>
              <button
                title="复制 ID"
                className="h-5 w-5 rounded hover:bg-panel-hover flex items-center justify-center text-subtle-app hover:text-app"
              >
                <Copy className="h-3 w-3" />
              </button>
            </div>
            <h2 className="text-[16px] font-semibold text-app leading-snug pr-4">
              {revising && draft ? draft.name : detail.name}
            </h2>
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <LifecycleBadge status={detail.lifecycle} />
              <ValidationBadge status={detail.validation} />
              <span className="inline-flex items-center gap-1 h-5 px-1.5 rounded text-[11px] text-muted-app bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))]">
                <GitBranch className="h-3 w-3" />
                <span className="font-mono-oc">{detail.version}</span>
              </span>
              {revising && (
                <span className="inline-flex items-center gap-1 h-5 px-1.5 rounded text-[11px] bg-[hsl(var(--app-warning-soft-bg))] border border-[hsl(var(--app-warning-soft-border))] text-[hsl(var(--app-warning))]">
                  <Pencil className="h-3 w-3" />
                  修订中
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              title="在新页面打开"
              className="h-7 w-7 rounded hover:bg-panel-hover flex items-center justify-center text-muted-app hover:text-app"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
            <button
              title="更多"
              className="h-7 w-7 rounded hover:bg-panel-hover flex items-center justify-center text-muted-app hover:text-app"
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
            <button
              title="关闭"
              onClick={onClose}
              className="h-7 w-7 rounded hover:bg-panel-hover flex items-center justify-center text-muted-app hover:text-app"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 元信息条 */}
        <div className="mt-3 grid grid-cols-4 gap-3 text-[11.5px]">
          <MetaCell label="领域" value={detail.domain} />
          <MetaCell
            label="调用量"
            value={detail.callCount.toLocaleString()}
            mono
            suffix={
              <span className="text-subtle-app font-mono-oc">
                · 采纳 {(detail.adoptRate * 100).toFixed(0)}%
              </span>
            }
          />
          <MetaCell
            label="更新时间"
            value={relativeTime(detail.updatedAt)}
            title={formatTime(detail.updatedAt)}
            mono
          />
          <MetaCell
            label="更新人"
            value={detail.updatedBy.name}
            suffix={
              <span className="text-subtle-app font-mono-oc">
                · {detail.updatedBy.role}
              </span>
            }
          />
        </div>
      </header>

      {/* 修订模式提示条 */}
      {revising && (
        <RevisionBanner
          baseVersion={detail.version}
          changedCount={diffs.length}
        />
      )}

      {/* Tab 条 */}
      <nav className="border-b border-app bg-panel px-3">
        <div className="flex items-center">
          {TABS.map((t) => {
            const active = t.key === tab;
            // 概览 含 description/summary/tags/domain，定义 含 name/description/markdownBody
            const tabHasChange =
              revising &&
              ((t.key === 'overview' &&
                (changedKeys.has('description') ||
                  changedKeys.has('summary') ||
                  changedKeys.has('tags') ||
                  changedKeys.has('domain'))) ||
                (t.key === 'definition' &&
                  (changedKeys.has('name') ||
                    changedKeys.has('description') ||
                    changedKeys.has('markdownBody'))));
            return (
              <button
                key={t.key}
                onClick={() => onTabChange(t.key)}
                className={cn(
                  'relative px-3 py-2.5 text-[12.5px] transition-colors',
                  active
                    ? 'text-app font-medium'
                    : 'text-muted-app hover:text-app',
                )}
              >
                <span className="relative">
                  {t.label}
                  {tabHasChange && (
                    <span className="absolute -top-0.5 -right-2 h-1.5 w-1.5 rounded-full bg-[hsl(var(--app-warning))]" />
                  )}
                </span>
                {active && (
                  <span
                    className="absolute left-2 right-2 bottom-0 h-0.5 rounded-full"
                    style={{ background: 'hsl(var(--app-nav-indicator))' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 内容 */}
      <div className="flex-1 min-h-0 overflow-auto bg-app">
        {tab === 'overview' && (
          <OverviewTab
            detail={detail}
            revising={revising}
            draft={draft}
            onDraftChange={onDraftChange}
            changedKeys={changedKeys}
          />
        )}
        {tab === 'definition' && (
          <DefinitionTab
            detail={detail}
            revising={revising}
            draft={draft}
            onDraftChange={onDraftChange}
            changedKeys={changedKeys}
          />
        )}
        {tab === 'version' && <VersionTab detail={detail} />}
        {tab === 'audit' && <AuditTab audits={detail.audits} />}
      </div>

      {/* 底部操作条 */}
      <footer className="border-t border-app bg-panel px-5 py-3 flex items-center gap-2">
        <button
          onClick={onAdminToggle}
          title="切换 admin 身份（仅演示）"
          className={cn(
            'flex items-center gap-1.5 h-8 px-2.5 rounded border text-[11.5px] transition-colors',
            asAdmin
              ? 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))]'
              : 'border-app bg-panel text-muted-app hover:text-app hover:border-app-strong',
          )}
        >
          <Shield className="h-3.5 w-3.5" />
          <span>{asAdmin ? 'Admin 模式' : '普通视图'}</span>
        </button>

        <div className="flex-1" />

        {!revising && (
          <>
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
              <History className="h-3.5 w-3.5" />
              审计记录
            </button>

            {asAdmin && <AdminStatusActions detail={detail} />}

            <button
              onClick={onEnterRevision}
              className="flex items-center gap-1.5 h-8 px-3 rounded bg-[hsl(var(--app-primary))] text-[12px] font-medium text-white hover:bg-[hsl(var(--app-primary-hover))] transition-colors"
            >
              <FileEdit className="h-3.5 w-3.5" />
              进入修订模式
            </button>
          </>
        )}

        {revising && (
          <>
            <button
              onClick={onCancelRevision}
              className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors"
            >
              取消修订
            </button>
            <button
              disabled={diffs.length === 0}
              className={cn(
                'flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] transition-colors',
                diffs.length === 0
                  ? 'text-subtle-app cursor-not-allowed opacity-60'
                  : 'text-muted-app hover:text-app hover:border-app-strong',
              )}
            >
              <Save className="h-3.5 w-3.5" />
              保存草稿
            </button>
            <button
              onClick={onShowDiff}
              disabled={diffs.length === 0}
              className={cn(
                'flex items-center gap-1.5 h-8 px-3 rounded text-[12px] font-medium text-white transition-colors',
                diffs.length === 0
                  ? 'bg-[hsl(var(--app-primary))] opacity-50 cursor-not-allowed'
                  : 'bg-[hsl(var(--app-primary))] hover:bg-[hsl(var(--app-primary-hover))]',
              )}
            >
              <Send className="h-3.5 w-3.5" />
              发起修订
              {diffs.length > 0 && (
                <span className="ml-0.5 inline-flex items-center justify-center h-4 min-w-4 px-1 rounded bg-white/20 text-[10px] font-mono-oc">
                  {diffs.length}
                </span>
              )}
            </button>
          </>
        )}
      </footer>

      {/* 修订差异确认面板 */}
      {showDiff && draft && (
        <RevisionDiffPanel
          baseVersion={detail.version}
          diffs={diffs}
          reason={reason}
          onReasonChange={onReasonChange}
          reasonError={reasonError}
          onCancel={onHideDiff}
          onSubmit={onSubmit}
        />
      )}
    </div>
  );
}

/* ============ 修订模式提示条 ============ */
function RevisionBanner({
  baseVersion,
  changedCount,
}: {
  baseVersion: string;
  changedCount: number;
}) {
  return (
    <div className="border-b border-[hsl(var(--app-warning-soft-border))] bg-[hsl(var(--app-warning-soft-bg))] px-5 py-2 flex items-center gap-2.5">
      <div className="h-6 w-6 rounded bg-[hsl(var(--app-warning-soft-bg))] border border-[hsl(var(--app-warning-soft-border))] flex items-center justify-center shrink-0">
        <Pencil className="h-3.5 w-3.5 text-[hsl(var(--app-warning))]" />
      </div>
      <div className="flex-1 min-w-0 text-[12px] leading-relaxed">
        <span className="font-medium text-app">当前为修订模式</span>
        <span className="mx-1.5 text-subtle-app">·</span>
        <span className="text-muted-app">
          基于版本{' '}
          <span className="font-mono-oc text-app">{baseVersion}</span>{' '}
          修订
        </span>
        <span className="mx-1.5 text-subtle-app">·</span>
        <span className="text-muted-app">
          已修改字段{' '}
          <span
            className={cn(
              'font-mono-oc font-medium',
              changedCount > 0
                ? 'text-[hsl(var(--app-warning))]'
                : 'text-app',
            )}
          >
            {changedCount}
          </span>{' '}
          项
        </span>
      </div>
      <div className="flex items-center gap-1 text-[11px] text-subtle-app shrink-0">
        <Sparkles className="h-3 w-3" />
        <span>改动会在 Tab 上以红点提示</span>
      </div>
    </div>
  );
}

function MetaCell({
  label,
  value,
  suffix,
  mono,
  title,
}: {
  label: string;
  value: string;
  suffix?: React.ReactNode;
  mono?: boolean;
  title?: string;
}) {
  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="text-subtle-app">{label}</span>
      <span
        title={title}
        className={cn(
          'text-app truncate',
          mono && 'font-mono-oc',
          'flex items-baseline gap-1',
        )}
      >
        <span className="truncate">{value}</span>
        {suffix}
      </span>
    </div>
  );
}

function AdminStatusActions({ detail }: { detail: SkillDetail }) {
  return (
    <>
      {detail.validation !== 'verified' && (
        <button className="flex items-center gap-1.5 h-8 px-2.5 rounded border border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] text-[11.5px] text-[hsl(var(--app-success))] hover:border-[hsl(var(--app-success))] transition-colors">
          <CheckCircle2 className="h-3.5 w-3.5" />
          通过
        </button>
      )}
      {detail.validation !== 'rejected' && (
        <button className="flex items-center gap-1.5 h-8 px-2.5 rounded border border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] text-[11.5px] text-[hsl(var(--app-danger))] hover:border-[hsl(var(--app-danger))] transition-colors">
          <XCircle className="h-3.5 w-3.5" />
          驳回
        </button>
      )}
      {detail.lifecycle === 'active' && (
        <button className="flex items-center gap-1.5 h-8 px-2.5 rounded border border-app bg-panel text-[11.5px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
          <Archive className="h-3.5 w-3.5" />
          归档
        </button>
      )}
      {detail.lifecycle === 'retired' && (
        <button className="flex items-center gap-1.5 h-8 px-2.5 rounded border border-app bg-panel text-[11.5px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
          <RefreshCw className="h-3.5 w-3.5" />
          重新激活
        </button>
      )}
    </>
  );
}

/* ============ 可修订字段：标记 & 控件 ============ */
function EditableMark({ changed }: { changed?: boolean }) {
  if (!changed) return null;
  return (
    <span
      title="该字段已修改"
      className="inline-flex items-center gap-0.5 ml-1.5 h-4 px-1 rounded text-[10px] font-mono-oc bg-[hsl(var(--app-warning-soft-bg))] border border-[hsl(var(--app-warning-soft-border))] text-[hsl(var(--app-warning))]"
    >
      已改
    </span>
  );
}

function FieldInput({
  value,
  onChange,
  placeholder,
  changed,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  changed?: boolean;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        'w-full h-8 px-2.5 rounded border bg-panel text-[12.5px] text-app',
        'outline-none transition-colors',
        changed
          ? 'border-[hsl(var(--app-warning-soft-border))] focus:border-[hsl(var(--app-warning))]'
          : 'border-app focus:border-[hsl(var(--app-primary))]',
      )}
    />
  );
}

function FieldTextarea({
  value,
  onChange,
  rows = 4,
  changed,
}: {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  changed?: boolean;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      className={cn(
        'w-full px-2.5 py-2 rounded border bg-panel text-[12.5px] text-app leading-[1.75]',
        'outline-none transition-colors resize-y',
        changed
          ? 'border-[hsl(var(--app-warning-soft-border))] focus:border-[hsl(var(--app-warning))]'
          : 'border-app focus:border-[hsl(var(--app-primary))]',
      )}
    />
  );
}

function TagEditor({
  tags,
  onChange,
  changed,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  changed?: boolean;
}) {
  const [input, setInput] = useState('');
  const add = () => {
    const v = input.trim();
    if (!v || tags.includes(v)) return;
    onChange([...tags, v]);
    setInput('');
  };
  const remove = (t: string) => onChange(tags.filter((x) => x !== t));
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {tags.map((t) => (
        <span
          key={t}
          className={cn(
            'inline-flex items-center gap-1 h-5 px-1.5 rounded text-[11px]',
            changed
              ? 'bg-[hsl(var(--app-warning-soft-bg))] border border-[hsl(var(--app-warning-soft-border))] text-[hsl(var(--app-warning))]'
              : 'text-muted-app bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))]',
          )}
        >
          {t}
          <button
            onClick={() => remove(t)}
            className="hover:text-app transition-colors"
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </span>
      ))}
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            add();
          }
        }}
        placeholder="+ 新标签（回车添加）"
        className="h-5 px-1.5 rounded border border-app bg-panel text-[11px] text-app outline-none focus:border-[hsl(var(--app-primary))] min-w-[140px]"
      />
    </div>
  );
}

/* ============ Tab: 概览 ============ */
function OverviewTab({
  detail,
  revising,
  draft,
  onDraftChange,
  changedKeys,
}: {
  detail: SkillDetail;
  revising: boolean;
  draft: RevisionDraft | null;
  onDraftChange: (d: RevisionDraft) => void;
  changedKeys: Set<keyof RevisionDraft>;
}) {
  const update = (patch: Partial<RevisionDraft>) => {
    if (!draft) return;
    onDraftChange({ ...draft, ...patch });
  };

  return (
    <div className="p-5 space-y-5">
      {/* 描述 + 摘要 */}
      <Section
        title={
          <>
            摘要
            {revising && (
              <EditableMark
                changed={
                  changedKeys.has('description') || changedKeys.has('summary')
                }
              />
            )}
          </>
        }
      >
        {revising && draft ? (
          <div className="space-y-2.5">
            <div>
              <div className="text-[11px] text-subtle-app mb-1">
                描述
                <EditableMark changed={changedKeys.has('description')} />
              </div>
              <FieldTextarea
                value={draft.description}
                onChange={(v) => update({ description: v })}
                rows={2}
                changed={changedKeys.has('description')}
              />
            </div>
            <div>
              <div className="text-[11px] text-subtle-app mb-1">
                补充说明
                <EditableMark changed={changedKeys.has('summary')} />
              </div>
              <FieldTextarea
                value={draft.summary}
                onChange={(v) => update({ summary: v })}
                rows={2}
                changed={changedKeys.has('summary')}
              />
            </div>
          </div>
        ) : (
          <>
            <p className="text-[12.5px] text-app leading-relaxed">
              {detail.description}
            </p>
            <p className="mt-2 text-[12px] text-muted-app leading-relaxed">
              {detail.summary}
            </p>
          </>
        )}
      </Section>

      {/* 状态信息 - 修订模式下不可改 */}
      {!revising && (
        <Section title="状态信息">
          <div className="grid grid-cols-2 gap-3">
            <StatusCard
              label="生效状态"
              badge={<LifecycleBadge status={detail.lifecycle} />}
              note={detail.lifecycleNote}
            />
            <StatusCard
              label="验证状态"
              badge={<ValidationBadge status={detail.validation} />}
              note={detail.validationNote}
            />
          </div>

          <div className="mt-3 rounded border border-app bg-panel">
            <div className="flex items-center justify-between px-3 h-9 border-b border-app">
              <span className="text-[12px] font-semibold text-app">
                状态变更记录
              </span>
              <button className="flex items-center gap-0.5 text-[11.5px] text-[hsl(var(--app-primary))] hover:text-[hsl(var(--app-primary-hover))]">
                查看完整记录
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>
            <ul className="divide-y divide-[hsl(var(--app-border))]">
              {detail.statusChanges.slice(0, 4).map((c, i) => (
                <li key={i} className="flex items-start gap-3 px-3 py-2.5">
                  <div
                    className={cn(
                      'mt-1 h-1.5 w-1.5 rounded-full shrink-0',
                      c.type === 'lifecycle'
                        ? 'bg-[hsl(var(--app-primary))]'
                        : 'bg-[hsl(var(--app-warning))]',
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] text-app">
                      <span className="text-muted-app">
                        {c.type === 'lifecycle' ? '生效状态' : '验证状态'}：
                      </span>
                      <span className="font-mono-oc">{c.from}</span>
                      <ArrowRight className="inline h-3 w-3 mx-1 text-subtle-app" />
                      <span className="font-mono-oc font-medium">{c.to}</span>
                    </div>
                    {c.reason && (
                      <div className="mt-0.5 text-[11.5px] text-muted-app">
                        {c.reason}
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] text-subtle-app font-mono-oc shrink-0">
                    <div>{c.actor}</div>
                    <div>{relativeTime(c.at)}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      {/* 基础信息 / 元数据 */}
      <Section
        title={
          <>
            基础信息
            {revising &&
              (changedKeys.has('tags') || changedKeys.has('domain')) && (
                <EditableMark changed />
              )}
          </>
        }
      >
        {revising && draft ? (
          <div className="rounded border border-app bg-panel overflow-hidden">
            <table className="w-full text-[12.5px]">
              <tbody>
                <EditableRow label="资产 ID">
                  <span className="font-mono-oc text-app">{detail.id}</span>
                  <span className="ml-2 text-[11px] text-subtle-app">
                    （不可修订）
                  </span>
                </EditableRow>
                <EditableRow
                  label="领域"
                  changed={changedKeys.has('domain')}
                >
                  <select
                    value={draft.domain}
                    onChange={(e) => update({ domain: e.target.value })}
                    className={cn(
                      'h-7 px-2 rounded border bg-panel text-[12.5px] text-app outline-none',
                      changedKeys.has('domain')
                        ? 'border-[hsl(var(--app-warning-soft-border))]'
                        : 'border-app',
                    )}
                  >
                    {['运控', '客服', '机务', '货运', '地服', '安保'].map(
                      (d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ),
                    )}
                  </select>
                </EditableRow>
                <EditableRow label="标签" changed={changedKeys.has('tags')}>
                  <TagEditor
                    tags={draft.tags}
                    onChange={(tags) => update({ tags })}
                    changed={changedKeys.has('tags')}
                  />
                </EditableRow>
                <EditableRow label="创建时间">
                  <span className="font-mono-oc text-app">
                    {formatTime(detail.createdAt)}
                  </span>
                </EditableRow>
                <EditableRow label="创建人">
                  <span className="text-app">
                    {detail.createdBy.name}
                    <span className="text-subtle-app font-mono-oc ml-1">
                      · {detail.createdBy.role}
                    </span>
                  </span>
                </EditableRow>
                <EditableRow label="调用量" last>
                  <span className="font-mono-oc text-app">
                    {detail.callCount.toLocaleString()}
                  </span>
                </EditableRow>
              </tbody>
            </table>
          </div>
        ) : (
          <InfoTable
            rows={[
              { label: '资产 ID', value: <span className="font-mono-oc text-app">{detail.id}</span> },
              { label: '领域', value: detail.domain },
              {
                label: '标签',
                value: (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {detail.tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center h-5 px-1.5 rounded text-[11px] text-muted-app bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                ),
              },
              {
                label: '创建时间',
                value: <span className="font-mono-oc text-app">{formatTime(detail.createdAt)}</span>,
              },
              {
                label: '创建人',
                value: (
                  <span className="text-app">
                    {detail.createdBy.name}{' '}
                    <span className="text-subtle-app font-mono-oc">· {detail.createdBy.role}</span>
                  </span>
                ),
              },
              {
                label: '调用量',
                value: <span className="font-mono-oc text-app">{detail.callCount.toLocaleString()}</span>,
              },
              {
                label: '采纳率',
                value: <span className="font-mono-oc text-app">{(detail.adoptRate * 100).toFixed(1)}%</span>,
              },
            ]}
          />
        )}
      </Section>
    </div>
  );
}

function EditableRow({
  label,
  children,
  changed,
  last,
}: {
  label: string;
  children: React.ReactNode;
  changed?: boolean;
  last?: boolean;
}) {
  return (
    <tr className={cn(!last && 'border-b border-app')}>
      <td className="w-[110px] px-3 py-2 text-subtle-app bg-panel-alt align-top">
        <span className="inline-flex items-center">
          {label}
          {changed && <EditableMark changed />}
        </span>
      </td>
      <td className="px-3 py-2 text-app">{children}</td>
    </tr>
  );
}

function StatusCard({
  label,
  badge,
  note,
}: {
  label: string;
  badge: React.ReactNode;
  note?: string;
}) {
  return (
    <div className="rounded border border-app bg-panel px-3 py-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11.5px] text-subtle-app">{label}</span>
        {badge}
      </div>
      {note && (
        <div className="mt-2 flex items-start gap-1.5 text-[11.5px] text-muted-app leading-relaxed">
          <Info className="h-3 w-3 mt-0.5 shrink-0 text-subtle-app" />
          <span>{note}</span>
        </div>
      )}
    </div>
  );
}

/* ============ Tab: 定义 ============ */
function DefinitionTab({
  detail,
  revising,
  draft,
  onDraftChange,
  changedKeys,
}: {
  detail: SkillDetail;
  revising: boolean;
  draft: RevisionDraft | null;
  onDraftChange: (d: RevisionDraft) => void;
  changedKeys: Set<keyof RevisionDraft>;
}) {
  const update = (patch: Partial<RevisionDraft>) => {
    if (!draft) return;
    onDraftChange({ ...draft, ...patch });
  };

  return (
    <div className="p-5 space-y-5">
      {/* Name */}
      <Section
        title={
          <>
            名称
            {revising && <EditableMark changed={changedKeys.has('name')} />}
          </>
        }
      >
        {revising && draft ? (
          <FieldInput
            value={draft.name}
            onChange={(v) => update({ name: v })}
            changed={changedKeys.has('name')}
          />
        ) : (
          <div className="rounded border border-app bg-panel px-3 py-2.5 text-[13px] text-app font-medium">
            {detail.name}
          </div>
        )}
      </Section>

      {/* Description */}
      <Section
        title={
          <>
            描述
            {revising && (
              <EditableMark changed={changedKeys.has('description')} />
            )}
          </>
        }
      >
        {revising && draft ? (
          <FieldTextarea
            value={draft.description}
            onChange={(v) => update({ description: v })}
            rows={3}
            changed={changedKeys.has('description')}
          />
        ) : (
          <div className="rounded border border-app bg-panel px-3 py-2.5 text-[12.5px] text-app leading-relaxed">
            {detail.description}
          </div>
        )}
      </Section>

      {/* Markdown 正文 */}
      <Section
        title={
          <>
            正文
            {revising && (
              <EditableMark changed={changedKeys.has('markdownBody')} />
            )}
          </>
        }
      >
        {revising && draft ? (
          <FieldTextarea
            value={draft.markdownBody}
            onChange={(v) => update({ markdownBody: v })}
            rows={16}
            changed={changedKeys.has('markdownBody')}
          />
        ) : (
          <div className="rounded border border-app bg-panel px-4 py-4">
            <MarkdownRenderer content={detail.markdownBody} />
          </div>
        )}
      </Section>
    </div>
  );
}

/* ============ Markdown 渲染器 ============ */
function MarkdownRenderer({ content }: { content: string }) {
  const html = useMemo(() => renderMarkdown(content), [content]);
  return (
    <div
      className="prose-skill"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * 简易 Markdown → HTML 转换器
 * 支持：标题(h2/h3)、列表(ul/ol)、代码块、表格、引用、粗体、行内代码、段落
 */
function renderMarkdown(md: string): string {
  const lines = md.split('\n');
  let html = '';
  let inCodeBlock = false;
  let codeContent = '';
  let inTable = false;
  let tableRows: string[] = [];
  let inList: 'ul' | 'ol' | null = null;
  let listItems: string[] = [];

  const flushList = () => {
    if (inList && listItems.length > 0) {
      const tag = inList;
      html += `<${tag}>${listItems.map((li) => `<li>${inlineFormat(li)}</li>`).join('')}</${tag}>`;
      listItems = [];
      inList = null;
    }
  };

  const flushTable = () => {
    if (inTable && tableRows.length > 0) {
      const headerRow = tableRows[0];
      const bodyRows = tableRows.slice(2); // skip separator
      const headerCells = headerRow.split('|').filter((c) => c.trim());
      let t = '<table><thead><tr>';
      headerCells.forEach((c) => { t += `<th>${inlineFormat(c.trim())}</th>`; });
      t += '</tr></thead><tbody>';
      bodyRows.forEach((row) => {
        const cells = row.split('|').filter((c) => c.trim());
        t += '<tr>';
        cells.forEach((c) => { t += `<td>${inlineFormat(c.trim())}</td>`; });
        t += '</tr>';
      });
      t += '</tbody></table>';
      html += t;
      tableRows = [];
      inTable = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code block
    if (line.startsWith('```')) {
      if (!inCodeBlock) {
        flushList();
        flushTable();
        inCodeBlock = true;
        codeContent = '';
      } else {
        html += `<pre><code>${escapeHtml(codeContent.trimEnd())}</code></pre>`;
        inCodeBlock = false;
      }
      continue;
    }
    if (inCodeBlock) {
      codeContent += line + '\n';
      continue;
    }

    // Table detection
    if (line.includes('|') && line.trim().startsWith('|')) {
      flushList();
      if (!inTable) inTable = true;
      tableRows.push(line);
      continue;
    } else if (inTable) {
      flushTable();
    }

    // Headings
    if (line.startsWith('## ')) {
      flushList();
      html += `<h2>${inlineFormat(line.slice(3))}</h2>`;
      continue;
    }
    if (line.startsWith('### ')) {
      flushList();
      html += `<h3>${inlineFormat(line.slice(4))}</h3>`;
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      flushList();
      html += `<blockquote>${inlineFormat(line.slice(2))}</blockquote>`;
      continue;
    }

    // Unordered list
    if (/^[-*]\s/.test(line)) {
      if (inList !== 'ul') {
        flushList();
        inList = 'ul';
      }
      listItems.push(line.replace(/^[-*]\s/, ''));
      continue;
    }

    // Ordered list
    if (/^\d+\.\s/.test(line)) {
      if (inList !== 'ol') {
        flushList();
        inList = 'ol';
      }
      listItems.push(line.replace(/^\d+\.\s/, ''));
      continue;
    }

    // Empty line
    if (line.trim() === '') {
      flushList();
      continue;
    }

    // Paragraph
    flushList();
    html += `<p>${inlineFormat(line)}</p>`;
  }

  flushList();
  flushTable();
  if (inCodeBlock) {
    html += `<pre><code>${escapeHtml(codeContent.trimEnd())}</code></pre>`;
  }

  return html;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineFormat(text: string): string {
  // Bold
  let result = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Inline code
  result = result.replace(/`([^`]+)`/g, '<code>$1</code>');
  return result;
}



/* ============ Tab: 版本 ============ */
function VersionTab({ detail }: { detail: SkillDetail }) {
  const current = detail.versions.find((v) => v.current) || detail.versions[0];
  const history = detail.versions.filter((v) => !v.current);

  return (
    <div className="p-5 space-y-5">
      <Section
        title="当前版本"
        action={
          <button className="flex items-center gap-1 text-[11.5px] text-[hsl(var(--app-primary))] hover:text-[hsl(var(--app-primary-hover))]">
            <GitCompare className="h-3 w-3" />
            版本对比
          </button>
        }
      >
        <div className="rounded border border-app bg-panel px-3 py-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 h-5 px-1.5 rounded text-[11.5px] bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))] font-mono-oc">
              <GitBranch className="h-3 w-3" />
              {current.version}
            </span>
            <span className="text-[11.5px] text-subtle-app">当前</span>
          </div>
          <div className="mt-2 text-[12.5px] text-app">{current.changelog}</div>
          <div className="mt-2 flex items-center gap-3 text-[11.5px] text-muted-app">
            <span className="inline-flex items-center gap-1">
              <User className="h-3 w-3" />
              {current.publishedBy}
            </span>
            <span className="inline-flex items-center gap-1 font-mono-oc">
              <Clock className="h-3 w-3" />
              {formatTime(current.publishedAt)}
            </span>
          </div>
        </div>
      </Section>

      <Section title="历史版本">
        {history.length > 0 ? (
          <ul className="rounded border border-app bg-panel divide-y divide-[hsl(var(--app-border))]">
            {history.map((v) => (
              <li
                key={v.version}
                className="flex items-start gap-3 px-3 py-2.5 hover:bg-panel-hover transition-colors"
              >
                <span className="mt-0.5 inline-flex items-center gap-1 h-5 px-1.5 rounded text-[11.5px] bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app font-mono-oc shrink-0">
                  <GitBranch className="h-3 w-3" />
                  {v.version}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] text-app">{v.changelog}</div>
                  <div className="mt-0.5 text-[11px] text-subtle-app">
                    <span>{v.publishedBy}</span>
                    <span className="mx-1">·</span>
                    <span className="font-mono-oc">{formatTime(v.publishedAt)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button className="text-[11px] text-muted-app hover:text-app transition-colors px-1.5 h-6 rounded">
                    查看
                  </button>
                  <button className="text-[11px] text-muted-app hover:text-app transition-colors px-1.5 h-6 rounded">
                    对比
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded border border-dashed border-app px-3 py-4 text-[12px] text-subtle-app text-center">
            暂无历史版本
          </div>
        )}
      </Section>
    </div>
  );
}

/* ============ Tab: 审计 ============ */
function AuditTab({ audits }: { audits: SkillAudit[] }) {
  return (
    <div className="p-5">
      <div className="rounded border border-app bg-panel">
        <ul className="divide-y divide-[hsl(var(--app-border))]">
          {audits.map((a, i) => (
            <li key={i} className="flex items-start gap-3 px-4 py-3">
              <div className="h-6 w-6 rounded-full bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] flex items-center justify-center text-[10px] font-semibold text-app shrink-0 mt-0.5">
                {a.actor.slice(0, 1)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12.5px] text-app leading-relaxed">
                  <span className="font-medium">{a.actor}</span>
                  <span className="ml-1 text-[10.5px] px-1 rounded bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app font-mono-oc">
                    {a.actorRole}
                  </span>
                  <span className="mx-1 text-muted-app">·</span>
                  <span className="text-muted-app">{a.action}</span>
                  {a.detail && (
                    <span className="ml-1 text-subtle-app">
                      （{a.detail}）
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-[11px] text-subtle-app font-mono-oc">
                  {formatTime(a.at)} · {relativeTime(a.at)}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ============ 修订差异确认面板 ============ */
function RevisionDiffPanel({
  baseVersion,
  diffs,
  reason,
  onReasonChange,
  reasonError,
  onCancel,
  onSubmit,
}: {
  baseVersion: string;
  diffs: FieldDiff[];
  reason: string;
  onReasonChange: (v: string) => void;
  reasonError: boolean;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  return (
    <div className="absolute inset-0 z-10 bg-black/40 flex flex-col">
      <div
        className="flex-1"
        onClick={onCancel}
        aria-label="关闭差异面板"
      />
      <div className="bg-panel border-t border-app rounded-t-lg max-h-[80%] flex flex-col shadow-xl">
        <div className="flex items-center justify-between px-5 py-3 border-b border-app">
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-[hsl(var(--app-primary))]" />
            <span className="text-[13px] font-semibold text-app">
              确认修订
            </span>
            <span className="text-[11.5px] text-muted-app">
              基于{' '}
              <span className="font-mono-oc text-app">{baseVersion}</span>
            </span>
            <span className="text-[11.5px] text-subtle-app">·</span>
            <span className="text-[11.5px] text-muted-app">
              共{' '}
              <span className="font-mono-oc text-[hsl(var(--app-warning))] font-medium">
                {diffs.length}
              </span>{' '}
              项变更
            </span>
          </div>
          <button
            onClick={onCancel}
            className="h-7 w-7 rounded hover:bg-panel-hover flex items-center justify-center text-muted-app hover:text-app"
            title="关闭"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-auto px-5 py-4 space-y-4 bg-app">
          <div className="space-y-2.5">
            <div className="text-[11.5px] font-semibold text-app uppercase tracking-wider">
              变更字段
            </div>
            {diffs.length === 0 ? (
              <div className="rounded border border-dashed border-app px-3 py-4 text-[12px] text-subtle-app text-center">
                无改动
              </div>
            ) : (
              diffs.map((d) => <DiffRow key={d.key} diff={d} />)
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[11.5px] font-semibold text-app uppercase tracking-wider">
                修订理由
              </span>
              <span className="text-[11px] text-[hsl(var(--app-danger))]">
                *必填
              </span>
            </div>
            <textarea
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              rows={3}
              placeholder="请填写本次修订的目的、来源或业务依据，审核人员将基于该理由评估修订合理性"
              className={cn(
                'w-full px-2.5 py-2 rounded border bg-panel text-[12.5px] text-app leading-relaxed',
                'outline-none transition-colors resize-y',
                reasonError
                  ? 'border-[hsl(var(--app-danger))] focus:border-[hsl(var(--app-danger))]'
                  : 'border-app focus:border-[hsl(var(--app-primary))]',
              )}
            />
            {reasonError && (
              <div className="flex items-center gap-1 text-[11px] text-[hsl(var(--app-danger))]">
                <AlertCircle className="h-3 w-3" />
                修订理由不能为空
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-app">
          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors"
          >
            返回继续编辑
          </button>
          <button
            onClick={onSubmit}
            disabled={diffs.length === 0}
            className={cn(
              'flex items-center gap-1.5 h-8 px-3 rounded text-[12px] font-medium text-white transition-colors',
              diffs.length === 0
                ? 'bg-[hsl(var(--app-primary))] opacity-50 cursor-not-allowed'
                : 'bg-[hsl(var(--app-primary))] hover:bg-[hsl(var(--app-primary-hover))]',
            )}
          >
            <Send className="h-3.5 w-3.5" />
            确认发起修订
          </button>
        </div>
      </div>
    </div>
  );
}

function DiffRow({ diff }: { diff: FieldDiff }) {
  const isLong =
    diff.before.length > 40 ||
    diff.after.length > 40 ||
    diff.before.includes('\n') ||
    diff.after.includes('\n');

  return (
    <div className="rounded border border-app bg-panel overflow-hidden">
      <div className="flex items-center justify-between px-3 h-8 border-b border-app bg-panel-alt">
        <span className="text-[12px] font-medium text-app">{diff.label}</span>
        <span className="text-[10.5px] px-1 rounded bg-[hsl(var(--app-warning-soft-bg))] border border-[hsl(var(--app-warning-soft-border))] text-[hsl(var(--app-warning))]">
          已修改
        </span>
      </div>
      <div
        className={cn(
          'grid',
          isLong
            ? 'grid-cols-1 divide-y divide-[hsl(var(--app-border))]'
            : 'grid-cols-2 divide-x divide-[hsl(var(--app-border))]',
        )}
      >
        <div className="px-3 py-2">
          <div className="text-[10.5px] font-mono-oc text-subtle-app mb-1">
            原值
          </div>
          <div className="text-[12px] text-muted-app leading-relaxed whitespace-pre-wrap break-words line-through decoration-[hsl(var(--app-danger))]/40">
            {diff.before || (
              <span className="text-subtle-app italic">（空）</span>
            )}
          </div>
        </div>
        <div className="px-3 py-2 bg-[hsl(var(--app-warning-soft-bg))]/30">
          <div className="text-[10.5px] font-mono-oc text-[hsl(var(--app-warning))] mb-1">
            新值
          </div>
          <div className="text-[12px] text-app leading-relaxed whitespace-pre-wrap break-words">
            {diff.after || (
              <span className="text-subtle-app italic">（空）</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ 公共 ============ */
function Section({
  title,
  children,
  action,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[12px] font-semibold text-app uppercase tracking-wider flex items-center">
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function InfoTable({
  rows,
}: {
  rows: { label: string; value: React.ReactNode }[];
}) {
  return (
    <div className="rounded border border-app bg-panel overflow-hidden">
      <table className="w-full text-[12.5px]">
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={r.label}
              className={cn(
                i !== rows.length - 1 && 'border-b border-app',
              )}
            >
              <td className="w-[110px] px-3 py-2 text-subtle-app bg-panel-alt align-top">
                {r.label}
              </td>
              <td className="px-3 py-2 text-app">{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}