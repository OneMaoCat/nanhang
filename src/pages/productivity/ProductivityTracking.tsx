import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  Zap,
  AlertTriangle,
  ChevronRight,
  RefreshCw,
  Search,
  FileText,
  Code2,
  BarChart3,
  Brain,
  BookOpen,
  ArrowRight,
  Coins,
  Timer,
  Cpu,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type TimeRange = '7d' | '30d' | '90d';

// ── 层次一：产出能力 ──────────────────────────────────────
const CAPABILITY_DATA = {
  validInput: 5221,
  workflowCount: 1.2,
  successRate: 87.1,
  tasksDone: 4501,
};

// ── 层次二：产出效率 ──────────────────────────────────────
const EFFICIENCY_DATA = [
  {
    key: 'token',
    icon: Cpu,
    label: 'Token 效率',
    formula: '任务完成量 / Token 消耗',
    value: '0.18',
    unit: 'tasks / 1K token',
    delta: '+3.2%',
    positive: true,
  },
  {
    key: 'cost',
    icon: Coins,
    label: '费用效率',
    formula: '任务完成量 / 费用',
    value: '12.3',
    unit: 'tasks / ¥',
    delta: '+8.7%',
    positive: true,
  },
  {
    key: 'time',
    icon: Timer,
    label: '时间效率',
    formula: '任务完成量 / 用时',
    value: '8.5',
    unit: 'tasks / h',
    delta: '+5.1%',
    positive: true,
  },
];

// ── 层次三：效能提升 ──────────────────────────────────────
const ENHANCEMENT_DATA = [
  {
    key: 'cost-drop',
    label: '成本下降率',
    formula: '人工费用成本 / MC 费用成本',
    ratio: 6.8,
    humanLabel: '人工费用',
    humanValue: 34000,
    mcLabel: 'MC 费用',
    mcValue: 5000,
    unit: '¥/月',
    desc: '使用 MC 后费用降至人工成本的 14.7%',
  },
  {
    key: 'time-drop',
    label: '时间成本下降率',
    formula: '人工时间成本 / MC 时间成本',
    ratio: 4.2,
    humanLabel: '人工耗时',
    humanValue: 840,
    mcLabel: 'MC 耗时',
    mcValue: 200,
    unit: 'h/月',
    desc: '使用 MC 后耗时降至人工的 23.8%',
  },
];

// ── 场景卡片 ─────────────────────────────────────────────
const SCENE_CARDS = [
  {
    id: 'research',
    name: '需求调研',
    icon: Search,
    path: '/productivity/research',
    taskCount: 342,
    completionRate: 89.2,
    prevCompletionRate: 87.5,
    speedFactor: 2.8,
    costSaving: '节省 42%',
    threshold: 80,
  },
  {
    id: 'nl-query',
    name: 'NL取数',
    icon: FileText,
    path: '/productivity/nl-query',
    taskCount: 1287,
    completionRate: 76.4,
    prevCompletionRate: 79.1,
    speedFactor: 3.2,
    costSaving: '节省 58%',
    threshold: 80,
  },
  {
    id: 'model-prod',
    name: '模型生产',
    icon: Brain,
    path: '/productivity/model-prod',
    taskCount: 156,
    completionRate: 91.7,
    prevCompletionRate: 90.3,
    speedFactor: 4.1,
    costSaving: '节省 65%',
    threshold: 85,
  },
  {
    id: 'code-trans',
    name: '代码转译',
    icon: Code2,
    path: '/productivity/code-trans',
    taskCount: 523,
    completionRate: 94.3,
    prevCompletionRate: 93.8,
    speedFactor: 5.6,
    costSaving: '节省 71%',
    threshold: 90,
  },
  {
    id: 'report',
    name: '结构汇报',
    icon: BarChart3,
    path: '/productivity/report',
    taskCount: 89,
    completionRate: 87.6,
    prevCompletionRate: 85.2,
    speedFactor: 2.4,
    costSaving: '节省 38%',
    threshold: 80,
  },
  {
    id: 'knowledge',
    name: '智能经验库',
    icon: BookOpen,
    path: '/productivity/knowledge',
    taskCount: 2104,
    completionRate: 82.1,
    prevCompletionRate: 80.9,
    speedFactor: 1.8,
    costSaving: '节省 45%',
    threshold: 75,
  },
];

