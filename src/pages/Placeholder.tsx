import { Construction } from 'lucide-react';

interface PlaceholderProps {
  title: string;
  description?: string;
  crumb?: string[];
}

export default function Placeholder({ title, description, crumb }: PlaceholderProps) {
  return (
    <div className="flex flex-col h-full bg-app">
      {crumb && crumb.length > 0 && (
        <div className="px-6 pt-5 pb-4 border-b border-app bg-panel">
          <div className="flex items-center gap-1 text-[12px] text-subtle-app mb-2">
            {crumb.map((c, i) => (
              <span key={i} className={i === crumb.length - 1 ? 'text-muted-app' : ''}>
                {i > 0 && <span className="mx-1">/</span>}
                {c}
              </span>
            ))}
          </div>
          <h1 className="text-[20px] font-semibold text-app">{title}</h1>
          {description && (
            <p className="mt-1 text-[12px] text-muted-app">{description}</p>
          )}
        </div>
      )}

      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 max-w-md text-center px-6">
          <div className="h-16 w-16 rounded-full bg-panel border border-app flex items-center justify-center">
            <Construction className="h-7 w-7 text-subtle-app" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-[16px] font-semibold text-app">{title}</h2>
            <p className="mt-2 text-[12.5px] text-muted-app leading-relaxed">
              该模块的详细页面正在设计中，将在后续迭代中逐步落地。
              <br />
              目前仅保留了一级导航入口占位。
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded px-2.5 py-1 bg-[hsl(var(--app-warning-soft-bg))] border border-[hsl(var(--app-warning-soft-border))]">
            <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--app-warning))]" />
            <span className="text-[11px] text-[hsl(var(--app-warning))]">开发中</span>
          </div>
        </div>
      </div>
    </div>
  );
}