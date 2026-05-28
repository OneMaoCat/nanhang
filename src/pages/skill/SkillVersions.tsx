import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  GitBranch,
  GitCompare,
  Clock,
  User,
  Eye,
  Download,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { buildSkillDetail } from '@/mocks/skills';

function formatTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

export default function SkillVersions() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const detail = useMemo(() => (id ? buildSkillDetail(id) : null), [id]);

  if (!detail) {
    return (
      <div className="flex items-center justify-center h-full text-[13px] text-muted-app">
        未找到 Skill 资产
      </div>
    );
  }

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
          <span className="text-muted-app">版本历史</span>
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
              <h1 className="text-[18px] font-semibold text-app leading-tight">
                版本历史 · {detail.name}
              </h1>
              <p className="mt-1 text-[12px] text-muted-app">
                共 {detail.versions.length} 个版本 · 当前版本 {detail.version}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                navigate(`/assets/skill/${detail.id}/versions/compare`)
              }
              className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors"
            >
              <GitCompare className="h-3.5 w-3.5" />
              发起版本对比
            </button>
            <button className="flex items-center gap-1.5 h-8 px-3 rounded border border-app bg-panel text-[12px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
              <Download className="h-3.5 w-3.5" />
              导出
            </button>
          </div>
        </div>
      </div>

      {/* 版本时间线 */}
      <div className="flex-1 min-h-0 overflow-auto bg-app px-6 py-6">
        <div className="max-w-3xl mx-auto">
          <ol className="relative border-l-2 border-app ml-3 space-y-4 pl-6">
            {detail.versions.map((v) => (
              <li key={v.version} className="relative">
                <span
                  className={cn(
                    'absolute -left-[34px] top-1 h-4 w-4 rounded-full border-2 bg-panel',
                    v.current
                      ? 'border-[hsl(var(--app-primary))]'
                      : 'border-[hsl(var(--app-text-subtle))]',
                  )}
                >
                  {v.current && (
                    <span className="absolute inset-1 rounded-full bg-[hsl(var(--app-primary))]" />
                  )}
                </span>

                <div className="rounded border border-app bg-panel px-4 py-3 hover:bg-panel-hover transition-colors">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 h-5 px-1.5 rounded text-[11.5px] font-mono-oc border',
                          v.current
                            ? 'bg-[hsl(var(--app-primary-soft-bg))] border-[hsl(var(--app-primary-soft-border))] text-[hsl(var(--app-primary-soft-text))]'
                            : 'bg-[hsl(var(--app-neutral-soft-bg))] border-[hsl(var(--app-neutral-soft-border))] text-muted-app',
                        )}
                      >
                        <GitBranch className="h-3 w-3" />
                        {v.version}
                      </span>
                      {v.current && (
                        <span className="text-[11px] text-[hsl(var(--app-primary))] font-medium">
                          当前
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button className="flex items-center gap-1 h-7 px-2 rounded border border-app bg-panel text-[11px] text-muted-app hover:text-app hover:border-app-strong transition-colors">
                        <Eye className="h-3 w-3" />
                        查看
                      </button>
                      <button
                        onClick={() =>
                          navigate(
                            `/assets/skill/${detail.id}/versions/compare`,
                          )
                        }
                        className="flex items-center gap-1 h-7 px-2 rounded border border-app bg-panel text-[11px] text-muted-app hover:text-app hover:border-app-strong transition-colors"
                      >
                        <GitCompare className="h-3 w-3" />
                        对比
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 text-[12.5px] text-app leading-relaxed">
                    {v.changelog}
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-[11.5px] text-muted-app">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {v.publishedBy}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-oc">
                      <Clock className="h-3 w-3" />
                      {formatTime(v.publishedAt)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}