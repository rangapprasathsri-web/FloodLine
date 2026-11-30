import React, { useEffect } from 'react';
import { RefreshCw, Trash2, Wifi, WifiOff, X } from 'lucide-react';
import type { RemoteConfigSnapshot, RouteKind, TelemetryEntry } from '../lib/ai';

interface RoutingInspectorProps {
  open: boolean;
  onClose: () => void;
  isOnline: boolean;
  browserOnline: boolean;
  simulateOffline: boolean;
  onToggleSimulateOffline: () => void;
  localNanoStatus: string;
  remoteConfig: RemoteConfigSnapshot;
  onRefreshRemoteConfig: () => void;
  isRefreshingConfig: boolean;
  telemetryLog: TelemetryEntry[];
  onClearLog: () => void;
}

function getRouteBadgeStyle(route: RouteKind): { bg: string; label: string } {
  switch (route) {
    case 'ON_DEVICE':
      return {
        bg: 'bg-[#E6F4EA] text-[#137333]',
        label: 'On-Device (Gemini Nano)',
      };
    case 'CLOUD':
      return {
        bg: 'bg-[#E8F0FE] text-[#1967D2]',
        label: 'Cloud (Gemini)',
      };
    case 'STATIC_FALLBACK':
      return {
        bg: 'bg-[#FEF7E0] text-[#B06000]',
        label: 'Static Checklist Fallback',
      };
  }
}

