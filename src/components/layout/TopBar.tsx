import { Bell, Search, HelpCircle, ChevronDown, Command, Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/lib/theme';

export function TopBar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header
      className={cn(
        'h-14 border-b border-app bg-topbar flex items-center px-4 gap-4 sticky top-0 z-30',
      )}
    >
      {/* Logo + 产品名 */}
      <div className="flex items-center gap-2.5 min-w-[220px]">
        <div className="h-7 w-7 rounded bg-[hsl(var(--app-primary))] flex items-center justify-center">
          <span className="text-white text-[12px] font-bold font-mono-oc">AR</span>
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[14px] font-semibold text-app tracking-wide">
            经验资产运营中心
          </span>
          <span className="text-[10px] text-subtle-app tracking-wider">
            ASSET GOVERNANCE
          </span>
        </div>
      </div>

      {/* 环境切换 */}
      <button
        className={cn(
          'flex items-center gap-1.5 h-7 px-2.5 rounded',
          'border border-app bg-panel-alt',
          'text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors',
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--app-success))]" />
        <span className="font-mono-oc">Prod</span>
        <ChevronDown className="h-3 w-3" />
      </button>

      {/* 全局搜索 */}
      <div className="flex-1 max-w-[520px]">
        <div
          className={cn(
            'flex items-center gap-2 h-8 px-3 rounded',
            'border border-app bg-panel-alt',
            'hover:border-app-strong transition-colors cursor-pointer',
          )}
        >
          <Search className="h-3.5 w-3.5 text-subtle-app" />
          <span className="flex-1 text-[12px] text-subtle-app">
            搜索任务ID/经验/技能/用户...
          </span>
          <kbd
            className={cn(
              'flex items-center gap-0.5 h-5 px-1.5 rounded border border-app bg-panel',
              'text-[10px] text-muted-app font-mono-oc',
            )}
          >
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        </div>
      </div>

      {/* 右侧操作 */}
      <div className="flex items-center gap-1 ml-auto">
        {/* 主题切换 */}
        <button
          onClick={toggleTheme}
          title={theme === 'light' ? '切换到暗色主题' : '切换到浅色主题'}
          className={cn(
            'flex items-center gap-1.5 h-8 px-2.5 rounded border border-app',
            'bg-panel-alt text-muted-app hover:text-app hover:border-app-strong',
            'transition-colors',
          )}
        >
          {theme === 'light' ? (
            <>
              <Sun className="h-3.5 w-3.5" />
              <span className="text-[11.5px]">浅色</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5" />
              <span className="text-[11.5px]">暗色</span>
            </>
          )}
        </button>

        <button className="relative h-8 w-8 rounded hover:bg-panel-hover flex items-center justify-center text-muted-app hover:text-app transition-colors">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-2 h-1.5 w-1.5 rounded-full bg-[hsl(var(--app-danger))]" />
        </button>
        <button className="h-8 w-8 rounded hover:bg-panel-hover flex items-center justify-center text-muted-app hover:text-app transition-colors">
          <HelpCircle className="h-4 w-4" />
        </button>
        <div className="h-5 w-px bg-[hsl(var(--app-border))] mx-1" />
        <button className="flex items-center gap-2 h-8 pl-1 pr-2 rounded hover:bg-panel-hover transition-colors">
          <div className="h-6 w-6 rounded-full bg-[hsl(var(--app-primary))] flex items-center justify-center text-[11px] font-semibold text-white">
            李
          </div>
          <div className="flex flex-col items-start leading-tight">
            <span className="text-[12px] text-app">李婉清</span>
            <span className="text-[10px] text-subtle-app font-mono-oc">admin</span>
          </div>
          <ChevronDown className="h-3 w-3 text-subtle-app" />
        </button>
      </div>
    </header>
  );
}
