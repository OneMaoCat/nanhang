import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Copy,
  Download,
  RefreshCw,
  Shield,
  Clock,
  User as UserIcon,
  Bot,
  Workflow,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  Sparkles,
  MessageSquare,
  MessageCircle,
  Cpu,
  Wrench,
  CircleDot,
  FileSearch,
  History,
  ChevronRight,
  Info,
  ExternalLink,
  StopCircle,
  BookOpen,
  Zap,
  Network,
  ArrowRightLeft,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  buildTraceDetail,
  EXTRACTION_LABEL,
  TASK_TYPE_LABEL,
  type ExtractionStatus,
  type TraceAssetRef,
  type TraceDetail as TraceDetailType,
  type TraceEvent,
  type TraceEventType,
  type TraceRunStatus,
  type TraceAgentNode,
  type TraceAgentEdge,
  type AgentParticipationStatus,
} from '@/mocks/traces';

// ============ 工具 ============

function formatTime(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diffMs / 3600_000);
  if (h < 1) {
    const m = Math.max(1, Math.floor(diffMs / 60_000));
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

// ============ 徽标 ============

function RunStatusBadge({ status }: { status: TraceRunStatus }) {
  const map: Record<TraceRunStatus, { icon: typeof CheckCircle2; cls: string; label: string }> = {
    success: {
      icon: CheckCircle2,
      cls: 'border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] text-[hsl(var(--app-success-soft-text))]',
      label: '成功结束',
    },
    failed: {
      icon: XCircle,
      cls: 'border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] text-[hsl(var(--app-danger-soft-text))]',
      label: '异常结束',
    },
    running: {
      icon: Loader2,
      cls: 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))]',
      label: '执行中',
    },
  };
  const { icon: Icon, cls, label } = map[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 h-5 px-1.5 rounded border text-[11px] font-medium',
        cls,
      )}
    >
      <Icon className={cn('h-3 w-3', status === 'running' && 'animate-spin')} />
      {label}
    </span>
  );
}

function ExtractionBadge({ status }: { status: ExtractionStatus }) {
  const map: Record<ExtractionStatus, { icon: typeof CheckCircle2; cls: string }> = {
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
      <Icon className={cn('h-3 w-3', status === 'running' && 'animate-spin')} />
      {EXTRACTION_LABEL[status]}
    </span>
  );
}

// ============ 事件类型配置 ============

const EVENT_META: Record<
  TraceEventType,
  {
    label: string;
    icon: typeof CircleDot;
    dotClass: string;
  }
> = {
  user_input: {
    label: '用户输入',
    icon: MessageSquare,
    dotClass:
      'bg-[hsl(var(--app-primary-soft-bg))] border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]',
  },
  agent_response: {
    label: 'Agent 响应',
    icon: MessageCircle,
    dotClass:
      'bg-[hsl(var(--app-success-soft-bg))] border-[hsl(var(--app-success-soft-border))] text-[hsl(var(--app-success-soft-text))]',
  },
  llm_call: {
    label: 'LLM 调用',
    icon: Cpu,
    dotClass:
      'bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
  },
  tool_call: {
    label: '工具调用',
    icon: Wrench,
    dotClass:
      'bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
  },
  intermediate: {
    label: '中间结果',
    icon: CircleDot,
    dotClass:
      'bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
  },
  error: {
    label: '错误',
    icon: AlertTriangle,
    dotClass:
      'bg-[hsl(var(--app-danger-soft-bg))] border-[hsl(var(--app-danger-soft-border))] text-[hsl(var(--app-danger-soft-text))]',
  },
  extraction: {
    label: '经验提取',
    icon: Sparkles,
    dotClass:
      'bg-[hsl(var(--app-primary-soft-bg))] border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]',
  },
  task_end: {
    label: '任务结束',
    icon: StopCircle,
    dotClass:
      'bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
  },
};

const CURRENT_ROLE: 'admin' | 'algo_dev' | 'business' = 'admin';

type ViewTab = 'timeline' | 'collaboration' | 'called_assets' | 'produced_assets';

// ============ 主页面 ============

