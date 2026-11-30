import React from 'react';
import {
  Backpack,
  Cloud,
  CloudOff,
  Loader2,
  PhoneCall,
  ShieldCheck,
  Waves,
} from 'lucide-react';
import type { FullFamilyPlan, TelemetryEntry } from '../lib/ai';

interface FullPlanResultProps {
  plan: FullFamilyPlan;
  tamilPlan: FullFamilyPlan | null;
  language: 'en' | 'ta';
  isTranslating: boolean;
  translationError: string | null;
  isOnline: boolean;
  telemetry: TelemetryEntry;
  isPreviewTemplate: boolean;
  onSelectLanguage: (lang: 'en' | 'ta') => void;
}

export const FullPlanResult: React.FC<FullPlanResultProps> = ({
  plan,
  tamilPlan,
  language,
  isTranslating,
  translationError,
  isOnline,
  telemetry,
  isPreviewTemplate,
  onSelectLanguage,
}) => {
  const activePlan = language === 'ta' && tamilPlan ? tamilPlan : plan;
  const isTamil = language === 'ta' && Boolean(tamilPlan);

  const cards = [
    {
      key: 'pack',
      title: isTamil ? 'எடுத்துச் செல்ல வேண்டியவை (அவசரப் பை)' : 'What to Pack (Go-Bag)',
      items: activePlan.pack,
      icon: Backpack,
      iconTone: 'bg-[#E8F0FE] text-[#1967D2]',
    },
    {
      key: 'contacts',
      title: isTamil ? 'தொடர்பு கொள்ள வேண்டியவர்கள்' : 'Who to Contact',
      items: activePlan.contacts,
      icon: PhoneCall,
      iconTone: 'bg-[#FCE8E6] text-[#C5221F]',
    },
    {
      key: 'during',
      title: isTamil ? 'வெள்ளத்தின்போது செய்ய வேண்டியவை' : 'During the Flood',
      items: activePlan.during,
      icon: Waves,
      iconTone: 'bg-[#FEF7E0] text-[#B06000]',
    },
    {
      key: 'after',
      title: isTamil ? 'நீர் வடிந்த பிறகு' : 'After the Water Recedes',
      items: activePlan.after,
      icon: ShieldCheck,
      iconTone: 'bg-[#E6F4EA] text-[#137333]',
    },
  ];

  const tamilDisabled = !isOnline && !tamilPlan;

  return (
    <section
      aria-labelledby="full-plan-heading"
      className="max-w-5xl mx-auto w-full space-y-5"
    >
      {/* Plan Header & Language Toggle Bar */}
      <div className="bg-white border border-[#DADCE0] rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F0FE] text-[#1967D2] px-3 py-1 text-xs font-medium whitespace-nowrap">
              <Cloud className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Cloud • {telemetry.source}</span>
            </span>
            <span className="text-xs text-[#5F6368] tabular-nums">{telemetry.latencyMs}ms</span>
            {isPreviewTemplate && (
              <>
                <span aria-hidden="true" className="text-xs text-[#DADCE0]">
                  ·
                </span>
                <span className="text-xs text-[#5F6368]">
                  Curated preview (add Firebase keys for live Gemini cloud)
                </span>
              </>
            )}
          </div>
          <h2
            id="full-plan-heading"
            className="mt-2.5 font-display text-xl sm:text-2xl font-semibold text-[#202124]"
          >
            {isTamil ? 'முழு குடும்ப வெள்ளப் பாதுகாப்புத் திட்டம்' : 'Full Family Flood Plan'}
          </h2>
        </div>

        {/* English | தமிழ் Segmented Pill Toggle */}
        <div className="flex flex-col items-start md:items-end gap-1.5 shrink-0">
          <div
            role="group"
            aria-label="Plan language"
            className="inline-flex items-center rounded-full bg-[#F1F3F4] p-1 border border-[#DADCE0]"
          >
            <button
              type="button"
              onClick={() => onSelectLanguage('en')}
              aria-pressed={language === 'en'}
              className={`rounded-full px-4 py-1.5 min-h-[36px] text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                language === 'en'
                  ? 'bg-white text-[#202124] shadow-[0_1px_2px_rgba(60,64,67,0.12)]'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onSelectLanguage('ta')}
              disabled={tamilDisabled || isTranslating}
              aria-pressed={language === 'ta'}
              title={
                tamilDisabled
                  ? 'Tamil translation runs in the cloud (requires internet)'
                  : 'Translate this family plan into Tamil'
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 min-h-[36px] text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                language === 'ta'
                  ? 'bg-white text-[#1967D2] shadow-[0_1px_2px_rgba(60,64,67,0.12)]'
                  : tamilDisabled
                    ? 'text-[#9AA0A6] cursor-not-allowed'
                    : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              {isTranslating && (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" strokeWidth={2} aria-hidden="true" />
              )}
              <span>தமிழ்</span>
            </button>
          </div>

          {!isOnline && (
            <p className="inline-flex items-center gap-1 text-xs text-[#B06000]">
              <CloudOff className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>
                {tamilPlan
                  ? 'Offline — showing cached Tamil translation'
                  : 'Tamil translation requires internet (Cloud only)'}
              </span>
            </p>
          )}
          {translationError && (
            <p role="alert" className="text-xs text-[#C5221F]">
              {translationError}
            </p>
          )}
        </div>
      </div>

      {/* 2x2 Material 3 Plan Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.key}
              className="bg-white border border-[#DADCE0] rounded-2xl p-5 sm:p-6 transition-shadow hover:shadow-[0_1px_2px_rgba(60,64,67,0.1)]"
            >
              <div className="flex items-center gap-3 mb-4">
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${card.iconTone}`}
                  aria-hidden="true"
                >
                  <Icon className="w-5 h-5" strokeWidth={1.75} />
                </span>
                <h3 className="font-display text-base sm:text-lg font-semibold text-[#202124]">
                  {card.title}
                </h3>
              </div>

              <ul className="space-y-3">
                {card.items.map((point, index) => (
                  <li
                    key={`${card.key}-${index}`}
                    className="flex items-start gap-2.5 text-sm sm:text-[15px] text-[#3C4043] leading-relaxed"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#1A73E8] mt-2 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
};
