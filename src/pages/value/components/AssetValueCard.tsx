import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, History } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  ASSET_VALUE_ROWS,
  VALUE_METHOD_LABEL,
  type AssetValueRow,
} from '@/mocks/value';

/**
 * 资产价值卡片（供 Experience / Skill 详情抽屉嵌入）
 *
 * 展示：
 *  - 最新价值分
 *  - 主计算方法
 *  - 占总价值比例 + 当前排名
 *  - 最近 N 次趋势（sparkline）
 *  - 查看完整历史入口 → /value/assets/:assetId
 *
 * 独立组件避免侵入现有详情抽屉的整体结构，调用方只需插入一行 JSX。
 */
interface AssetValueCardProps {
  assetId: string;
  /** 可选：外部直接注入 row，避免二次查表 */
  row?: AssetValueRow;
  className?: string;
}

export function AssetValueCard({ assetId, row, className }: AssetValueCardProps) {
  const navigate = useNavigate();
  const data = row ?? ASSET_VALUE_ROWS.find((r) => r.assetId === assetId);

  if (!data) {
    return (
      <div
        className={cn(
          'rounded border border-dashed border-app bg-panel px-3 py-3 text-[12px] text-subtle-app',
          className,
        )}
      >
        暂无价值评估数据（首次价值计算尚未产出）。
      </div>
    );
  }

  const delta = data.prevRank - data.rank;
  const open = () => navigate(`/value/assets/${data.assetId}`);

  return (
    <div
      className={cn(
        'rounded border border-app bg-panel overflow-hidden',
        className,
      )}
    >
      {/* header */}
      <div className="h-8 px-3 flex items-center justify-between border-b border-app">
        <div className="text-[12px] font-medium text-app">价值评估</div>
        <button
          onClick={open}
          className="inline-flex items-center gap-1 text-[11px] text-muted-app hover:text-[hsl(var(--app-primary-soft-text))] transition-colors"
        >
          <History className="h-3 w-3" />
          完整历史
          <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>

      <div className="p-3 grid grid-cols-[1fr_auto] gap-3">
        <div className="min-w-0 space-y-2">
          <div>
            <div className="text-[10.5px] text-subtle-app">最新价值分</div>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-[20px] font-mono-oc font-semibold text-app leading-none">
                {data.latestScore.toLocaleString()}
              </span>
              <span className="text-[10.5px] text-subtle-app">分</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center h-4 px-1 rounded bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]">
              {VALUE_METHOD_LABEL[data.primaryMethod]}
            </span>
            <span className="text-subtle-app font-mono-oc">
              占比 {(data.share * 100).toFixed(1)}%
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="text-subtle-app">当前排名</span>
            <span className="font-mono-oc text-app">#{data.rank}</span>
            {delta !== 0 && (
              <span
                className={cn(
                  'inline-flex items-center h-4 px-1 rounded text-[10.5px] font-mono-oc',
                  delta > 0
                    ? 'bg-[hsl(var(--app-success-soft-bg))] border border-[hsl(var(--app-success-soft-border))] text-[hsl(var(--app-success))]'
                    : 'bg-[hsl(var(--app-danger-soft-bg))] border border-[hsl(var(--app-danger-soft-border))] text-[hsl(var(--app-danger))]',
                )}
              >
                {delta > 0 ? '↑' : '↓'} {Math.abs(delta)} 位
              </span>
            )}
            {delta === 0 && (
              <span className="text-subtle-app text-[10.5px]">持平</span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end justify-between gap-2">
          <Sparkline points={data.spark} />
          <span className="text-[10.5px] text-subtle-app">
            近 {data.spark.length} 次
          </span>
        </div>
      </div>
    </div>
  );
}

function Sparkline({ points }: { points: number[] }) {
  if (points.length === 0) return null;
  const W = 110;
  const H = 34;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const step = W / (points.length - 1 || 1);
  const path = points
    .map((p, i) => {
      const x = i * step;
      const y = H - ((p - min) / range) * H;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const up = points[points.length - 1] >= points[0];
  const color = up ? 'hsl(var(--app-success))' : 'hsl(var(--app-danger))';
  return (
    <svg width={W} height={H}>
      <path d={path} fill="none" stroke={color} strokeWidth={1.25} />
      <circle
        cx={(points.length - 1) * step}
        cy={H - ((points[points.length - 1] - min) / range) * H}
        r={2}
        fill={color}
      />
    </svg>
  );
}