const TREND_WEEKS = [
  { week: '第 1 周', rate: 82.3, speed: 3.0, tasks: 4102 },
  { week: '第 2 周', rate: 83.7, speed: 3.1, tasks: 4356 },
  { week: '第 3 周', rate: 84.1, speed: 3.3, tasks: 4489 },
  { week: '第 4 周', rate: 84.9, speed: 3.4, tasks: 4501 },
];

// ── 分层标签 ─────────────────────────────────────────────
function LayerLabel({ num, title }: { num: string; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="inline-flex items-center justify-center h-5 w-5 rounded text-[10px] font-bold bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]">
        {num}
      </span>
      <span className="text-[12px] font-semibold text-app">{title}</span>
    </div>
  );
}

export default function ProductivityTracking() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');

  const timeRangeLabel: Record<TimeRange, string> = {
    '7d': '近 7 天',
    '30d': '近 30 天',
    '90d': '近 90 天',
  };

  return (
    <div className="flex flex-col h-full bg-app">
      {/* 页面标题区 */}
      <header className="px-6 pt-5 pb-4 border-b border-app bg-panel">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[20px] font-semibold text-app leading-tight">生产力跟盯</h1>
            <p className="mt-1 text-[13px] text-muted-app">
              产出能力 · 产出效率 · 效能提升 三层指标全景
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-subtle-app flex items-center gap-1">
              <RefreshCw className="h-3 w-3" />
              数据更新于 5 分钟前
            </span>
            <div className="flex items-center h-7 rounded border border-app bg-panel-alt overflow-hidden">
              {(['7d', '30d', '90d'] as TimeRange[]).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={cn(
                    'h-full px-2.5 text-[11px] font-medium transition-colors',
                    timeRange === range
                      ? 'bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))] border-x border-[hsl(var(--app-primary-soft-border))]'
                      : 'text-muted-app hover:text-app',
                  )}
                >
                  {timeRangeLabel[range]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-auto p-6 space-y-5">

        {/* ── 三层指标总览 ─────────────────────────────── */}
        <section className="rounded-lg border border-app bg-panel overflow-hidden">
          <div className="px-4 py-3 border-b border-app bg-panel-alt flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 text-subtle-app" />
            <span className="text-[12px] font-semibold text-app uppercase tracking-wider">
              生产力指标总览
            </span>
            <span className="text-[11px] text-subtle-app font-normal normal-case tracking-normal ml-1">
              · {timeRangeLabel[timeRange]}
            </span>
          </div>

          <div className="p-4 space-y-5">

            {/* 层次一：产出能力 */}
            <div>
              <LayerLabel num="1" title="产出能力 — 衡量 MG 的产出量" />
              <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1.15fr] items-center gap-2">
                {/* 有效输入 */}
                <CapabilityCard
                  label="有效输入"
                  value={CAPABILITY_DATA.validInput.toLocaleString()}
                  unit="条"
                  sublabel="有效触发任务的输入数"
                />
                <OperatorDot />
                {/* 工作流执行数量 */}
                <CapabilityCard
                  label="工作流执行数量"
                  value={`${CAPABILITY_DATA.workflowCount}x`}
                  unit="/ 输入"
                  sublabel="每次输入平均执行次数"
                />
                <OperatorDot />
                {/* 工作流执行成功率 */}
                <CapabilityCard
                  label="工作流执行成功率"
                  value={`${CAPABILITY_DATA.successRate}%`}
                  unit=""
                  sublabel="成功完成的执行占比"
                />
                {/* 等号箭头 */}
                <div className="flex flex-col items-center gap-0.5 px-1">
                  <ArrowRight className="h-4 w-4 text-subtle-app" />
                  <span className="text-[9px] text-subtle-app">= 积</span>
                </div>
                {/* 任务完成量（结果卡） */}
                <div className="rounded-lg border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] px-4 py-3">
                  <div className="text-[10.5px] text-[hsl(var(--app-primary-soft-text))] mb-1 font-medium">
                    任务完成量
                  </div>
                  <div className="text-[26px] font-bold font-mono-oc text-[hsl(var(--app-primary-soft-text))] leading-none">
                    {CAPABILITY_DATA.tasksDone.toLocaleString()}
                  </div>
                  <div className="mt-1 text-[10.5px] text-[hsl(var(--app-primary-soft-text))]/70">
                    = 有效输入 × 执行数 × 成功率
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-app" />

            {/* 层次二：产出效率 */}
            <div>
              <LayerLabel num="2" title="产出效率 — 衡量 MG 每单位消耗产出的任务量" />
              <div className="grid grid-cols-3 gap-3">
                {EFFICIENCY_DATA.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.key}
                      className="rounded-lg border border-app bg-[hsl(var(--app-neutral-soft-bg))] px-4 py-3"
                    >
                      <div className="flex items-center gap-1.5 mb-2">
                        <Icon className="h-3.5 w-3.5 text-muted-app" />
                        <span className="text-[11px] text-muted-app font-medium">{item.label}</span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[22px] font-bold font-mono-oc text-app leading-none">
                          {item.value}
                        </span>
                        <span className="text-[11px] text-subtle-app">{item.unit}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[10.5px] text-subtle-app">{item.formula}</span>
                        <div className={cn('flex items-center gap-0.5', item.positive ? 'text-[hsl(var(--app-success))]' : 'text-[hsl(var(--app-danger))]')}>
                          {item.positive
                            ? <TrendingUp className="h-3 w-3" />
                            : <TrendingDown className="h-3 w-3" />
                          }
                          <span className="text-[11px] font-mono-oc">{item.delta}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-app" />

            {/* 层次三：效能提升 */}
            <div>
              <LayerLabel num="3" title="效能提升 — 衡量 MC 产出相比人类的提升幅度" />
              <div className="grid grid-cols-2 gap-3">
                {ENHANCEMENT_DATA.map((item) => {
                  const humanBarWidth = 100;
                  const mcBarWidth = Math.round((item.mcValue / item.humanValue) * 100);
                  return (
                    <div
                      key={item.key}
                      className="rounded-lg border border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] px-4 py-3"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="text-[11px] text-[hsl(var(--app-success))] font-medium mb-0.5">
                            {item.label}
                          </div>
                          <div className="text-[10px] text-subtle-app">{item.formula}</div>
                        </div>
                        <div className="flex items-baseline gap-1 shrink-0 ml-3">
                          <span className="text-[26px] font-bold font-mono-oc text-[hsl(var(--app-success))] leading-none">
                            {item.ratio}x
                          </span>
                        </div>
                      </div>
                      {/* 对比柱 */}
                      <div className="space-y-1.5 mt-3">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 w-16 shrink-0">
                            <Users className="h-3 w-3 text-subtle-app" />
                            <span className="text-[10px] text-subtle-app">{item.humanLabel}</span>
                          </div>
                          <div className="flex-1 h-3.5 rounded bg-[hsl(var(--app-neutral-soft-bg))] overflow-hidden">
                            <div
                              className="h-full rounded bg-[hsl(var(--app-neutral-soft-border))]"
                              style={{ width: `${humanBarWidth}%` }}
                            />
                          </div>
                          <span className="text-[10.5px] font-mono-oc text-app w-16 text-right shrink-0">
                            {item.humanValue.toLocaleString()} {item.unit}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 w-16 shrink-0">
                            <Zap className="h-3 w-3 text-[hsl(var(--app-success))]" />
                            <span className="text-[10px] text-[hsl(var(--app-success))]">{item.mcLabel}</span>
                          </div>
                          <div className="flex-1 h-3.5 rounded bg-[hsl(var(--app-neutral-soft-bg))] overflow-hidden">
                            <div
                              className="h-full rounded bg-[hsl(var(--app-success))]"
                              style={{ width: `${mcBarWidth}%`, opacity: 0.7 }}
                            />
                          </div>
                          <span className="text-[10.5px] font-mono-oc text-[hsl(var(--app-success))] w-16 text-right shrink-0">
                            {item.mcValue.toLocaleString()} {item.unit}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2.5 text-[10.5px] text-[hsl(var(--app-success))]">
                        {item.desc}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── 场景卡片区 ───────────────────────────────── */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[12px] font-semibold text-app">场景明细</span>
            <span className="text-[11px] text-subtle-app">· 5+1 场景产出与完成率</span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {SCENE_CARDS.map((scene) => {
              const Icon = scene.icon;
              const isWarning = scene.completionRate < scene.threshold;
              const rateDiff = (scene.completionRate - scene.prevCompletionRate).toFixed(1);
              const isPositive = parseFloat(rateDiff) >= 0;

              return (
                <button
                  key={scene.id}
                  onClick={() => navigate(scene.path)}
                  className={cn(
                    'rounded-lg border px-5 py-4 text-left transition-all cursor-pointer group',
                    isWarning
                      ? 'border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))]/20 hover:bg-[hsl(var(--app-danger-soft-bg))]/40'
                      : 'border-app bg-panel hover:border-app-strong hover:bg-panel-hover',
                  )}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          'h-8 w-8 rounded-lg border flex items-center justify-center',
                          isWarning
                            ? 'bg-[hsl(var(--app-danger-soft-bg))] border-[hsl(var(--app-danger-soft-border))]'
                            : 'bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))]',
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-4 w-4',
                            isWarning ? 'text-[hsl(var(--app-danger))]' : 'text-muted-app',
                          )}
                        />
                      </div>
                      <span className="text-[14px] font-semibold text-app">{scene.name}</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-subtle-app group-hover:text-app transition-colors" />
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <div className="text-[11px] text-subtle-app mb-0.5">任务完成量</div>
                      <div className="text-[18px] font-bold font-mono-oc text-app leading-none">
                        {scene.taskCount.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-subtle-app mb-0.5">完成率</div>
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className={cn(
                            'text-[18px] font-bold font-mono-oc leading-none',
                            isWarning ? 'text-[hsl(var(--app-danger))]' : 'text-app',
                          )}
                        >
                          {scene.completionRate}%
                        </span>
                        {isWarning && (
                          <AlertTriangle className="h-3 w-3 text-[hsl(var(--app-danger))]" />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-2.5 border-t border-app">
                    <div className="flex items-center gap-1.5">
                      <Zap className="h-3 w-3 text-[hsl(var(--app-primary))]" />
                      <span className="text-[12px] font-medium text-[hsl(var(--app-primary))]">
                        快 {scene.speedFactor}x
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3 w-3 text-[hsl(var(--app-success))]" />
                      <span className="text-[12px] text-[hsl(var(--app-success))]">
                        {scene.costSaving}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 ml-auto">
                      {isPositive ? (
                        <TrendingUp className="h-3 w-3 text-[hsl(var(--app-success))]" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-[hsl(var(--app-danger))]" />
                      )}
                      <span
                        className={cn(
                          'text-[11px] font-mono-oc',
                          isPositive ? 'text-[hsl(var(--app-success))]' : 'text-[hsl(var(--app-danger))]',
                        )}
                      >
                        {isPositive ? '+' : ''}{rateDiff}%
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── 综合生产力趋势 ────────────────────────────── */}
        <section className="rounded-lg border border-app bg-panel overflow-hidden">
          <div className="px-4 py-3 border-b border-app bg-panel-alt flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 text-subtle-app" />
            <span className="text-[12px] font-semibold text-app uppercase tracking-wider">
              综合生产力趋势
            </span>
            <span className="text-[11px] text-subtle-app font-normal normal-case tracking-normal ml-1">
              · 全场景加权汇总
            </span>
          </div>
          <div className="p-4">
            <div className="space-y-1">
              <div className="grid grid-cols-[80px_1fr_70px_1fr_70px_1fr_70px] gap-2 text-[11px] text-subtle-app pb-1.5 border-b border-app">
                <span>周期</span>
                <span>综合完成率</span>
                <span className="text-right">值</span>
                <span>平均速度效率</span>
                <span className="text-right">值</span>
                <span>任务总量</span>
                <span className="text-right">值</span>
              </div>
              {TREND_WEEKS.map((row, idx, arr) => {
                const prevRate = idx > 0 ? arr[idx - 1].rate : row.rate;
                const rateUp = row.rate >= prevRate;
                return (
                  <div
                    key={row.week}
                    className="grid grid-cols-[80px_1fr_70px_1fr_70px_1fr_70px] gap-2 items-center py-2"
                  >
                    <span className="text-[12px] font-mono-oc text-app">{row.week}</span>
                    <div className="h-4 rounded bg-[hsl(var(--app-neutral-soft-bg))] overflow-hidden">
                      <div
                        className="h-full rounded bg-[hsl(var(--app-primary-soft-bg))] border-r border-[hsl(var(--app-primary-soft-border))]"
                        style={{ width: `${row.rate}%` }}
                      />
                    </div>
                    <span className="text-[12px] font-mono-oc text-app text-right flex items-center justify-end gap-0.5">
                      {row.rate}%
                      {rateUp ? (
                        <TrendingUp className="h-2.5 w-2.5 text-[hsl(var(--app-success))]" />
                      ) : (
                        <TrendingDown className="h-2.5 w-2.5 text-[hsl(var(--app-danger))]" />
                      )}
                    </span>
                    <div className="h-4 rounded bg-[hsl(var(--app-neutral-soft-bg))] overflow-hidden">
                      <div
                        className="h-full rounded bg-[hsl(var(--app-success-soft-bg))] border-r border-[hsl(var(--app-success-soft-border))]"
                        style={{ width: `${(row.speed / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-[12px] font-mono-oc text-app text-right">
                      {row.speed}x
                    </span>
                    <div className="h-4 rounded bg-[hsl(var(--app-neutral-soft-bg))] overflow-hidden">
                      <div
                        className="h-full rounded bg-[hsl(var(--app-neutral-soft-border))]"
                        style={{ width: `${(row.tasks / 5000) * 100}%` }}
                      />
                    </div>
                    <span className="text-[12px] font-mono-oc text-app text-right">
                      {row.tasks.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 pt-3 border-t border-app flex items-center gap-6">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-subtle-app">综合完成率趋势</span>
                <TrendingUp className="h-3 w-3 text-[hsl(var(--app-success))]" />
                <span className="text-[12px] font-mono-oc font-semibold text-[hsl(var(--app-success))]">+2.6%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-subtle-app">速度效率趋势</span>
                <TrendingUp className="h-3 w-3 text-[hsl(var(--app-success))]" />
                <span className="text-[12px] font-mono-oc font-semibold text-[hsl(var(--app-success))]">+13.3%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-subtle-app">任务增量</span>
                <TrendingUp className="h-3 w-3 text-[hsl(var(--app-success))]" />
                <span className="text-[12px] font-mono-oc font-semibold text-[hsl(var(--app-success))]">+9.7%</span>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

function CapabilityCard({
  label,
  value,
  unit,
  sublabel,
}: {
  label: string;
  value: string;
  unit: string;
  sublabel: string;
}) {
  return (
    <div className="rounded-lg border border-app bg-[hsl(var(--app-neutral-soft-bg))] px-3 py-2.5">
      <div className="text-[10.5px] text-subtle-app mb-1">{label}</div>
      <div className="flex items-baseline gap-1">
        <span className="text-[20px] font-bold font-mono-oc text-app leading-none">{value}</span>
        {unit && <span className="text-[10.5px] text-subtle-app">{unit}</span>}
      </div>
      <div className="mt-1 text-[10px] text-subtle-app leading-tight">{sublabel}</div>
    </div>
  );
}

function OperatorDot() {
  return (
    <div className="flex flex-col items-center gap-0.5 px-1">
      <span className="text-[18px] text-subtle-app font-light leading-none">×</span>
    </div>
  );
}
