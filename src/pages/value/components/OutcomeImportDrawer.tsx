import { useEffect, useMemo, useRef, useState } from 'react';
import { X, Upload, FileText, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  SYSTEM_FIELDS,
  mockPreviewCsv,
  OUTCOME_SCOPE_LABEL,
  OUTCOME_TYPE_LABEL,
  type BusinessOutcome,
  type OutcomeScope,
  type OutcomeType,
} from '@/mocks/value';

/**
 * 业务结果导入抽屉 — 两步式
 *
 * Step 1  Upload & Meta：文件上传 + scope / scopeId / outcomeType / customTypeName / 度量时间 / 备注
 * Step 2  Field Mapping：文件预览（前 10 行）+ 系统字段映射（金额 / 时间 / 单位 / 场景标识）
 *
 * 采用抽屉（右侧滑入）而非独立页，避免打断列表浏览，并保留"取消 → 返回列表"心智。
 */
interface OutcomeImportDrawerProps {
  open: boolean;
  onClose: () => void;
  onSubmitted: (row: BusinessOutcome) => void;
}

type Step = 1 | 2;

interface MetaForm {
  scope: OutcomeScope;
  scopeId: string;
  outcomeType: OutcomeType;
  customTypeName: string;
  measureStart: string; // YYYY-MM-DD
  measureEnd: string;
  remark: string;
}

const DEFAULT_META: MetaForm = {
  scope: 'global',
  scopeId: '',
  outcomeType: 'cost_saving',
  customTypeName: '',
  measureStart: '',
  measureEnd: '',
  remark: '',
};