export const RoutingInspector: React.FC<RoutingInspectorProps> = ({
  open,
  onClose,
  isOnline,
  browserOnline,
  simulateOffline,
  onToggleSimulateOffline,
  localNanoStatus,
  remoteConfig,
  onRefreshRemoteConfig,
  isRefreshingConfig,
  telemetryLog,
  onClearLog,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const latest = telemetryLog[0] ?? null;

  return (
    <div
      className="fixed inset-x-0 top-16 bottom-0 z-30 flex justify-end items-end md:items-stretch bg-black/25"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        id="routing-inspector-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="inspector-drawer-title"
        className="w-full md:max-w-[440px] max-h-[82vh] md:max-h-none md:h-full bg-white border-t md:border-t-0 md:border-l border-[#DADCE0] rounded-t-3xl md:rounded-none flex flex-col overflow-hidden"
      >
        {/* Mobile grab affordance */}
        <div className="md:hidden pt-3 pb-1 flex justify-center" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-[#DADCE0]" />
        </div>

        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[#DADCE0] flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2
              id="inspector-drawer-title"
              className="font-display text-base font-semibold text-[#202124]"
            >
              Routing Inspector
            </h2>
            <p className="text-xs text-[#5F6368]">
              Firebase AI Logic hybrid inference telemetry
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Routing Inspector"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Scrollable Telemetry Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Section 1: Connectivity & Demo Toggle */}
          <div className="rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {isOnline ? (
                  <Wifi className="w-4 h-4 text-[#1E8E3E]" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <WifiOff className="w-4 h-4 text-[#B06000]" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span className="text-sm font-medium text-[#202124]">
                  Connectivity: {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={simulateOffline}
                onClick={onToggleSimulateOffline}
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 min-h-[34px] text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                  simulateOffline
                    ? 'bg-[#FEF7E0] text-[#B06000] border-[#F9AB00]/60'
                    : 'bg-white text-[#3C4043] border-[#DADCE0] hover:bg-[#F1F3F4]'
                }`}
              >
                <span>{simulateOffline ? 'Simulated Offline: ON' : 'Simulate Offline'}</span>
              </button>
            </div>

            <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 pt-2 border-t border-[#E8EAED] font-mono text-xs">
              <div>
                <div className="text-[#5F6368]">navigator.onLine</div>
                <div className="text-[#202124] mt-0.5">{String(browserOnline)}</div>
              </div>
              <div className="min-w-0">
                <div className="text-[#5F6368]">Local Gemini Nano</div>
                <div className="text-[#202124] mt-0.5 break-words">
                  {localNanoStatus}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Active Remote Config Values */}
          <div className="rounded-2xl border border-[#DADCE0] bg-white p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-sm font-semibold text-[#202124]">
                Active Remote Config
              </h3>
              <button
                type="button"
                onClick={onRefreshRemoteConfig}
                disabled={isRefreshingConfig || !isOnline}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#1967D2] hover:bg-[#E8F0FE] disabled:opacity-50 transition-colors"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isRefreshingConfig ? 'animate-spin' : ''}`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Fetch</span>
              </button>
            </div>

            <dl className="space-y-2 font-mono text-xs tabular-nums">
              <div className="flex items-center justify-between gap-2 py-1 border-b border-[#F1F3F4]">
                <dt className="text-[#5F6368]">max_on_device_chars</dt>
                <dd className="text-[#202124] font-medium">{remoteConfig.max_on_device_chars}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-1 border-b border-[#F1F3F4]">
                <dt className="text-[#5F6368]">cloud_model_name</dt>
                <dd className="text-[#202124] font-medium">{remoteConfig.cloud_model_name}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-1 border-b border-[#F1F3F4]">
                <dt className="text-[#5F6368]">guidance_version</dt>
                <dd className="text-[#202124] font-medium">{remoteConfig.guidance_version}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-1">
                <dt className="text-[#5F6368]">config_source</dt>
                <dd className="text-[#202124]">
                  {remoteConfig.firebaseConfigured
                    ? `${remoteConfig.configSource}${remoteConfig.lastFetchedAt ? ` (${remoteConfig.lastFetchedAt})` : ''}`
                    : 'default (Preview Mode)'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Section 3: Latest Request Telemetry */}
          <div className="rounded-2xl border border-[#DADCE0] bg-white p-4">
            <h3 className="font-display text-sm font-semibold text-[#202124] mb-3">
              Last Request Decision
            </h3>

            {latest ? (
              <div className="space-y-2.5 font-mono text-xs tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5F6368]">Route Chosen</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-sans text-xs font-medium ${
                      getRouteBadgeStyle(latest.route).bg
                    }`}
                  >
                    {getRouteBadgeStyle(latest.route).label}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5F6368]">Connectivity</span>
                  <span className="text-[#202124]">{latest.connectivity}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5F6368]">Model / Source</span>
                  <span className="text-[#202124] text-right">{latest.source}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5F6368]">Latency</span>
                  <span className="text-[#202124] font-medium">{latest.latencyMs} ms</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5F6368]">Input / Threshold</span>
                  <span className="text-[#202124]">
                    {latest.inputChars} / {latest.thresholdChars} chars
                  </span>
                </div>
                <div className="pt-2 border-t border-[#F1F3F4]">
                  <div className="text-[#5F6368] mb-1">Routing Reason</div>
                  <div className="text-[#202124] bg-[#F8F9FA] rounded-xl p-2.5 leading-relaxed">
                    {latest.reason}
                  </div>
                </div>
              </div>
            ) : (
              <p className="font-mono text-xs text-[#5F6368]">
                No requests recorded yet. Run Do-Now Steps or a Full Family Plan to inspect live routing telemetry.
              </p>
            )}
          </div>

          {/* Section 4: Compact Request Log */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h3 className="font-display text-sm font-semibold text-[#202124]">
                Request Log ({telemetryLog.length})
              </h3>
              {telemetryLog.length > 0 && (
                <button
                  type="button"
                  onClick={onClearLog}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {telemetryLog.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DADCE0] p-4 text-center font-mono text-xs text-[#5F6368]">
                Telemetry stream idle
              </div>
            ) : (
              <ul className="space-y-2">
                {telemetryLog.map((entry) => {
                  const badge = getRouteBadgeStyle(entry.route);
                  return (
                    <li
                      key={entry.id}
                      className="rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-3 font-mono text-[11px] tabular-nums space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 font-sans text-[11px] font-medium ${badge.bg}`}
                        >
                          {entry.route}
                        </span>
                        <span className="text-[#5F6368]">
                          {entry.timestamp} · {entry.latencyMs}ms · {entry.connectivity}
                        </span>
                      </div>
                      <div className="text-[#202124]">{entry.reason}</div>
                      <div className="text-[#5F6368] flex items-center justify-between gap-2">
                        <span className="truncate">{entry.source}</span>
                        <span className="shrink-0">
                          {entry.inputChars}/{entry.thresholdChars}ch
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};
