/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CloudOff } from 'lucide-react';
import {
  checkLocalGeminiNanoAvailability,
  fetchRemoteConfigSafe,
  getActiveRemoteConfig,
  runFloodGuidance,
  translatePlanToTamil,
  type FloodGuidanceResult,
  type FullFamilyPlan,
  type GuidanceMode,
  type RemoteConfigSnapshot,
  type TelemetryEntry,
} from './lib/ai';
import { TopBar } from './components/TopBar';
import { InputCard } from './components/InputCard';
import { DoNowResult } from './components/DoNowResult';
import { FullPlanResult } from './components/FullPlanResult';
import { StaticFallbackResult } from './components/StaticFallbackResult';
import { RoutingInspector } from './components/RoutingInspector';
import { SafetyLimitsFooter } from './components/SafetyLimitsModal';

export default function App() {
  const [input, setInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Live connectivity + demo Simulate Offline toggle
  const [browserOnline, setBrowserOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [simulateOffline, setSimulateOffline] = useState(false);
  const isOnline = browserOnline && !simulateOffline;

  // Guidance state
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMode, setLoadingMode] = useState<GuidanceMode | null>(null);
  const [result, setResult] = useState<FloodGuidanceResult | null>(null);

  // Mode B Tamil translation state (cached per generated plan)
  const [planLanguage, setPlanLanguage] = useState<'en' | 'ta'>('en');
  const [tamilPlanCache, setTamilPlanCache] = useState<FullFamilyPlan | null>(null);
  const [isTranslatingTamil, setIsTranslatingTamil] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);

  // Routing Inspector & Remote Config state (closed by default)
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [limitsModalOpen, setLimitsModalOpen] = useState(false);
  const [telemetryLog, setTelemetryLog] = useState<TelemetryEntry[]>([]);
  const [remoteConfig, setRemoteConfig] = useState<RemoteConfigSnapshot>(() =>
    getActiveRemoteConfig(),
  );
  const [isRefreshingConfig, setIsRefreshingConfig] = useState(false);
  const [localNanoStatus, setLocalNanoStatus] = useState('Checking…');

  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    let active = true;

    checkLocalGeminiNanoAvailability().then((info) => {
      if (active) setLocalNanoStatus(info.label);
    });

    fetchRemoteConfigSafe(false).then((snapshot) => {
      if (active) setRemoteConfig(snapshot);
    });

    return () => {
      active = false;
    };
  }, []);

  const appendTelemetry = useCallback((entry: TelemetryEntry) => {
    setTelemetryLog((prev) => [entry, ...prev].slice(0, 30));
  }, []);

  const handleRefreshRemoteConfig = useCallback(async () => {
    setIsRefreshingConfig(true);
    try {
      const updated = await fetchRemoteConfigSafe(simulateOffline);
      setRemoteConfig(updated);
    } finally {
      setIsRefreshingConfig(false);
    }
  }, [simulateOffline]);

  const executeGuidance = useCallback(
    async (mode: GuidanceMode) => {
      const trimmed = input.trim();
      if (!trimmed) {
        setValidationError(
          'Please describe your current flood situation or choose one of the quick situations below.',
        );
        return;
      }

      setValidationError(null);
      setIsLoading(true);
      setLoadingMode(mode);
      setTranslationError(null);

      try {
        const guidanceResult = await runFloodGuidance(trimmed, mode, {
          simulateOffline,
        });

        setResult(guidanceResult);

        if (guidanceResult.kind === 'full_plan') {
          setPlanLanguage('en');
          setTamilPlanCache(null);
          appendTelemetry(guidanceResult.telemetry);
        } else if (guidanceResult.kind === 'do_now' || guidanceResult.kind === 'static_fallback') {
          appendTelemetry(guidanceResult.telemetry);
        }
      } finally {
        setIsLoading(false);
        setLoadingMode(null);
      }
    },
    [input, simulateOffline, appendTelemetry],
  );

  const handleSelectLanguage = useCallback(
    async (targetLang: 'en' | 'ta') => {
      if (targetLang === 'en') {
        setPlanLanguage('en');
        setTranslationError(null);
        return;
      }

      if (!result || result.kind !== 'full_plan') return;

      // Use cached Tamil translation if already fetched for this plan
      if (tamilPlanCache) {
        setPlanLanguage('ta');
        setTranslationError(null);
        return;
      }

      if (!isOnline) {
        setTranslationError('Tamil translation runs in the cloud (requires internet).');
        return;
      }

      setIsTranslatingTamil(true);
      setTranslationError(null);

      try {
        const translated = await translatePlanToTamil(result.plan, {
          simulateOffline,
        });
        setTamilPlanCache(translated.translatedPlan);
        setPlanLanguage('ta');
        appendTelemetry(translated.telemetry);
      } catch (err) {
        setTranslationError(
          err instanceof Error
            ? err.message
            : 'Tamil translation runs in the cloud (requires internet).',
        );
      } finally {
        setIsTranslatingTamil(false);
      }
    },
    [result, tamilPlanCache, isOnline, simulateOffline, appendTelemetry],
  );

  const handleInputChange = useCallback((value: string) => {
    setInput(value);
    if (value.trim().length > 0) {
      setValidationError(null);
    }
  }, []);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#202124]">
      <TopBar
        isOnline={isOnline}
        simulateOffline={simulateOffline}
        onToggleSimulateOffline={() => setSimulateOffline((prev) => !prev)}
        inspectorOpen={inspectorOpen}
        onToggleInspector={() => setInspectorOpen((prev) => !prev)}
        telemetryCount={telemetryLog.length}
      />

      <main className="flex-1 w-full px-4 sm:px-6 py-7 sm:py-10 space-y-6">
        <InputCard
          input={input}
          onInputChange={handleInputChange}
          validationError={validationError}
          isOnline={isOnline}
          isLoading={isLoading}
          loadingMode={loadingMode}
          thresholdChars={remoteConfig.max_on_device_chars}
          onRunDoNow={() => executeGuidance('do_now')}
          onRunFullPlan={() => executeGuidance('full_plan')}
        />

        {/* Case 1 Offline Guard: Requires Internet for Full Plan + 1-Click Offline Do-Now Recovery */}
        {result?.kind === 'requires_online' && (
          <section
            role="status"
            aria-labelledby="offline-full-plan-heading"
            className="max-w-[760px] mx-auto w-full rounded-3xl bg-[#FEF7E0] border border-[#F9AB00]/50 p-6 sm:p-7"
          >
            <div className="flex items-start gap-3.5">
              <span
                className="w-10 h-10 rounded-full bg-white text-[#B06000] border border-[#F9AB00]/30 flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <CloudOff className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1">
                <h2
                  id="offline-full-plan-heading"
                  className="font-display text-lg font-semibold text-[#202124]"
                >
                  Full Family Plan requires internet
                </h2>
                <p className="mt-1.5 text-sm text-[#3C4043] leading-relaxed">
                  {result.message}
                </p>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => executeGuidance('do_now')}
                    disabled={isLoading}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white px-5 py-2.5 min-h-[44px] text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                  >
                    <span>Run 3 Offline Do-Now Steps</span>
                    <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Mode A: Fast 3 Do-Now Steps */}
        {result?.kind === 'do_now' && (
          <DoNowResult
            steps={result.steps}
            telemetry={result.telemetry}
            isOnline={isOnline}
            isLoadingFullPlan={isLoading && loadingMode === 'full_plan'}
            onExpandToFullPlan={() => executeGuidance('full_plan')}
          />
        )}

        {/* Mode B: Full Family Plan + Tamil Translation */}
        {result?.kind === 'full_plan' && (
          <FullPlanResult
            plan={result.plan}
            tamilPlan={tamilPlanCache}
            language={planLanguage}
            isTranslating={isTranslatingTamil}
            translationError={translationError}
            isOnline={isOnline}
            telemetry={result.telemetry}
            isPreviewTemplate={result.isPreviewTemplate}
            onSelectLanguage={handleSelectLanguage}
          />
        )}

        {/* Mode C: Static Fallback (Top 3 Matched + Full Categorized 25-Item Checklist) */}
        {result?.kind === 'static_fallback' && (
          <StaticFallbackResult
            steps={result.steps}
            checklist={result.checklist}
            telemetry={result.telemetry}
            offlineMode={result.offlineMode}
            isOnline={isOnline}
            isLoadingFullPlan={isLoading && loadingMode === 'full_plan'}
            onExpandToFullPlan={() => executeGuidance('full_plan')}
          />
        )}
      </main>

      <SafetyLimitsFooter
        modalOpen={limitsModalOpen}
        onOpenModal={() => setLimitsModalOpen(true)}
        onCloseModal={() => setLimitsModalOpen(false)}
      />

      <RoutingInspector
        open={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        isOnline={isOnline}
        browserOnline={browserOnline}
        simulateOffline={simulateOffline}
        onToggleSimulateOffline={() => setSimulateOffline((prev) => !prev)}
        localNanoStatus={localNanoStatus}
        remoteConfig={remoteConfig}
        onRefreshRemoteConfig={handleRefreshRemoteConfig}
        isRefreshingConfig={isRefreshingConfig}
        telemetryLog={telemetryLog}
        onClearLog={() => setTelemetryLog([])}
      />
    </div>
  );
}
