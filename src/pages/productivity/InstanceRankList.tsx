import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Crown,
  Medal,
  Award,
  ChevronDown,
  ChevronRight,
  ArrowUpDown,
  ExternalLink,
  BookOpen,
  Link2,
  Users,
  Layers,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type TimeRange = '7d' | '30d' | '90d';
type SortField = 'businessValue' | 'derivedValue' | 'experienceCount' | 'referenceCount';

interface InstanceItem {
  id: string;
  rank: number;
  name: string;
  developer: string;
  businessValue: number;
  derivedValue: number;
  experienceCount: number;
  referenceCount: number;
  experiences: { name: string; type: string }[];
  referencedBy: { name: string; developer: string }[];
  chain: { name: string; totalValue: number };
}

const MOCK_DATA: InstanceItem[] = [
  {
    id: 'inst-001',
    rank: 1,
    name: '737起落架故障检测模型',
    developer: '张三',
    businessValue: 128000,
    derivedValue: 45000,
    experienceCount: 5,
    referenceCount: 12,
    experiences: [
      { name: '振动信号特征提取Skill', type: 'Skill' },
      { name: '故障模式分类经验', type: 'Experience' },
      { name: '传感器数据清洗流程', type: 'Skill' },
      { name: '阈值自适应调整经验', type: 'Experience' },
      { name: '检测结果可视化Skill', type: 'Skill' },
    ],
    referencedBy: [
      { name: 'A320起落架监测模型', developer: '赵六' },
      { name: '波音787起落架预警', developer: '钱七' },
      { name: 'C919起落架健康评估', developer: '孙八' },
    ],
    chain: { name: '起落架健康监测链', totalValue: 380000 },
  },
  {
    id: 'inst-002',
    rank: 2,
    name: 'A320发动机振动分析',
    developer: '李四',
    businessValue: 96000,
    derivedValue: 32000,
    experienceCount: 3,
    referenceCount: 8,
    experiences: [
      { name: '频谱分析Skill', type: 'Skill' },
      { name: '振动异常判定经验', type: 'Experience' },
      { name: '趋势预测模型经验', type: 'Experience' },
    ],
    referencedBy: [
      { name: '发动机寿命预测模型', developer: '周九' },
      { name: 'CFM56振动监测', developer: '吴十' },
    ],
    chain: { name: '发动机健康监测链', totalValue: 520000 },
  },
  {
    id: 'inst-003',
    rank: 3,
    name: '波音777液压系统预警',
    developer: '王五',
    businessValue: 85000,
    derivedValue: 28000,
    experienceCount: 4,
    referenceCount: 6,
    experiences: [
      { name: '压力波动检测Skill', type: 'Skill' },
      { name: '泄漏定位经验', type: 'Experience' },
      { name: '液压油品质评估Skill', type: 'Skill' },
      { name: '管路老化预判经验', type: 'Experience' },
    ],
    referencedBy: [
      { name: 'A350液压监测', developer: '郑十一' },
    ],
    chain: { name: '液压系统诊断链', totalValue: 290000 },
  },
  {
    id: 'inst-004',
    rank: 4,
    name: '涡轮叶片寿命预测',
    developer: '赵六',
    businessValue: 72000,
    derivedValue: 24000,
    experienceCount: 3,
    referenceCount: 5,
    experiences: [
      { name: '热疲劳分析Skill', type: 'Skill' },
      { name: '裂纹扩展预测经验', type: 'Experience' },
      { name: '材料退化建模Skill', type: 'Skill' },
    ],
    referencedBy: [
      { name: 'GE90叶片监测', developer: '李四' },
    ],
    chain: { name: '发动机健康监测链', totalValue: 520000 },
  },
  {
    id: 'inst-005',
    rank: 5,
    name: '飞控系统异常诊断',
    developer: '钱七',
    businessValue: 68000,
    derivedValue: 21000,
    experienceCount: 2,
    referenceCount: 4,
    experiences: [
      { name: '控制律偏差检测Skill', type: 'Skill' },
      { name: '执行器故障隔离经验', type: 'Experience' },
    ],
    referencedBy: [
      { name: 'A330飞控监测', developer: '王五' },
    ],
    chain: { name: '飞控系统诊断链', totalValue: 410000 },
  },
  {
    id: 'inst-006',
    rank: 6,
    name: '航电总线故障溯源',
    developer: '孙八',
    businessValue: 61000,
    derivedValue: 18000,
    experienceCount: 3,
    referenceCount: 3,
    experiences: [
      { name: '总线协议解析Skill', type: 'Skill' },
      { name: '故障传播路径分析经验', type: 'Experience' },
      { name: '信号完整性评估Skill', type: 'Skill' },
    ],
    referencedBy: [
      { name: '波音787航电诊断', developer: '张三' },
    ],
    chain: { name: '航电故障溯源链', totalValue: 365000 },
  },
  {
    id: 'inst-007',
    rank: 7,
    name: '结构件疲劳监测',
    developer: '周九',
    businessValue: 55000,
    derivedValue: 15000,
    experienceCount: 2,
    referenceCount: 3,
    experiences: [
      { name: '应变数据融合Skill', type: 'Skill' },
      { name: '疲劳寿命评估经验', type: 'Experience' },
    ],
    referencedBy: [],
    chain: { name: '结构健康监测链', totalValue: 210000 },
  },
  {
    id: 'inst-008',
    rank: 8,
    name: '燃油系统效率优化',
    developer: '吴十',
    businessValue: 48000,
    derivedValue: 12000,
    experienceCount: 2,
    referenceCount: 2,
    experiences: [
      { name: '流量异常检测Skill', type: 'Skill' },
      { name: '燃油消耗建模经验', type: 'Experience' },
    ],
    referencedBy: [],
    chain: { name: '发动机健康监测链', totalValue: 520000 },
  },
  {
    id: 'inst-009',
    rank: 9,
    name: '环控系统温度预测',
    developer: '郑十一',
    businessValue: 42000,
    derivedValue: 9000,
    experienceCount: 1,
    referenceCount: 2,
    experiences: [
      { name: '热力学建模经验', type: 'Experience' },
    ],
    referencedBy: [],
    chain: { name: '环控系统优化链', totalValue: 150000 },
  },
  {
    id: 'inst-010',
    rank: 10,
    name: '座舱噪声源定位',
    developer: '张三',
    businessValue: 38000,
    derivedValue: 7000,
    experienceCount: 1,
    referenceCount: 1,
    experiences: [
      { name: '声学信号分离Skill', type: 'Skill' },
    ],
    referencedBy: [],
    chain: { name: '座舱舒适性优化链', totalValue: 120000 },
  },
];

