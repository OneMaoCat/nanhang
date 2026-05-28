import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  CornerUpLeft,
  ExternalLink,
  Clock,
  AlertTriangle,
  Info,
  Minus,
  Plus,
  User,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  buildReviewTicketDetail,
  ACTION_LABEL,
  STATUS_LABEL,
  PRIORITY_LABEL,
} from '@/mocks/reviews';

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
  return `${d} 天前`;
}

export default function ReviewDetail() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  const [comment, setComment] = useState('');
  const detail = useMemo(
    () => (ticketId ? buildReviewTicketDetail(ticketId) : null),
    [ticketId],
  );

  if (!detail) {
    return (
      <div className="flex items-center justify-center h-full text-[13px] text-muted-app">
        未找到工单
      </div>
    );
  }

  const overdue = detail.status === 'pending' && detail.slaHours <= 6;

  return (
    <div className="flex flex-col h-full">
      {/* 页头 */}
      <div className="px-6 pt-5 pb-4 border-b border-app bg-panel">
        <div className="flex items-center gap-1 text-[12px] text-subtle-app mb-2">
          <button
            onClick={() => navigate('/review')}
            className="hover:text-app transition-colors"
          >
            治理
          </button>
          <span>/</span>
          <button
            onClick={() => navigate('/review')}
            className="hover:text-app transition-colors"
          >
            待审中心
          </button>
          <span>/</span>
          <span className="font-mono-oc text-muted-app">{detail.id}</span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <button
              onClick={() => navigate('/review')}
              className="h-8 w-8 rounded border border-app bg-panel hover:border-app-strong flex items-center justify-center text-muted-app hover:text-app transition-colors mt-0.5"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-[18px] font-semibold text-app leading-tight">
                  {detail.assetTitle}
                </h1>
                <span className="inline-flex items-center h-5 px-1.5 rounded text-[11px] bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app">
                  {detail.assetType === 'skill' ? 'Skill' : 'Experience'}
                </span>
                <span className="inline-flex items-center h-5 px-1.5 rounded text-[11px] bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]">
                  {ACTION_LABEL[detail.action]}
                </span>
                <StatusBadge status={detail.status} />
                {overdue && (
                  <span className="inline-flex items-center gap-1 h-5 px-1.5 rounded text-[11px] bg-[hsl(var(--app-danger-soft-bg))] border border-[hsl(var(--app-danger-soft-border))] text-[hsl(var(--app-danger))]">
                    <AlertTriangle className="h-3 w-3" />
                    临期
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex items-center gap-3 text-[11.5px] text-muted-app">
                <span className="font-mono-oc">{detail.id}</span>
                <span>·</span>
                <span className="font-mono-oc text-[hsl(var(--app-primary))]">
                  {detail.assetId}
                </span>
                <span>·</span>
                <span>{detail.domain}</span>
                <span>·</span>
                <span>优先级 {PRIORITY_LABEL[detail.priority]}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 主体：左 diff + 右侧栏 */}
      <div className="flex-1 min-h-0 flex overflow-hidden bg-app">
        {/* 左：工单摘要 + diff */}
        <div className="flex-1 min-w-0 overflow-auto px-6 py-5">
          <Section title="工单摘要">
            <div className="rounded border border-app bg-panel px-4 py-3">
              <p className="text-[13px] text-app leading-relaxed">
                {detail.summary}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-4 pt-3 border-t border-app text-[11.5px]">
                <div className="space-y-0.5">
                  <div className="text-subtle-app">提交人</div>
                  <div className="flex items-center gap-1.5 text-app">
                    <div className="h-5 w-5 rounded-full bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] flex items-center justify-center text-[10px] font-semibold">
                      {detail.submittedBy.name.slice(0, 1)}
                    </div>
                    <span>{detail.submittedBy.name}</span>
                    <span className="text-subtle-app font-mono-oc">· {detail.submittedBy.role}</span>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-subtle-app">提交时间</div>
                  <div className="text-app font-mono-oc">
                    {formatTime(detail.submittedAt)}
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-subtle-app">SLA 剩余</div>
                  <div
                    className={cn(
                      'font-mono-oc flex items-center gap-1',
                      overdue
                        ? 'text-[hsl(var(--app-danger))]'
                        : detail.slaHours <= 12
                        ? 'text-[hsl(var(--app-warning))]'
                        : 'text-app',
                    )}
                  >
                    <Clock className="h-3 w-3" />
                    {detail.status === 'pending' ? `${detail.slaHours}h` : '—'}
                  </div>
                </div>
              </div>
            </div>
          </Section>

          <Section title="字段变更">
            <div className="rounded border border-app bg-panel overflow-hidden">
              <div className="grid grid-cols-[160px_1fr_1fr] border-b border-app bg-panel-alt text-[11px] font-semibold text-subtle-app uppercase tracking-wider">
                <div className="px-3 py-2">字段</div>
                <div className="px-3 py-2 border-l border-app">变更前</div>
                <div className="px-3 py-2 border-l border-app">变更后</div>
              </div>
              {detail.diff.map((row, i) => (
                <div
                  key={row.field}
                  className={cn(
                    'grid grid-cols-[160px_1fr_1fr]',
                    i !== detail.diff.length - 1 && 'border-b border-app',
                  )}
                >
                  <div className="px-3 py-2.5 bg-panel-alt text-[12px] text-app font-medium">
                    {row.field}
                  </div>
                  <div
                    className={cn(
                      'px-3 py-2.5 border-l border-app text-[12px] flex items-start gap-2 leading-relaxed',
                      row.changed
                        ? 'bg-[hsl(var(--app-danger-soft-bg))] text-[hsl(var(--app-danger))]'
                        : 'text-muted-app',
                    )}
                  >
                    {row.changed && (
                      <Minus className="h-3 w-3 mt-1 shrink-0" />
                    )}
                    <span className="break-all">{row.before}</span>
                  </div>
                  <div
                    className={cn(
                      'px-3 py-2.5 border-l border-app text-[12px] flex items-start gap-2 leading-relaxed',
                      row.changed
                        ? 'bg-[hsl(var(--app-success-soft-bg))] text-[hsl(var(--app-success))]'
                        : 'text-muted-app',
                    )}
                  >
                    {row.changed && (
                      <Plus className="h-3 w-3 mt-1 shrink-0" />
                    )}
                    <span className="break-all">{row.after}</span>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="影响范围">
            <div className="rounded border border-app bg-panel px-4 py-3 text-[12.5px] text-app leading-relaxed">
              <div className="flex items-start gap-2">
                <Info className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[hsl(var(--app-primary))]" />
                <span>{detail.affectedScope}</span>
              </div>
            </div>
          </Section>

          <Section title="审核评论">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="填写审核意见；若驳回或退回请说明理由"
              rows={3}
              className="w-full px-3 py-2 rounded border border-app bg-panel text-[13px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none leading-relaxed resize-none"
            />
          </Section>
        </div>

        {/* 右：相关链接 + 工单历史 */}
        <aside className="w-[280px] shrink-0 border-l border-app bg-panel-alt overflow-auto">
          <div className="p-4 space-y-5">
            <div>
              <h3 className="text-[11.5px] font-semibold text-app uppercase tracking-wider mb-2">
                相关链接
              </h3>
              <ul className="space-y-1.5">
                {detail.relatedLinks.map((l) => (
                  <li key={l.label}>
                    <button
                      onClick={() => {
                        if (l.href.startsWith('/')) navigate(l.href);
                      }}
                      className="flex items-center gap-1.5 text-[12px] text-[hsl(var(--app-primary))] hover:text-[hsl(var(--app-primary-hover))] transition-colors"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11.5px] font-semibold text-app uppercase tracking-wider mb-2">
                工单历史
              </h3>
              <ol className="relative border-l border-app ml-1.5 space-y-3 pl-4">
                {detail.history.map((h, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[19px] top-1 h-2 w-2 rounded-full bg-[hsl(var(--app-primary))] border-2 border-panel" />
                    <div className="text-[12px] text-app leading-relaxed">
                      <span className="font-medium">{h.actor}</span>
                      <span className="ml-1 text-muted-app">· {h.action}</span>
                    </div>
                    {h.detail && (
                      <div className="mt-0.5 text-[11.5px] text-muted-app leading-relaxed">
                        {h.detail}
                      </div>
                    )}
                    <div className="mt-0.5 text-[11px] text-subtle-app font-mono-oc">
                      {relativeTime(h.at)}
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="text-[11.5px] font-semibold text-app uppercase tracking-wider mb-2">
                审核人
              </h3>
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] flex items-center justify-center text-[10px] font-semibold text-app">
                  {(detail.assignedTo || '李婉清').slice(0, 1)}
                </div>
                <div className="text-[12px] text-app">
                  {detail.assignedTo || '李婉清'}
                  <span className="ml-1 text-subtle-app text-[11px] font-mono-oc">
                    · admin
                  </span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* 底部操作条 */}
      <footer className="border-t border-app bg-panel px-6 py-3 flex items-center gap-2">
        <button
          onClick={() => navigate('/review')}
          className="h-8 px-3 rounded text-[12px] text-muted-app hover:text-app transition-colors"
        >
          返回列表
        </button>
        <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
          <FileText className="h-3.5 w-3.5" />
          查看完整资产
        </button>
        <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
          <User className="h-3.5 w-3.5" />
          转派
        </button>

        <div className="flex-1" />

        {detail.status === 'pending' && (
          <>
            <button
              title="退回由提交人修改后重新提交（功能待确认）"
              className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors"
            >
              <CornerUpLeft className="h-3.5 w-3.5" />
              退回修改
              <span className="ml-0.5 text-[10px] text-subtle-app">[待确认]</span>
            </button>
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] text-[12px] text-[hsl(var(--app-danger))] hover:border-[hsl(var(--app-danger))] transition-colors">
              <XCircle className="h-3.5 w-3.5" />
              驳回
            </button>
            <button className="flex items-center gap-1.5 h-8 px-4 rounded bg-[hsl(var(--app-success))] text-[12px] font-medium text-white hover:opacity-90 transition-opacity">
              <CheckCircle2 className="h-3.5 w-3.5" />
              通过
            </button>
          </>
        )}
        {detail.status !== 'pending' && (
          <span className="text-[12px] text-muted-app">
            当前工单已终态（{STATUS_LABEL[detail.status]}），无可用审核动作
          </span>
        )}
      </footer>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-5">
      <h3 className="text-[12px] font-semibold text-app uppercase tracking-wider mb-2">
        {title}
      </h3>
      {children}
    </section>
  );
}

function StatusBadge({
  status,
}: {
  status: 'pending' | 'approved' | 'rejected' | 'returned';
}) {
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