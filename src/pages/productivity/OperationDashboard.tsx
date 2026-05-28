import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trophy,
  Users,
  BookOpen,
  Link2,
  Network,
  Settings,
  ChevronRight,
  Crown,
  Medal,
  Award,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type TimeRange = '7d' | '30d' | '90d';

interface RankItem {
  rank: number;
  name: string;
  metric: string;
  value: string;
}

interface RankCard {
  id: string;
  title: string;
  icon: typeof Trophy;
  accentColor: string;
  accentBg: string;
  accentBorder: string;
  items: RankItem[];
}

const RANK_CARDS: RankCard[] = [
  {
    id: 'instance',
    title: '实例成果榜单',
    icon: Trophy,
    accentColor: 'text-[hsl(var(--app-primary))]',
    accentBg: 'bg-[hsl(var(--app-primary-soft-bg))]',
    accentBorder: 'border-[hsl(var(--app-primary-soft-border))]',
    items: [
      { rank: 1, name: '737起落架故障检测模型', metric: '业务价值', value: '¥128,000' },
      { rank: 2, name: '涡轮叶片寿命预测模型', metric: '业务价值', value: '¥96,500' },
      { rank: 3, name: '液压系统泄漏预警模型', metric: '业务价值', value: '¥82,300' },
    ],
  },
  {
    id: 'developer',
    title: '开发者榜单',
    icon: Users,
    accentColor: 'text-orange-500',
    accentBg: 'bg-orange-50 dark:bg-orange-950/30',
    accentBorder: 'border-orange-200 dark:border-orange-800/50',
    items: [
      { rank: 1, name: '张三', metric: '累计贡献', value: '¥356,000' },
      { rank: 2, name: '李明', metric: '累计贡献', value: '¥289,000' },
      { rank: 3, name: '王芳', metric: '累计贡献', value: '¥215,000' },
    ],
  },
  {
    id: 'experience',
    title: '经验贡献榜单',
    icon: BookOpen,
    accentColor: 'text-emerald-500',
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/30',
    accentBorder: 'border-emerald-200 dark:border-emerald-800/50',
    items: [
      { rank: 1, name: '异常检测通用Skill', metric: '被引用 47 次', value: '¥89,000' },
      { rank: 2, name: '时序特征工程Skill', metric: '被引用 38 次', value: '¥72,000' },
      { rank: 3, name: '数据清洗标准流程', metric: '被引用 31 次', value: '¥58,500' },
    ],
  },
  {
    id: 'chain',
    title: '动态业务链榜单',
    icon: Link2,
    accentColor: 'text-violet-500',
    accentBg: 'bg-violet-50 dark:bg-violet-950/30',
    accentBorder: 'border-violet-200 dark:border-violet-800/50',
    items: [
      { rank: 1, name: '发动机健康监测链', metric: '链路总价值', value: '¥520,000' },
      { rank: 2, name: '飞控系统诊断链', metric: '链路总价值', value: '¥410,000' },
      { rank: 3, name: '航电故障溯源链', metric: '链路总价值', value: '¥365,000' },
    ],
  },
];

const SCENES = ['全部场景', 'NL取数', '模型生产', '代码转译', '需求调研', '结构汇报', '智能经验库'];
const DOMAINS = ['全部领域', '发动机', '起落架', '液压系统', '飞控系统', '航电系统', '结构件'];

const DOMAIN_RELATION_PREVIEW = {
  domains: [
    { name: '飞控系统', value: 1328, color: 'hsl(214 90% 58%)' },
    { name: '发动机系统', value: 986, color: 'hsl(112 48% 54%)' },
    { name: '维修保障', value: 518, color: 'hsl(178 55% 47%)' },
  ],
  algorithms: [
    { name: '异常检测', value: 1523, color: 'hsl(214 90% 58%)' },
    { name: '预测算法', value: 1136, color: 'hsl(112 48% 54%)' },
    { name: '分类算法', value: 884, color: 'hsl(265 58% 62%)' },
  ],
  links: [
    { source: 0, target: 0, value: 218, color: 'hsl(214 90% 58% / 0.34)' },
    { source: 0, target: 1, value: 142, color: 'hsl(214 90% 58% / 0.22)' },
    { source: 1, target: 1, value: 196, color: 'hsl(112 48% 54% / 0.32)' },
    { source: 1, target: 2, value: 88, color: 'hsl(112 48% 54% / 0.2)' },
    { source: 2, target: 0, value: 64, color: 'hsl(178 55% 47% / 0.22)' },
    { source: 2, target: 2, value: 116, color: 'hsl(178 55% 47% / 0.28)' },
  ],
};

