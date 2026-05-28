import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  ArrowLeft,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  XCircle,
  Zap,
  AlertTriangle,
  ChevronRight,
  FileText,
  Activity,
  Users,
  Timer,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type TimeRange = '7d' | '30d' | '90d';

// Mock data for NL取数 scene
const METRICS = {
  taskCount: 1287,
  completionRate: 76.4,
  avgDuration: '4.2s',
  speedFactor: 3.2,
  costSaving: '58%',
  humanComparison: '人工平均 13.4s',
};

const FUNNEL_DATA = [
  { stage: '有效输入', count: 1287, rate: 100 },
  { stage: '执行', count: 1156, rate: 89.8 },
  { stage: '完成', count: 983, rate: 76.4 },
];

const PROBLEM_DATA = [
  { type: '超时', count: 87, percentage: 28.6 },
  { type: 'SQL语法错误', count: 72, percentage: 23.7 },
  { type: '权限不足', count: 56, percentage: 18.4 },
  { type: '表不存在', count: 43, percentage: 14.1 },
  { type: '字段歧义', count: 28, percentage: 9.2 },
  { type: '其他', count: 18, percentage: 5.9 },
];

const TREND_DATA = [
  { week: 'W1', completionRate: 72.1, speed: 2.8 },
  { week: 'W2', completionRate: 74.3, speed: 3.0 },
  { week: 'W3', completionRate: 75.8, speed: 3.1 },
  { week: 'W4', completionRate: 76.4, speed: 3.2 },
];

const COMPARISON_DATA = [
  { metric: '完成率', current: '76.4%', previous: '79.1%', change: -2.7, unit: '%' },
  { metric: '平均耗时', current: '4.2s', previous: '4.5s', change: -6.7, unit: '%' },
  { metric: '速度效率', current: '3.2x', previous: '3.0x', change: 6.7, unit: '%' },
  { metric: '成本节省', current: '58%', previous: '55%', change: 5.5, unit: '%' },
];

const TASK_LIST = [
  { traceId: 'T-230501', user: '张明', input: '查询本月华东区域销售额TOP10门店', result: '成功', duration: '3.1s', status: 'success' as const },
  { traceId: 'T-230502', user: '李华', input: '统计Q2各产品线退货率对比', result: '成功', duration: '4.8s', status: 'success' as const },
  { traceId: 'T-230503', user: '王芳', input: '获取近30天用户活跃度趋势', result: '超时', duration: '30.0s', status: 'failed' as const },
  { traceId: 'T-230504', user: '赵强', input: '对比去年同期各渠道GMV增长率', result: '成功', duration: '5.2s', status: 'success' as const },
  { traceId: 'T-230505', user: '陈雪', input: '查询库存预警商品清单', result: 'SQL语法错误', duration: '1.2s', status: 'failed' as const },
  { traceId: 'T-230506', user: '刘洋', input: '统计本周新增会员来源分布', result: '成功', duration: '2.9s', status: 'success' as const },
  { traceId: 'T-230507', user: '周磊', input: '获取各仓库发货时效达标率', result: '权限不足', duration: '0.8s', status: 'failed' as const },
  { traceId: 'T-230508', user: '吴静', input: '分析促销活动ROI排名', result: '成功', duration: '6.1s', status: 'success' as const },
];

