import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  LifeBuoy,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  CHECKLIST_CATEGORIES,
  type ChecklistCategory,
  type ChecklistItem,
} from '../data/checklist';
import type { DoNowStep, TelemetryEntry } from '../lib/ai';

interface StaticFallbackResultProps {
  steps: DoNowStep[];
  checklist: ChecklistItem[];
  telemetry: TelemetryEntry;
  offlineMode: boolean;
  isOnline: boolean;
  isLoadingFullPlan: boolean;
  onExpandToFullPlan: () => void;
}

const CATEGORY_META: Record<
  ChecklistCategory,
  { icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; tone: string }
> = {
  'Immediate Life Safety': {
    icon: LifeBuoy,
    tone: 'bg-[#FCE8E6] text-[#C5221F]',
  },
  'Electricity & Water': {
    icon: Zap,
    tone: 'bg-[#FEF7E0] text-[#B06000]',
  },
  Evacuation: {
    icon: ShieldCheck,
    tone: 'bg-[#E8F0FE] text-[#1967D2]',
  },
  'Medical & Elderly Care': {
    icon: HeartPulse,
    tone: 'bg-[#E6F4EA] text-[#137333]',
  },
};

export const StaticFallbackResult: React.FC<StaticFallbackResultProps> = ({
  steps,
  checklist,
  telemetry,
  offlineMode,
  isOnline,
  isLoadingFullPlan,
  onExpandToFullPlan,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ChecklistCategory | 'All'>('All');

  const visibleCategories =
    selectedCategory === 'All' ? CHECKLIST_CATEGORIES : [selectedCategory];

  return (
    <section aria-labelledby="fallback-heading" className="max-w-5xl mx-auto w-full space-y-5">
      {/* Amber Offline Info Banner (or calm Preview Info Banner when online without local Gemini Nano) */}
      <div
        role="status"
        className={`rounded-2xl px-5 py-4 border flex items-start gap-3 ${
          offlineMode
            ? 'bg-[#FEF7E0] border-[#F9AB00]/50 text-[#8F4E00]'
            : 'bg-[#F8F9FA] border-[#DADCE0] text-[#3C4043]'
        }`}
      >
        <AlertTriangle
          className={`w-5 h-5 shrink-0 mt-0.5 ${
            offlineMode ? 'text-[#B06000]' : 'text-[#5F6368]'
          }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1 text-sm leading-relaxed">
          <p className="font-medium text-[#202124]">
            {offlineMode
              ? 'Offline & local AI unavailable — showing verified bundled checklist.'
              : 'Local Gemini Nano unavailable in this browser — showing deterministic verified checklist match.'}
          </p>
          <p className="mt-0.5 text-xs text-[#5F6368]">
            {telemetry.source} · {telemetry.latencyMs}ms · All {checklist.length} NDMA/SDMA-aligned guidelines are stored locally in your browser.
          </p>
        </div>
      </div>

      {/* Top 3 Keyword-Matched Immediate Steps */}
      <div className="bg-white border border-[#DADCE0] rounded-3xl p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8EAED]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF7E0] text-[#B06000] px-3 py-1 text-xs font-medium whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Verified Bundled Checklist</span>
            </span>
            <span className="text-xs text-[#5F6368] tabular-nums">{telemetry.latencyMs}ms</span>
            <span aria-hidden="true" className="text-xs text-[#DADCE0]">
              ·
            </span>
            <span className="text-xs text-[#5F6368]">Top 3 steps matched to your situation</span>
          </div>
        </div>

        <h2
          id="fallback-heading"
          className="mt-5 font-display text-lg sm:text-xl font-semibold text-[#202124]"
        >
          3 Immediate Priority Steps
        </h2>

        <ol className="mt-4 space-y-3.5">
          {steps.map((item, idx) => (
            <li
              key={`${item.sourceId}-${idx}`}
              className="flex items-start gap-4 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] p-4 sm:p-5"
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

        {isOnline && (
          <div className="mt-6 pt-5 border-t border-[#E8EAED] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#5F6368]">
              Online now — expand this situation into a full 4-section Family Plan with Tamil support.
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
      </div>

      {/* Full Categorized 25-Line Verified Safety Checklist */}
      <div className="bg-white border border-[#DADCE0] rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E8EAED]">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-semibold text-[#202124]">
              Complete Offline Flood Safety Checklist ({checklist.length} Guidelines)
            </h3>
            <p className="mt-1 text-sm text-[#5F6368]">
              Always cached locally for zero-connectivity access.
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter checklist by category"
          className="mt-4 flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'All'}
            onClick={() => setSelectedCategory('All')}
            className={`rounded-full px-4 py-2 min-h-[38px] text-xs sm:text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
              selectedCategory === 'All'
                ? 'bg-[#1A73E8] text-white'
                : 'bg-[#F1F3F4] text-[#3C4043] hover:bg-[#E8EAED]'
            }`}
          >
            All ({checklist.length})
          </button>
          {CHECKLIST_CATEGORIES.map((category) => {
            const count = checklist.filter((item) => item.category === category).length;
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 min-h-[38px] text-xs sm:text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                  active
                    ? 'bg-[#1A73E8] text-white'
                    : 'bg-[#F1F3F4] text-[#3C4043] hover:bg-[#E8EAED]'
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        {/* Categorized Checklist Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleCategories.map((category) => {
            const items = checklist.filter((item) => item.category === category);
            const meta = CATEGORY_META[category];
            const Icon = meta.icon;

            return (
              <div
                key={category}
                className="rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-5"
              >
                <div className="flex items-center gap-2.5 mb-4">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${meta.tone}`}
                    aria-hidden="true"
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                  <h4 className="font-display text-base font-semibold text-[#202124]">
                    {category}
                  </h4>
                </div>

                <ul className="space-y-3">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start gap-2.5 text-sm text-[#3C4043] leading-relaxed"
                    >
                      <span className="font-mono text-[11px] font-medium text-[#5F6368] mt-0.5 shrink-0 tabular-nums">
                        {item.id}
                      </span>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
