import React, { useEffect } from 'react';
import { Info, ShieldAlert, X } from 'lucide-react';

interface SafetyLimitsFooterProps {
  modalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
}

export const SafetyLimitsFooter: React.FC<SafetyLimitsFooterProps> = ({
  modalOpen,
  onOpenModal,
  onCloseModal,
}) => {
  useEffect(() => {
    if (!modalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen, onCloseModal]);

  return (
    <>
      <footer className="mt-auto border-t border-[#E8EAED] bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F6368]">
          <p>
            FloodLine provides flood preparedness guidance and is not a substitute for emergency services (dial 112 in immediate danger).
          </p>
          <button
            type="button"
            onClick={onOpenModal}
            className="inline-flex items-center gap-1 font-medium text-[#1967D2] hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] rounded px-1 py-0.5"
          >
            <Info className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>About &amp; Safety Limits</span>
          </button>
        </div>
      </footer>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="safety-limits-title"
            className="w-full max-w-lg rounded-3xl bg-white border border-[#DADCE0] p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-9 h-9 rounded-full bg-[#FCE8E6] text-[#C5221F] flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <ShieldAlert className="w-5 h-5" strokeWidth={1.75} />
                </span>
                <h2
                  id="safety-limits-title"
                  className="font-display text-lg sm:text-xl font-semibold text-[#202124]"
                >
                  About &amp; Safety Limits
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="Close About and Safety Limits"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] transition-colors"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            <ul className="mt-5 space-y-3.5 text-sm text-[#3C4043] leading-relaxed">
              <li className="rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] p-4">
                <strong className="text-[#202124] block mb-1">
                  Guidance Aid — Not Emergency Dispatch
                </strong>
                FloodLine is a safety guidance aid grounded in NDMA/SDMA flood guidelines, not a replacement for official emergency services. Always call <strong>112</strong> (or local disaster helpline 1070 / 1077) in immediate danger.
              </li>
              <li className="rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] p-4">
                <strong className="text-[#202124] block mb-1">
                  Cloud-Only Tamil Translation &amp; Full Plans
                </strong>
                Tamil translation (English | தமிழ்) and Full Family Plan generation run exclusively on the cloud path when an internet connection is available. Offline mode prioritizes fast on-device guidance and the bundled 25-item verified checklist.
              </li>
              <li className="rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] p-4">
                <strong className="text-[#202124] block mb-1">
                  Honest On-Device Privacy Scope
                </strong>
                On-device privacy applies only when inference actually runs locally in your browser via Gemini Nano or the bundled offline checklist. Open the <strong>Routing Inspector</strong> at any time to verify whether a request ran <span className="font-mono text-xs">ON_DEVICE</span>, <span className="font-mono text-xs">CLOUD</span>, or <span className="font-mono text-xs">STATIC_FALLBACK</span>.
              </li>
            </ul>

            <div className="mt-6 flex items-center justify-end gap-3">
              <a
                href="tel:112"
                className="rounded-full bg-[#FCE8E6] hover:bg-[#FAD2CF] text-[#C5221F] px-4 py-2.5 text-sm font-medium transition-colors"
              >
                Call 112
              </a>
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white px-5 py-2.5 text-sm font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
