import React from 'react';
import { ADVISOR_DEFS, ADVISOR_LIST, KINGDOM_DEFS, KINGDOM_LIST } from '../game/catalog';
import { UI_TEXT } from '../game/i18n';
import { AdvisorId, FactionKey, Locale, SaveData } from '../game/types';
import { BookIcon, SoundIcon } from './HudIcons';
import { CityHorizonStrip, PortraitSeal, TitleSealBadge } from './InkArt';

interface TitleScreenProps {
  locale: Locale;
  muted: boolean;
  saveData: SaveData;
  selectedKingdom: FactionKey;
  selectedAdvisor: AdvisorId;
  totalEndings: number;
  onSelectKingdom: (id: FactionKey) => void;
  onSelectAdvisor: (id: AdvisorId) => void;
  onStart: () => void;
  onToggleLocale: () => void;
  onToggleMute: () => void;
  onOpenGallery: () => void;
}

export function TitleScreen({
  locale,
  muted,
  saveData,
  selectedKingdom,
  selectedAdvisor,
  totalEndings,
  onSelectKingdom,
  onSelectAdvisor,
  onStart,
  onToggleLocale,
  onToggleMute,
  onOpenGallery,
}: TitleScreenProps) {
  const t = UI_TEXT[locale];
  const activeKingdom = KINGDOM_DEFS[selectedKingdom];
  const activeAdvisor = ADVISOR_DEFS[selectedAdvisor];

  return (
    <main className="paper-surface relative flex h-full min-h-[600px] w-full flex-col justify-between overflow-hidden">
      <div className="bamboo-strip-top h-2.5 w-full shrink-0" />
      <div className="flex items-center justify-between px-4 pt-2 pb-1">
        <button
          type="button"
          onClick={onOpenGallery}
          aria-label={t.unlockedEndings}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#8f7b58]/40 bg-[#f7f0e0]/80 px-3 py-1 text-xs font-medium text-[#3b3228] transition-colors hover:bg-[#efe2c4] focus-visible:outline-2 focus-visible:outline-[#a82b20] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookIcon className="h-3.5 w-3.5 text-[#a82b20]" />
          <span>{t.unlockedEndings}</span>
          <span className="tabular-nums text-[#766855]">
            {saveData.unlockedEndings.length}/{totalEndings}
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLocale}
            aria-label={locale === 'zh' ? 'Switch to English' : '切换为中文'}
            className="min-h-[36px] min-w-[40px] rounded-md border border-[#8f7b58]/40 bg-[#f7f0e0]/80 px-2.5 py-1 text-xs font-semibold text-[#3b3228] transition-colors hover:bg-[#efe2c4] focus-visible:outline-2 focus-visible:outline-[#a82b20] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.langSwitch}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? t.soundOff : t.soundOn}
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-[#8f7b58]/40 bg-[#f7f0e0]/80 text-[#3b3228] transition-colors hover:bg-[#efe2c4] focus-visible:outline-2 focus-visible:outline-[#a82b20] shrink-0 cursor-pointer"
          >
            <SoundIcon muted={muted} className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center hero composition */}
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-1 text-center">
        <div className="mb-1.5 flex items-center justify-center gap-3">
          <TitleSealBadge />
          <div className="text-left">
            <h1 className="font-display text-4xl font-bold tracking-wider text-[#1e1a16] leading-tight">
              {t.gameTitle}
            </h1>
            <p className="mt-0.5 text-xs font-medium tracking-widest text-[#766855] tabular-nums">
              {t.gameSubtitle}
            </p>
          </div>
        </div>

        {/* Compact hook card preview */}
        <div className="memorial-card mt-2.5 flex w-full max-w-[338px] flex-col items-center rounded-xl px-4 py-2.5 text-center">
          <div className="mb-1 scale-[0.82] -my-1.5">
            <PortraitSeal portrait="cao_envoy" accentColor={activeKingdom.color} />
          </div>
          <p className="font-display text-[16px] font-bold leading-snug text-[#1e1a16]" style={{ textWrap: 'balance' }}>
            {t.hookLine}
          </p>
          <div className="mt-1.5 flex items-center justify-center gap-3.5 text-[11px] text-[#766855] tabular-nums">
            <span>
              {t.bestRecord} {saveData.bestTurns} {t.seasonUnit}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {saveData.unlockedEndings.length}/{totalEndings} {t.unlockedEndings}
            </span>
          </div>
        </div>

        {/* Three Kingdoms Allegiance Selector */}
        <div className="mt-3 w-full max-w-[356px]">
          <div className="mb-1 text-[11px] font-medium tracking-wide text-[#6b5c49]">
            {t.chooseKingdom}
          </div>
          <div
            className="grid grid-cols-3 gap-1.5 rounded-lg border border-[#8f7b58]/35 bg-[#e6d7b7]/65 p-1"
            role="radiogroup"
            aria-label={t.chooseKingdom}
          >
            {KINGDOM_LIST.map((k) => {
              const active = k.id === selectedKingdom;
              return (
                <button
                  key={k.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  data-kingdom={k.id}
                  onClick={() => onSelectKingdom(k.id)}
                  className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#f7f0e0] text-[#1e1a16] shadow-sm ring-1 ring-[#8f7b58]/45'
                      : 'text-[#6a5b48] hover:text-[#1e1a16]'
                  }`}
                >
                  <span
                    className="font-display inline-flex h-4.5 w-4.5 items-center justify-center rounded-sm text-[10.5px] font-bold text-[#f7f0e0] shrink-0"
                    style={{ backgroundColor: k.color }}
                  >
                    {k.seal.zh}
                  </span>
                  <span className="truncate">{k.name[locale]}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-1 text-[11px] font-medium" style={{ color: activeKingdom.color }}>
            {activeKingdom.perk[locale]}
          </p>
        </div>

        {/* Starting Advisor Build Selector */}
        <div className="mt-4 w-full max-w-[356px]">
          <div className="mb-1 text-[11px] font-medium tracking-wide text-[#6b5c49]">
            {t.chooseAdvisor}
          </div>
          <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-[#8f7b58]/35 bg-[#e6d7b7]/65 p-1">
            {ADVISOR_LIST.map((adv) => {
              const active = adv.id === selectedAdvisor;
              return (
                <button
                  key={adv.id}
                  type="button"
                  onClick={() => onSelectAdvisor(adv.id)}
                  className={`flex min-h-[36px] items-center justify-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#f7f0e0] text-[#1e1a16] shadow-sm ring-1 ring-[#8f7b58]/40'
                      : 'text-[#6a5b48] hover:text-[#1e1a16]'
                  }`}
                >
                  <span
                    className="font-display inline-flex h-4 w-4 items-center justify-center rounded-sm text-[10px] font-bold text-[#f7f0e0] shrink-0"
                    style={{ backgroundColor: adv.accent }}
                  >
                    {adv.seal[locale].slice(0, 1)}
                  </span>
                  <span className="truncate">{adv.name[locale]}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-1 text-[11px] font-medium text-[#53483b]">
            {activeAdvisor.perk[locale]}
          </p>
        </div>

        {/* Single primary CTA */}
        <button
          type="button"
          data-start="true"
          onClick={onStart}
          className="font-display mt-3.5 min-h-[46px] w-full max-w-[260px] rounded-lg border-2 border-[#7f1e15] bg-[#a82b20] px-8 py-2 text-xl font-bold tracking-widest text-[#f7f0e0] shadow-[0_6px_18px_rgba(127,30,21,0.34)] transition-transform duration-150 hover:bg-[#94241b] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e1a16] whitespace-nowrap cursor-pointer"
        >
          {t.startGame}
        </button>

        <p className="mt-2 text-[11px] text-[#6f614f]">{t.continueHint}</p>
      </div>

      <div className="shrink-0">
        <CityHorizonStrip isCrisis={false} season="spring" bannerColor={activeKingdom.color} />
        <div className="bamboo-strip-top h-2 w-full" />
      </div>
    </main>
  );
}

