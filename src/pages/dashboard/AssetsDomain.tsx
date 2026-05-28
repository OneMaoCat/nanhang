import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import {
  DashboardPageLayout,
  DashboardSection,
  DEFAULT_FILTERS,
  type DashboardFilters,
} from './components/DashboardPageLayout';
import { DOMAIN_DISTRIBUTION } from '@/mocks/dashboard';
import { cn } from '@/lib/utils';

/**
 * 看板 #3 — 领域分布（Domain Distribution）
 *
 * 多标签规则：一条资产可以有多个领域，每个领域独立计数一次
 * UI 明确提示："一条资产可贡献多个领域"
 */
export default function AssetsDomain() {
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);
  const navigate = useNavigate();
  const data = DOMAIN_DISTRIBUTION;

  const getValue = (r: { experienceCount: number; skillCount: number }) => {
    if (filters.assetType === 'experience') return r.experienceCount;
    if (filters.assetType === 'skill') return r.skillCount;
    return r.experienceCount + r.skillCount;
  };

  const total = data.items.reduce((s, it) => s + getValue(it), 0);

  const rows = [...data.items].sort((a, b) => getValue(b) - getValue(a));

  return (
    <DashboardPageLayout
      title="领域分布"
      description="按 domain_labels 统计资产贡献情况"
      crumb={['看板', '领域分布']}
      dataUpdatedAt={data.dataUpdatedAt}
      filters={filters}
      onFiltersChange={setFilters}
    >
      <MultiLabelNotice />

      <div className="grid grid-cols-2 gap-4">
        {/* 饼图 */}
        <DashboardSection title="领域占比" description="按当前对象类型统计" span="half">
          <DomainPie
            rows={rows}
            getValue={getValue}
            total={total}
            onClick={(d) =>
              navigate(
                filters.assetType === 'skill'
                  ? `/assets/skill?domain=${encodeURIComponent(d)}`
                  : `/assets/experience?domain=${encodeURIComponent(d)}`,
              )
            }
          />
        </DashboardSection>

        {/* 表格 */}
        <DashboardSection title="领域明细" description="Experience + Skill" span="half">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="text-subtle-app text-[11px]">
                <th className="text-left font-normal py-1.5 pr-2">领域</th>
                <th className="text-right font-normal py-1.5 pr-2">Experience</th>
                <th className="text-right font-normal py-1.5 pr-2">Skill</th>
                <th className="text-right font-normal py-1.5">合计</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.domain}
                  className="border-t border-app hover:bg-panel-hover cursor-pointer"
                  onClick={() =>
                    navigate(
                      `/assets/experience?domain=${encodeURIComponent(r.domain)}`,
                    )
                  }
                >
                  <td className="py-2 pr-2 text-app">{r.domain}</td>
                  <td className="py-2 pr-2 text-right font-mono-oc text-app">
                    {r.experienceCount}
                  </td>
                  <td className="py-2 pr-2 text-right font-mono-oc text-[hsl(var(--app-warning))]">
                    {r.skillCount}
                  </td>
                  <td className="py-2 text-right font-mono-oc font-semibold text-app">
                    {r.experienceCount + r.skillCount}
                  </td>
                </tr>
              ))}
              <tr className="border-t border-app">
                <td className="py-2 pr-2 text-subtle-app text-[11px]">贡献合计</td>
                <td className="py-2 pr-2 text-right font-mono-oc text-subtle-app text-[11px]">
                  {data.totalExperienceContributions}
                </td>
                <td className="py-2 pr-2 text-right font-mono-oc text-subtle-app text-[11px]">
                  {data.totalSkillContributions}
                </td>
                <td className="py-2 text-right font-mono-oc text-subtle-app text-[11px]">
                  {data.totalExperienceContributions +
                    data.totalSkillContributions}
                </td>
              </tr>
              <tr>
                <td className="pt-1.5 pr-2 text-subtle-app text-[11px]">资产总量</td>
                <td className="pt-1.5 pr-2 text-right font-mono-oc text-subtle-app text-[11px]">
                  {data.totalExperiences}
                </td>
                <td className="pt-1.5 pr-2 text-right font-mono-oc text-subtle-app text-[11px]">
                  {data.totalSkills}
                </td>
                <td className="pt-1.5 text-right font-mono-oc text-subtle-app text-[11px]">
                  {data.totalExperiences + data.totalSkills}
                </td>
              </tr>
            </tbody>
          </table>
        </DashboardSection>
      </div>
    </DashboardPageLayout>
  );
}

