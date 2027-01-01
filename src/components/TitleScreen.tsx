import React from 'react';
import { UI_TEXT } from '../game/i18n';
import { Locale, SaveData } from '../game/types';
import { BookIcon, SoundIcon } from './HudIcons';
import { CityHorizonStrip, PortraitSeal, TitleSealBadge } from './InkArt';

interface TitleScreenProps {
  locale: Locale;
  muted: boolean;
  saveData: SaveData;
  totalEndings: number;
  onStart: () => void;
  onToggleLocale: () => void;
  onToggleMute: () => void;
  onOpenGallery: () => void;
}

export function TitleScreen({
  locale,
  muted,
  saveData,
  totalEndings,
  onStart,
  onToggleLocale,
  onToggleMute,
  onOpenGallery,
}: TitleScreenProps) {
  const t = UI_TEXT[locale];

  return (
    <main className="paper-surface relative flex h-full min-h-[600px] w-full flex-col justify-between overflow-hidden">
      {/* Top bamboo trim + quiet utility strip */}
      <div className="bamboo-strip-top h-2.5 w-full shrink-0" />
      <div className="flex items-center justify-between px-4 pt-3 pb-1">
        <button
          type="button"
          onClick={onOpenGallery}
          aria-label={t.unlockedEndings}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#8f7b58]/40 bg-[#f7f0e0]/80 px-3 py-1.5 text-xs font-medium text-[#3b3228] transition-colors hover:bg-[#efe2c4] focus-visible:outline-2 focus-visible:outline-[#a82b20] whitespace-nowrap shrink-0 cursor-pointer"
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
            className="min-h-[40px] min-w-[42px] rounded-md border border-[#8f7b58]/40 bg-[#f7f0e0]/80 px-2.5 py-1.5 text-xs font-semibold text-[#3b3228] transition-colors hover:bg-[#efe2c4] focus-visible:outline-2 focus-visible:outline-[#a82b20] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.langSwitch}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? t.soundOff : t.soundOn}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#8f7b58]/40 bg-[#f7f0e0]/80 text-[#3b3228] transition-colors hover:bg-[#efe2c4] focus-visible:outline-2 focus-visible:outline-[#a82b20] shrink-0 cursor-pointer"
          >
            <SoundIcon muted={muted} className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center hero composition: emblem + title + instant hook card preview */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-4 text-center">
        <div className="mb-3 flex items-center justify-center gap-3.5">
          <TitleSealBadge />
          <div className="text-left">
            <h1 className="font-display text-4xl font-bold tracking-wider text-[#1e1a16] leading-tight sm:text-[42px]">
              {t.gameTitle}
            </h1>
            <p className="mt-1 text-xs font-medium tracking-widest text-[#766855] tabular-nums">
              {t.gameSubtitle}
            </p>
          </div>
        </div>

        {/* Interactive-style hook preview inviting the player immediately */}
        <div className="memorial-card mt-5 flex w-full max-w-[330px] flex-col items-center rounded-xl px-5 py-4 text-center">
          <div className="mb-2.5 scale-90">
            <PortraitSeal portrait="cao_envoy" accentColor="#a82b20" />
          </div>
          <p className="font-display text-lg font-bold leading-snug text-[#1e1a16]" style={{ textWrap: 'balance' }}>
            {t.hookLine}
          </p>
          <div className="mt-2.5 flex items-center justify-center gap-4 text-xs text-[#766855] tabular-nums">
            <span>
              {t.bestRecord} {saveData.bestTurns} {t.seasonUnit}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {saveData.unlockedEndings.length}/{totalEndings} {t.unlockedEndings}
            </span>
          </div>
        </div>

        {/* Single primary CTA */}
        <button
          type="button"
          data-start="true"
          onClick={onStart}
          className="font-display mt-6 min-h-[50px] w-full max-w-[260px] rounded-lg border-2 border-[#7f1e15] bg-[#a82b20] px-8 py-3 text-xl font-bold tracking-widest text-[#f7f0e0] shadow-[0_6px_18px_rgba(127,30,21,0.34)] transition-transform duration-150 hover:bg-[#94241b] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e1a16] whitespace-nowrap cursor-pointer"
        >
          {t.startGame}
        </button>

        <p className="mt-3 text-xs text-[#6f614f]">{t.continueHint}</p>
      </div>

      {/* Bottom ink city silhouette */}
      <div className="shrink-0">
        <CityHorizonStrip isCrisis={false} />
        <div className="bamboo-strip-top h-2 w-full" />
      </div>
    </main>
  );
}
