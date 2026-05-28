import { cn } from '@/lib/utils';
import type { LifecycleStatus, ValidationStatus } from '@/mocks/experiences';

/**
 * 状态胶囊 - 企业后台克制版
 * 使用主题 CSS 变量，自动跟随浅色 / 暗色切换。
 * 避免发光 / 霓虹 / 强饱和。
 */

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'primary' | 'subtle';

interface BadgeSpec {
  label: string;
  tone: Tone;
}

const LIFECYCLE_MAP: Record<LifecycleStatus, BadgeSpec> = {
  candidate: { label: '候选', tone: 'neutral' },
  active: { label: '生效中', tone: 'success' },
  retired: { label: '已失效', tone: 'subtle' },
};

const VALIDATION_MAP: Record<ValidationStatus, BadgeSpec> = {
  unverified: { label: '未验证', tone: 'warning' },
  verified: { label: '已验证', tone: 'primary' },
  rejected: { label: '已驳回', tone: 'danger' },
};

function toneClass(tone: Tone): string {
  switch (tone) {
    case 'success':
      return 'text-[hsl(var(--app-success))] bg-[hsl(var(--app-success-soft-bg))] border-[hsl(var(--app-success-soft-border))]';
    case 'warning':
      return 'text-[hsl(var(--app-warning))] bg-[hsl(var(--app-warning-soft-bg))] border-[hsl(var(--app-warning-soft-border))]';
    case 'danger':
      return 'text-[hsl(var(--app-danger))] bg-[hsl(var(--app-danger-soft-bg))] border-[hsl(var(--app-danger-soft-border))]';
    case 'primary':
      return 'text-[hsl(var(--app-primary-soft-text))] bg-[hsl(var(--app-primary-soft-bg))] border-[hsl(var(--app-primary-soft-border))]';
    case 'subtle':
      return 'text-[hsl(var(--app-text-subtle))] bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))]';
    case 'neutral':
    default:
      return 'text-[hsl(var(--app-neutral-soft-text))] bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))]';
  }
}

function dotClass(tone: Tone): string {
  switch (tone) {
    case 'success':
      return 'bg-[hsl(var(--app-success))]';
    case 'warning':
      return 'bg-[hsl(var(--app-warning))]';
    case 'danger':
      return 'bg-[hsl(var(--app-danger))]';
    case 'primary':
      return 'bg-[hsl(var(--app-primary))]';
    case 'subtle':
      return 'bg-[hsl(var(--app-text-subtle))]';
    case 'neutral':
    default:
      return 'bg-[hsl(var(--app-text-muted))]';
  }
}

function Badge({
  spec,
  className,
}: {
  spec: BadgeSpec;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11.5px] font-medium border',
        toneClass(spec.tone),
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', dotClass(spec.tone))} />
      {spec.label}
    </span>
  );
}

export function LifecycleBadge({
  status,
  className,
}: {
  status: LifecycleStatus;
  className?: string;
}) {
  return <Badge spec={LIFECYCLE_MAP[status]} className={className} />;
}

export function ValidationBadge({
  status,
  className,
}: {
  status: ValidationStatus;
  className?: string;
}) {
  return <Badge spec={VALIDATION_MAP[status]} className={className} />;
}