export default function NLQueryDetail() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');

  const timeRangeLabel: Record<TimeRange, string> = {
    '7d': '近 7 天',
    '30d': '近 30 天',
    '90d': '近 90 天',
  };

  const maxProblemCount = Math.max(...PROBLEM_DATA.map((p) => p.count));

  return (
    <div className="flex flex-col h-full bg-app">
      {/* 页面标题区 */}
      <header className="px-6 pt-5 pb-4 border-b border-app bg-panel">
        <div className="flex items-center gap-1 text-[12px] text-subtle-app mb-2">
          <button
            onClick={() => navigate('/productivity')}
            className="hover:text-app transition-colors"
          >
            生产力跟盯
          </button>
          <span>/</span>
          <span className="text-muted-app">NL取数</span>
        </div>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/productivity')}
              className="h-8 w-8 rounded border border-app bg-panel-alt flex items-center justify-center hover:bg-panel-hover transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-muted-app" />
            </button>
            <div>
              <h1 className="text-[20px] font-semibold text-app leading-tight flex items-center gap-2">
                <FileText className="h-5 w-5 text-muted-app" />
                NL取数
              </h1>
              <p className="mt-0.5 text-[13px] text-muted-app">
                展示该场景的任务完成情况、问题分布与趋势变化
              </p>
            </div>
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

      {/* 主内容区 */}
      <div className="flex-1 overflow-auto p-6 space-y-5">
        {/* 1. 指标摘要区 */}
        <div className="grid grid-cols-6 gap-0 rounded-lg border border-app bg-panel overflow-hidden">
          <MetricCell label="完成量" value={METRICS.taskCount.toLocaleString()} icon={<Target className="h-3.5 w-3.5" />} />
          <MetricCell label="完成率" value={`${METRICS.completionRate}%`} icon={<CheckCircle2 className="h-3.5 w-3.5" />} warning={METRICS.completionRate < 80} />
          <MetricCell label="平均耗时" value={METRICS.avgDuration} icon={<Timer className="h-3.5 w-3.5" />} />
          <MetricCell label="速度效率" value={`快 ${METRICS.speedFactor}x`} icon={<Zap className="h-3.5 w-3.5" />} accent />
          <MetricCell label="成本节省" value={METRICS.costSaving} icon={<CheckCircle2 className="h-3.5 w-3.5" />} />
          <MetricCell label="人机对比" value={METRICS.humanComparison} icon={<Users className="h-3.5 w-3.5" />} small />
        </div>

        {/* 2. 漏斗图区 + 问题盘点区 */}
        <div className="grid grid-cols-2 gap-4">
          {/* 漏斗图 */}
          <div className="rounded-lg border border-app bg-panel p-4">
            <h3 className="text-[12px] font-semibold text-app uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-subtle-app" />
              流程漏斗
            </h3>
            <div className="space-y-2">
              {FUNNEL_DATA.map((step, idx) => {
                const width = step.rate;
                const lossRate = idx > 0 ? FUNNEL_DATA[idx - 1].rate - step.rate : 0;
                return (
                  <div key={step.stage}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[12px] text-app font-medium">{step.stage}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-mono-oc text-app">{step.count.toLocaleString()}</span>
                        <span className="text-[11px] text-subtle-app font-mono-oc">({step.rate}%)</span>
                      </div>
                    </div>
                    <div className="h-7 rounded bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded transition-all flex items-center justify-end pr-2',
                          idx === FUNNEL_DATA.length - 1 && step.rate < 80
                            ? 'bg-[hsl(var(--app-danger-soft-bg))] border-r border-[hsl(var(--app-danger-soft-border))]'
                            : 'bg-[hsl(var(--app-primary-soft-bg))] border-r border-[hsl(var(--app-primary-soft-border))]',
                        )}
                        style={{ width: `${width}%` }}
                      >
                        <span className="text-[10px] font-mono-oc text-muted-app">{step.rate}%</span>
                      </div>
                    </div>
                    {lossRate > 0 && (
                      <div className="flex items-center gap-1 mt-0.5 pl-2">
                        <ArrowDownRight className="h-2.5 w-2.5 text-[hsl(var(--app-danger-soft-text))]" />
                        <span className="text-[10px] text-[hsl(var(--app-danger-soft-text))] font-mono-oc">
                          流失 {lossRate.toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 问题盘点 */}
          <div className="rounded-lg border border-app bg-panel p-4">
            <h3 className="text-[12px] font-semibold text-app uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-subtle-app" />
              问题盘点
              <span className="text-[11px] text-subtle-app font-normal normal-case tracking-normal ml-1">
                （失败/异常分布）
              </span>
            </h3>
            <div className="space-y-2">
              {PROBLEM_DATA.map((problem) => (
                <div key={problem.type} className="flex items-center gap-3">
                  <span className="text-[12px] text-app w-24 shrink-0 truncate">{problem.type}</span>
                  <div className="flex-1 h-5 rounded bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] overflow-hidden">
                    <div
                      className="h-full rounded bg-[hsl(var(--app-danger-soft-bg))] border-r border-[hsl(var(--app-danger-soft-border))] flex items-center justify-end pr-1.5"
                      style={{ width: `${(problem.count / maxProblemCount) * 100}%` }}
                    >
                      <span className="text-[9px] font-mono-oc text-[hsl(var(--app-danger-soft-text))]">
                        {problem.percentage}%
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono-oc text-muted-app w-8 text-right shrink-0">
                    {problem.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. 趋势变化区 + 同比对比区 */}
        <div className="grid grid-cols-3 gap-4">
          {/* 趋势变化 - 占 2 列 */}
          <div className="col-span-2 rounded-lg border border-app bg-panel p-4">
            <h3 className="text-[12px] font-semibold text-app uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-subtle-app" />
              趋势变化
              <span className="text-[11px] text-subtle-app font-normal normal-case tracking-normal ml-1">
                （近 4 周）
              </span>
            </h3>
            {/* 简化折线图：用表格 + 迷你条形表示 */}
            <div className="space-y-1">
              <div className="grid grid-cols-[60px_1fr_80px_1fr_80px] gap-2 text-[11px] text-subtle-app pb-1 border-b border-app">
                <span>周期</span>
                <span>完成率</span>
                <span className="text-right">值</span>
                <span>速度效率</span>
                <span className="text-right">值</span>
              </div>
              {TREND_DATA.map((row, idx) => {
                const prevRate = idx > 0 ? TREND_DATA[idx - 1].completionRate : row.completionRate;
                const rateUp = row.completionRate >= prevRate;
                return (
                  <div key={row.week} className="grid grid-cols-[60px_1fr_80px_1fr_80px] gap-2 items-center py-1.5">
                    <span className="text-[12px] font-mono-oc text-app">{row.week}</span>
                    {/* 完成率条 */}
                    <div className="h-4 rounded bg-[hsl(var(--app-neutral-soft-bg))] overflow-hidden">
                      <div
                        className="h-full rounded bg-[hsl(var(--app-primary-soft-bg))] border-r border-[hsl(var(--app-primary-soft-border))]"
                        style={{ width: `${row.completionRate}%` }}
                      />
                    </div>
                    <span className="text-[12px] font-mono-oc text-app text-right flex items-center justify-end gap-1">
                      {row.completionRate}%
                      {rateUp ? (
                        <ArrowUpRight className="h-2.5 w-2.5 text-[hsl(var(--app-success-soft-text))]" />
                      ) : (
                        <ArrowDownRight className="h-2.5 w-2.5 text-[hsl(var(--app-danger-soft-text))]" />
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
                  </div>
                );
              })}
            </div>
          </div>

          {/* 同比对比 */}
          <div className="rounded-lg border border-app bg-panel p-4">
            <h3 className="text-[12px] font-semibold text-app uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-subtle-app" />
              同比对比
              <span className="text-[11px] text-subtle-app font-normal normal-case tracking-normal ml-1">
                （vs 上周）
              </span>
            </h3>
            <div className="space-y-2.5">
              {COMPARISON_DATA.map((item) => {
                const isPositive = item.change > 0;
                const isNeutral = item.change === 0;
                // 对于"平均耗时"，下降是好事
                const isGood = item.metric === '平均耗时' ? item.change < 0 : item.change > 0;
                return (
                  <div key={item.metric} className="rounded border border-app bg-panel-alt px-3 py-2.5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] text-subtle-app">{item.metric}</span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-0.5 text-[11px] font-mono-oc',
                          isNeutral
                            ? 'text-muted-app'
                            : isGood
                              ? 'text-[hsl(var(--app-success-soft-text))]'
                              : 'text-[hsl(var(--app-danger-soft-text))]',
                        )}
                      >
                        {isNeutral ? (
                          <Minus className="h-2.5 w-2.5" />
                        ) : isPositive ? (
                          <TrendingUp className="h-2.5 w-2.5" />
                        ) : (
                          <TrendingDown className="h-2.5 w-2.5" />
                        )}
                        {isPositive ? '+' : ''}{item.change}{item.unit}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-[14px] font-bold font-mono-oc text-app">{item.current}</span>
                      <span className="text-[11px] text-subtle-app">← {item.previous}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. 任务明细区 */}
        <div className="rounded-lg border border-app bg-panel overflow-hidden">
          <div className="px-4 py-3 border-b border-app bg-panel-alt flex items-center justify-between">
            <h3 className="text-[12px] font-semibold text-app uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-subtle-app" />
              任务明细
              <span className="text-[11px] text-subtle-app font-normal normal-case tracking-normal ml-1">
                · 点击行跳转任务追溯详情
              </span>
            </h3>
            <span className="text-[11px] text-subtle-app font-mono-oc">
              共 {TASK_LIST.length} 条（展示最近）
            </span>
          </div>
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-app bg-panel-alt">
                <th className="text-left px-4 py-2.5 text-[11px] text-subtle-app font-medium w-28">Trace ID</th>
                <th className="text-left px-4 py-2.5 text-[11px] text-subtle-app font-medium w-20">用户</th>
                <th className="text-left px-4 py-2.5 text-[11px] text-subtle-app font-medium">输入摘要</th>
                <th className="text-left px-4 py-2.5 text-[11px] text-subtle-app font-medium w-28">结果</th>
                <th className="text-right px-4 py-2.5 text-[11px] text-subtle-app font-medium w-20">耗时</th>
                <th className="text-center px-4 py-2.5 text-[11px] text-subtle-app font-medium w-16">状态</th>
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody>
              {TASK_LIST.map((task) => (
                <tr
                  key={task.traceId}
                  onClick={() => navigate(`/trace/${task.traceId}`)}
                  className="border-b border-app last:border-b-0 cursor-pointer hover:bg-[hsl(var(--app-primary-soft-bg))]/20 transition-colors"
                >
                  <td className="px-4 py-2.5">
                    <span className="font-mono-oc text-[hsl(var(--app-primary))]">{task.traceId}</span>
                  </td>
                  <td className="px-4 py-2.5 text-app">{task.user}</td>
                  <td className="px-4 py-2.5 text-app truncate max-w-[300px]">{task.input}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={cn(
                        'text-[11px]',
                        task.status === 'success'
                          ? 'text-[hsl(var(--app-success-soft-text))]'
                          : 'text-[hsl(var(--app-danger-soft-text))]',
                      )}
                    >
                      {task.result}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-oc text-muted-app">{task.duration}</td>
                  <td className="px-4 py-2.5 text-center">
                    {task.status === 'success' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[hsl(var(--app-success-soft-text))] inline" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-[hsl(var(--app-danger-soft-text))] inline" />
                    )}
                  </td>
                  <td className="px-2 py-2.5">
                    <ChevronRight className="h-3.5 w-3.5 text-subtle-app" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 底部说明 */}
        <div className="rounded border border-app bg-panel-alt px-4 py-3 text-[11.5px] text-subtle-app space-y-1">
          <div className="flex items-center gap-1.5 text-muted-app font-medium">
            <Activity className="h-3 w-3" />
            数据说明
          </div>
          <ul className="list-disc list-inside space-y-0.5 pl-1">
            <li>数据来源：后台 LLM 自动判定场景归属与任务完成状态</li>
            <li>默认时间范围：近 30 天，支持切换 7 / 30 / 90 天 / 自定义</li>
            <li>点击任务明细行 → 跳转到对应任务追溯详情页</li>
            <li>页面以展示和下钻为主，不承担编辑操作</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// ============ 指标摘要单元格 ============

function MetricCell({
  label,
  value,
  icon,
  warning,
  accent,
  small,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  warning?: boolean;
  accent?: boolean;
  small?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 px-4 py-3.5 border-r border-app last:border-r-0">
      <div
        className={cn(
          'h-7 w-7 rounded flex items-center justify-center shrink-0 border',
          warning
            ? 'bg-[hsl(var(--app-danger-soft-bg))] border-[hsl(var(--app-danger-soft-border))] text-[hsl(var(--app-danger-soft-text))]'
            : accent
              ? 'bg-[hsl(var(--app-primary-soft-bg))] border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]'
              : 'bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[11px] text-subtle-app">{label}</div>
        <div
          className={cn(
            'font-semibold font-mono-oc leading-none mt-0.5',
            small ? 'text-[12px] text-muted-app' : 'text-[16px]',
            warning
              ? 'text-[hsl(var(--app-danger-soft-text))]'
              : accent
                ? 'text-[hsl(var(--app-primary))]'
                : 'text-app',
          )}
        >
          {value}
        </div>
      </div>
    </div>
  );
}