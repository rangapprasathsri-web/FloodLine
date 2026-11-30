import React from 'react';
import { ArrowRight, ClipboardList, CloudOff, Loader2, ShieldAlert } from 'lucide-react';
import { QUICK_FILL_SITUATIONS } from '../data/checklist';

interface InputCardProps {
  input: string;
  onInputChange: (value: string) => void;
  validationError: string | null;
  isOnline: boolean;
  isLoading: boolean;
  loadingMode: 'do_now' | 'full_plan' | null;
  thresholdChars: number;
  onRunDoNow: () => void;
  onRunFullPlan: () => void;
}

export const InputCard: React.FC<InputCardProps> = ({
  input,
  onInputChange,
  validationError,
  isOnline,
  isLoading,
  loadingMode,
  thresholdChars,
  onRunDoNow,
  onRunFullPlan,
}) => {
  const charCount = input.trim().length;
  const exceedsThreshold = charCount > thresholdChars;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onRunDoNow();
    }
  };

  return (
    <section
      aria-labelledby="situation-heading"
      className="max-w-[760px] mx-auto w-full bg-white border border-[#DADCE0] rounded-3xl p-5 sm:p-8 transition-shadow hover:shadow-[0_1px_2px_rgba(60,64,67,0.1)]"
    >
      <div className="mb-5">
        <h1
          id="situation-heading"
          className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#202124] [text-wrap:balance]"
        >
          What is happening right now?
        </h1>
        <p className="mt-1.5 text-sm sm:text-[15px] text-[#5F6368]">
          Describe water level, floor, people with you, power, or battery for immediate verified flood guidance.
        </p>
      </div>

      {/* Rounded Input Box */}
      <div
        className={`rounded-3xl bg-[#F8F9FA] border transition-colors focus-within:bg-white ${
          validationError
            ? 'border-[#D93025] focus-within:border-[#D93025] focus-within:ring-2 focus-within:ring-[#D93025]/15'
            : 'border-[#DADCE0] focus-within:border-[#1A73E8] focus-within:ring-2 focus-within:ring-[#1A73E8]/15'
        }`}
      >
        <label htmlFor="flood-situation-input" className="sr-only">
          Describe your current flood situation
        </label>
        <textarea
          id="flood-situation-input"
          rows={3}
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Example: Water entering ground floor, elderly mother, power cut..."
          aria-invalid={Boolean(validationError)}
          aria-describedby={validationError ? 'situation-input-error' : 'situation-char-hint'}
          className="w-full resize-none bg-transparent px-5 pt-4 pb-2 text-[15px] sm:text-base text-[#202124] placeholder:text-[#5F6368]/80 focus:outline-none leading-relaxed"
        />
        <div
          id="situation-char-hint"
          className="flex items-center justify-between gap-3 px-5 pb-3 pt-1 text-xs text-[#5F6368]"
        >
          <span>
            {exceedsThreshold && isOnline
              ? `Long description (> ${thresholdChars} chars) — will route to Cloud for deeper context`
              : isOnline
                ? `Short inputs (≤ ${thresholdChars} chars) run fast On-Device first`
                : 'Offline — runs On-Device or verified bundled checklist'}
          </span>
          <span
            className={`tabular-nums shrink-0 ${
              exceedsThreshold && isOnline ? 'text-[#1967D2] font-medium' : 'text-[#5F6368]'
            }`}
          >
            {charCount} / {thresholdChars} chars
          </span>
        </div>
      </div>

      {validationError && (
        <p
          id="situation-input-error"
          role="alert"
          className="mt-2.5 text-sm text-[#C5221F] flex items-center gap-1.5"
        >
          <ShieldAlert className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{validationError}</span>
        </p>
      )}

      {/* Quick-Fill Situation Chips */}
      <div className="mt-4" aria-label="Quick-fill flood situations">
        <p className="text-xs font-medium text-[#5F6368] mb-2">Common situations</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_FILL_SITUATIONS.map((situation) => {
            const isSelected = input.trim() === situation;
            return (
              <button
                key={situation}
                type="button"
                onClick={() => onInputChange(situation)}
                className={`rounded-full px-3.5 py-2 min-h-[38px] text-left text-xs sm:text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                  isSelected
                    ? 'bg-[#E8F0FE] text-[#1967D2] font-medium'
                    : 'bg-[#F1F3F4] text-[#3C4043] hover:bg-[#E8EAED]'
                }`}
              >
                {situation}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary & Secondary Action Buttons */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
        <button
          type="button"
          onClick={onRunDoNow}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] disabled:opacity-60 text-white px-6 py-3 min-h-[46px] text-sm sm:text-[15px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
        >
          {isLoading && loadingMode === 'do_now' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Getting 3 steps…</span>
            </>
          ) : (
            <>
              <span>Get 3 Do-Now Steps</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onRunFullPlan}
          disabled={isLoading}
          title={
            isOnline
              ? 'Generate a structured 4-part Family Plan in the cloud with optional Tamil translation'
              : 'Full Family Plans require an internet connection (Cloud path)'
          }
          className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 min-h-[46px] text-sm sm:text-[15px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2 ${
            isOnline
              ? 'bg-[#E8F0FE] hover:bg-[#D2E3FC] text-[#1967D2]'
              : 'bg-[#F1F3F4] hover:bg-[#E8EAED] text-[#5F6368] border border-[#DADCE0]'
          } disabled:opacity-60`}
        >
          {isLoading && loadingMode === 'full_plan' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Building plan…</span>
            </>
          ) : (
            <>
              {isOnline ? (
                <ClipboardList className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <CloudOff className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>Build Full Family Plan</span>
            </>
          )}
        </button>
      </div>

      {!isOnline && (
        <p className="mt-3 text-xs text-[#B06000]">
          Full Family Plan requires internet (Cloud only). Use <strong>Get 3 Do-Now Steps</strong> for immediate offline guidance.
        </p>
      )}
    </section>
  );
};