const SCENES = ['全部场景', 'NL取数', '模型生产', '代码转译', '需求调研', '结构汇报', '智能经验库'];
const DOMAINS = ['全部领域', '发动机', '起落架', '液压系统', '飞控系统', '航电系统', '结构件'];

const SORT_OPTIONS: { field: SortField; label: string }[] = [
  { field: 'businessValue', label: '业务价值' },
  { field: 'derivedValue', label: '衍生贡献值' },
  { field: 'experienceCount', label: '经验产出数' },
  { field: 'referenceCount', label: '被引用次数' },
];

function formatCurrency(value: number): string {
  return `¥${value.toLocaleString()}`;
}

export default function InstanceRankList() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [scene, setScene] = useState('全部场景');
  const [domain, setDomain] = useState('全部领域');
  const [sortField, setSortField] = useState<SortField>('businessValue');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const timeRangeLabel: Record<TimeRange, string> = {
    '7d': '近 7 天',
    '30d': '近 30 天',
    '90d': '近 90 天',
  };

  const sortedData = [...MOCK_DATA].sort((a, b) => b[sortField] - a[sortField]).map((item, idx) => ({ ...item, rank: idx + 1 }));

  const getRankDisplay = (rank: number) => {
    if (rank === 1) return <Crown className="h-4 w-4 text-amber-500" />;
    if (rank === 2) return <Medal className="h-4 w-4 text-slate-400" />;
    if (rank === 3) return <Award className="h-4 w-4 text-amber-700" />;
    return <span className="text-[13px] font-mono-oc text-muted-app">{rank}</span>;
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col h-full bg-app">
      {/* 页面标题区 */}
      <header className="px-6 pt-5 pb-4 border-b border-app bg-panel">
        {/* 面包屑 */}
        <div className="flex items-center gap-1 text-[12px] text-subtle-app mb-2">
          <button
            onClick={() => navigate('/operation')}
            className="hover:text-app transition-colors"
          >
            平台运营
          </button>
          <span>/</span>
          <span className="text-muted-app">实例成果榜单</span>
        </div>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[20px] font-semibold text-app leading-tight">
              实例成果榜单
            </h1>
            <p className="mt-1 text-[13px] text-muted-app">
              按业务价值排名展示平台实例产出成果
            </p>
          </div>
        </div>
      </header>

      {/* 筛选栏 + 排序控制 */}
      <div className="px-6 py-3 border-b border-app bg-panel-alt flex items-center gap-4 flex-wrap">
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

        {/* 分隔 */}
        <div className="h-5 w-px bg-[hsl(var(--app-neutral-soft-border))]" />

        {/* 排序控制 */}
        <div className="flex items-center gap-1.5">
          <ArrowUpDown className="h-3 w-3 text-subtle-app" />
          <span className="text-[11px] text-subtle-app">排序：</span>
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.field}
              onClick={() => setSortField(opt.field)}
              className={cn(
                'h-6 px-2 rounded text-[11px] font-medium transition-colors',
                sortField === opt.field
                  ? 'bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))] border border-[hsl(var(--app-primary-soft-border))]'
                  : 'text-muted-app hover:text-app border border-transparent',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 主体表格 */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-[12px]">
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-app bg-panel-alt">
              <th className="text-center px-3 py-2.5 text-[11px] text-subtle-app font-medium w-14">#</th>
              <th className="text-left px-3 py-2.5 text-[11px] text-subtle-app font-medium">实例名称</th>
              <th className="text-left px-3 py-2.5 text-[11px] text-subtle-app font-medium w-20">开发者</th>
              <th className="text-right px-3 py-2.5 text-[11px] text-subtle-app font-medium w-28">直接业务价值</th>
              <th className="text-right px-3 py-2.5 text-[11px] text-subtle-app font-medium w-28">衍生贡献值</th>
              <th className="text-right px-3 py-2.5 text-[11px] text-subtle-app font-medium w-24">经验产出数</th>
              <th className="text-right px-3 py-2.5 text-[11px] text-subtle-app font-medium w-24">被引用次数</th>
              <th className="text-center px-3 py-2.5 text-[11px] text-subtle-app font-medium w-16">操作</th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((item) => {
              const isExpanded = expandedId === item.id;
              const isTop3 = item.rank <= 3;
              return (
                <TableRow
                  key={item.id}
                  item={item}
                  isExpanded={isExpanded}
                  isTop3={isTop3}
                  getRankDisplay={getRankDisplay}
                  onToggle={() => toggleExpand(item.id)}
                  navigate={navigate}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============ 表格行组件 ============

function TableRow({
  item,
  isExpanded,
  isTop3,
  getRankDisplay,
  onToggle,
  navigate,
}: {
  item: InstanceItem & { rank: number };
  isExpanded: boolean;
  isTop3: boolean;
  getRankDisplay: (rank: number) => React.ReactNode;
  onToggle: () => void;
  navigate: ReturnType<typeof useNavigate>;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className={cn(
          'border-b border-app cursor-pointer transition-colors',
          isTop3
            ? 'bg-[hsl(var(--app-primary-soft-bg))]/20 hover:bg-[hsl(var(--app-primary-soft-bg))]/40'
            : 'hover:bg-panel-hover',
          isExpanded && 'bg-panel-hover',
        )}
      >
        <td className="text-center px-3 py-3">
          <div className="flex items-center justify-center">
            {getRankDisplay(item.rank)}
          </div>
        </td>
        <td className="px-3 py-3">
          <div className="flex items-center gap-2">
            <ChevronRight
              className={cn(
                'h-3.5 w-3.5 text-subtle-app transition-transform shrink-0',
                isExpanded && 'rotate-90',
              )}
            />
            <span className="text-[13px] font-medium text-app">{item.name}</span>
          </div>
        </td>
        <td className="px-3 py-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate('/operation');
            }}
            className="text-[12px] text-[hsl(var(--app-primary))] hover:underline"
          >
            {item.developer}
          </button>
        </td>
        <td className="px-3 py-3 text-right">
          <span className="text-[13px] font-bold font-mono-oc text-[hsl(var(--app-primary))]">
            {formatCurrency(item.businessValue)}
          </span>
        </td>
        <td className="px-3 py-3 text-right">
          <span className="text-[13px] font-semibold font-mono-oc text-orange-500">
            {formatCurrency(item.derivedValue)}
          </span>
        </td>
        <td className="px-3 py-3 text-right">
          <span className="text-[12px] font-mono-oc text-app">{item.experienceCount} 个</span>
        </td>
        <td className="px-3 py-3 text-right">
          <span className="text-[12px] font-mono-oc text-app">{item.referenceCount} 次</span>
        </td>
        <td className="px-3 py-3 text-center">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            className="text-[11px] text-[hsl(var(--app-primary))] hover:underline"
          >
            详情
          </button>
        </td>
      </tr>

      {/* 展开面板 */}
      {isExpanded && (
        <tr>
          <td colSpan={8} className="p-0">
            <div className="px-6 py-4 bg-panel-alt border-b border-app animate-in slide-in-from-top-1 duration-200">
              <div className="grid grid-cols-2 gap-5">
                {/* 左侧：经验/Skill列表 */}
                <div>
                  <h4 className="text-[11px] font-semibold text-app uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <BookOpen className="h-3 w-3 text-subtle-app" />
                    产出的经验 / Skill
                  </h4>
                  <div className="space-y-1.5">
                    {item.experiences.map((exp, idx) => (
                      <div key={idx} className="flex items-center gap-2 py-1 px-2 rounded bg-panel border border-app">
                        <span className={cn(
                          'text-[10px] font-medium px-1.5 py-0.5 rounded',
                          exp.type === 'Skill'
                            ? 'bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))] border border-[hsl(var(--app-primary-soft-border))]'
                            : 'bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/50',
                        )}>
                          {exp.type}
                        </span>
                        <span className="text-[12px] text-app">{exp.name}</span>
                      </div>
                    ))}
                  </div>

                  {/* 引用了本实例的其他实例 */}
                  {item.referencedBy.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-[11px] font-semibold text-app uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Link2 className="h-3 w-3 text-subtle-app" />
                        被引用实例
                      </h4>
                      <div className="space-y-1">
                        {item.referencedBy.map((ref, idx) => (
                          <div key={idx} className="flex items-center justify-between py-1 px-2 rounded bg-panel border border-app">
                            <span className="text-[12px] text-app">{ref.name}</span>
                            <span className="text-[11px] text-subtle-app">{ref.developer}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* 右侧：开发者 + 业务链 */}
                <div className="space-y-4">
                  {/* 开发者信息 */}
                  <div className="rounded border border-app bg-panel p-3">
                    <h4 className="text-[11px] font-semibold text-app uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Users className="h-3 w-3 text-subtle-app" />
                      开发者信息
                    </h4>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] flex items-center justify-center">
                          <span className="text-[12px] font-semibold text-[hsl(var(--app-primary-soft-text))]">
                            {item.developer[0]}
                          </span>
                        </div>
                        <div>
                          <div className="text-[13px] font-medium text-app">{item.developer}</div>
                          <div className="text-[11px] text-subtle-app">核心开发者</div>
                        </div>
                      </div>
                      <button
                        onClick={() => navigate('/operation')}
                        className="flex items-center gap-1 text-[11px] text-[hsl(var(--app-primary))] hover:underline"
                      >
                        开发者榜单
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* 所属业务链 */}
                  <div className="rounded border border-app bg-panel p-3">
                    <h4 className="text-[11px] font-semibold text-app uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Layers className="h-3 w-3 text-subtle-app" />
                      所属业务链
                    </h4>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[13px] font-medium text-app">{item.chain.name}</div>
                        <div className="text-[11px] text-subtle-app">
                          链路总价值：
                          <span className="font-mono-oc text-[hsl(var(--app-primary))]">
                            {formatCurrency(item.chain.totalValue)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => navigate('/operation')}
                        className="flex items-center gap-1 text-[11px] text-[hsl(var(--app-primary))] hover:underline"
                      >
                        业务链榜单
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}