function MultiLabelNotice() {
  return (
    <div className="rounded border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] px-3 py-2 flex items-start gap-2">
      <Info className="h-3.5 w-3.5 text-[hsl(var(--app-primary-soft-text))] shrink-0 mt-0.5" />
      <div className="text-[11.5px] text-[hsl(var(--app-primary-soft-text))] leading-relaxed">
        一条资产可贡献多个领域：
        拥有多个 domain_labels 的资产将在每个对应领域下各计一次，因此领域总和可能大于资产总数。
      </div>
    </div>
  );
}

const PIE_COLORS = [
  'hsl(var(--app-primary))',
  'hsl(var(--app-warning))',
  'hsl(var(--app-success))',
  'hsl(var(--app-danger))',
  'hsl(var(--app-text-subtle))',
  'hsl(var(--app-primary-soft-text))',
];

function DomainPie({
  rows,
  getValue,
  total,
  onClick,
}: {
  rows: { domain: string; experienceCount: number; skillCount: number }[];
  getValue: (r: { experienceCount: number; skillCount: number }) => number;
  total: number;
  onClick?: (d: string) => void;
}) {
  const size = 150;
  const cx = size / 2;
  const cy = size / 2;
  const r = 58;
  const rInner = 38;

  const safeTotal = total || 1;
  let acc = 0;

  const arcs = rows.map((row, idx) => {
    const v = getValue(row);
    const startAngle = (acc / safeTotal) * Math.PI * 2 - Math.PI / 2;
    acc += v;
    const endAngle = (acc / safeTotal) * Math.PI * 2 - Math.PI / 2;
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
      v === 0
        ? ''
        : [
            `M ${x1} ${y1}`,
            `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
            `L ${xi2} ${yi2}`,
            `A ${rInner} ${rInner} 0 ${largeArc} 0 ${xi1} ${yi1}`,
            'Z',
          ].join(' ');
    return {
      domain: row.domain,
      value: v,
      path,
      color: PIE_COLORS[idx % PIE_COLORS.length],
    };
  });

  return (
    <div className="flex items-center gap-5">
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="shrink-0">
        {arcs.map((a) => (
          <path
            key={a.domain}
            d={a.path}
            fill={a.color}
            className="cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => onClick?.(a.domain)}
          />
        ))}
        <text
          x={cx}
          y={cy - 2}
          fontSize="16"
          textAnchor="middle"
          fill="hsl(var(--app-text))"
          fontFamily="var(--font-mono)"
          fontWeight="600"
        >
          {total}
        </text>
        <text x={cx} y={cy + 12} fontSize="9" textAnchor="middle" fill="hsl(var(--app-text-subtle))">
          贡献合计
        </text>
      </svg>

      <ul className="flex-1 space-y-1">
        {arcs.map((a) => {
          const pct = ((a.value / safeTotal) * 100).toFixed(1);
          return (
            <li key={a.domain}>
              <button
                onClick={() => onClick?.(a.domain)}
                className="w-full flex items-center gap-2 py-1 px-1.5 rounded text-left hover:bg-panel-hover transition-colors group"
              >
                <span
                  className="h-1.5 w-1.5 rounded-sm shrink-0"
                  style={{ background: a.color }}
                />
                <span className="text-[11.5px] text-muted-app group-hover:text-app flex-1 transition-colors">
                  {a.domain}
                </span>
                <span className={cn('text-[12px] font-mono-oc font-semibold text-app')}>
                  {a.value}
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