export function OutcomeImportDrawer({
  open,
  onClose,
  onSubmitted,
}: OutcomeImportDrawerProps) {
  const [step, setStep] = useState<Step>(1);
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<MetaForm>(DEFAULT_META);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  // key = system field key; value = csv header

  const preview = useMemo(() => {
    if (!file) return null;
    return mockPreviewCsv(file.name);
  }, [file]);

  // 初始默认映射（简单 heuristics）
  useEffect(() => {
    if (!preview) return;
    const next: Record<string, string> = {};
    const lower = preview.headers.map((h) => h.toLowerCase());
    const pick = (...keys: string[]) => {
      for (const k of keys) {
        const i = lower.findIndex((h) => h.includes(k));
        if (i !== -1) return preview.headers[i];
      }
      return '';
    };
    next.amount = pick('amount', 'value', 'lift', 'cny', 'percent');
    next.measure_time = pick('date', 'time', 'period_start');
    next.unit = pick('unit', 'currency');
    next.scenario_id = pick('scenario', 'scope', 'task');
    setMapping(next);
  }, [preview]);

  // Reset when closing
  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setStep(1);
        setFile(null);
        setMeta(DEFAULT_META);
        setMapping({});
      }, 200);
    }
  }, [open]);

  // Validation
  const step1Valid = useMemo(() => {
    if (!file) return false;
    if (meta.scope !== 'global' && !meta.scopeId.trim()) return false;
    if (meta.outcomeType === 'custom' && !meta.customTypeName.trim())
      return false;
    if (!meta.measureStart || !meta.measureEnd) return false;
    return true;
  }, [file, meta]);

  const step2Valid = useMemo(() => {
    const requiredKeys = SYSTEM_FIELDS.filter((f) => f.required).map(
      (f) => f.key,
    );
    return requiredKeys.every((k) => !!mapping[k]);
  }, [mapping]);

  const handleSubmit = () => {
    if (!file || !preview) return;
    // 假提交：构造一条本地 outcome
    const amountCol = mapping.amount;
    const unitCol = mapping.unit;
    const scenarioCol = mapping.scenario_id;

    // 取前 10 行的金额做 sum 演示
    const headerIdx = (col?: string) =>
      col ? preview.headers.findIndex((h) => h === col) : -1;
    const ai = headerIdx(amountCol);
    const ui = headerIdx(unitCol);
    const si = headerIdx(scenarioCol);

    let sum = 0;
    for (const r of preview.rows) {
      const n = Number(r[ai] ?? 0);
      if (!Number.isNaN(n)) sum += n;
    }
    const unit =
      ui >= 0
        ? preview.rows[0]?.[ui]?.toUpperCase() === 'CNY'
          ? '¥'
          : preview.rows[0]?.[ui] ?? '¥'
        : meta.outcomeType === 'efficiency'
          ? '%'
          : '¥';

    const row: BusinessOutcome = {
      id: `BO-LOCAL-${Date.now().toString().slice(-6)}`,
      scope: meta.scope,
      scopeId: meta.scope === 'global' ? undefined : meta.scopeId,
      scopeLabel:
        meta.scope === 'global'
          ? undefined
          : si >= 0
            ? preview.rows[0]?.[si]
            : meta.scopeId,
      outcomeType: meta.outcomeType,
      customTypeName:
        meta.outcomeType === 'custom' ? meta.customTypeName : undefined,
      value: sum || 0,
      unit,
      measureStart: new Date(meta.measureStart).toISOString(),
      measureEnd: new Date(meta.measureEnd).toISOString(),
      remark: meta.remark || undefined,
      uploader: '当前用户',
      uploadedAt: new Date().toISOString(),
      sourceFile: file.name,
    };
    onSubmitted(row);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Overlay */}
      <button
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-label="关闭"
      />

      {/* Drawer */}
      <aside className="absolute right-0 top-0 bottom-0 w-[720px] max-w-[92vw] bg-app border-l border-app flex flex-col shadow-2xl">
        {/* Header */}
        <header className="h-12 border-b border-app flex items-center gap-2 px-4 bg-panel">
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold text-app">
              导入业务结果
            </div>
            <div className="text-[11px] text-subtle-app mt-0.5">
              {step === 1 ? '第 1 / 2 步 · 上传与元信息' : '第 2 / 2 步 · 字段映射'}
            </div>
          </div>
          <StepIndicator step={step} />
          <button
            onClick={onClose}
            className="h-7 w-7 rounded hover:bg-panel-hover inline-flex items-center justify-center text-muted-app hover:text-app"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-auto p-5 bg-app">
          {step === 1 && (
            <Step1
              file={file}
              onFile={setFile}
              meta={meta}
              onMeta={setMeta}
            />
          )}
          {step === 2 && preview && (
            <Step2
              preview={preview}
              mapping={mapping}
              onMapping={setMapping}
            />
          )}
        </div>

        {/* Footer */}
        <footer className="h-12 border-t border-app flex items-center justify-between gap-2 px-4 bg-panel">
          <button
            onClick={onClose}
            className="h-7 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong"
          >
            取消
          </button>
          <div className="flex items-center gap-2">
            {step === 2 && (
              <button
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 h-7 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                上一步
              </button>
            )}
            {step === 1 && (
              <button
                disabled={!step1Valid}
                onClick={() => setStep(2)}
                className={cn(
                  'inline-flex items-center gap-1 h-7 px-3 rounded text-[12px] font-medium transition-opacity',
                  step1Valid
                    ? 'bg-[hsl(var(--app-primary))] text-white hover:opacity-90'
                    : 'bg-[hsl(var(--app-neutral-soft-bg))] text-subtle-app cursor-not-allowed',
                )}
              >
                下一步：字段映射
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            {step === 2 && (
              <button
                disabled={!step2Valid}
                onClick={handleSubmit}
                className={cn(
                  'inline-flex items-center gap-1 h-7 px-3 rounded text-[12px] font-medium transition-opacity',
                  step2Valid
                    ? 'bg-[hsl(var(--app-primary))] text-white hover:opacity-90'
                    : 'bg-[hsl(var(--app-neutral-soft-bg))] text-subtle-app cursor-not-allowed',
                )}
              >
                <Check className="h-3.5 w-3.5" />
                确认导入
              </button>
            )}
          </div>
        </footer>
      </aside>
    </div>
  );
}

function StepIndicator({ step }: { step: Step }) {
  return (
    <div className="flex items-center gap-1.5 pr-2">
      <Dot active={step >= 1} />
      <span className="h-px w-4 bg-app" />
      <Dot active={step >= 2} />
    </div>
  );
}
function Dot({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        'h-2 w-2 rounded-full',
        active
          ? 'bg-[hsl(var(--app-primary))]'
          : 'bg-[hsl(var(--app-neutral-soft-border))]',
      )}
    />
  );
}

/* ============ Step 1 ============ */