export default function OperationDashboard() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [scene, setScene] = useState('全部场景');
  const [domain, setDomain] = useState('全部领域');

  const timeRangeLabel: Record<TimeRange, string> = {
    '7d': '近 7 天',
    '30d': '近 30 天',
    '90d': '近 90 天',
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-3.5 w-3.5 text-amber-500" />;
    if (rank === 2) return <Medal className="h-3.5 w-3.5 text-slate-400" />;
    return <Award className="h-3.5 w-3.5 text-amber-700" />;
  };

  return (
    <div className="flex flex-col h-full bg-app">
      {/* 页面标题区 */}
      <header className="px-6 pt-5 pb-4 border-b border-app bg-panel">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[20px] font-semibold text-app leading-tight">
              平台运营看板
            </h1>
            <p className="mt-1 text-[13px] text-muted-app">
              展示平台核心运营指标、榜单排名与领域应用分布
            </p>
          </div>
          <button className="h-8 w-8 rounded border border-app bg-panel-alt flex items-center justify-center hover:bg-panel-hover transition-colors" title="管理员配置">
            <Settings className="h-4 w-4 text-muted-app" />
          </button>
        </div>
      </header>

      {/* 筛选栏 */}
      <div className="px-6 py-3 border-b border-app bg-panel-alt flex items-center gap-4">
        {/* 时间范围 */}
        <div className="flex items-center h-7 rounded border border-app bg-panel overflow-hidden">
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

        {/* 场景筛选 */}
        <select
          value={scene}
          onChange={(e) => setScene(e.target.value)}
          className="h-7 px-2.5 rounded border border-app bg-panel text-[12px] text-app focus:outline-none focus:ring-1 focus:ring-[hsl(var(--app-primary))]"
        >
          {SCENES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        {/* 领域筛选 */}
        <select
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="h-7 px-2.5 rounded border border-app bg-panel text-[12px] text-app focus:outline-none focus:ring-1 focus:ring-[hsl(var(--app-primary))]"
        >
          {DOMAINS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-auto p-6 space-y-5">
        {/* 榜单卡片区 */}
        <div className="grid grid-cols-4 gap-4">
          {RANK_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="rounded-lg border border-app bg-panel shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                {/* 卡片头部 */}
                <div className="px-4 pt-4 pb-3 flex items-center gap-2.5">
                  <div className={cn('h-8 w-8 rounded-lg border flex items-center justify-center', card.accentBg, card.accentBorder)}>
                    <Icon className={cn('h-4 w-4', card.accentColor)} />
                  </div>
                  <span className="text-[13px] font-semibold text-app">{card.title}</span>
                </div>

                {/* TOP3 列表 */}
                <div className="px-4 flex-1 space-y-2">
                  {card.items.map((item) => (
                    <div key={item.rank} className="flex items-center gap-2.5 py-1.5 border-b border-app last:border-b-0">
                      <div className="shrink-0">{getRankIcon(item.rank)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[12px] text-app font-medium truncate">{item.name}</div>
                        <div className="text-[10.5px] text-subtle-app">{item.metric}</div>
                      </div>
                      <span className={cn('text-[14px] font-bold font-mono-oc shrink-0', card.accentColor)}>
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* 查看完整榜单 */}
                <div className="px-4 py-3 mt-2 border-t border-app">
                  <button
                    onClick={() => {
                      if (card.id === 'instance') navigate('/operation/instance-rank');
                    }}
                    className="w-full flex items-center justify-center gap-1.5 h-7 rounded border border-app bg-panel-alt text-[11px] text-muted-app font-medium hover:text-app hover:bg-panel-hover transition-colors"
                  >
                    查看完整榜单
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 领域应用地图入口 */}
        <div className="rounded-lg border border-app bg-panel shadow-sm overflow-hidden">
          <div className="px-5 py-4 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] flex items-center justify-center">
                <Network className="h-5 w-5 text-[hsl(var(--app-primary))]" />
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-app">领域应用地图</h3>
                <p className="text-[12px] text-muted-app mt-0.5">
                  展示业务领域、使用场景、算法门类和实例成果之间的覆盖关系
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/operation/domain-map')}
              className="flex items-center gap-1.5 h-8 px-3.5 rounded border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[12px] font-medium text-[hsl(var(--app-primary-soft-text))] hover:opacity-80 transition-opacity"
            >
              进入地图
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* 关系图预览 */}
          <div className="px-5 pb-4">
            <div className="rounded border border-app bg-panel-alt p-4">
              <div className="mb-3 flex items-center justify-between text-[11px] text-subtle-app">
                <span>业务领域</span>
                <span>算法门类</span>
              </div>
              <div className="relative h-[240px] overflow-hidden rounded border border-app bg-panel">
                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 920 240" preserveAspectRatio="none" aria-hidden="true">
                  {DOMAIN_RELATION_PREVIEW.links.map((link, index) => {
                    const sourceY = 44 + link.source * 70;
                    const targetY = 44 + link.target * 70;
                    const width = Math.max(5, Math.min(18, link.value / 16));
                    return (
                      <path
                        key={index}
                        d={`M 218 ${sourceY} C 360 ${sourceY}, 560 ${targetY}, 702 ${targetY}`}
                        fill="none"
                        stroke={link.color}
                        strokeWidth={width}
                        strokeLinecap="round"
                      />
                    );
                  })}
                </svg>
                <div className="absolute left-4 top-4 flex w-[198px] flex-col gap-3">
                  {DOMAIN_RELATION_PREVIEW.domains.map((item) => (
                    <div key={item.name} className="rounded border border-app bg-panel-alt px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: item.color }} />
                        <span className="truncate text-[13px] font-semibold text-app">{item.name}</span>
                      </div>
                      <div className="mt-1 pl-5 font-mono-oc text-[11px] text-subtle-app">
                        {item.value.toLocaleString()} 个实例
                      </div>
                    </div>
                  ))}
                </div>
                <div className="absolute right-4 top-4 flex w-[198px] flex-col gap-3">
                  {DOMAIN_RELATION_PREVIEW.algorithms.map((item) => (
                    <div key={item.name} className="rounded border border-app bg-panel-alt px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: item.color }} />
                        <span className="truncate text-[13px] font-semibold text-app">{item.name}</span>
                      </div>
                      <div className="mt-1 pl-5 font-mono-oc text-[11px] text-subtle-app">
                        {item.value.toLocaleString()} 个实例
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-subtle-app">
                <span>默认视图：业务领域 → 算法门类</span>
                <span>连线粗细代表实例数量</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
