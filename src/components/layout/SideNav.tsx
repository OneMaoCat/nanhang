import { NavLink } from 'react-router-dom';
import {
  Package,
  BarChart3,
  Settings,
  ChevronDown,
  ChevronRight,
  Gauge,
  Activity,
  LayoutDashboard,
  ClipboardCheck,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  icon: LucideIcon;
  path?: string;
  badge?: number;
  children?: { label: string; path: string }[];
  emphasized?: boolean; // 强调样式：Trace 追溯作为治理链路核心
  hint?: string; // 次级提示文案
}

const NAV_ITEMS: NavItem[] = [
  { label: '场景效能', icon: Activity, path: '/productivity' },
  {
    label: '经验资产运营监控中心',
    icon: LayoutDashboard,
    children: [
      { label: '平台运营看板', path: '/operation' },
      { label: '生产力跟盯', path: '/productivity-tracking' },
      { label: '运维告警', path: '/ops-alert' },
    ],
  },
  {
    label: 'AI 资产管理',
    icon: Package,
    children: [
      { label: '任务追溯', path: '/trace' },
      { label: '经验管理', path: '/assets/experience' },
      { label: '技能管理', path: '/assets/skill' },
      { label: '事件标签管理', path: '/assets/event-tags' },
      { label: '动态业务链管理', path: '/assets/dynamic-chain' },
    ],
  },
  { label: '待审中心', icon: ClipboardCheck, path: '/review' },
  { label: '用户权限管理', icon: Settings, path: '/system' },
  {
    label: '资产洞察',
    icon: BarChart3,
    children: [
      // A. 资产规模类
      { label: '资产规模总览', path: '/analytics/overview' },
      { label: '状态分布', path: '/analytics/status' },
      { label: '领域分布', path: '/analytics/domain' },
      // B. 资产使用类
      { label: '复用排行', path: '/analytics/usage-ranking' },
      { label: '调用热力图', path: '/analytics/usage-heatmap' },
      { label: 'Trace 统计', path: '/analytics/trace-stats' },
      // C. 运营效率类
      { label: '经验提取队列', path: '/analytics/extraction-queue' },
      // D. 价值贡献类
      { label: '价值贡献排行', path: '/analytics/value-contribution' },
    ],
  },
  {
    label: '价值归因',
    icon: Gauge,
    children: [
      { label: '业务结果', path: '/value/outcomes' },
      { label: '资产价值', path: '/value/assets' },
    ],
  },
];

// 浅色 / 暗色统一按暗色模式的信息架构展示
const HIDDEN_LABELS = new Set(['场景效能', '资产洞察', '价值归因']);

export function SideNav() {
  const [expanded, setExpanded] = useState<Set<string>>(
    new Set(['经验资产运营监控中心', 'AI 资产管理']),
  );

  const toggleExpand = (label: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  return (
    <aside className="w-[220px] shrink-0 border-r border-app bg-sidebar flex flex-col">
      <nav className="flex-1 py-3 px-2 overflow-y-auto">
        {NAV_ITEMS.filter((item) => !HIDDEN_LABELS.has(item.label)).map((item) => {
          const Icon = item.icon;
          const isOpen = expanded.has(item.label);

          if (item.children) {
            return (
              <div key={item.label} className="mb-0.5">
                <button
                  onClick={() => toggleExpand(item.label)}
                  className={cn(
                    'w-full flex items-center gap-2.5 h-9 px-2.5 rounded',
                    'text-[13px] text-muted-app hover:text-app hover:bg-panel-hover',
                    'transition-colors',
                  )}
                >
                  <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={1.5} />
                  <span className="flex-1 text-left">{item.label}</span>
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </button>
                {isOpen && (
                  <div className="mt-0.5 ml-3 pl-3 border-l border-app">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.path}
                        to={child.path}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center h-8 px-2.5 rounded text-[12.5px] my-0.5',
                            'transition-colors',
                            isActive
                              ? 'text-[hsl(var(--app-nav-active-text))] bg-[hsl(var(--app-nav-active-bg))] font-medium'
                              : 'text-muted-app hover:text-app hover:bg-panel-hover',
                          )
                        }
                      >
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          // Trace 追溯的强调样式：略高、次行 hint、图标容器加底色
          if (item.emphasized) {
            return (
              <NavLink
                key={item.path}
                to={item.path!}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center gap-2.5 px-2.5 py-2 rounded mb-1',
                    'transition-colors',
                    isActive
                      ? 'text-[hsl(var(--app-nav-active-text))] bg-[hsl(var(--app-nav-active-bg))]'
                      : 'text-muted-app hover:text-app hover:bg-panel-hover',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r"
                        style={{ background: 'hsl(var(--app-nav-indicator))' }}
                      />
                    )}
                    <span
                      className={cn(
                        'h-7 w-7 rounded flex items-center justify-center shrink-0',
                        isActive
                          ? 'bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))]'
                          : 'bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))]',
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-[15px] w-[15px]',
                          isActive
                            ? 'text-[hsl(var(--app-primary-soft-text))]'
                            : 'text-muted-app',
                        )}
                        strokeWidth={1.75}
                      />
                    </span>
                    <div className="flex-1 min-w-0 leading-tight">
                      <div
                        className={cn(
                          'text-[13px]',
                          isActive && 'font-medium',
                        )}
                      >
                        {item.label}
                      </div>
                      <div className="text-[10.5px] text-subtle-app mt-0.5 truncate">
                        {item.hint}
                      </div>
                    </div>
                  </>
                )}
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.path}
              to={item.path!}
              className={({ isActive }) =>
                cn(
                  'relative flex items-center gap-2.5 h-9 px-2.5 rounded mb-0.5',
                  'text-[13px] transition-colors',
                  isActive
                    ? 'text-[hsl(var(--app-nav-active-text))] bg-[hsl(var(--app-nav-active-bg))] font-medium'
                    : 'text-muted-app hover:text-app hover:bg-panel-hover',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r"
                      style={{ background: 'hsl(var(--app-nav-indicator))' }}
                    />
                  )}
                  <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={1.5} />
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span
                      className={cn(
                        'h-4 min-w-4 px-1 rounded text-[10px] font-semibold',
                        'bg-[hsl(var(--app-danger-soft-bg))] text-[hsl(var(--app-danger))] border border-[hsl(var(--app-danger-soft-border))]',
                        'flex items-center justify-center',
                      )}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="px-3 py-3 border-t border-app text-[11px] text-subtle-app leading-relaxed">
        <div className="flex items-center justify-between">
          <span>v0.1.0-alpha</span>
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--app-success))]" />
            <span className="font-mono-oc">online</span>
          </span>
        </div>
        <div className="mt-1">© ModelCraft · 经验资产运营中心</div>
      </div>
    </aside>
  );
}
