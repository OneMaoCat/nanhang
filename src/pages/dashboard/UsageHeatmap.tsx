import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DashboardPageLayout,
  DashboardSection,
  DEFAULT_FILTERS,
  type DashboardFilters,
} from './components/DashboardPageLayout';
import { cn } from '@/lib/utils';
import {
  USAGE_HEATMAP_SKILL,
  USAGE_HEATMAP_EXPERIENCE,
  type HeatmapAsset,
} from '@/mocks/dashboard';

/**
 * 看板 #5 — 调用热力图（Usage Heatmap）
 *
 * 二维热力：X=时间桶（按时间窗自动切分）/ Y=Top 20 资产 / 颜色深浅=调用次数
 */
export default function UsageHeatmap() {
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);
  const [kind, setKind] = useState<'skill' | 'experience'>('skill');
  const navigate = useNavigate();

  const assets = kind === 'skill' ? USAGE_HEATMAP_SKILL : USAGE_HEATMAP_EXPERIENCE;

  const buckets = 7;
  const bucketLabels = Array.from({ length: buckets }, (_, i) => `D-${buckets - 1 - i}`);

  return (
    <DashboardPageLayout
      title="调用热力图"
      description="按时间桶 × 资产二维展示调用密度，快速识别高频时段与热点资产"
      crumb={['看板', '调用热力图']}
      dataUpdatedAt={new Date(Date.now() - 5 * 60000).toISOString()}
      filters={filters}
      onFiltersChange={setFilters}
    >
      <DashboardSection
        title="热力分布"
        description="颜色越深 = 调用次数越多 · 点击格子查看对应资产"
        action={<KindSwitch value={kind} onChange={setKind} />}
      >
        <Heatmap
          assets={assets}
          bucketLabels={bucketLabels}
          onCellClick={(asset) =>
            navigate(
              asset.kind === 'skill'
                ? `/assets/skill?open=${asset.id}`
                : `/assets/experience?open=${asset.id}`,
            )
          }
        />
      </DashboardSection>
    </DashboardPageLayout>
  );
}

function KindSwitch({
  value,
  onChange,
}: {
  value: 'skill' | 'experience';
  onChange: (v: 'skill' | 'experience') => void;
}) {
  return (
    <div className="inline-flex items-center rounded border border-app bg-panel p-0.5">
      {(
        [
          { k: 'skill', label: 'Skill' },
          { k: 'experience', label: 'Experience' },
        ] as const
      ).map((o) => (
        <button
          key={o.k}
          onClick={() => onChange(o.k)}
          className={cn(
            'h-6 px-2.5 rounded text-[11.5px] transition-colors',
            value === o.k
              ? 'bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))] font-medium'
              : 'text-muted-app hover:text-app',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Heatmap({
  assets,
  bucketLabels,
  onCellClick,
}: {
  assets: HeatmapAsset[];
  bucketLabels: string[];
  onCellClick: (a: HeatmapAsset) => void;
}) {
  const flat = assets.flatMap((a) => a.series);
  const max = Math.max(...flat, 1);

  // 5 intensity levels
  const intensity = (v: number) => {
    if (v === 0) return 0;
    const r = v / max;
    if (r < 0.2) return 1;
    if (r < 0.4) return 2;
    if (r < 0.65) return 3;
    if (r < 0.85) return 4;
    return 5;
  };

  const bg = (lvl: number) => {
    if (lvl === 0) return 'hsl(var(--app-neutral-soft-bg))';
    // Map to primary hue with increasing alpha via CSS var (approximate via opacity)
    const opacity = 0.2 + lvl * 0.16;
    return `hsl(var(--app-primary) / ${opacity.toFixed(2)})`;
  };

  return (
    <div>
      <div className="flex">
        {/* Left label column */}
        <div className="w-[220px] shrink-0">
          <div className="h-6" />
          {assets.map((a) => (
            <button
              key={a.id}
              onClick={() => onCellClick(a)}
              className="h-8 w-full flex items-center gap-2 pr-2 text-left hover:bg-panel-hover rounded transition-colors group"
            >
              <span className="font-mono-oc text-[10.5px] text-[hsl(var(--app-primary))] shrink-0">
                {a.id}
              </span>
              <span className="text-[11.5px] text-muted-app group-hover:text-app truncate transition-colors">
                {a.name}
              </span>
            </button>
          ))}
        </div>

        {/* Heatmap grid */}
        <div className="flex-1 min-w-0 overflow-x-auto">
          {/* Top axis */}
          <div className="flex h-6">
            {bucketLabels.map((l) => (
              <div
                key={l}
                className="flex-1 min-w-[36px] flex items-end justify-center pb-1 text-[10px] text-subtle-app font-mono-oc"
              >
                {l}
              </div>
            ))}
          </div>
          {/* Rows */}
          {assets.map((a) => (
            <div key={a.id} className="flex h-8 items-center gap-0.5">
              {a.series.map((v, i) => {
                const lvl = intensity(v);
                return (
                  <button
                    key={i}
                    onClick={() => onCellClick(a)}
                    title={`${a.name} · ${bucketLabels[i]} · 调用 ${v} 次`}
                    className="flex-1 min-w-[36px] h-6 rounded-sm border border-app transition-all hover:ring-1 hover:ring-[hsl(var(--app-primary))]"
                    style={{ background: bg(lvl) }}
                  >
                    <span className="sr-only">{v}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-2 text-[11px] text-subtle-app">
        <span>少</span>
        {[0, 1, 2, 3, 4, 5].map((lvl) => (
          <span
            key={lvl}
            className="h-3 w-4 rounded-sm border border-app"
            style={{ background: bg(lvl) }}
          />
        ))}
        <span>多</span>
        <span className="ml-auto font-mono-oc">峰值 {max} 次 / 桶</span>
      </div>
    </div>
  );
}