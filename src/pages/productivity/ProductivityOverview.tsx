import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  Activity,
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
} from 'lucide-react';
import { cn } from '@/lib/utils';

type TimeRange = '7d' | '30d' | '90d';

interface SceneCard {
  id: string;
  name: string;
  icon: typeof Activity;
  path: string;
  taskCount: number;
  completionRate: number;
  prevCompletionRate: number;
  speedFactor: number;
  costSaving: string;
  threshold: number;
}

const SCENE_CARDS: SceneCard[] = [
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

export default function ProductivityOverview() {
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
            <h1 className="text-[20px] font-semibold text-app leading-tight">
              生产力跟盯
            </h1>
            <p className="mt-1 text-[13px] text-muted-app">
              统一展示 5+1 场景的产出、效率与效能表现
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

      {/* 场景卡片区 */}
      <div className="flex-1 overflow-auto p-6">
        <div className="grid grid-cols-3 gap-4">
          {SCENE_CARDS.map((scene) => {
            const Icon = scene.icon;
            const isWarning = scene.completionRate < scene.threshold;
            const isDecline = scene.completionRate < scene.prevCompletionRate;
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
                {/* 卡片头部 */}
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
                          isWarning
                            ? 'text-[hsl(var(--app-danger-soft-text))]'
                            : 'text-muted-app',
                        )}
                      />
                    </div>
                    <span className="text-[14px] font-semibold text-app">
                      {scene.name}
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-subtle-app group-hover:text-app transition-colors" />
                </div>

                {/* 核心指标 */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                  {/* 任务完成量 */}
                  <div>
                    <div className="text-[11px] text-subtle-app mb-0.5">任务完成量</div>
                    <div className="text-[18px] font-bold font-mono-oc text-app leading-none">
                      {scene.taskCount.toLocaleString()}
                    </div>
                  </div>
                  {/* 完成率 */}
                  <div>
                    <div className="text-[11px] text-subtle-app mb-0.5">完成率</div>
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={cn(
                          'text-[18px] font-bold font-mono-oc leading-none',
                          isWarning
                            ? 'text-[hsl(var(--app-danger-soft-text))]'
                            : 'text-app',
                        )}
                      >
                        {scene.completionRate}%
                      </span>
                      {isWarning && (
                        <AlertTriangle className="h-3 w-3 text-[hsl(var(--app-danger-soft-text))]" />
                      )}
                    </div>
                  </div>
                </div>

                {/* 效率指标 */}
                <div className="flex items-center gap-4 pt-2.5 border-t border-app">
                  {/* 速度效率 */}
                  <div className="flex items-center gap-1.5">
                    <Zap className="h-3 w-3 text-[hsl(var(--app-primary))]" />
                    <span className="text-[12px] font-medium text-[hsl(var(--app-primary))]">
                      快 {scene.speedFactor}x
                    </span>
                  </div>
                  {/* 成本效率 */}
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3 w-3 text-[hsl(var(--app-success-soft-text))]" />
                    <span className="text-[12px] text-[hsl(var(--app-success-soft-text))]">
                      {scene.costSaving}
                    </span>
                  </div>
                  {/* 环比变化 */}
                  <div className="flex items-center gap-1 ml-auto">
                    {isPositive ? (
                      <TrendingUp className="h-3 w-3 text-[hsl(var(--app-success-soft-text))]" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-[hsl(var(--app-danger-soft-text))]" />
                    )}
                    <span
                      className={cn(
                        'text-[11px] font-mono-oc',
                        isPositive
                          ? 'text-[hsl(var(--app-success-soft-text))]'
                          : 'text-[hsl(var(--app-danger-soft-text))]',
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

        {/* 综合生产力趋势 */}
        <div className="mt-6 rounded-lg border border-app bg-panel overflow-hidden">
          <div className="px-4 py-3 border-b border-app bg-panel-alt flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 text-subtle-app" />
            <span className="text-[12px] font-semibold text-app uppercase tracking-wider">综合生产力趋势</span>
            <span className="text-[11px] text-subtle-app font-normal normal-case tracking-normal ml-1">
              · 全场景加权汇总
            </span>
          </div>
          <div className="p-4">
            {/* 趋势表格 */}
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
              {[
                { week: '第 1 周', rate: 82.3, speed: 3.0, tasks: 4102 },
                { week: '第 2 周', rate: 83.7, speed: 3.1, tasks: 4356 },
                { week: '第 3 周', rate: 84.1, speed: 3.3, tasks: 4489 },
                { week: '第 4 周', rate: 84.9, speed: 3.4, tasks: 4501 },
              ].map((row, idx, arr) => {
                const prevRate = idx > 0 ? arr[idx - 1].rate : row.rate;
                const rateUp = row.rate >= prevRate;
                return (
                  <div key={row.week} className="grid grid-cols-[80px_1fr_70px_1fr_70px_1fr_70px] gap-2 items-center py-2">
                    <span className="text-[12px] font-mono-oc text-app">{row.week}</span>
                    {/* 完成率条 */}
                    <div className="h-4 rounded bg-[hsl(var(--app-neutral-soft-bg))] overflow-hidden">
                      <div
                        className="h-full rounded bg-[hsl(var(--app-primary-soft-bg))] border-r border-[hsl(var(--app-primary-soft-border))]"
                        style={{ width: `${row.rate}%` }}
                      />
                    </div>
                    <span className="text-[12px] font-mono-oc text-app text-right flex items-center justify-end gap-0.5">
                      {row.rate}%
                      {rateUp ? (
                        <TrendingUp className="h-2.5 w-2.5 text-[hsl(var(--app-success-soft-text))]" />
                      ) : (
                        <TrendingDown className="h-2.5 w-2.5 text-[hsl(var(--app-danger-soft-text))]" />
                      )}
                    </span>
                    {/* 速度效率条 */}
                    <div className="h-4 rounded bg-[hsl(var(--app-neutral-soft-bg))] overflow-hidden">
                      <div
                        className="h-full rounded bg-[hsl(var(--app-success-soft-bg))] border-r border-[hsl(var(--app-success-soft-border))]"
                        style={{ width: `${(row.speed / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-[12px] font-mono-oc text-app text-right">
                      {row.speed}x
                    </span>
                    {/* 任务总量条 */}
                    <div className="h-4 rounded bg-[hsl(var(--app-neutral-soft-bg))] overflow-hidden">
                      <div
                        className="h-full rounded bg-[hsl(var(--app-neutral-soft-bg))] border-r border-[hsl(var(--app-neutral-soft-border))]"
                        style={{ width: `${(row.tasks / 5000) * 100}%`, background: 'hsl(var(--app-neutral-soft-bg))' }}
                      />
                    </div>
                    <span className="text-[12px] font-mono-oc text-app text-right">
                      {row.tasks.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
            {/* 趋势摘要 */}
            <div className="mt-3 pt-3 border-t border-app flex items-center gap-6">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-subtle-app">综合完成率趋势</span>
                <TrendingUp className="h-3 w-3 text-[hsl(var(--app-success-soft-text))]" />
                <span className="text-[12px] font-mono-oc font-semibold text-[hsl(var(--app-success-soft-text))]">+2.6%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-subtle-app">速度效率趋势</span>
                <TrendingUp className="h-3 w-3 text-[hsl(var(--app-success-soft-text))]" />
                <span className="text-[12px] font-mono-oc font-semibold text-[hsl(var(--app-success-soft-text))]">+13.3%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-subtle-app">任务增量</span>
                <TrendingUp className="h-3 w-3 text-[hsl(var(--app-success-soft-text))]" />
                <span className="text-[12px] font-mono-oc font-semibold text-[hsl(var(--app-success-soft-text))]">+9.7%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}