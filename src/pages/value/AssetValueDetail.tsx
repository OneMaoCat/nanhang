import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  getAssetValueDetail,
  VALUE_METHOD_LABEL,
  VALUE_METHOD_DESC,
  type MethodTrendPoint,
  type ValueMethod,
} from '@/mocks/value';

/**
 * 价值评估 / 资产价值 / 详情 — 多 method 趋势 + 时间点对比
 *
 * - 顶部：资产摘要 + 最新分 + 占比 + 排名 + 主方法
 * - Method Tab：shapley / usage / kpi / ab_test
 * - 每 tab：方法口径说明 + 历次计算趋势（折线 + 明细表）
 * - 时间点对比：两个下拉选两次计算时间，显示 score / share 差值
 */
export default function AssetValueDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const detail = id ? getAssetValueDetail(id) : null;

  const [method, setMethod] = useState<ValueMethod>(
    detail?.row.primaryMethod ?? 'shapley',
  );
  const [cmpA, setCmpA] = useState<number>(0);
  const [cmpB, setCmpB] = useState<number>(() => {
    const len = detail?.methodTrends[detail?.row.primaryMethod ?? 'shapley']?.length ?? 1;
    return Math.max(0, len - 1);
  });

  if (!detail) {
    return (
      <div className="p-10 text-center text-subtle-app text-[12.5px]">
        未找到资产（id={id}）。
        <button
          onClick={() => navigate('/value/assets')}
          className="ml-2 text-[hsl(var(--app-primary-soft-text))] hover:underline"
        >
          返回资产价值列表
        </button>
      </div>
    );
  }

  const row = detail.row;
  const trend = detail.methodTrends[method];
  const lastIdx = Math.max(0, trend.length - 1);
  const safeA = Math.min(cmpA, lastIdx);
  const safeB = Math.min(cmpB, lastIdx);
  const pA = trend[safeA];
  const pB = trend[safeB];
  const diffScore = pA && pB ? pB.score - pA.score : 0;
  const diffShare = pA && pB ? pB.share - pA.share : 0;

  const onChangeMethod = (m: ValueMethod) => {
    setMethod(m);
    const len = detail.methodTrends[m]?.length ?? 1;
    setCmpA(0);
    setCmpB(Math.max(0, len - 1));
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <header className="border-b border-app bg-panel px-6 pt-4 pb-3">
        <div className="flex items-center gap-2 text-[11.5px] text-subtle-app mb-1">
          <button
            onClick={() => navigate('/value/assets')}
            className="inline-flex items-center gap-1 hover:text-app transition-colors"
          >
            <ArrowLeft className="h-3 w-3" />
            价值评估 / 资产价值
          </button>
          <span className="text-subtle-app">/</span>
          <span>详情</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[18px] font-semibold text-app leading-tight truncate">
              {row.assetName}
            </h1>
            <div className="mt-1 text-[11.5px] text-subtle-app font-mono-oc">
              {row.assetKind === 'experience' ? 'Experience' : 'Skill'} · {row.assetId} · 领域 {row.domain}
            </div>
          </div>
          <button
            onClick={() =>
              navigate(
                row.assetKind === 'experience'
                  ? '/assets/experience'
                  : '/assets/skill',
              )
            }
            className="h-7 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong"
          >
            跳转资产详情
          </button>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-3">
          <SummaryKpi label="最新综合分" value={row.latestScore.toLocaleString()} tone="primary" />
          <SummaryKpi label="占总价值" value={`${(row.share * 100).toFixed(1)}%`} />
          <SummaryKpi
            label="当前排名"
            value={`#${row.rank}`}
            hint={`上一期 #${row.prevRank}`}
          />
          <SummaryKpi label="主方法" value={VALUE_METHOD_LABEL[row.primaryMethod]} />
        </div>
      </header>

      <div className="border-b border-app bg-panel px-6">
        <div className="flex items-center gap-1">
          {(['shapley', 'usage'] as ValueMethod[]).map((m) => (
            <button
              key={m}
              onClick={() => onChangeMethod(m)}
              className={cn(
                'h-9 px-3 text-[12.5px] border-b-2 transition-colors',
                method === m
                  ? 'border-[hsl(var(--app-primary))] text-app font-medium'
                  : 'border-transparent text-muted-app hover:text-app',
              )}
            >
              {VALUE_METHOD_LABEL[m]}
              {m === row.primaryMethod && (
                <span className="ml-1.5 inline-flex items-center h-4 px-1 rounded text-[10px] bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]">
                  主方法
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto bg-app px-6 py-5 space-y-5">
        <div className="flex items-start gap-2 p-3 rounded border border-app bg-panel">
          <Info className="h-3.5 w-3.5 text-subtle-app mt-0.5 shrink-0" />
          <div className="text-[12px] text-muted-app leading-relaxed">
            <span className="text-app font-medium">{VALUE_METHOD_LABEL[method]}：</span>
            {VALUE_METHOD_DESC[method]}
          </div>
        </div>

        <section className="rounded border border-app bg-panel">
          <div className="h-10 px-4 flex items-center justify-between border-b border-app">
            <div className="text-[13px] font-semibold text-app">历次计算趋势</div>
            <div className="text-[11px] text-subtle-app font-mono-oc">
              共 {trend.length} 次计算
            </div>
          </div>
          <div className="p-4">
            <TrendChart points={trend} />
          </div>
        </section>

        <section className="rounded border border-app bg-panel">
          <div className="h-10 px-4 flex items-center justify-between border-b border-app">
            <div className="text-[13px] font-semibold text-app">时间点对比</div>
          </div>
          <div className="p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <CompareSelect label="基准" trend={trend} index={safeA} onChange={setCmpA} tone="neutral" />
              <CompareSelect label="对比" trend={trend} index={safeB} onChange={setCmpB} tone="primary" />
            </div>
            {pA && pB && (
              <div className="grid grid-cols-2 gap-3">
                <DiffCard
                  label="综合分变化"
                  from={pA.score.toLocaleString()}
                  to={pB.score.toLocaleString()}
                  diff={diffScore}
                  formatDiff={(d) => `${d >= 0 ? '+' : ''}${d.toLocaleString()} 分`}
                />
                <DiffCard
                  label="占比变化"
                  from={`${(pA.share * 100).toFixed(2)}%`}
                  to={`${(pB.share * 100).toFixed(2)}%`}
                  diff={diffShare}
                  formatDiff={(d) => `${d >= 0 ? '+' : ''}${(d * 100).toFixed(2)} pp`}
                />
              </div>
            )}
          </div>
        </section>

        <section className="rounded border border-app bg-panel">
          <div className="h-10 px-4 flex items-center justify-between border-b border-app">
            <div className="text-[13px] font-semibold text-app">计算明细</div>
            <div className="text-[11px] text-subtle-app">按计算时间倒序</div>
          </div>
          <table className="w-full text-[12.5px]">
            <thead className="bg-[hsl(var(--app-neutral-soft-bg))]">
              <tr className="text-left text-subtle-app">
                <th className="h-8 px-4 font-medium w-[180px]">计算时间</th>
                <th className="h-8 px-4 font-medium w-[140px] text-right">综合分</th>
                <th className="h-8 px-4 font-medium w-[140px] text-right">占比</th>
                <th className="h-8 px-4 font-medium">备注</th>
              </tr>
            </thead>
            <tbody>
              {[...trend].reverse().map((p, i) => (
                <tr key={p.at} className="border-t border-app">
                  <td className="h-8 px-4 text-app font-mono-oc text-[11.5px]">{formatTime(p.at)}</td>
                  <td className="h-8 px-4 text-right font-mono-oc text-app">{p.score.toLocaleString()}</td>
                  <td className="h-8 px-4 text-right font-mono-oc text-muted-app">{(p.share * 100).toFixed(2)}%</td>
                  <td className="h-8 px-4 text-subtle-app">{i === 0 ? '最新一次' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

/* ============ Chart ============ */

function TrendChart({ points }: { points: MethodTrendPoint[] }) {
  if (points.length === 0) {
    return <div className="h-32 flex items-center justify-center text-subtle-app text-[12px]">暂无数据</div>;
  }
  const W = 860;
  const H = 180;
  const PAD = { l: 42, r: 12, t: 10, b: 22 };
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const min = Math.min(...points.map((p) => p.score));
  const max = Math.max(...points.map((p) => p.score));
  const pad = (max - min) * 0.1 || 1;
  const yMin = min - pad;
  const yMax = max + pad;
  const yRange = yMax - yMin || 1;
  const step = points.length > 1 ? iw / (points.length - 1) : iw;

  const toXY = (p: MethodTrendPoint, i: number) => {
    const x = PAD.l + i * step;
    const y = PAD.t + ih - ((p.score - yMin) / yRange) * ih;
    return { x, y };
  };

  const path = points
    .map((p, i) => {
      const { x, y } = toXY(p, i);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const lastX = PAD.l + (points.length - 1) * step;
  const bottomY = PAD.t + ih;
  const area = `${path} L${lastX.toFixed(1)},${bottomY.toFixed(1)} L${PAD.l.toFixed(1)},${bottomY.toFixed(1)} Z`;

  const grids = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const y = PAD.t + ih * t;
    return { y, v: Math.round(yMax - t * yRange) };
  });

  const xTicks = Array.from(
    new Set([0, Math.floor(points.length / 2), points.length - 1]),
  );

  return (
    <div className="w-full overflow-x-auto">
      <svg width={W} height={H} className="max-w-full">
        {grids.map((g, i) => (
          <g key={i}>
            <line
              x1={PAD.l}
              x2={W - PAD.r}
              y1={g.y}
              y2={g.y}
              stroke="hsl(var(--app-border))"
              strokeDasharray="2 3"
              opacity={0.6}
            />
            <text
              x={PAD.l - 6}
              y={g.y + 3}
              textAnchor="end"
              fontSize={10}
              fill="hsl(var(--app-muted-fg))"
              fontFamily="monospace"
            >
              {g.v.toLocaleString()}
            </text>
          </g>
        ))}

        <path d={area} fill="hsl(var(--app-primary))" opacity={0.08} />
        <path d={path} fill="none" stroke="hsl(var(--app-primary))" strokeWidth={1.5} />
        {points.map((p, i) => {
          const { x, y } = toXY(p, i);
          return <circle key={i} cx={x} cy={y} r={2.5} fill="hsl(var(--app-primary))" />;
        })}

        {xTicks.map((i) => {
          const x = PAD.l + i * step;
          return (
            <text
              key={i}
              x={x}
              y={H - 6}
              textAnchor="middle"
              fontSize={10}
              fill="hsl(var(--app-muted-fg))"
              fontFamily="monospace"
            >
              {formatDateShort(points[i].at)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

/* ============ primitives ============ */

function CompareSelect({
  label,
  trend,
  index,
  onChange,
  tone,
}: {
  label: string;
  trend: MethodTrendPoint[];
  index: number;
  onChange: (i: number) => void;
  tone: 'primary' | 'neutral';
}) {
  const p = trend[index];
  return (
    <div
      className={cn(
        'rounded border px-3 py-2.5',
        tone === 'primary'
          ? 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))]'
          : 'border-app bg-panel',
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-[11.5px] text-subtle-app">{label}</span>
        <select
          value={index}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-6 px-1.5 rounded border border-app bg-app text-[11.5px] text-app focus:outline-none focus:border-app-strong"
        >
          {trend.map((t, i) => (
            <option key={t.at} value={i}>
              {formatTime(t.at)}
            </option>
          ))}
        </select>
      </div>
      {p && (
        <div className="flex items-baseline gap-3">
          <span className="font-mono-oc text-[16px] font-semibold text-app">
            {p.score.toLocaleString()}
          </span>
          <span className="text-[11px] text-subtle-app">
            占比 {(p.share * 100).toFixed(2)}%
          </span>
        </div>
      )}
    </div>
  );
}

function DiffCard({
  label,
  from,
  to,
  diff,
  formatDiff,
}: {
  label: string;
  from: string;
  to: string;
  diff: number;
  formatDiff: (d: number) => string;
}) {
  const up = diff > 0;
  const flat = diff === 0;
  const pillClass = flat
    ? 'bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))] text-subtle-app'
    : up
      ? 'bg-[hsl(var(--app-success-soft-bg))] border-[hsl(var(--app-success-soft-border))] text-[hsl(var(--app-success))]'
      : 'bg-[hsl(var(--app-danger-soft-bg))] border-[hsl(var(--app-danger-soft-border))] text-[hsl(var(--app-danger))]';
  return (
    <div className="rounded border border-app bg-panel px-3 py-2.5">
      <div className="text-[11.5px] text-subtle-app">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="font-mono-oc text-app">{from}</span>
        <span className="text-subtle-app">→</span>
        <span className="font-mono-oc text-app">{to}</span>
      </div>
      <div
        className={cn(
          'mt-1.5 inline-flex items-center h-5 px-1.5 rounded border text-[11px] font-mono-oc',
          pillClass,
        )}
      >
        {flat ? '持平' : formatDiff(diff)}
      </div>
    </div>
  );
}

function SummaryKpi({
  label,
  value,
  hint,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'default' | 'primary';
}) {
  const toneClass = tone === 'primary' ? 'text-[hsl(var(--app-primary-soft-text))]' : 'text-app';
  return (
    <div className="rounded border border-app bg-panel px-3 py-2.5">
      <div className="text-[11px] text-subtle-app">{label}</div>
      <div className={cn('mt-0.5 text-[18px] font-semibold font-mono-oc leading-none truncate', toneClass)}>
        {value}
      </div>
      {hint && <div className="mt-1 text-[11px] text-subtle-app truncate">{hint}</div>}
    </div>
  );
}

/* ============ format ============ */
function formatTime(iso: string) {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${dd} ${hh}:${mm}`;
}
function formatDateShort(iso: string) {
  const d = new Date(iso);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${m}-${dd}`;
}