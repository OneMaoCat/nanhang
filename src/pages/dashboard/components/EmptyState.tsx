import { cn } from '@/lib/utils';
import { Lock, Inbox, AlertCircle } from 'lucide-react';

export function DashboardEmptyState({
  variant = 'no-data',
  title,
  description,
  className,
}: {
  variant?: 'no-data' | 'no-permission' | 'error';
  title?: string;
  description?: string;
  className?: string;
}) {
  const Icon =
    variant === 'no-permission'
      ? Lock
      : variant === 'error'
        ? AlertCircle
        : Inbox;
  const defaultTitle =
    variant === 'no-permission'
      ? '无权限查看'
      : variant === 'error'
        ? '加载失败'
        : '暂无数据';
  const defaultDesc =
    variant === 'no-permission'
      ? '此看板受限于角色权限，如需查看请联系管理员'
      : variant === 'error'
        ? '数据加载时发生异常，请刷新或稍后重试'
        : '当前筛选条件下暂无可展示的数据';

  return (
    <div
      className={cn(
        'rounded border border-dashed border-app bg-panel px-6 py-10 flex flex-col items-center gap-2.5 text-center',
        className,
      )}
    >
      <div className="h-9 w-9 rounded flex items-center justify-center bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-muted-app">
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-[12.5px] text-app font-medium">
        {title || defaultTitle}
      </div>
      <div className="text-[11.5px] text-muted-app max-w-xs leading-relaxed">
        {description || defaultDesc}
      </div>
    </div>
  );
}

export function DashboardFrameworkNote({ points }: { points: string[] }) {
  return (
    <div className="rounded border border-dashed border-app bg-panel px-4 py-3">
      <div className="text-[11.5px] text-subtle-app mb-1.5 font-medium">
        框架说明（一期仅搭骨架，尚未接入高保真视觉）
      </div>
      <ul className="space-y-0.5">
        {points.map((p, i) => (
          <li
            key={i}
            className="text-[11.5px] text-muted-app flex gap-2 leading-relaxed"
          >
            <span className="text-subtle-app shrink-0">·</span>
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}