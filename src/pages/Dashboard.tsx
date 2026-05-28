import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Layers,
  Wrench,
  Inbox,
  TrendingUp,
  ArrowUpRight,
  AlertTriangle,
  Clock,
  CheckCircle2,
  FileText,
  GitBranch,
  Upload,
  ChevronRight,
  Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { EXPERIENCES } from '@/mocks/experiences';
import { SKILLS } from '@/mocks/skills';
import { REVIEW_TICKETS, ACTION_LABEL } from '@/mocks/reviews';

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diffMs / 3600_000);
  if (h < 1) return '刚刚';
  if (h < 24) return `${h} 小时前`;
  const d = Math.floor(h / 24);
  return `${d} 天前`;
}

export default function Dashboard() {
  const navigate = useNavigate();

  const pendingTickets = REVIEW_TICKETS.filter((t) => t.status === 'pending');
  const myTodos = pendingTickets.slice(0, 5);

  // 最近活动（按 mock 数据拼接）
  const recentActivities = [
    ...REVIEW_TICKETS.slice(0, 3).map((t) => ({
      at: t.submittedAt,
      icon: <FileText className="h-3.5 w-3.5" />,
      text: (
        <>
          <span className="font-medium">{t.submittedBy.name}</span>
          <span className="text-muted-app"> 提交了 </span>
          <span className="text-[hsl(var(--app-primary))]">{t.id}</span>
          <span className="text-muted-app"> · {ACTION_LABEL[t.action]} </span>
          <span className="font-mono-oc text-[hsl(var(--app-primary))]">
            {t.assetId}
          </span>
        </>
      ),
    })),
    {
      at: SKILLS[0].updatedAt,
      icon: <GitBranch className="h-3.5 w-3.5" />,
      text: (
        <>
          <span className="font-medium">{SKILLS[0].updatedBy.name}</span>
          <span className="text-muted-app"> 更新了 Skill </span>
          <span className="font-mono-oc text-[hsl(var(--app-primary))]">
            {SKILLS[0].id}
          </span>
          <span className="text-muted-app"> 至 </span>
          <span className="font-mono-oc">{SKILLS[0].version}</span>
        </>
      ),
    },
    {
      at: EXPERIENCES[0].updatedAt,
      icon: <Sparkles className="h-3.5 w-3.5" />,
      text: (
        <>
          <span className="text-muted-app">AI 自动提取了 Experience </span>
          <span className="font-mono-oc text-[hsl(var(--app-primary))]">
            {EXPERIENCES[0].id}
          </span>
        </>
      ),
    },
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

  return (
    <div className="h-full overflow-auto bg-app">
      <div className="px-6 py-6 space-y-5 max-w-[1400px]">
        {/* 欢迎条 */}
        <section className="rounded-lg border border-app bg-gradient-to-br from-[hsl(var(--app-primary-soft-bg))] to-[hsl(var(--app-bg-panel))] px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[hsl(var(--app-primary))]" />
              <h1 className="text-[18px] font-semibold text-app">
                早上好，李婉清
              </h1>
            </div>
            <p className="mt-1 text-[12.5px] text-muted-app leading-relaxed">
              你当前有{' '}
              <span className="font-mono-oc font-semibold text-app">
                {pendingTickets.length}
              </span>{' '}
              单待审工单，其中{' '}
              <span className="font-mono-oc font-semibold text-[hsl(var(--app-danger))]">
                {
                  pendingTickets.filter((t) => t.slaHours <= 6).length
                }
              </span>{' '}
              单临期；AI 本月已从任务追溯自动提取{' '}
              <span className="font-mono-oc font-semibold text-app">93</span>{' '}
              条 Experience。
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigate('/review')}
              className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-app hover:border-app-strong transition-colors"
            >
              <Inbox className="h-3.5 w-3.5" />
              打开待审中心
            </button>
            <button
              onClick={() => navigate('/assets/skill/upload')}
              className="flex items-center gap-1.5 h-8 px-3 rounded bg-[hsl(var(--app-primary))] text-[12px] font-medium text-white hover:bg-[hsl(var(--app-primary-hover))] transition-colors"
            >
              <Upload className="h-3.5 w-3.5" />
              上传 Skill
            </button>
          </div>
        </section>

        {/* 关键指标 */}
        <section>
          <SectionHeader title="关键指标" />
          <div className="grid grid-cols-4 gap-3">
            <MetricCard
              icon={<Layers className="h-4 w-4" />}
              label="Experience 资产"
              value={EXPERIENCES.length.toLocaleString()}
              suffix="条"
              delta="+12.4%"
              deltaTone="positive"
              onClick={() => navigate('/assets/experience')}
            />
            <MetricCard
              icon={<Wrench className="h-4 w-4" />}
              label="Skill 资产"
              value={SKILLS.length.toLocaleString()}
              suffix="个"
              delta="+8.2%"
              deltaTone="positive"
              onClick={() => navigate('/assets/skill')}
            />
            <MetricCard
              icon={<Inbox className="h-4 w-4" />}
              label="待审工单"
              value={pendingTickets.length.toString()}
              suffix="单"
              sublabel={`临期 ${pendingTickets.filter((t) => t.slaHours <= 6).length} 单`}
              warn={pendingTickets.some((t) => t.slaHours <= 6)}
              onClick={() => navigate('/review')}
            />
            <MetricCard
              icon={<TrendingUp className="h-4 w-4" />}
              label="本月 AI 自动凝练"
              value="93"
              suffix="条"
              sublabel="占新增 72.7%"
              accent
            />
          </div>
        </section>

        {/* 两列：待办 + 最近活动 */}
        <div className="grid grid-cols-[1.3fr_1fr] gap-4">
          <section>
            <SectionHeader
              title="我的待办"
              action={
                <button
                  onClick={() => navigate('/review')}
                  className="flex items-center gap-0.5 text-[11.5px] text-[hsl(var(--app-primary))] hover:text-[hsl(var(--app-primary-hover))] transition-colors"
                >
                  全部待审
                  <ChevronRight className="h-3 w-3" />
                </button>
              }
            />
            <div className="rounded border border-app bg-panel">
              {myTodos.length > 0 ? (
                <ul className="divide-y divide-[hsl(var(--app-border))]">
                  {myTodos.map((t) => {
                    const overdue = t.slaHours <= 6;
                    return (
                      <li
                        key={t.id}
                        onClick={() => navigate(`/review/${t.id}`)}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-panel-hover cursor-pointer transition-colors"
                      >
                        <div
                          className={cn(
                            'h-7 w-7 rounded flex items-center justify-center shrink-0',
                            overdue
                              ? 'bg-[hsl(var(--app-danger-soft-bg))] border border-[hsl(var(--app-danger-soft-border))] text-[hsl(var(--app-danger))]'
                              : 'bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
                          )}
                        >
                          {overdue ? (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-oc text-[12px] text-[hsl(var(--app-primary))]">
                              {t.id}
                            </span>
                            <span className="inline-flex items-center h-4 px-1.5 rounded text-[10.5px] bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app">
                              {t.assetType === 'skill' ? 'Skill' : 'Experience'}
                            </span>
                            <span className="inline-flex items-center h-4 px-1.5 rounded text-[10.5px] bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]">
                              {ACTION_LABEL[t.action]}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[12.5px] text-app truncate">
                            {t.assetTitle}
                          </div>
                          <div className="mt-0.5 text-[11px] text-subtle-app">
                            {t.submittedBy.name} · {relativeTime(t.submittedAt)}
                          </div>
                        </div>
                        <div
                          className={cn(
                            'text-[11.5px] font-mono-oc shrink-0 flex items-center gap-1',
                            overdue
                              ? 'text-[hsl(var(--app-danger))]'
                              : t.slaHours <= 12
                              ? 'text-[hsl(var(--app-warning))]'
                              : 'text-muted-app',
                          )}
                        >
                          <Clock className="h-3 w-3" />
                          {t.slaHours}h
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="px-4 py-10 text-center">
                  <CheckCircle2 className="h-8 w-8 text-[hsl(var(--app-success))] mx-auto mb-2 opacity-60" />
                  <p className="text-[13px] text-muted-app">暂无待办工单</p>
                </div>
              )}
            </div>
          </section>

          <section>
            <SectionHeader
              title="最近活动"
              action={
                <span className="flex items-center gap-1 text-[11.5px] text-subtle-app">
                  <Activity className="h-3 w-3" />
                  实时
                </span>
              }
            />
            <div className="rounded border border-app bg-panel">
              <ul className="divide-y divide-[hsl(var(--app-border))]">
                {recentActivities.map((a, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 px-4 py-3"
                  >
                    <div className="h-6 w-6 rounded-full bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] flex items-center justify-center text-muted-app shrink-0 mt-0.5">
                      {a.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12.5px] text-app leading-relaxed">
                        {a.text}
                      </div>
                      <div className="mt-0.5 text-[11px] text-subtle-app font-mono-oc">
                        {relativeTime(a.at)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* 快捷入口 */}
        <section>
          <SectionHeader title="快捷入口" />
          <div className="grid grid-cols-4 gap-3">
            <ShortcutCard
              icon={<Layers className="h-4 w-4" />}
              title="Experience 列表"
              desc="查看经验资产 · 筛选治理状态"
              onClick={() => navigate('/assets/experience')}
            />
            <ShortcutCard
              icon={<Wrench className="h-4 w-4" />}
              title="Skill 列表"
              desc="浏览能力资产 · 发起修订"
              onClick={() => navigate('/assets/skill')}
            />
            <ShortcutCard
              icon={<Upload className="h-4 w-4" />}
              title="上传 Skill"
              desc="人工提交 Skill 资产"
              onClick={() => navigate('/assets/skill/upload')}
              accent
            />
            <ShortcutCard
              icon={<Inbox className="h-4 w-4" />}
              title="待审中心"
              desc="审核 Experience / Skill 变更"
              onClick={() => navigate('/review')}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-2.5">
      <h2 className="text-[13px] font-semibold text-app">{title}</h2>
      {action}
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  suffix,
  sublabel,
  delta,
  deltaTone,
  accent,
  warn,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  suffix?: string;
  sublabel?: string;
  delta?: string;
  deltaTone?: 'positive' | 'negative';
  accent?: boolean;
  warn?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        'text-left rounded border bg-panel px-4 py-3 transition-colors',
        onClick
          ? 'border-app hover:border-app-strong hover:bg-panel-hover cursor-pointer'
          : 'border-app cursor-default',
      )}
    >
      <div className="flex items-center gap-2">
        <div
          className={cn(
            'h-7 w-7 rounded flex items-center justify-center',
            accent
              ? 'bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]'
              : warn
              ? 'bg-[hsl(var(--app-warning-soft-bg))] border border-[hsl(var(--app-warning-soft-border))] text-[hsl(var(--app-warning))]'
              : 'bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
          )}
        >
          {icon}
        </div>
        <span className="text-[11.5px] text-subtle-app">{label}</span>
        {onClick && (
          <ArrowUpRight className="h-3 w-3 text-subtle-app ml-auto" />
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="text-[22px] font-semibold text-app font-mono-oc leading-none">
          {value}
        </span>
        {suffix && <span className="text-[11px] text-subtle-app">{suffix}</span>}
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
        <div className="mt-1.5 text-[11px] text-subtle-app">{sublabel}</div>
      )}
    </button>
  );
}

function ShortcutCard({
  icon,
  title,
  desc,
  onClick,
  accent,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  onClick: () => void;
  accent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'text-left rounded border bg-panel px-4 py-3 transition-colors group',
        accent
          ? 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] hover:border-[hsl(var(--app-primary))]'
          : 'border-app hover:border-app-strong hover:bg-panel-hover',
      )}
    >
      <div className="flex items-center gap-2">
        <div
          className={cn(
            'h-8 w-8 rounded flex items-center justify-center',
            accent
              ? 'bg-panel text-[hsl(var(--app-primary))] border border-[hsl(var(--app-primary-soft-border))]'
              : 'bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
          )}
        >
          {icon}
        </div>
        <ArrowUpRight
          className={cn(
            'h-3.5 w-3.5 ml-auto transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
            accent ? 'text-[hsl(var(--app-primary))]' : 'text-subtle-app',
          )}
        />
      </div>
      <div className="mt-2 text-[13px] font-medium text-app">{title}</div>
      <div className="mt-0.5 text-[11.5px] text-muted-app leading-relaxed">
        {desc}
      </div>
    </button>
  );
}