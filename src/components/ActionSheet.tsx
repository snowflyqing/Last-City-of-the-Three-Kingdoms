import React from 'react';
import { UI_TEXT } from '../game/i18n';
import { DiplomacyActionId, Locale, Stats } from '../game/types';

interface DiplomacyModalProps {
  locale: Locale;
  stats: Stats;
  cooldownTurns?: number;
  onSelect: (action: DiplomacyActionId) => void;
  onClose: () => void;
}

export function DiplomacyModal({
  locale,
  stats,
  cooldownTurns = 3,
  onSelect,
  onClose,
}: DiplomacyModalProps) {
  const t = UI_TEXT[locale];
  const subtitle =
    locale === 'zh'
      ? `打破被动局面，每 ${cooldownTurns} 季可出使一次`
      : `Act proactively once every ${cooldownTurns} seasons`;

  const options: {
    id: DiplomacyActionId;
    title: string;
    desc: string;
    warning?: string;
  }[] = [
    {
      id: 'gift',
      title: t.diplomacyGiftTitle,
      desc: t.diplomacyGiftDesc,
      warning: stats.grain <= 10 ? (locale === 'zh' ? '粮草偏低' : 'Grain low') : undefined,
    },
    {
      id: 'market',
      title: t.diplomacyMarketTitle,
      desc: t.diplomacyMarketDesc,
      warning: stats.army <= 10 ? (locale === 'zh' ? '兵力偏低' : 'Army low') : undefined,
    },
    {
      id: 'rumor',
      title: t.diplomacyRumorTitle,
      desc: t.diplomacyRumorDesc,
      warning: stats.fame <= 10 ? (locale === 'zh' ? '名望偏低' : 'Fame low') : undefined,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181410]/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.diplomacyTitle}
    >
      <div className="paper-surface flex w-full max-w-[390px] flex-col rounded-xl border border-[#8f7b58]/55 shadow-2xl overflow-hidden">
        <div className="bamboo-strip-top h-2 w-full" />
        <div className="flex items-center justify-between border-b border-[#8f7b58]/28 px-5 py-3.5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1e1a16]">{t.diplomacyTitle}</h2>
            <p className="text-[11px] text-[#766855]">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] rounded border border-[#8f7b58]/40 bg-[#f7f0e0] px-3 text-xs font-semibold text-[#2c251e] hover:bg-[#eadcb9] cursor-pointer whitespace-nowrap"
          >
            {t.close}
          </button>
        </div>

        <div className="space-y-2.5 p-4">
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(opt.id)}
              className="flex w-full flex-col items-start rounded-lg border border-[#8f7b58]/45 bg-[#f7f0e0]/95 px-4 py-3 text-left transition-colors hover:border-[#a82b20] hover:bg-[#fffaf0] cursor-pointer"
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-display text-base font-bold text-[#1e1a16]">
                  {opt.title}
                </span>
                {opt.warning && (
                  <span className="text-[11px] font-semibold text-[#a82b20]">{opt.warning}</span>
                )}
              </div>
              <span className="mt-1 text-xs leading-relaxed text-[#5e5243]">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
