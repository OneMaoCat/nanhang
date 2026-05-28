import { AlertTriangle, ExternalLink, RefreshCw } from 'lucide-react';

const defaultSnapshotUrl = `${import.meta.env.BASE_URL}mock-grafana-ops.html`;

const snapshotUrl =
  import.meta.env.VITE_OPS_GRAFANA_SNAPSHOT_URL || defaultSnapshotUrl;

export default function OpsAlert() {
  return (
    <div className="flex h-full min-h-0 flex-col bg-app">
      <header className="border-b border-app bg-panel px-6 pb-3 pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-1 text-[12px] text-subtle-app">
              <span>运维告警</span>
              <span>/</span>
              <span className="text-muted-app">Grafana Snapshot</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle
                className="h-4 w-4 text-[hsl(var(--app-warning))]"
                strokeWidth={1.7}
              />
              <h1 className="text-[20px] font-semibold leading-tight text-app">
                运维告警
              </h1>
            </div>
            <p className="mt-1 text-[12.5px] text-muted-app">
              嵌入 Grafana 风格快照看板，集中查看平台负载、异常 Trace、故障环节与治理审计风险。
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex h-7 items-center gap-1.5 rounded border border-app bg-panel-alt px-2.5 text-[11px] text-muted-app">
              <RefreshCw className="h-3 w-3" />
              手动快照
            </span>
            <a
              href={snapshotUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-7 items-center gap-1.5 rounded border border-app bg-panel-alt px-2.5 text-[11px] font-medium text-app transition-colors hover:bg-panel-hover"
            >
              打开快照
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </header>

      <section className="min-h-0 flex-1 bg-[#0b0f14]">
        <iframe
          title="运维告警 Grafana 快照"
          src={snapshotUrl}
          className="h-full w-full border-0"
          loading="eager"
          referrerPolicy="no-referrer"
        />
      </section>
    </div>
  );
}
