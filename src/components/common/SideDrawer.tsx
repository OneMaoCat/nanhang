import { useEffect, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * 通用右侧抽屉容器。
 * - 遮罩 + ESC 关闭
 * - 打开时锁定 body 滚动
 * - 主题自适应（使用语义 token，不硬编码颜色）
 */
interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
  width?: number;
  children: ReactNode;
  className?: string;
}

export function SideDrawer({
  open,
  onClose,
  width = 720,
  children,
  className,
}: SideDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 transition-opacity duration-200',
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
      )}
      aria-hidden={!open}
    >
      {/* 遮罩 */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      {/* 抽屉面板 */}
      <aside
        role="dialog"
        aria-modal="true"
        className={cn(
          'absolute right-0 top-0 bottom-0 bg-panel border-l border-app flex flex-col',
          'transition-transform duration-200 ease-out',
          open ? 'translate-x-0' : 'translate-x-full',
          className,
        )}
        style={{ width: `min(${width}px, 95vw)` }}
      >
        {children}
      </aside>
    </div>
  );
}