function Step1({
  file,
  onFile,
  meta,
  onMeta,
}: {
  file: File | null;
  onFile: (f: File | null) => void;
  meta: MetaForm;
  onMeta: (m: MetaForm) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-5">
      {/* 文件上传 */}
      <FormRow label="文件" required>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          className="hidden"
          onChange={(e) => onFile(e.target.files?.[0] ?? null)}
        />
        {file ? (
          <div className="flex items-center gap-2 p-3 rounded border border-app bg-panel">
            <FileText className="h-4 w-4 text-[hsl(var(--app-primary-soft-text))]" />
            <div className="flex-1 min-w-0">
              <div className="text-[12.5px] text-app truncate">{file.name}</div>
              <div className="text-[11px] text-subtle-app">
                {(file.size / 1024).toFixed(1)} KB
              </div>
            </div>
            <button
              onClick={() => {
                onFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="text-[11.5px] text-muted-app hover:text-app"
            >
              移除
            </button>
          </div>
        ) : (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full rounded border border-dashed border-app bg-panel px-4 py-6 flex flex-col items-center gap-2 text-muted-app hover:text-app hover:border-app-strong hover:bg-panel-hover transition-colors"
          >
            <Upload className="h-5 w-5" strokeWidth={1.5} />
            <div className="text-[12.5px]">点击选择文件（支持 .csv / .xlsx）</div>
            <div className="text-[11px] text-subtle-app">
              首行应为列名，系统将读取前 10 行用于字段映射预览
            </div>
          </button>
        )}
      </FormRow>

      {/* scope */}
      <FormRow label="业务范围 scope" required>
        <Segmented
          value={meta.scope}
          onChange={(v) =>
            onMeta({
              ...meta,
              scope: v as OutcomeScope,
              scopeId: v === 'global' ? '' : meta.scopeId,
            })
          }
          options={[
            { value: 'global', label: OUTCOME_SCOPE_LABEL.global },
            { value: 'scenario', label: OUTCOME_SCOPE_LABEL.scenario },
            { value: 'task', label: OUTCOME_SCOPE_LABEL.task },
          ]}
        />
      </FormRow>

      {/* scopeId */}
      {meta.scope !== 'global' && (
        <FormRow
          label={meta.scope === 'scenario' ? '场景 ID' : '任务 ID'}
          required
          hint="scope 非全局时必填，可从业务台账粘贴"
        >
          <input
            value={meta.scopeId}
            onChange={(e) => onMeta({ ...meta, scopeId: e.target.value })}
            placeholder={
              meta.scope === 'scenario' ? '如 scn_dispatch' : '如 task_rebook_auto'
            }
            className="w-full h-8 px-2 rounded border border-app bg-app text-[12.5px] text-app placeholder:text-subtle-app focus:outline-none focus:border-app-strong"
          />
        </FormRow>
      )}

      {/* outcomeType */}
      <FormRow label="业务结果类型" required>
        <Segmented
          value={meta.outcomeType}
          onChange={(v) =>
            onMeta({
              ...meta,
              outcomeType: v as OutcomeType,
              customTypeName: v === 'custom' ? meta.customTypeName : '',
            })
          }
          options={[
            { value: 'cost_saving', label: OUTCOME_TYPE_LABEL.cost_saving },
            { value: 'revenue', label: OUTCOME_TYPE_LABEL.revenue },
            { value: 'efficiency', label: OUTCOME_TYPE_LABEL.efficiency },
            { value: 'custom', label: OUTCOME_TYPE_LABEL.custom },
          ]}
        />
      </FormRow>

      {meta.outcomeType === 'custom' && (
        <FormRow label="自定义类型名" required>
          <input
            value={meta.customTypeName}
            onChange={(e) =>
              onMeta({ ...meta, customTypeName: e.target.value })
            }
            placeholder="如 NPS 提升 / 客诉率下降"
            className="w-full h-8 px-2 rounded border border-app bg-app text-[12.5px] text-app placeholder:text-subtle-app focus:outline-none focus:border-app-strong"
          />
        </FormRow>
      )}

      {/* 度量时间 */}
      <FormRow label="度量时间" required hint="用于将业务结果归属到计算窗口">
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            value={meta.measureStart}
            onChange={(e) => onMeta({ ...meta, measureStart: e.target.value })}
            className="h-8 px-2 rounded border border-app bg-app text-[12.5px] text-app focus:outline-none focus:border-app-strong"
          />
          <input
            type="date"
            value={meta.measureEnd}
            onChange={(e) => onMeta({ ...meta, measureEnd: e.target.value })}
            className="h-8 px-2 rounded border border-app bg-app text-[12.5px] text-app focus:outline-none focus:border-app-strong"
          />
        </div>
      </FormRow>

      {/* 备注 */}
      <FormRow label="备注">
        <textarea
          value={meta.remark}
          onChange={(e) => onMeta({ ...meta, remark: e.target.value })}
          placeholder="可填写度量口径、数据来源、已剔除项等说明"
          rows={3}
          className="w-full px-2 py-1.5 rounded border border-app bg-app text-[12.5px] text-app placeholder:text-subtle-app focus:outline-none focus:border-app-strong resize-none"
        />
      </FormRow>
    </div>
  );
}

/* ============ Step 2 ============ */

function Step2({
  preview,
  mapping,
  onMapping,
}: {
  preview: { headers: string[]; rows: string[][] };
  mapping: Record<string, string>;
  onMapping: (m: Record<string, string>) => void;
}) {
  return (
    <div className="space-y-5">
      {/* 预览 */}
      <section>
        <div className="text-[12px] font-medium text-app mb-2">
          文件预览（前 10 行）
        </div>
        <div className="rounded border border-app bg-panel overflow-auto">
          <table className="w-full text-[11.5px]">
            <thead className="bg-[hsl(var(--app-neutral-soft-bg))]">
              <tr>
                <th className="h-7 px-2 text-subtle-app font-medium text-left w-10">
                  #
                </th>
                {preview.headers.map((h) => (
                  <th
                    key={h}
                    className="h-7 px-2 text-subtle-app font-medium text-left whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.rows.map((r, i) => (
                <tr key={i} className="border-t border-app">
                  <td className="h-7 px-2 text-subtle-app font-mono-oc">
                    {i + 1}
                  </td>
                  {r.map((c, j) => (
                    <td
                      key={j}
                      className="h-7 px-2 text-app font-mono-oc whitespace-nowrap"
                    >
                      {c || <span className="text-subtle-app">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 字段映射 */}
      <section>
        <div className="text-[12px] font-medium text-app mb-2">
          系统字段映射
        </div>
        <div className="space-y-2">
          {SYSTEM_FIELDS.map((f) => (
            <div
              key={f.key}
              className="grid grid-cols-[160px_1fr_auto] items-center gap-3 p-2.5 rounded border border-app bg-panel"
            >
              <div className="min-w-0">
                <div className="text-[12.5px] text-app flex items-center gap-1">
                  {f.label}
                  {f.required && (
                    <span className="text-[hsl(var(--app-danger))]">*</span>
                  )}
                </div>
                <div className="text-[11px] text-subtle-app mt-0.5">
                  {f.hint}
                </div>
              </div>
              <select
                value={mapping[f.key] ?? ''}
                onChange={(e) =>
                  onMapping({ ...mapping, [f.key]: e.target.value })
                }
                className="h-7 px-2 rounded border border-app bg-app text-[12px] text-app focus:outline-none focus:border-app-strong"
              >
                <option value="">— 选择文件列 —</option>
                {preview.headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
              <div className="text-[11px] font-mono-oc text-subtle-app min-w-[80px] text-right">
                {mapping[f.key] ? (
                  <span className="inline-flex items-center gap-1 text-[hsl(var(--app-success))]">
                    <Check className="h-3 w-3" />
                    已映射
                  </span>
                ) : f.required ? (
                  <span className="text-[hsl(var(--app-danger))]">未映射</span>
                ) : (
                  <span>可选</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============ primitives ============ */

function FormRow({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-1 mb-1.5">
        <span className="text-[12px] font-medium text-app">{label}</span>
        {required && <span className="text-[hsl(var(--app-danger))]">*</span>}
        {hint && (
          <span className="ml-1 text-[11px] text-subtle-app">· {hint}</span>
        )}
      </div>
      {children}
    </div>
  );
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="inline-flex items-center rounded border border-app bg-panel p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'h-7 px-2.5 rounded text-[12px] transition-colors',
            value === o.value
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