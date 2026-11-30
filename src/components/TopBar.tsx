import React, { useState } from 'react';
import { Activity, Download, Phone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface TopBarProps {
  isOnline: boolean;
  simulateOffline: boolean;
  onToggleSimulateOffline: () => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  telemetryCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  isOnline,
  simulateOffline,
  onToggleSimulateOffline,
  inspectorOpen,
  onToggleInspector,
  telemetryCount,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-[#DADCE0]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Minimal FloodLine Wordmark + Water/Shield Icon */}
          <a
            href="#top"
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] rounded-full pr-1 sm:pr-2 py-1"
            aria-label="FloodLine Home"
          >
            <span
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#E8F0FE] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2.5L4.5 5.8V11.6C4.5 16.5 7.7 20.9 12 22C16.3 20.9 19.5 16.5 19.5 11.6V5.8L12 2.5Z"
                  stroke="#1A73E8"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  fill="#1A73E8"
                  fillOpacity="0.12"
                />
                <path
                  d="M8.5 13.8C9.6 12.9 10.6 12.9 11.7 13.8C12.8 14.7 13.8 14.7 14.9 13.8C15.5 13.3 16 13.1 16.5 13.2"
                  stroke="#1A73E8"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <path
                  d="M12 7.5C12 7.5 10.3 9.5 10.3 10.5C10.3 11.4 11.1 12.2 12 12.2C12.9 12.2 13.7 11.4 13.7 10.5C13.7 9.5 12 7.5 12 7.5Z"
                  fill="#1A73E8"
                />
              </svg>
            </span>
            <span className="font-display text-[17px] sm:text-[19px] font-semibold tracking-tight text-[#202124]">
              FloodLine
            </span>
          </a>

          {/* Right Controls: Status Pill Toggle + Routing Inspector + Optional PWA Install + Call 112 */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Live Connectivity Status Pill (also toggles offline on compact screens) */}
            <button
              type="button"
              onClick={onToggleSimulateOffline}
              aria-pressed={simulateOffline}
              title={
                isOnline
                  ? 'Click to simulate Offline Mode for demo'
                  : simulateOffline
                    ? 'Simulated offline active — click to restore Online Mode'
                    : 'Device is offline — On-Device & checklist fallback active'
              }
              className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-3.5 min-h-[40px] text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                isOnline
                  ? 'bg-[#E6F4EA] text-[#137333] border-[#CEEAD6] hover:bg-[#D7EEDF]'
                  : 'bg-[#FEF7E0] text-[#B06000] border-[#FDE293] hover:bg-[#FEEFC3]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isOnline ? 'bg-[#1E8E3E]' : 'bg-[#F9AB00]'
                }`}
                aria-hidden="true"
              />
              {isOnline ? (
                <span>Online</span>
              ) : (
                <>
                  <span className="hidden md:inline">Offline • On-Device</span>
                  <span className="md:hidden">Offline</span>
                </>
              )}
            </button>

            {/* Dedicated Simulate Offline Toggle for Desktop Demos */}
            <button
              type="button"
              onClick={onToggleSimulateOffline}
              aria-pressed={simulateOffline}
              className={`hidden lg:inline-flex items-center rounded-full px-3.5 min-h-[40px] text-[13px] font-medium whitespace-nowrap shrink-0 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                simulateOffline
                  ? 'bg-[#FEF7E0] text-[#B06000] border-[#F9AB00]/60 hover:bg-[#FEEFC3]'
                  : 'bg-white text-[#3C4043] border-[#DADCE0] hover:bg-[#F8F9FA]'
              }`}
            >
              {simulateOffline ? 'Go Online' : 'Simulate Offline'}
            </button>

            {/* Routing Inspector Trigger */}
            <button
              type="button"
              onClick={onToggleInspector}
              aria-expanded={inspectorOpen}
              aria-controls="routing-inspector-drawer"
              aria-label={
                telemetryCount > 0
                  ? `Routing Inspector (${telemetryCount})`
                  : 'Routing Inspector'
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-4 min-h-[40px] min-w-[40px] justify-center text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                inspectorOpen
                  ? 'bg-[#E8F0FE] text-[#1967D2] border-[#AECBFA]'
                  : 'bg-white text-[#3C4043] border-[#DADCE0] hover:bg-[#F8F9FA]'
              }`}
            >
              <Activity className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Routing Inspector</span>
              {telemetryCount > 0 && (
                <span className="font-mono text-[11px] tabular-nums text-[#5F6368]">
                  ({telemetryCount})
                </span>
              )}
            </button>

            {/* In-App PWA Install Button (hidden when already installed) */}
            {!isInstalled && isInstallable && (
              <button
                type="button"
                onClick={install}
                className="hidden lg:inline-flex items-center gap-1.5 rounded-full px-3.5 min-h-[40px] text-[13px] font-medium whitespace-nowrap shrink-0 bg-[#E8F0FE] text-[#1967D2] hover:bg-[#D2E3FC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
              >
                <Download className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Install App</span>
              </button>
            )}

            {!isInstalled && !isInstallable && isIOS && (
              <button
                type="button"
                onClick={() => setShowIOSGuide(true)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 min-h-[40px] text-xs font-medium whitespace-nowrap shrink-0 bg-[#F1F3F4] text-[#3C4043] hover:bg-[#E8EAED] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
              >
                <Download className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Install</span>
              </button>
            )}

            {/* Always-Visible Call 112 Emergency Button */}
            <a
              href="tel:112"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 sm:px-4 min-h-[40px] text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 bg-[#D93025] text-white hover:bg-[#A50E0E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D93025] focus-visible:ring-offset-2"
            >
              <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Call 112</span>
            </a>
          </div>
        </div>
      </header>

      {/* iOS Safari Add-to-Home-Screen Guide Modal */}
      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white border border-[#DADCE0] p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 id="ios-install-title" className="font-display text-lg font-semibold text-[#202124]">
                Install FloodLine on iOS
              </h2>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close install instructions"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4]"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>
            <ol className="mt-4 space-y-2.5 text-sm text-[#3C4043] list-decimal list-inside">
              <li>
                Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
              </li>
              <li>
                Scroll down and tap <strong>Add to Home Screen</strong>.
              </li>
              <li>
                Open FloodLine from your Home Screen for full offline access.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-full bg-[#1A73E8] text-white py-2.5 text-sm font-medium hover:bg-[#1557B0] transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
