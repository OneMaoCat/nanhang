import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Upload,
  FileJson,
  Sparkles,
  Info,
  Check,
  ChevronRight,
  Plus,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SKILL_DOMAINS } from '@/mocks/skills';

type Step = 1 | 2 | 3;

const STEPS: { key: Step; title: string; desc: string }[] = [
  { key: 1, title: '基础信息', desc: '名称 / 领域 / 标签' },
  { key: 2, title: '结构定义', desc: '入参 / 出参 / 步骤' },
  { key: 3, title: '提交审核', desc: '预览并提交' },
];

export default function SkillUpload() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);

  // 基础信息
  const [name, setName] = useState('');
  const [domain, setDomain] = useState(SKILL_DOMAINS[0]);
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  // 结构定义
  const [triggerCondition, setTriggerCondition] = useState('');
  const [inputs, setInputs] = useState<
    { name: string; type: string; required: boolean; description: string }[]
  >([{ name: '', type: 'string', required: true, description: '' }]);
  const [outputs, setOutputs] = useState<
    { name: string; type: string; required: boolean; description: string }[]
  >([{ name: '', type: 'string', required: true, description: '' }]);
  const [steps, setSteps] = useState<{ title: string; detail: string }[]>([
    { title: '', detail: '' },
  ]);
  const [fallback, setFallback] = useState('');

  const addTag = () => {
    const v = tagInput.trim();
    if (v && !tags.includes(v)) setTags([...tags, v]);
    setTagInput('');
  };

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
          <span className="text-muted-app">上传 Skill</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/assets/skill')}
              className="h-8 w-8 rounded border border-app bg-panel hover:border-app-strong flex items-center justify-center text-muted-app hover:text-app transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-[18px] font-semibold text-app leading-tight flex items-center gap-2">
                <Upload className="h-4 w-4 text-muted-app" />
                上传 Skill
              </h1>
              <p className="mt-1 text-[12px] text-muted-app">
                人工提交 Skill 资产；提交后进入待审核队列
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
              <FileJson className="h-3.5 w-3.5" />
              从 JSON 导入
            </button>
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[12px] text-[hsl(var(--app-primary-soft-text))] hover:border-[hsl(var(--app-primary))] transition-colors">
              <Sparkles className="h-3.5 w-3.5" />
              AI 辅助填写
            </button>
          </div>
        </div>

        {/* 步骤条 */}
        <div className="mt-5 flex items-center">
          {STEPS.map((s, i) => {
            const active = s.key === step;
            const done = s.key < step;
            return (
              <div key={s.key} className="flex items-center">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      'h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-semibold border transition-colors',
                      done &&
                        'bg-[hsl(var(--app-success))] border-[hsl(var(--app-success))] text-white',
                      active &&
                        !done &&
                        'bg-[hsl(var(--app-primary))] border-[hsl(var(--app-primary))] text-white',
                      !active &&
                        !done &&
                        'bg-panel border-app text-muted-app',
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : s.key}
                  </div>
                  <div>
                    <div
                      className={cn(
                        'text-[12.5px]',
                        active || done ? 'text-app font-medium' : 'text-muted-app',
                      )}
                    >
                      {s.title}
                    </div>
                    <div className="text-[11px] text-subtle-app">{s.desc}</div>
                  </div>
                </div>
                {i !== STEPS.length - 1 && (
                  <ChevronRight className="h-4 w-4 text-subtle-app mx-3" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 表单内容 */}
      <div className="flex-1 min-h-0 overflow-auto bg-app px-6 py-6">
        <div className="max-w-3xl mx-auto space-y-5">
          {step === 1 && (
            <>
              <FormGroup label="Skill 名称" required>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：航班延误根因归因"
                  className="w-full h-9 px-3 rounded border border-app bg-panel text-[13px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none"
                />
              </FormGroup>

              <div className="grid grid-cols-2 gap-4">
                <FormGroup label="领域" required>
                  <select
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    className="w-full h-9 px-3 rounded border border-app bg-panel text-[13px] text-app focus:border-[hsl(var(--app-primary))] outline-none"
                  >
                    {SKILL_DOMAINS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </FormGroup>
                <FormGroup label="版本号" tip="提交后由系统按规则分配初始版本">
                  <input
                    disabled
                    value="v0.1 (自动)"
                    className="w-full h-9 px-3 rounded border border-app bg-panel-alt text-[13px] text-subtle-app font-mono-oc"
                  />
                </FormGroup>
              </div>

              <FormGroup label="描述" required>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="简要描述该 Skill 的作用与使用场景"
                  rows={3}
                  className="w-full px-3 py-2 rounded border border-app bg-panel text-[13px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none leading-relaxed resize-none"
                />
              </FormGroup>

              <FormGroup label="标签">
                <div className="flex items-center gap-2 flex-wrap">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 h-6 px-2 rounded bg-[hsl(var(--app-neutral-soft-bg))] border border-[hsl(var(--app-neutral-soft-border))] text-[11.5px] text-muted-app"
                    >
                      {t}
                      <button
                        onClick={() => setTags(tags.filter((x) => x !== t))}
                        className="hover:text-[hsl(var(--app-danger))]"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="输入后回车添加"
                    className="h-6 px-2 rounded border border-app bg-panel text-[11.5px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none w-40"
                  />
                </div>
              </FormGroup>
            </>
          )}

          {step === 2 && (
            <>
              <FormGroup label="触发条件" required>
                <textarea
                  value={triggerCondition}
                  onChange={(e) => setTriggerCondition(e.target.value)}
                  placeholder="例如：当航班预计延误阈值 ≥ 60 分钟触发"
                  rows={2}
                  className="w-full px-3 py-2 rounded border border-app bg-panel text-[13px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none leading-relaxed resize-none"
                />
              </FormGroup>

              <ParamEditor
                label="入参"
                params={inputs}
                onChange={setInputs}
              />
              <ParamEditor
                label="出参"
                params={outputs}
                onChange={setOutputs}
              />

              <FormGroup label="执行步骤" required>
                <div className="space-y-2">
                  {steps.map((s, i) => (
                    <div
                      key={i}
                      className="rounded border border-app bg-panel p-3 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="h-5 w-5 rounded bg-[hsl(var(--app-primary-soft-bg))] border border-[hsl(var(--app-primary-soft-border))] text-[11px] font-mono-oc text-[hsl(var(--app-primary-soft-text))] flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <input
                          value={s.title}
                          onChange={(e) => {
                            const next = [...steps];
                            next[i] = { ...next[i], title: e.target.value };
                            setSteps(next);
                          }}
                          placeholder="步骤标题"
                          className="flex-1 h-8 px-2.5 rounded border border-app bg-panel-alt text-[12.5px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none"
                        />
                        <button
                          onClick={() =>
                            setSteps(steps.filter((_, idx) => idx !== i))
                          }
                          disabled={steps.length === 1}
                          className="h-8 w-8 rounded border border-app bg-panel flex items-center justify-center text-subtle-app hover:text-[hsl(var(--app-danger))] disabled:opacity-40 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <textarea
                        value={s.detail}
                        onChange={(e) => {
                          const next = [...steps];
                          next[i] = { ...next[i], detail: e.target.value };
                          setSteps(next);
                        }}
                        placeholder="步骤详细说明"
                        rows={2}
                        className="w-full px-2.5 py-2 rounded border border-app bg-panel-alt text-[12px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none leading-relaxed resize-none"
                      />
                    </div>
                  ))}
                  <button
                    onClick={() =>
                      setSteps([...steps, { title: '', detail: '' }])
                    }
                    className="w-full h-8 rounded border border-dashed border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors flex items-center justify-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    添加步骤
                  </button>
                </div>
              </FormGroup>

              <FormGroup label="失败兜底" tip="当 Skill 执行失败时的回退策略">
                <textarea
                  value={fallback}
                  onChange={(e) => setFallback(e.target.value)}
                  placeholder="例如：自动降级为人工归因工单"
                  rows={2}
                  className="w-full px-3 py-2 rounded border border-app bg-panel text-[13px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none leading-relaxed resize-none"
                />
              </FormGroup>
            </>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] px-3 py-2.5 flex items-start gap-2 text-[12px] text-[hsl(var(--app-primary-soft-text))] leading-relaxed">
                <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>
                  提交后将进入 <strong>待审中心</strong>
                  ；验证状态初始为"未验证"，由 admin 审核后进入正式发布流程。
                </span>
              </div>

              <div className="rounded border border-app bg-panel overflow-hidden">
                <div className="px-3 h-9 border-b border-app bg-panel-alt flex items-center">
                  <span className="text-[12px] font-semibold text-app">
                    预览
                  </span>
                </div>
                <div className="p-4 space-y-2 text-[12.5px]">
                  <PreviewRow label="名称" value={name || '—'} />
                  <PreviewRow label="领域" value={domain} />
                  <PreviewRow label="描述" value={description || '—'} />
                  <PreviewRow
                    label="标签"
                    value={tags.length > 0 ? tags.join(', ') : '—'}
                  />
                  <PreviewRow
                    label="触发条件"
                    value={triggerCondition || '—'}
                  />
                  <PreviewRow
                    label="入参数量"
                    value={`${inputs.filter((p) => p.name).length} 项`}
                  />
                  <PreviewRow
                    label="出参数量"
                    value={`${outputs.filter((p) => p.name).length} 项`}
                  />
                  <PreviewRow
                    label="步骤数"
                    value={`${steps.filter((s) => s.title).length} 步`}
                  />
                  <PreviewRow label="失败兜底" value={fallback || '—'} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 底部操作条 */}
      <footer className="border-t border-app bg-panel px-6 py-3 flex items-center gap-2">
        <button
          onClick={() => navigate('/assets/skill')}
          className="h-8 px-3 rounded text-[12px] text-muted-app hover:text-app transition-colors"
        >
          取消
        </button>
        <div className="flex-1" />
        {step > 1 && (
          <button
            onClick={() => setStep((step - 1) as Step)}
            className="h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors"
          >
            上一步
          </button>
        )}
        {step < 3 ? (
          <button
            onClick={() => setStep((step + 1) as Step)}
            className="h-8 px-4 rounded bg-[hsl(var(--app-primary))] text-[12px] font-medium text-white hover:bg-[hsl(var(--app-primary-hover))] transition-colors"
          >
            下一步
          </button>
        ) : (
          <button
            onClick={() => navigate('/assets/skill')}
            className="flex items-center gap-1.5 h-8 px-4 rounded bg-[hsl(var(--app-primary))] text-[12px] font-medium text-white hover:bg-[hsl(var(--app-primary-hover))] transition-colors"
          >
            <Check className="h-3.5 w-3.5" />
            提交审核
          </button>
        )}
      </footer>
    </div>
  );
}

function FormGroup({
  label,
  required,
  tip,
  children,
}: {
  label: string;
  required?: boolean;
  tip?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <label className="text-[12.5px] font-medium text-app">
          {label}
          {required && <span className="ml-1 text-[hsl(var(--app-danger))]">*</span>}
        </label>
        {tip && (
          <span className="text-[11.5px] text-subtle-app flex items-center gap-1">
            <Info className="h-3 w-3" />
            {tip}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function ParamEditor({
  label,
  params,
  onChange,
}: {
  label: string;
  params: { name: string; type: string; required: boolean; description: string }[];
  onChange: (
    p: { name: string; type: string; required: boolean; description: string }[],
  ) => void;
}) {
  const TYPES = ['string', 'number', 'boolean', 'object', 'string[]', 'enum'];
  return (
    <FormGroup label={label}>
      <div className="rounded border border-app bg-panel overflow-hidden">
        <div className="grid grid-cols-[1fr_120px_80px_1.3fr_40px] border-b border-app bg-panel-alt text-[11px] font-semibold text-subtle-app uppercase tracking-wider">
          <div className="px-3 py-2">名称</div>
          <div className="px-3 py-2 border-l border-app">类型</div>
          <div className="px-3 py-2 border-l border-app">必填</div>
          <div className="px-3 py-2 border-l border-app">说明</div>
          <div className="px-3 py-2 border-l border-app" />
        </div>
        {params.map((p, i) => (
          <div
            key={i}
            className={cn(
              'grid grid-cols-[1fr_120px_80px_1.3fr_40px]',
              i !== params.length - 1 && 'border-b border-app',
            )}
          >
            <input
              value={p.name}
              onChange={(e) => {
                const next = [...params];
                next[i] = { ...next[i], name: e.target.value };
                onChange(next);
              }}
              placeholder="参数名"
              className="h-9 px-3 bg-transparent text-[12px] text-app font-mono-oc placeholder:text-subtle-app outline-none"
            />
            <select
              value={p.type}
              onChange={(e) => {
                const next = [...params];
                next[i] = { ...next[i], type: e.target.value };
                onChange(next);
              }}
              className="h-9 px-2 border-l border-app bg-transparent text-[12px] text-app font-mono-oc outline-none cursor-pointer"
            >
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <label className="h-9 border-l border-app flex items-center justify-center cursor-pointer">
              <input
                type="checkbox"
                checked={p.required}
                onChange={(e) => {
                  const next = [...params];
                  next[i] = { ...next[i], required: e.target.checked };
                  onChange(next);
                }}
                className="cursor-pointer accent-[hsl(var(--app-primary))]"
              />
            </label>
            <input
              value={p.description}
              onChange={(e) => {
                const next = [...params];
                next[i] = { ...next[i], description: e.target.value };
                onChange(next);
              }}
              placeholder="说明"
              className="h-9 px-3 border-l border-app bg-transparent text-[12px] text-app placeholder:text-subtle-app outline-none"
            />
            <button
              onClick={() => onChange(params.filter((_, idx) => idx !== i))}
              disabled={params.length === 1}
              className="h-9 border-l border-app flex items-center justify-center text-subtle-app hover:text-[hsl(var(--app-danger))] disabled:opacity-40 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={() =>
          onChange([
            ...params,
            { name: '', type: 'string', required: false, description: '' },
          ])
        }
        className="mt-2 h-7 px-2.5 rounded border border-dashed border-app bg-panel text-[11.5px] text-muted-app hover:text-app hover:border-app-strong transition-colors flex items-center gap-1"
      >
        <Plus className="h-3 w-3" />
        添加{label}
      </button>
    </FormGroup>
  );
}

function PreviewRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-20 shrink-0 text-subtle-app">{label}</span>
      <span className="flex-1 text-app break-all">{value}</span>
    </div>
  );
}