export default function TraceDetail() {
  const { traceId } = useParams<{ traceId: string }>();
  const navigate = useNavigate();

  const detail = useMemo(
    () => (traceId ? buildTraceDetail(traceId) : null),
    [traceId],
  );

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [asAdmin, setAsAdmin] = useState<boolean>(CURRENT_ROLE === 'admin');
  const [activeTab, setActiveTab] = useState<ViewTab>('timeline');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  if (!detail) {
    return (
      <div className="flex flex-col h-full items-center justify-center gap-3 bg-app">
        <div className="h-12 w-12 rounded-full bg-panel-alt border border-app flex items-center justify-center">
          <FileSearch className="h-5 w-5 text-subtle-app" />
        </div>
        <div className="text-[13px] text-muted-app">未找到该任务</div>
        <button
          onClick={() => navigate('/trace')}
          className="h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors"
        >
          返回列表
        </button>
      </div>
    );
  }

  const selectedEvent =
    detail.events.find((e) => e.id === selectedEventId) || detail.events[0];

  return (
    <div className="flex flex-col h-full bg-app">
      {/* 顶部摘要区 */}
      <TopSummary detail={detail} />

      {/* 基础信息条（5 格概览） */}
      <OverviewStrip
        detail={detail}
        activeTab={activeTab}
        onClickTimeline={() => setActiveTab('timeline')}
        onClickCalledAssets={() => setActiveTab('called_assets')}
        onClickProducedAssets={() => setActiveTab('produced_assets')}
      />

      {/* 主体：左侧内容 + 右侧详情面板 */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* 左栏 */}
        <div className="flex-1 min-w-0 overflow-auto">
          <div className="p-5 space-y-5">
            {detail.failureReason && (
              <FailureBanner
                reason={detail.failureReason}
                canRetry={asAdmin}
                onRetry={() => {}}
              />
            )}

            {/* 任务入参与结论 - 仅在总事件数（时间线）视图显示 */}
            {activeTab === 'timeline' && (
              <Section title="任务入参与结论" icon={<Workflow className="h-3.5 w-3.5" />}>
                <QueryConclusion detail={detail} />
              </Section>
            )}

            {/* 协作视图 Tab 按钮（仅在时间线和协作视图间切换） */}
            {(activeTab === 'timeline' || activeTab === 'collaboration') && (
              <div className="flex items-center gap-1 border-b border-app pb-0">
                <TabButton
                  active={activeTab === 'timeline'}
                  onClick={() => setActiveTab('timeline')}
                  icon={<History className="h-3 w-3" />}
                  label={`事件时间线 · ${detail.events.length} 步`}
                />
                <TabButton
                  active={activeTab === 'collaboration'}
                  onClick={() => setActiveTab('collaboration')}
                  icon={<Users className="h-3 w-3" />}
                  label="角色协作"
                />
              </div>
            )}

            {/* Tab 内容 */}
            {activeTab === 'timeline' && (
              <>
                <EventTimeline
                  events={detail.events}
                  selectedId={selectedEvent?.id || null}
                  onSelect={setSelectedEventId}
                />
                {/* 审计记录仅在时间线视图下显示 */}
                <Section title="审计记录" icon={<History className="h-3.5 w-3.5" />}>
                  <AuditList audits={detail.audits} />
                </Section>
              </>
            )}

            {activeTab === 'collaboration' && (
              <AgentCollaborationView
                nodes={detail.agentNodes}
                edges={detail.agentEdges}
                selectedAgentId={selectedAgentId}
                onSelectAgent={(agentId, eventIds) => {
                  setSelectedAgentId(agentId);
                  if (eventIds.length > 0) {
                    setSelectedEventId(eventIds[0]);
                  }
                }}
                onSelectEdge={(eventIds) => {
                  setSelectedAgentId(null);
                  if (eventIds.length > 0) {
                    setSelectedEventId(eventIds[0]);
                  }
                }}
              />
            )}

            {activeTab === 'called_assets' && (
              <CalledAssetsTable assets={detail.calledAssets} navigate={navigate} />
            )}

            {activeTab === 'produced_assets' && (
              <ProducedAssetsView assets={detail.producedAssets} navigate={navigate} />
            )}
          </div>
        </div>

        {/* 右栏：选中事件详情（仅在时间线/协作视图时显示） */}
        {(activeTab === 'timeline' || activeTab === 'collaboration') && (
          <aside className="w-[420px] shrink-0 border-l border-app bg-panel overflow-auto">
            {selectedEvent ? (
              <EventDetailPanel event={selectedEvent} />
            ) : (
              <div className="h-full flex items-center justify-center text-[12.5px] text-muted-app">
                未选中事件
              </div>
            )}
          </aside>
        )}
      </div>

      {/* 底部管理动作条 */}
      <footer className="border-t border-app bg-panel px-5 py-3 flex items-center gap-2">
        <button
          onClick={() => setAsAdmin((v) => !v)}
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

        <button
          onClick={() => navigate('/trace')}
          className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回列表
        </button>

        {asAdmin && (
          <>
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
              <History className="h-3.5 w-3.5" />
              查看关联审计
            </button>
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
              <Download className="h-3.5 w-3.5" />
              导出任务
            </button>
            {detail.extraction === 'failed' && (
              <button className="flex items-center gap-1.5 h-8 px-3 rounded bg-[hsl(var(--app-primary))] text-[12px] font-medium text-white hover:bg-[hsl(var(--app-primary-hover))] transition-colors">
                <RefreshCw className="h-3.5 w-3.5" />
                重试提取
              </button>
            )}
          </>
        )}
      </footer>
    </div>
  );
}

// ============ Tab 按钮 ============

function TabButton({
  active,
  onClick,
  icon,
  label,
  accent,
  hidden,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  accent?: boolean;
  hidden?: boolean;
}) {
  if (hidden) return null;
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 h-8 px-3 text-[12px] font-medium border-b-2 transition-colors -mb-px',
        active
          ? 'border-[hsl(var(--app-primary))] text-[hsl(var(--app-primary))]'
          : 'border-transparent text-muted-app hover:text-app',
        accent && !active && 'text-[hsl(var(--app-primary-soft-text))]',
      )}
    >
      {icon}
      {label}
    </button>
  );
}

// ============ 顶部摘要区 ============

function TopSummary({ detail }: { detail: TraceDetailType }) {
  const navigate = useNavigate();
  return (
    <header className="px-6 pt-5 pb-4 border-b border-app bg-panel">
      <div className="flex items-center gap-1 text-[12px] text-subtle-app mb-2">
        <button
          onClick={() => navigate('/trace')}
          className="hover:text-app transition-colors"
        >
          任务追溯
        </button>
        <span>/</span>
        <button
          onClick={() => navigate('/trace')}
          className="hover:text-app transition-colors"
        >
          任务列表
        </button>
        <span>/</span>
        <span className="font-mono-oc text-muted-app">{detail.id}</span>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="text-[20px] font-semibold text-app leading-tight pr-4">
            {detail.taskName}
          </h1>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 h-5 px-1.5 rounded border border-app bg-panel-alt text-[11px] font-mono-oc text-app">
              {detail.id}
              <Copy className="h-3 w-3 text-subtle-app hover:text-app cursor-pointer ml-0.5" />
            </span>
            <RunStatusBadge status={detail.runStatus} />
            <ExtractionBadge status={detail.extraction} />
            <span className="inline-flex items-center h-5 px-1.5 rounded text-[11px] text-muted-app bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))]">
              {TASK_TYPE_LABEL[detail.taskType]}
            </span>
          </div>
        </div>

        {/* 顶部元信息 */}
        <div className="grid grid-cols-2 gap-x-5 gap-y-2 text-[11.5px] shrink-0">
          <MetaItem
            icon={<UserIcon className="h-3 w-3" />}
            label="发起人"
            value={
              <>
                {detail.initiator.name}
                <span className="ml-1 text-subtle-app font-mono-oc">
                  · {detail.initiator.role}
                </span>
              </>
            }
          />
          <MetaItem
            icon={<Clock className="h-3 w-3" />}
            label="执行时长"
            value={
              <span className="font-mono-oc">
                {formatDuration(detail.durationMs)}
              </span>
            }
          />
          <MetaItem
            icon={<Clock className="h-3 w-3" />}
            label="开始时间"
            value={
              <span
                className="font-mono-oc"
                title={formatTime(detail.startedAt)}
              >
                {relativeTime(detail.startedAt)}
              </span>
            }
          />
          <MetaItem
            icon={<Clock className="h-3 w-3" />}
            label="结束时间"
            value={
              detail.endedAt ? (
                <span
                  className="font-mono-oc"
                  title={formatTime(detail.endedAt)}
                >
                  {relativeTime(detail.endedAt)}
                </span>
              ) : (
                <span className="text-subtle-app">执行中</span>
              )
            }
          />
        </div>
      </div>
    </header>
  );
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2 min-w-0">
      <span className="text-subtle-app mt-0.5">{icon}</span>
      <div className="min-w-0">
        <div className="text-subtle-app text-[11px]">{label}</div>
        <div className="text-app text-[12px] truncate">{value}</div>
      </div>
    </div>
  );
}

