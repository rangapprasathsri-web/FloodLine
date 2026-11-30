import React from 'react';
import { ArrowRight, CheckCircle2, Cloud, Cpu } from 'lucide-react';
import type { DoNowStep, TelemetryEntry } from '../lib/ai';

interface DoNowResultProps {
  steps: DoNowStep[];
  telemetry: TelemetryEntry;
  isOnline: boolean;
  isLoadingFullPlan: boolean;
  onExpandToFullPlan: () => void;
}

export const DoNowResult: React.FC<DoNowResultProps> = ({
  steps,
  telemetry,
  isOnline,
  isLoadingFullPlan,
  onExpandToFullPlan,
}) => {
  const isOnDevice = telemetry.route === 'ON_DEVICE';

  return (
    <section
      aria-labelledby="do-now-heading"
      className="max-w-[760px] mx-auto w-full bg-white border border-[#DADCE0] rounded-3xl p-5 sm:p-8"
    >
      {/* Top Attribution & Metadata Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E8EAED]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap ${
              isOnDevice
                ? 'bg-[#E6F4EA] text-[#137333]'
                : 'bg-[#E8F0FE] text-[#1967D2]'
            }`}
          >
            {isOnDevice ? (
              <Cpu className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Cloud className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>
              {isOnDevice
                ? 'On-Device • Gemini Nano'
                : `Cloud • ${telemetry.source}`}
            </span>
          </span>

          <span className="text-xs text-[#5F6368] tabular-nums">
            {telemetry.latencyMs}ms
          </span>
          <span aria-hidden="true" className="text-xs text-[#DADCE0]">
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-[#5F6368]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#1E8E3E]" strokeWidth={1.75} aria-hidden="true" />
            <span>Grounded in verified checklist</span>
          </span>
        </div>
      </div>

      <h2
        id="do-now-heading"
        className="mt-5 font-display text-lg sm:text-xl font-semibold text-[#202124]"
      >
        3 Immediate Safety Steps
      </h2>
      <p className="mt-1 text-sm text-[#5F6368]">{telemetry.reason}</p>

      {/* 3 Numbered High-Contrast Action Cards */}
      <ol className="mt-5 space-y-3.5">
        {steps.map((item, idx) => (
          <li
            key={`${item.sourceId}-${idx}`}
            className="flex items-start gap-4 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] p-4 sm:p-5 transition-shadow hover:shadow-[0_1px_2px_rgba(60,64,67,0.1)]"
          >
            <span
              className="w-9 h-9 rounded-full bg-[#1A73E8] text-white font-display text-base font-semibold flex items-center justify-center shrink-0 tabular-nums mt-0.5"
              aria-hidden="true"
            >
              {idx + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] sm:text-base font-medium text-[#202124] leading-relaxed">
                {item.step}
              </p>
              <p className="mt-1.5 text-xs text-[#5F6368]">
                Verified guideline {item.sourceId} · {item.category}
              </p>
            </div>
          </li>
        ))}
      </ol>

      {/* Expand to Full Family Plan CTA (when online) */}
      {isOnline && (
        <div className="mt-6 pt-5 border-t border-[#E8EAED] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[#5F6368]">
            Need a packing list, emergency contacts, and post-flood guidance with Tamil support?
          </p>
          <button
            type="button"
            onClick={onExpandToFullPlan}
            disabled={isLoadingFullPlan}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#E8F0FE] hover:bg-[#D2E3FC] disabled:opacity-60 text-[#1967D2] px-5 py-2.5 min-h-[42px] text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
          >
            <span>{isLoadingFullPlan ? 'Building Full Plan…' : 'Expand to Full Family Plan'}</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
};
