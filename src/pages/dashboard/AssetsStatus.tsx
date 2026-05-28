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
  STATUS_DISTRIBUTION,
  type LifecycleKey,
  type ValidationKey,
} from '@/mocks/dashboard';

/**
 * 看板 #2 — 状态分布（Status Distribution）
 *
 * 4 张饼图：
 *  - Skill 生效状态 / Skill 验证状态
 *  - Experience 生效状态 / Experience 验证状态
 * 点击状态区块可下钻到对应列表页（预筛）
 */
export default function AssetsStatus() {
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);
  const navigate = useNavigate();
  const stats = STATUS_DISTRIBUTION;

  return (
    <DashboardPageLayout
      title="状态分布"
      description="快速识别需要人工把关的资产规模（生效状态 + 验证状态）"
      crumb={['看板', '状态分布']}
      dataUpdatedAt={stats.dataUpdatedAt}
      filters={filters}
      onFiltersChange={setFilters}
    >
      <div className="grid grid-cols-2 gap-4">
        <DashboardSection title="Skill · 生效状态" span="half">
          <LifecyclePie
            data={stats.skillLifecycle}
            onClick={(k) =>
              navigate(`/assets/skill?lifecycle=${k}`)
            }
          />
        </DashboardSection>

        <DashboardSection title="Skill · 验证状态" span="half">
          <ValidationPie
            data={stats.skillValidation}
            onClick={(k) =>
              navigate(`/assets/skill?validation=${k}`)
            }
          />
        </DashboardSection>

        <DashboardSection title="Experience · 生效状态" span="half">
          <LifecyclePie
            data={stats.experienceLifecycle}
            onClick={(k) =>
              navigate(`/assets/experience?lifecycle=${k}`)
            }
          />
        </DashboardSection>

        <DashboardSection title="Experience · 验证状态" span="half">
          <ValidationPie
            data={stats.experienceValidation}
            onClick={(k) =>
              navigate(`/assets/experience?validation=${k}`)
            }
          />
        </DashboardSection>
      </div>
    </DashboardPageLayout>
  );
}

/* ─── Lifecycle Pie ─── */
const LIFECYCLE_META: Record<
  LifecycleKey,
  { label: string; color: string; tone: string }
> = {
  active: {
    label: '生效中',
    color: 'hsl(var(--app-success))',
    tone: 'text-[hsl(var(--app-success))]',
  },
  candidate: {
    label: '候选',
    color: 'hsl(var(--app-warning))',
    tone: 'text-[hsl(var(--app-warning))]',
  },
  retired: {
    label: '已失效',
    color: 'hsl(var(--app-text-subtle))',
    tone: 'text-subtle-app',
  },
};

function LifecyclePie({
  data,
  onClick,
}: {
  data: Record<LifecycleKey, number>;
  onClick?: (k: LifecycleKey) => void;
}) {
  const items = (Object.keys(data) as LifecycleKey[]).map((k) => ({
    key: k,
    count: data[k],
    meta: LIFECYCLE_META[k],
  }));
  return <DonutChart items={items} onClick={(k) => onClick?.(k as LifecycleKey)} />;
}

/* ─── Validation Pie ─── */
const VALIDATION_META: Record<
  ValidationKey,
  { label: string; color: string; tone: string }
> = {
  verified: {
    label: '已验证',
    color: 'hsl(var(--app-success))',
    tone: 'text-[hsl(var(--app-success))]',
  },
  unverified: {
    label: '未验证',
    color: 'hsl(var(--app-warning))',
    tone: 'text-[hsl(var(--app-warning))]',
  },
  reviewing: {
    label: '验证中',
    color: 'hsl(var(--app-primary))',
    tone: 'text-[hsl(var(--app-primary))]',
  },
  rejected: {
    label: '驳回',
    color: 'hsl(var(--app-danger))',
    tone: 'text-[hsl(var(--app-danger))]',
  },
};

function ValidationPie({
  data,
  onClick,
}: {
  data: Record<ValidationKey, number>;
  onClick?: (k: ValidationKey) => void;
}) {
  const order: ValidationKey[] = [
    'verified',
    'reviewing',
    'unverified',
    'rejected',
  ];
  const items = order.map((k) => ({
    key: k,
    count: data[k],
    meta: VALIDATION_META[k],
  }));
  return <DonutChart items={items} onClick={(k) => onClick?.(k as ValidationKey)} />;
}

/* ─── Donut chart (SVG) ─── */
function DonutChart({
  items,
  onClick,
}: {
  items: {
    key: string;
    count: number;
    meta: { label: string; color: string; tone: string };
  }[];
  onClick?: (k: string) => void;
}) {
  const total = items.reduce((s, it) => s + it.count, 0) || 1;
  // Polar to cartesian
  const size = 140;
  const cx = size / 2;
  const cy = size / 2;
  const r = 52;
  const rInner = 34;

  let acc = 0;
  const arcs = items.map((it) => {
    const startAngle = (acc / total) * Math.PI * 2 - Math.PI / 2;
    acc += it.count;
    const endAngle = (acc / total) * Math.PI * 2 - Math.PI / 2;
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const xi1 = cx + rInner * Math.cos(startAngle);
    const yi1 = cy + rInner * Math.sin(startAngle);
    const xi2 = cx + rInner * Math.cos(endAngle);
    const yi2 = cy + rInner * Math.sin(endAngle);
    const path =
      it.count === 0
        ? ''
        : [
            `M ${x1} ${y1}`,
            `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
            `L ${xi2} ${yi2}`,
            `A ${rInner} ${rInner} 0 ${largeArc} 0 ${xi1} ${yi1}`,
            'Z',
          ].join(' ');
    return { ...it, path };
  });

  return (
    <div className="flex items-center gap-5">
      <svg viewBox={`0 0 ${size} ${size}`} className="shrink-0" width={size} height={size}>
        <circle
          cx={cx}
          cy={cy}
          r={(r + rInner) / 2}
          fill="none"
          stroke="hsl(var(--app-neutral-soft-bg))"
          strokeWidth={r - rInner}
        />
        {arcs.map((a) => (
          <path
            key={a.key}
            d={a.path}
            fill={a.meta.color}
            className="cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => onClick?.(a.key)}
          />
        ))}
        <text
          x={cx}
          y={cy - 2}
          fontSize="18"
          textAnchor="middle"
          fill="hsl(var(--app-text))"
          fontFamily="var(--font-mono)"
          fontWeight="600"
        >
          {total}
        </text>
        <text
          x={cx}
          y={cy + 12}
          fontSize="9"
          textAnchor="middle"
          fill="hsl(var(--app-text-subtle))"
        >
          合计
        </text>
      </svg>

      <ul className="flex-1 space-y-1">
        {items.map((it) => {
          const pct = ((it.count / total) * 100).toFixed(1);
          return (
            <li key={it.key}>
              <button
                onClick={() => onClick?.(it.key)}
                className="w-full flex items-center gap-2 py-1 px-1.5 rounded text-left hover:bg-panel-hover transition-colors group"
              >
                <span
                  className="h-1.5 w-1.5 rounded-sm shrink-0"
                  style={{ background: it.meta.color }}
                />
                <span className="text-[11.5px] text-muted-app group-hover:text-app flex-1 transition-colors">
                  {it.meta.label}
                </span>
                <span className={cn('text-[12px] font-mono-oc font-semibold', it.meta.tone)}>
                  {it.count}
                </span>
                <span className="text-[10.5px] text-subtle-app font-mono-oc w-10 text-right">
                  {pct}%
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}