// ============ 基础信息条（6 格） ============

function OverviewStrip({ detail, activeTab, onClickTimeline, onClickCalledAssets, onClickProducedAssets }: { detail: TraceDetailType; activeTab: ViewTab; onClickTimeline: () => void; onClickCalledAssets: () => void; onClickProducedAssets: () => void }) {
  return (
    <div className="grid grid-cols-6 gap-0 border-b border-app bg-panel-alt">
      <OverviewCell
        label="总事件数"
        value={detail.stepsTotal.toString()}
        icon={<Workflow className="h-3.5 w-3.5" />}
        clickable
        onClick={onClickTimeline}
        active={activeTab === 'timeline'}
      />
      <OverviewCell
        label="LLM 调用"
        value={detail.llmCalls.toString()}
        suffix="次"
        icon={<Cpu className="h-3.5 w-3.5" />}
      />
      <OverviewCell
        label="工具调用"
        value={detail.toolCalls.toString()}
        suffix="次"
        icon={<Wrench className="h-3.5 w-3.5" />}
      />
      <OverviewCell
        label="调用资产"
        value={detail.calledAssets.length.toString()}
        suffix="项"
        icon={<BookOpen className="h-3.5 w-3.5" />}
        clickable
        onClick={onClickCalledAssets}
        active={activeTab === 'called_assets'}
      />
      <OverviewCell
        label="产出资产"
        value={detail.producedAssets.length.toString()}
        suffix="项"
        icon={<Zap className="h-3.5 w-3.5" />}
        accent={detail.producedAssets.length > 0}
        clickable
        onClick={onClickProducedAssets}
        active={activeTab === 'produced_assets'}
      />
      <OverviewCell
        label="提取状态"
        value={EXTRACTION_LABEL[detail.extraction]}
        icon={<Sparkles className="h-3.5 w-3.5" />}
        extractionStatus={detail.extraction}
      />
    </div>
  );
}

function OverviewCell({
  label,
  value,
  suffix,
  icon,
  accent,
  clickable,
  onClick,
  active,
  extractionStatus,
}: {
  label: string;
  value: string;
  suffix?: string;
  icon?: React.ReactNode;
  accent?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  active?: boolean;
  extractionStatus?: ExtractionStatus;
}) {
  // Extraction status color mapping
  const extractionColorMap: Record<ExtractionStatus, { iconBg: string; textColor: string }> = {
    success: {
      iconBg: 'bg-[hsl(var(--app-success-soft-bg))] border-[hsl(var(--app-success-soft-border))] text-[hsl(var(--app-success-soft-text))]',
      textColor: 'text-[hsl(var(--app-success-soft-text))]',
    },
    running: {
      iconBg: 'bg-[hsl(var(--app-primary-soft-bg))] border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]',
      textColor: 'text-[hsl(var(--app-primary-soft-text))]',
    },
    pending: {
      iconBg: 'bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
      textColor: 'text-muted-app',
    },
    failed: {
      iconBg: 'bg-[hsl(var(--app-danger-soft-bg))] border-[hsl(var(--app-danger-soft-border))] text-[hsl(var(--app-danger-soft-text))]',
      textColor: 'text-[hsl(var(--app-danger-soft-text))]',
    },
  };

  const content = (
    <>
      <div
        className={cn(
          'h-8 w-8 rounded flex items-center justify-center shrink-0',
          extractionStatus
            ? `border ${extractionColorMap[extractionStatus].iconBg}`
            : active
              ? 'bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]'
              : accent
                ? 'bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]'
                : 'bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
        )}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className={cn('text-[11px] leading-tight', clickable ? 'text-[hsl(var(--app-primary))]' : 'text-subtle-app')}>
          {label}
          {clickable && <ChevronRight className="inline h-3 w-3 ml-0.5 -mt-px" />}
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className={cn(
            'text-[14px] font-semibold leading-none',
            extractionStatus
              ? extractionColorMap[extractionStatus].textColor
              : active ? 'text-[hsl(var(--app-primary))] font-mono-oc text-[18px]' : accent ? 'text-[hsl(var(--app-primary))] font-mono-oc text-[18px]' : 'text-app font-mono-oc text-[18px]',
          )}>
            {value}
          </span>
          {suffix && (
            <span className="text-[11px] text-subtle-app">{suffix}</span>
          )}
        </div>
      </div>
    </>
  );

  if (clickable) {
    return (
      <button
        onClick={onClick}
        className={cn(
          'flex items-center gap-3 px-5 py-4 border-r border-app last:border-r-0 transition-colors text-left cursor-pointer',
          active
            ? 'bg-[hsl(var(--app-primary-soft-bg))]/30 border-b-2 border-b-[hsl(var(--app-primary))]'
            : 'bg-panel hover:bg-panel-hover',
        )}
      >
        {content}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3 px-5 py-4 border-r border-app last:border-r-0 bg-panel">
      {content}
    </div>
  );
}

// ============ 失败横幅 ============

function FailureBanner({
  reason,
  canRetry,
  onRetry,
}: {
  reason: string;
  canRetry: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="flex items-start gap-2 rounded border border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] px-3 py-2.5">
      <AlertTriangle className="h-4 w-4 text-[hsl(var(--app-danger-soft-text))] shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <div className="text-[12.5px] text-[hsl(var(--app-danger-soft-text))] font-medium">
          提取失败
        </div>
        <div className="mt-0.5 text-[12px] text-muted-app">{reason}</div>
      </div>
      {canRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-1 h-7 px-2.5 rounded border border-app bg-panel text-[11.5px] text-muted-app hover:text-app hover:border-app-strong transition-colors shrink-0"
        >
          <RefreshCw className="h-3 w-3" />
          重试提取
        </button>
      )}
    </div>
  );
}

