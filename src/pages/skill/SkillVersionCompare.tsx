import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, GitCompare, ChevronDown, Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buildSkillDetail } from '@/mocks/skills';

export default function SkillVersionCompare() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const detail = useMemo(() => (id ? buildSkillDetail(id) : null), [id]);

  const versions = detail?.versions || [];
  const [leftVer, setLeftVer] = useState<string>(
    versions[1]?.version || versions[0]?.version || '',
  );
  const [rightVer, setRightVer] = useState<string>(
    versions[0]?.version || '',
  );

  if (!detail) {
    return (
      <div className="flex items-center justify-center h-full text-[13px] text-muted-app">
        未找到 Skill 资产
      </div>
    );
  }

  // mock diff 内容：按字段对比
  const diffRows: {
    field: string;
    left: string;
    right: string;
    changed: boolean;
  }[] = [
    {
      field: '版本号',
      left: leftVer,
      right: rightVer,
      changed: leftVer !== rightVer,
    },
    {
      field: '触发条件',
      left: '航班预计延误阈值 ≥ 45 分钟',
      right: detail.triggerCondition,
      changed: true,
    },
    {
      field: '入参 · flight_id',
      left: 'string (可选)',
      right: 'string (必填)',
      changed: true,
    },
    {
      field: '入参 · wx_snapshot',
      left: '—',
      right: 'object (可选)',
      changed: true,
    },
    {
      field: '出参 · confidence',
      left: '—',
      right: 'number (必填)',
      changed: true,
    },
    {
      field: '执行步骤数',
      left: '3',
      right: String(detail.steps.length),
      changed: String(detail.steps.length) !== '3',
    },
    {
      field: '失败兜底',
      left: '回退至人工归因',
      right: detail.fallback,
      changed: true,
    },
    {
      field: '前置依赖',
      left: detail.prerequisites.slice(0, 1).join(', '),
      right: detail.prerequisites.join(', '),
      changed: true,
    },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* 页头 */}
      <div className="px-6 pt-5 pb-4 border-b border-app bg-panel">
        <div className="flex items-center gap-1 text-[12px] text-subtle-app mb-2">
          <button
            onClick={() => navigate('/assets/skill')}
            className="hover:text-app transition-colors"
          >
            AI 资产管理
          </button>
          <span>/</span>
          <button
            onClick={() => navigate('/assets/skill')}
            className="hover:text-app transition-colors"
          >
            Skill
          </button>
          <span>/</span>
          <span className="font-mono-oc text-muted-app">{detail.id}</span>
          <span>/</span>
          <button
            onClick={() => navigate(`/assets/skill/${detail.id}/versions`)}
            className="hover:text-app transition-colors"
          >
            版本历史
          </button>
          <span>/</span>
          <span className="text-muted-app">版本对比</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(`/assets/skill/${detail.id}/versions`)}
              className="h-8 w-8 rounded border border-app bg-panel hover:border-app-strong flex items-center justify-center text-muted-app hover:text-app transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-[18px] font-semibold text-app leading-tight flex items-center gap-2">
                <GitCompare className="h-4 w-4 text-muted-app" />
                版本对比 · {detail.name}
              </h1>
              <p className="mt-1 text-[12px] text-muted-app">
                对比两个版本的字段差异
              </p>
            </div>
          </div>
        </div>

        {/* 版本选择 */}
        <div className="mt-4 flex items-center gap-3">
          <VersionSelect
            label="基准版本"
            value={leftVer}
            options={versions.map((v) => v.version)}
            onChange={setLeftVer}
          />
          <GitCompare className="h-4 w-4 text-subtle-app" />
          <VersionSelect
            label="目标版本"
            value={rightVer}
            options={versions.map((v) => v.version)}
            onChange={setRightVer}
          />
          <div className="flex-1" />
          <div className="flex items-center gap-3 text-[11.5px] text-muted-app">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm bg-[hsl(var(--app-success-soft-bg))] border border-[hsl(var(--app-success-soft-border))]" />
              新增 / 变更
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm bg-[hsl(var(--app-danger-soft-bg))] border border-[hsl(var(--app-danger-soft-border))]" />
              移除 / 旧值
            </span>
          </div>
        </div>
      </div>

      {/* Diff 面板 */}
      <div className="flex-1 min-h-0 overflow-auto bg-app px-6 py-5">
        <div className="rounded border border-app bg-panel overflow-hidden">
          <div className="grid grid-cols-[180px_1fr_1fr] border-b border-app bg-panel-alt text-[11px] font-semibold text-subtle-app uppercase tracking-wider">
            <div className="px-3 py-2">字段</div>
            <div className="px-3 py-2 border-l border-app">
              <span className="font-mono-oc text-muted-app normal-case">
                {leftVer}
              </span>
              <span className="ml-2 text-[10px] text-subtle-app">基准</span>
            </div>
            <div className="px-3 py-2 border-l border-app">
              <span className="font-mono-oc text-muted-app normal-case">
                {rightVer}
              </span>
              <span className="ml-2 text-[10px] text-subtle-app">目标</span>
            </div>
          </div>
          {diffRows.map((row, i) => (
            <div
              key={row.field}
              className={cn(
                'grid grid-cols-[180px_1fr_1fr]',
                i !== diffRows.length - 1 && 'border-b border-app',
              )}
            >
              <div className="px-3 py-2.5 bg-panel-alt text-[12px] text-app font-medium">
                {row.field}
              </div>
              <div
                className={cn(
                  'px-3 py-2.5 border-l border-app text-[12px] flex items-start gap-2',
                  row.changed
                    ? 'bg-[hsl(var(--app-danger-soft-bg))] text-[hsl(var(--app-danger))]'
                    : 'text-muted-app',
                )}
              >
                {row.changed && (
                  <Minus className="h-3 w-3 mt-1 shrink-0 text-[hsl(var(--app-danger))]" />
                )}
                <span className="break-all leading-relaxed">{row.left}</span>
              </div>
              <div
                className={cn(
                  'px-3 py-2.5 border-l border-app text-[12px] flex items-start gap-2',
                  row.changed
                    ? 'bg-[hsl(var(--app-success-soft-bg))] text-[hsl(var(--app-success))]'
                    : 'text-muted-app',
                )}
              >
                {row.changed && (
                  <Plus className="h-3 w-3 mt-1 shrink-0 text-[hsl(var(--app-success))]" />
                )}
                <span className="break-all leading-relaxed">{row.right}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 text-[11.5px] text-subtle-app">
          * 示例差异为 mock 展示，仅用于骨架验证；真实对比接入后将逐字段输出结构化 diff。
        </div>
      </div>
    </div>
  );
}

function VersionSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[11px] text-subtle-app">{label}</span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 pl-2.5 pr-7 rounded border border-app bg-panel text-[12px] text-app font-mono-oc focus:border-[hsl(var(--app-primary))] outline-none appearance-none cursor-pointer"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronDown className="h-3 w-3 text-subtle-app absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>
    </div>
  );
}