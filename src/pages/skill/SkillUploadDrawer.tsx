import { useState, useCallback, useRef } from 'react';
import {
  X,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Info,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SKILL_DOMAINS } from '@/mocks/skills';

const ACCEPTED_EXTS = ['.md', '.mdx', '.markdown', '.zip'];

export default function SkillUploadDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  /* file */
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');

  /* fields */
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [domainLabels, setDomainLabels] = useState<string[]>([]);
  const [scene, setScene] = useState('');
  const [relatedExp, setRelatedExp] = useState('');
  const [extras, setExtras] = useState('');

  /* submit */
  const [submitReason, setSubmitReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resetAll = useCallback(() => {
    setFile(null);
    setFileError('');
    setName('');
    setDescription('');
    setDomainLabels([]);
    setScene('');
    setRelatedExp('');
    setExtras('');
    setSubmitReason('');
    setSubmitting(false);
  }, []);

  const handleFile = useCallback((f: File) => {
    const ext = '.' + f.name.split('.').pop()?.toLowerCase();
    if (!ACCEPTED_EXTS.includes(ext)) {
      setFileError(`不支持的文件格式 "${ext}"，请上传 .md / .mdx / .markdown / .zip 文件`);
      setFile(null);
      return;
    }
    setFileError('');
    setFile(f);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile],
  );

  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      onClose();
      resetAll();
    }, 1200);
  };

  const canSubmit =
    file !== null &&
    name.trim().length > 0 &&
    description.trim().length > 0 &&
    domainLabels.length > 0 &&
    submitReason.trim().length > 0;

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/40" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 w-[700px] max-w-full flex flex-col bg-app border-l border-app shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-14 border-b border-app bg-panel shrink-0">
          <div className="flex items-center gap-2.5">
            <Upload className="h-4 w-4 text-muted-app" />
            <h2 className="text-[15px] font-semibold text-app">上传 Skill</h2>
          </div>
          <button
            onClick={() => { onClose(); resetAll(); }}
            className="h-7 w-7 rounded hover:bg-panel-hover flex items-center justify-center text-muted-app hover:text-app transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5 space-y-6">
          {/* ===== 1. 文件上传区 ===== */}
          <Section title="Skill 文件" required>
            <input
              ref={fileRef}
              type="file"
              accept=".md,.mdx,.markdown,.zip"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />

            {!file ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop}
                onClick={() => fileRef.current?.click()}
                className="border-2 border-dashed border-app rounded-lg p-7 flex flex-col items-center gap-2 cursor-pointer hover:border-[hsl(var(--app-primary))] hover:bg-[hsl(var(--app-primary-soft-bg))]/30 transition-colors"
              >
                <Upload className="h-7 w-7 text-subtle-app" />
                <span className="text-[13px] text-app">
                  拖拽文件到此处，或{' '}
                  <span className="text-[hsl(var(--app-primary))] font-medium">点击选择</span>
                </span>
                <span className="text-[11.5px] text-subtle-app">
                  支持 .md / .mdx / .markdown / .zip
                </span>
              </div>
            ) : (
              <div className="rounded border border-app bg-panel p-3 flex items-center gap-3">
                <FileText className="h-5 w-5 text-muted-app shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] text-app truncate">{file.name}</div>
                  <div className="text-[11px] text-subtle-app flex items-center gap-1.5">
                    {(file.size / 1024).toFixed(1)} KB
                    <span className="inline-flex items-center gap-1 text-[hsl(var(--app-success))]">
                      <CheckCircle2 className="h-3 w-3" />
                      已上传
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setFileError('');
                    if (fileRef.current) fileRef.current.value = '';
                  }}
                  className="h-7 px-2 rounded text-[11.5px] text-muted-app hover:text-app border border-app hover:border-app-strong transition-colors"
                >
                  重新选择
                </button>
              </div>
            )}

            {fileError && (
              <div className="rounded border border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] px-3 py-2 text-[12px] text-[hsl(var(--app-danger))] flex items-start gap-2">
                <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>{fileError}</span>
              </div>
            )}
          </Section>

          {/* ===== 2. 必要字段填写区 ===== */}
          <Section title="基本信息">
            <FormField label="Skill 名称" required>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：航班延误根因归因"
                className="w-full h-9 px-3 rounded border border-app bg-panel text-[13px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none"
              />
            </FormField>

            <FormField label="描述" required>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="简要描述该 Skill 的作用与能力"
                rows={3}
                className="w-full px-3 py-2 rounded border border-app bg-panel text-[13px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none leading-relaxed resize-none"
              />
            </FormField>

            <FormField label="领域标签" required>
              <div className="flex items-center gap-1.5 flex-wrap">
                {SKILL_DOMAINS.map((d) => {
                  const selected = domainLabels.includes(d);
                  return (
                    <button
                      key={d}
                      onClick={() =>
                        setDomainLabels((prev) =>
                          selected ? prev.filter((x) => x !== d) : [...prev, d],
                        )
                      }
                      className={cn(
                        'h-7 px-2.5 rounded border text-[12px] transition-colors',
                        selected
                          ? 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))] font-medium'
                          : 'border-app bg-panel text-muted-app hover:text-app hover:border-app-strong',
                      )}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </FormField>

            <FormField label="适用场景" required>
              <textarea
                value={scene}
                onChange={(e) => setScene(e.target.value)}
                placeholder="描述该 Skill 的典型使用场景"
                rows={2}
                className="w-full px-3 py-2 rounded border border-app bg-panel text-[13px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none leading-relaxed resize-none"
              />
            </FormField>

            <FormField label="关联 Experience" hint="选填">
              <input
                value={relatedExp}
                onChange={(e) => setRelatedExp(e.target.value)}
                placeholder="输入 Experience ID，如 E-2341"
                className="w-full h-9 px-3 rounded border border-app bg-panel text-[13px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none font-mono-oc"
              />
            </FormField>

            <FormField label="扩展元数据" hint="选填">
              <textarea
                value={extras}
                onChange={(e) => setExtras(e.target.value)}
                placeholder="JSON 格式的扩展字段（可选）"
                rows={2}
                className="w-full px-3 py-2 rounded border border-app bg-panel text-[13px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none leading-relaxed resize-none font-mono-oc"
              />
            </FormField>
          </Section>

          {/* ===== 3. 提交审核区 ===== */}
          <Section title="提交审核">
            <FormField label="上传说明 / 提交理由" required>
              <textarea
                value={submitReason}
                onChange={(e) => setSubmitReason(e.target.value)}
                placeholder="简要说明本次上传的背景与目的"
                rows={3}
                className="w-full px-3 py-2 rounded border border-app bg-panel text-[13px] text-app placeholder:text-subtle-app focus:border-[hsl(var(--app-primary))] outline-none leading-relaxed resize-none"
              />
            </FormField>

            <div className="rounded border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] px-3 py-2.5 text-[12px] text-[hsl(var(--app-primary-soft-text))] leading-relaxed flex items-start gap-2">
              <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              <div className="space-y-0.5">
                <p>提交后进入 <strong>待审中心</strong>，不直接生效。</p>
                <p className="text-[11px] opacity-80">
                  · 生效状态默认「候选」，验证状态默认「未验证」<br />
                  · 同一用户仅可存在一份未审核上传<br />
                  · 名称冲突时不可提交
                </p>
              </div>
            </div>
          </Section>
        </div>

        {/* Footer */}
        <div className="border-t border-app bg-panel px-5 py-3 flex items-center gap-2 shrink-0">
          <button
            onClick={() => { onClose(); resetAll(); }}
            className="h-8 px-3 rounded text-[12px] text-muted-app hover:text-app transition-colors"
          >
            取消
          </button>
          <div className="flex-1" />
          <button
            disabled={!canSubmit || submitting}
            onClick={handleSubmit}
            className={cn(
              'flex items-center gap-1.5 h-8 px-4 rounded text-[12px] font-medium transition-colors',
              canSubmit && !submitting
                ? 'bg-[hsl(var(--app-primary))] text-white hover:bg-[hsl(var(--app-primary-hover))]'
                : 'bg-[hsl(var(--app-neutral-soft-bg))] text-subtle-app cursor-not-allowed',
            )}
          >
            {submitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                提交中…
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                提交审核
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}

/* ============ Sub-components ============ */

function Section({
  title,
  required,
  children,
}: {
  title: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-[13px] font-semibold text-app flex items-center gap-1.5">
        {title}
        {required && (
          <span className="text-[hsl(var(--app-danger))] text-[11px]">*</span>
        )}
      </h3>
      {children}
    </div>
  );
}

function FormField({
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
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <label className="text-[12.5px] font-medium text-app">
          {label}
          {required && (
            <span className="ml-1 text-[hsl(var(--app-danger))]">*</span>
          )}
        </label>
        {hint && (
          <span className="text-[11px] text-subtle-app">{hint}</span>
        )}
      </div>
      {children}
    </div>
  );
}