// ============ 任务入参与结论 ============

function QueryConclusion({ detail }: { detail: TraceDetailType }) {
  return (
    <div className="rounded border border-app bg-panel">
      <div className="px-4 py-3 border-b border-app">
        <div className="text-[11.5px] text-subtle-app mb-1">用户输入 Query</div>
        <div className="text-[12.5px] text-app leading-relaxed">
          {detail.userQuery}
        </div>
      </div>
      <div className="px-4 py-3">
        <div className="text-[11.5px] text-subtle-app mb-1">Agent 最终结论</div>
        {detail.conclusion ? (
          <div className="text-[12.5px] text-app leading-relaxed">
            {detail.conclusion}
          </div>
        ) : (
          <div className="text-[12px] text-subtle-app italic">
            任务未成功结束，无最终结论
          </div>
        )}
      </div>
    </div>
  );
}

// ============ 调用资产表格 ============

function CalledAssetsTable({
  assets,
  navigate,
}: {
  assets: TraceAssetRef[];
  navigate: ReturnType<typeof useNavigate>;
}) {
  if (assets.length === 0) {
    return (
      <div className="rounded border border-dashed border-app px-4 py-8 text-[12.5px] text-subtle-app text-center bg-panel">
        本次任务未调用任何经验 / 技能
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* 调用摘要 */}
      <div className="flex items-center gap-2 px-1">
        <Zap className="h-3.5 w-3.5 text-[hsl(var(--app-primary))]" />
        <span className="text-[12px] text-muted-app">
          本次任务共调用{' '}
          <span className="font-mono-oc text-app font-semibold">
            {assets.length}
          </span>{' '}
          项资产
        </span>
      </div>

      {/* 卡片列表 */}
      <div className="space-y-2">
        {assets.map((a) => (
          <div
            key={a.id}
            className="rounded-lg border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))]/30 p-4 hover:bg-[hsl(var(--app-primary-soft-bg))]/50 transition-colors cursor-pointer"
            onClick={() =>
              navigate(
                a.type === 'experience'
                  ? `/assets/experience?highlight=${a.id}`
                  : `/assets/skill?highlight=${a.id}`,
              )
            }
          >
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] flex items-center justify-center shrink-0">
                {a.type === 'experience' ? (
                  <Sparkles className="h-4 w-4 text-[hsl(var(--app-primary-soft-text))]" />
                ) : (
                  <Zap className="h-4 w-4 text-[hsl(var(--app-success-soft-text))]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <AssetTypeBadge type={a.type} />
                  <span className="font-mono-oc text-[11px] text-[hsl(var(--app-primary))]">
                    {a.id}
                  </span>
                </div>
                <div className="mt-1 text-[13px] text-app font-medium">
                  {a.name}
                </div>
                <div className="mt-1.5 flex items-center gap-3 text-[11px] text-subtle-app">
                  {a.callCount && (
                    <span className="font-mono-oc">
                      调用 {a.callCount} 次
                    </span>
                  )}
                  {a.firstCalledNodeLabel && (
                    <>
                      <span>·</span>
                      <span>首次调用: {a.firstCalledNodeLabel}</span>
                    </>
                  )}
                </div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 text-[hsl(var(--app-primary))] shrink-0 mt-1" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ 产出资产视图（视觉权重更高） ============

function ProducedAssetsView({
  assets,
  navigate,
}: {
  assets: TraceAssetRef[];
  navigate: ReturnType<typeof useNavigate>;
}) {
  if (assets.length === 0) {
    return (
      <div className="rounded border border-dashed border-app px-4 py-8 text-[12.5px] text-subtle-app text-center bg-panel">
        本次任务未产出任何经验 / 技能
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* 产出摘要 */}
      <div className="flex items-center gap-2 px-1">
        <Sparkles className="h-3.5 w-3.5 text-[hsl(var(--app-primary))]" />
        <span className="text-[12px] text-muted-app">
          本次任务共产出{' '}
          <span className="font-mono-oc text-app font-semibold">
            {assets.length}
          </span>{' '}
          项资产
        </span>
      </div>

      {/* 卡片列表 - 产出资产用卡片展示，视觉权重更高 */}
      <div className="space-y-2">
        {assets.map((a) => (
          <div
            key={a.id}
            className="rounded-lg border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))]/30 p-4 hover:bg-[hsl(var(--app-primary-soft-bg))]/50 transition-colors cursor-pointer"
            onClick={() =>
              navigate(
                a.type === 'experience'
                  ? `/assets/experience?highlight=${a.id}`
                  : `/assets/skill?highlight=${a.id}`,
              )
            }
          >
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] flex items-center justify-center shrink-0">
                {a.type === 'experience' ? (
                  <Sparkles className="h-4 w-4 text-[hsl(var(--app-primary-soft-text))]" />
                ) : (
                  <Zap className="h-4 w-4 text-[hsl(var(--app-success-soft-text))]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <AssetTypeBadge type={a.type} />
                  <span className="font-mono-oc text-[11px] text-[hsl(var(--app-primary))]">
                    {a.id}
                  </span>
                </div>
                <div className="mt-1 text-[13px] text-app font-medium">
                  {a.name}
                </div>
                <div className="mt-1.5 flex items-center gap-3 text-[11px] text-subtle-app">
                  {a.producedAt && (
                    <span className="font-mono-oc">
                      产出于 {relativeTime(a.producedAt)}
                    </span>
                  )}
                  {a.sourceNodeLabel && (
                    <>
                      <span>·</span>
                      <span>来源: {a.sourceNodeLabel}</span>
                    </>
                  )}
                </div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 text-subtle-app shrink-0 mt-1" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ 资产详情面板（右栏） ============

function AssetDetailPanel({
  assets,
  type,
  navigate,
}: {
  assets: TraceAssetRef[];
  type: 'called' | 'produced';
  navigate: ReturnType<typeof useNavigate>;
}) {
  if (assets.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-2 text-[12.5px] text-muted-app px-6">
        <BookOpen className="h-5 w-5 text-subtle-app" />
        <span>{type === 'called' ? '本次 Trace 未调用任何资产' : '本次 Trace 未产出任何资产'}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="px-5 pt-4 pb-3 border-b border-app">
        <div className="flex items-center gap-2">
          {type === 'called' ? (
            <BookOpen className="h-4 w-4 text-[hsl(var(--app-primary-soft-text))]" />
          ) : (
            <Sparkles className="h-4 w-4 text-[hsl(var(--app-primary-soft-text))]" />
          )}
          <h3 className="text-[14px] font-semibold text-app">
            {type === 'called' ? '调用资产详情' : '产出资产详情'}
          </h3>
          <span className="ml-auto text-[11px] font-mono-oc text-subtle-app">
            共 {assets.length} 项
          </span>
        </div>
        <p className="mt-1 text-[12px] text-muted-app">
          {type === 'called'
            ? '以下经验 / 技能在本次任务执行中被调用'
            : '以下经验 / 技能在本次任务执行中被新产出'}
        </p>
      </div>

      <div className="p-4 space-y-3 overflow-auto">
        {assets.map((a) => (
          <div
            key={a.id}
            className="rounded-lg border border-app bg-panel p-4 hover:border-app-strong transition-colors"
          >
            <div className="flex items-center gap-2 mb-2">
              <AssetTypeBadge type={a.type} />
              <span className="font-mono-oc text-[11px] text-muted-app">{a.id}</span>
            </div>
            <div className="text-[13px] font-medium text-app mb-2">{a.name}</div>

            {/* 资产元信息 */}
            <div className="space-y-1.5 text-[11.5px]">
              {type === 'called' && a.callCount && (
                <div className="flex items-center justify-between">
                  <span className="text-subtle-app">调用次数</span>
                  <span className="font-mono-oc text-app">{a.callCount} 次</span>
                </div>
              )}
              {type === 'called' && a.firstCalledNodeLabel && (
                <div className="flex items-center justify-between">
                  <span className="text-subtle-app">首次调用节点</span>
                  <span className="text-app">{a.firstCalledNodeLabel}</span>
                </div>
              )}
              {type === 'produced' && a.producedAt && (
                <div className="flex items-center justify-between">
                  <span className="text-subtle-app">产出时间</span>
                  <span className="font-mono-oc text-app">{relativeTime(a.producedAt)}</span>
                </div>
              )}
              {type === 'produced' && a.sourceNodeLabel && (
                <div className="flex items-center justify-between">
                  <span className="text-subtle-app">来源节点</span>
                  <span className="text-app">{a.sourceNodeLabel}</span>
                </div>
              )}
            </div>

            {/* 跳转按钮 */}
            <button
              onClick={() =>
                navigate(
                  a.type === 'experience'
                    ? `/assets/experience?highlight=${a.id}`
                    : `/assets/skill?highlight=${a.id}`,
                )
              }
              className="mt-3 w-full flex items-center justify-center gap-1.5 h-8 rounded border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[12px] font-medium text-[hsl(var(--app-primary-soft-text))] hover:bg-[hsl(var(--app-primary-soft-bg))]/80 transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
              查看{a.type === 'experience' ? ' Experience' : ' Skill'} 详情
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ 资产类型标签 ============

function AssetTypeBadge({ type }: { type: 'experience' | 'skill' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center h-4 px-1.5 rounded text-[10.5px] font-medium border',
        type === 'experience'
          ? 'bg-[hsl(var(--app-primary-soft-bg))] border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]'
          : 'bg-[hsl(var(--app-success-soft-bg))] border-[hsl(var(--app-success-soft-border))] text-[hsl(var(--app-success-soft-text))]',
      )}
    >
      {type === 'experience' ? 'Exp' : 'Skill'}
    </span>
  );
}

// ============ 事件时间线 ============

function EventTimeline({
  events,
  selectedId,
  onSelect,
}: {
  events: TraceEvent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <ol className="relative pl-5">
      <span className="absolute left-2 top-1 bottom-1 w-px bg-[hsl(var(--app-border))]" />
      {events.map((ev, idx) => {
        const meta = EVENT_META[ev.type];
        const Icon = meta.icon;
        const active = ev.id === selectedId;
        return (
          <li key={ev.id} className="relative pb-3 last:pb-0">
            <span
              className={cn(
                'absolute -left-3 top-1.5 h-4 w-4 rounded-full border flex items-center justify-center',
                meta.dotClass,
              )}
            >
              <Icon className="h-2.5 w-2.5" />
            </span>

            <button
              onClick={() => onSelect(ev.id)}
              className={cn(
                'block w-full text-left rounded border px-3 py-2.5 transition-colors',
                active
                  ? 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))]'
                  : 'border-app bg-panel hover:bg-panel-hover',
              )}
            >
              <div className="flex items-center gap-2">
                <span className="text-[10.5px] text-subtle-app font-mono-oc w-5 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="inline-flex items-center h-4 px-1 rounded text-[10.5px] text-muted-app bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] shrink-0">
                  {meta.label}
                </span>
                <span
                  className={cn(
                    'text-[12.5px] font-medium truncate flex-1',
                    ev.type === 'error'
                      ? 'text-[hsl(var(--app-danger-soft-text))]'
                      : 'text-app',
                  )}
                >
                  {ev.title}
                </span>
                {/* 轻量资产标签 - 只显示小图标 + 数量 */}
                {ev.assetTags && ev.assetTags.length > 0 && (
                  <span className="inline-flex items-center gap-0.5 h-4 px-1.5 rounded text-[10px] font-medium bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))] shrink-0">
                    <BookOpen className="h-2.5 w-2.5" />
                    {ev.assetTags.length}
                  </span>
                )}
                {typeof ev.durationMs === 'number' && (
                  <span className="text-[11px] text-subtle-app font-mono-oc shrink-0">
                    {formatDuration(ev.durationMs)}
                  </span>
                )}
                <ChevronRight
                  className={cn(
                    'h-3.5 w-3.5 shrink-0 transition-colors',
                    active
                      ? 'text-[hsl(var(--app-primary))]'
                      : 'text-subtle-app',
                  )}
                />
              </div>
              <div className="mt-1 pl-[26px] text-[12px] text-muted-app truncate">
                {ev.summary}
              </div>
              <div className="mt-0.5 pl-[26px] text-[11px] text-subtle-app font-mono-oc flex items-center gap-2">
                <span>{formatTime(ev.startedAt)}</span>
                {ev.actor && (
                  <>
                    <span>·</span>
                    <span>{ev.actor}</span>
                  </>
                )}
              </div>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

// ============ 角色协作视图 ============

const PARTICIPATION_STATUS_MAP: Record<AgentParticipationStatus, { label: string; cls: string }> = {
  completed: {
    label: '已完成',
    cls: 'border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] text-[hsl(var(--app-success-soft-text))]',
  },
  participated: {
    label: '已参与',
    cls: 'border-[hsl(var(--app-neutral-soft-border))] bg-[hsl(var(--app-neutral-soft-bg))] text-muted-app',
  },
  abnormal: {
    label: '异常',
    cls: 'border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] text-[hsl(var(--app-danger-soft-text))]',
  },
};

function AgentCollaborationView({
  nodes,
  edges,
  selectedAgentId,
  onSelectAgent,
  onSelectEdge,
}: {
  nodes: TraceAgentNode[];
  edges: TraceAgentEdge[];
  selectedAgentId: string | null;
  onSelectAgent: (agentId: string, eventIds: string[]) => void;
  onSelectEdge: (eventIds: string[]) => void;
}) {
  // 协作概览统计
  const totalMessages = nodes.reduce((s, n) => s + n.messageCount, 0);
  const totalToolCalls = nodes.reduce((s, n) => s + n.toolCalls, 0);
  const totalAssetCalls = nodes.reduce((s, n) => s + n.assetCalls, 0);
  const totalAssetProduced = nodes.reduce((s, n) => s + n.assetProduced, 0);
  const abnormalCount = nodes.filter((n) => n.status === 'abnormal').length;

  // 判断主角色（消息数最多的）
  const maxMessages = Math.max(...nodes.map((n) => n.messageCount));

  return (
    <div className="space-y-5">
      {/* 1. 协作概览区 */}
      <div className="rounded-lg border border-app bg-panel px-4 py-3">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 shrink-0">
            <Network className="h-4 w-4 text-[hsl(var(--app-primary))]" />
            <span className="text-[12px] font-semibold text-app">协作概览</span>
          </div>
          <div className="flex items-center gap-4 flex-1">
            <OverviewMiniInline label="协作角色" value={nodes.length} suffix="个" />
            <OverviewMiniInline label="总消息数" value={totalMessages} suffix="条" />
            <OverviewMiniInline label="工具调用" value={totalToolCalls} suffix="次" />
            <OverviewMiniInline label="调用资产" value={totalAssetCalls} suffix="项" />
            <OverviewMiniInline label="产出资产" value={totalAssetProduced} suffix="项" accent={totalAssetProduced > 0} />
            <OverviewMiniInline label="异常角色" value={abnormalCount} suffix="个" danger={abnormalCount > 0} />
          </div>
        </div>
      </div>

      {/* 2. 角色卡片区 */}
      <div>
        <div className="flex items-center gap-2 mb-2 px-1">
          <Users className="h-3.5 w-3.5 text-subtle-app" />
          <span className="text-[12px] font-semibold text-app uppercase tracking-wider">参与角色</span>
          <span className="text-[11px] text-subtle-app">· 点击角色查看对应时间线节点</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {nodes.map((node) => {
            const isMain = node.messageCount === maxMessages;
            const isSelected = selectedAgentId === node.id;
            const statusInfo = PARTICIPATION_STATUS_MAP[node.status];
            return (
              <button
                key={node.id}
                onClick={() => onSelectAgent(node.id, node.relatedEventIds)}
                className={cn(
                  'rounded-lg border px-3 py-3 text-left transition-all cursor-pointer',
                  isSelected
                    ? 'border-[hsl(var(--app-primary))] bg-[hsl(var(--app-primary-soft-bg))]/40 ring-1 ring-[hsl(var(--app-primary))]/30'
                    : 'border-app bg-panel hover:border-app-strong hover:bg-panel-hover',
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={cn(
                    'h-7 w-7 rounded-full border flex items-center justify-center shrink-0',
                    isMain
                      ? 'bg-[hsl(var(--app-primary-soft-bg))] border-[hsl(var(--app-primary-soft-border))]'
                      : 'bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))]',
                  )}>
                    <Users className={cn(
                      'h-3.5 w-3.5',
                      isMain ? 'text-[hsl(var(--app-primary-soft-text))]' : 'text-muted-app',
                    )} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12px] font-semibold text-app truncate">
                        {node.name}
                      </span>
                      {isMain && (
                        <span className="inline-flex items-center h-[14px] px-1 rounded text-[9px] font-medium bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]">
                          主
                        </span>
                      )}
                    </div>
                    {node.agentId && (
                      <div className="text-[9px] text-subtle-app font-mono-oc opacity-50">
                        {node.agentId}
                      </div>
                    )}
                  </div>
                  <span className={cn(
                    'inline-flex items-center h-[16px] px-1.5 rounded border text-[9px] font-medium shrink-0',
                    statusInfo.cls,
                  )}>
                    {statusInfo.label}
                  </span>
                </div>

                {/* 职责说明 */}
                <div className="text-[11px] text-muted-app leading-snug mb-2 line-clamp-2">
                  {node.responsibility}
                </div>

                {/* 统计指标 */}
                <div className="grid grid-cols-4 gap-1">
                  <StatMini label="消息" value={node.messageCount} icon={<MessageCircle className="h-2.5 w-2.5" />} />
                  <StatMini label="工具" value={node.toolCalls} icon={<Wrench className="h-2.5 w-2.5" />} />
                  <StatMini label="调用" value={node.assetCalls} icon={<BookOpen className="h-2.5 w-2.5" />} />
                  <StatMini label="产出" value={node.assetProduced} icon={<Zap className="h-2.5 w-2.5" />} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. 协作关系区 */}
      <div className="rounded-lg border border-app bg-panel overflow-hidden">
        <div className="px-4 py-3 bg-panel-alt border-b border-app">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="h-3.5 w-3.5 text-subtle-app" />
            <span className="text-[12px] font-semibold text-app">协作关系</span>
            <span className="text-[11px] text-subtle-app">· 点击行查看对应时间线节点</span>
          </div>
        </div>
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-app bg-panel-alt">
              <th className="text-left px-4 py-2.5 text-[11px] text-subtle-app font-medium">发起角色</th>
              <th className="text-center px-2 py-2.5 text-[11px] text-subtle-app font-medium w-8">→</th>
              <th className="text-left px-4 py-2.5 text-[11px] text-subtle-app font-medium">协作角色</th>
              <th className="text-center px-3 py-2.5 text-[11px] text-subtle-app font-medium w-14">次数</th>
              <th className="text-left px-4 py-2.5 text-[11px] text-subtle-app font-medium">协作事项</th>
            </tr>
          </thead>
          <tbody>
            {edges.map((edge, i) => {
              const fromNode = nodes.find((n) => n.id === edge.from);
              const toNode = nodes.find((n) => n.id === edge.to);
              return (
                <tr
                  key={i}
                  onClick={() => onSelectEdge(edge.relatedEventIds)}
                  className="border-b border-app last:border-b-0 cursor-pointer hover:bg-[hsl(var(--app-primary-soft-bg))]/20 transition-colors"
                >
                  <td className="px-4 py-3">
                    <span className="text-app font-medium">{fromNode?.name || edge.from}</span>
                  </td>
                  <td className="px-2 py-3 text-center text-subtle-app">→</td>
                  <td className="px-4 py-3">
                    <span className="text-app font-medium">{toNode?.name || edge.to}</span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-[11px] font-mono-oc font-semibold text-app">
                      {edge.count}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-app">{edge.label || '—'}</span>
                    <span className="ml-2 text-[10px] text-subtle-app font-mono-oc">
                      {edge.relatedEventIds.length} 步
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 联动提示 */}
      {(selectedAgentId || false) && (
        <div className="flex items-center gap-2 px-3 py-2 rounded border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))]/30 text-[11.5px] text-[hsl(var(--app-primary-soft-text))]">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>右侧面板已切换到该角色参与的事件详情</span>
        </div>
      )}
    </div>
  );
}

function OverviewMiniInline({
  label,
  value,
  suffix,
  accent,
  danger,
}: {
  label: string;
  value: number;
  suffix?: string;
  accent?: boolean;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[11px] text-subtle-app">{label}</span>
      <span className={cn(
        'text-[14px] font-bold font-mono-oc leading-none',
        danger ? 'text-[hsl(var(--app-danger-soft-text))]' : accent ? 'text-[hsl(var(--app-primary))]' : 'text-app',
      )}>
        {value}
      </span>
      {suffix && <span className="text-[10px] text-subtle-app">{suffix}</span>}
    </div>
  );
}

function StatMini({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-1 rounded bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] px-1.5 py-1">
      <span className="text-subtle-app">{icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-[9px] text-subtle-app leading-tight">{label}</div>
        <div className="text-[11px] font-semibold text-app font-mono-oc">{value}</div>
      </div>
    </div>
  );
}

// ============ 事件详情面板 ============

function EventDetailPanel({ event }: { event: TraceEvent }) {
  const meta = EVENT_META[event.type];
  const Icon = meta.icon;

  return (
    <div className="flex flex-col">
      <div className="px-5 pt-4 pb-3 border-b border-app">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'h-6 w-6 rounded border flex items-center justify-center',
              meta.dotClass,
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </span>
          <span className="text-[11.5px] text-subtle-app">{meta.label}</span>
          <span className="ml-auto text-[11px] font-mono-oc text-subtle-app">
            {event.id}
          </span>
        </div>
        <h3 className="mt-2 text-[14px] font-semibold text-app leading-snug">
          {event.title}
        </h3>
        <div className="mt-1 text-[12px] text-muted-app leading-relaxed">
          {event.summary}
        </div>
        <div className="mt-2 flex items-center gap-3 text-[11px] text-subtle-app font-mono-oc flex-wrap">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatTime(event.startedAt)}
          </span>
          {typeof event.durationMs === 'number' && (
            <span>耗时 {formatDuration(event.durationMs)}</span>
          )}
          {event.actor && <span>· {event.actor}</span>}
        </div>
        {/* 关联资产标签 */}
        {event.assetTags && event.assetTags.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] text-subtle-app mr-1">关联资产:</span>
            {event.assetTags.map((tag) => (
              <span
                key={tag.id}
                className={cn(
                  'inline-flex items-center gap-1 h-[18px] px-1.5 rounded text-[10px] font-medium border',
                  tag.type === 'experience'
                    ? 'bg-[hsl(var(--app-primary-soft-bg))] border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]'
                    : 'bg-[hsl(var(--app-success-soft-bg))] border-[hsl(var(--app-success-soft-border))] text-[hsl(var(--app-success-soft-text))]',
                )}
              >
                {tag.type === 'experience' ? (
                  <BookOpen className="h-2.5 w-2.5" />
                ) : (
                  <Zap className="h-2.5 w-2.5" />
                )}
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="p-5 space-y-4">
        {event.type === 'user_input' && event.userInput && (
          <KeyValueBlock title="用户 Query" body={event.userInput} />
        )}

        {event.type === 'agent_response' && event.agentText && (
          <KeyValueBlock title="Agent 回复" body={event.agentText} />
        )}

        {event.type === 'llm_call' && event.llm && (
          <>
            <InfoGrid
              rows={[
                { label: '模型', value: <span className="font-mono-oc">{event.llm.model}</span> },
                {
                  label: 'Prompt Tokens',
                  value: (
                    <span className="font-mono-oc">
                      {event.llm.promptTokens.toLocaleString()}
                    </span>
                  ),
                },
                {
                  label: 'Completion Tokens',
                  value: (
                    <span className="font-mono-oc">
                      {event.llm.completionTokens.toLocaleString()}
                    </span>
                  ),
                },
                {
                  label: '合计',
                  value: (
                    <span className="font-mono-oc">
                      {(
                        event.llm.promptTokens + event.llm.completionTokens
                      ).toLocaleString()}
                    </span>
                  ),
                },
              ]}
            />
            <KeyValueBlock title="Prompt 摘要" body={event.llm.promptPreview} />
            <KeyValueBlock
              title="Completion 摘要"
              body={event.llm.completionPreview}
            />
          </>
        )}

        {event.type === 'tool_call' && event.tool && (
          <>
            <InfoGrid
              rows={[
                { label: '工具名', value: <span className="font-mono-oc">{event.tool.name}</span> },
                {
                  label: '状态',
                  value:
                    event.tool.status === 'success' ? (
                      <span className="inline-flex items-center gap-1 text-[hsl(var(--app-success-soft-text))]">
                        <CheckCircle2 className="h-3 w-3" />
                        成功
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[hsl(var(--app-danger-soft-text))]">
                        <XCircle className="h-3 w-3" />
                        失败
                      </span>
                    ),
                },
              ]}
            />
            <KeyValueBlock title="入参" body={event.tool.input} mono />
            <KeyValueBlock title="返回" body={event.tool.output} mono />
          </>
        )}

        {event.type === 'error' && event.error && (
          <div className="rounded border border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] px-3 py-2.5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-[hsl(var(--app-danger-soft-text))]" />
              <span className="text-[12px] font-mono-oc text-[hsl(var(--app-danger-soft-text))]">
                {event.error.code}
              </span>
            </div>
            <div className="mt-1.5 text-[12px] text-muted-app leading-relaxed">
              {event.error.message}
            </div>
          </div>
        )}

        {event.type === 'extraction' && event.extraction && (
          <InfoGrid
            rows={[
              {
                label: '提取状态',
                value: <ExtractionBadge status={event.extraction.status} />,
              },
              {
                label: '产出条数',
                value: (
                  <span className="font-mono-oc">
                    {event.extraction.producedCount}
                  </span>
                ),
              },
            ]}
          />
        )}

        {event.type === 'intermediate' && (
          <div className="flex items-start gap-2 text-[12px] text-muted-app">
            <Info className="h-3.5 w-3.5 text-subtle-app mt-0.5 shrink-0" />
            <span>中间结果事件无专属字段，仅用于串联上下文。</span>
          </div>
        )}

        {event.type === 'task_end' && (
          <div className="flex items-start gap-2 text-[12px] text-muted-app">
            <Info className="h-3.5 w-3.5 text-subtle-app mt-0.5 shrink-0" />
            <span>任务执行已结束。</span>
          </div>
        )}
      </div>
    </div>
  );
}

function KeyValueBlock({
  title,
  body,
  mono,
}: {
  title: string;
  body: string;
  mono?: boolean;
}) {
  return (
    <div>
      <div className="text-[11.5px] text-subtle-app mb-1">{title}</div>
      <div
        className={cn(
          'rounded border border-app bg-panel-alt px-3 py-2 text-[12px] text-app leading-relaxed whitespace-pre-wrap break-words',
          mono && 'font-mono-oc text-[11.5px]',
        )}
      >
        {body}
      </div>
    </div>
  );
}

function InfoGrid({
  rows,
}: {
  rows: { label: string; value: React.ReactNode }[];
}) {
  return (
    <div className="rounded border border-app bg-panel overflow-hidden">
      <table className="w-full text-[12px]">
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.label} className={cn(i !== rows.length - 1 && 'border-b border-app')}>
              <td className="w-[130px] px-3 py-2 text-subtle-app bg-panel-alt align-top">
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

// ============ 审计记录 ============

function AuditList({
  audits,
}: {
  audits: TraceDetailType['audits'];
}) {
  return (
    <div className="rounded border border-app bg-panel">
      <ul className="divide-y divide-[hsl(var(--app-border))]">
        {audits.map((a, i) => (
          <li key={i} className="flex items-start gap-3 px-4 py-2.5">
            <div className="h-6 w-6 rounded-full bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] flex items-center justify-center text-[10px] font-semibold text-app shrink-0 mt-0.5">
              {a.actor.slice(0, 1).toUpperCase()}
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
                  <span className="ml-1 text-subtle-app">（{a.detail}）</span>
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
  );
}

// ============ 通用 Section ============

function Section({
  title,
  icon,
  action,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          {icon && <span className="text-subtle-app">{icon}</span>}
          <h3 className="text-[12px] font-semibold text-app uppercase tracking-wider">
            {title}
          </h3>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}