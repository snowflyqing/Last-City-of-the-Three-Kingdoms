import React from 'react';
import { getDangerLevel } from '../game/engine';
import { FACTION_LABELS, MOOD_LABELS, STAT_LABELS, UI_TEXT, formatTurnDate } from '../game/i18n';
import { EventCard, FactionKey, FactionMood, Locale, StatKey, Stats } from '../game/types';
import { BookIcon, PauseIcon, RefreshIcon, SoundIcon, StatIcon } from './HudIcons';

interface TopHudProps {
  locale: Locale;
  turn: number;
  maxTurns: number;
  stats: Stats;
  factions: FactionMood;
  previewSide: 'left' | 'right' | null;
  currentCard: EventCard;
  muted: boolean;
  onToggleLocale: () => void;
  onToggleMute: () => void;
  onOpenGallery: () => void;
  onPause: () => void;
  onRestart: () => void;
}

const STAT_ORDER: StatKey[] = ['grain', 'people', 'army', 'fame'];
const FACTION_ORDER: FactionKey[] = ['wei', 'shu', 'wu'];

const FACTION_COLOR: Record<FactionKey, string> = {
  wei: '#344a63',
  shu: '#2f5a44',
  wu: '#8a3a26',
};

export function TopHud({
  locale,
  turn,
  maxTurns,
  stats,
  factions,
  previewSide,
  currentCard,
  muted,
  onToggleLocale,
  onToggleMute,
  onOpenGallery,
  onPause,
  onRestart,
}: TopHudProps) {
  const t = UI_TEXT[locale];
  const progressPct = Math.min(100, Math.round((turn / maxTurns) * 100));
  const previewChoice =
    previewSide === 'left'
      ? currentCard.left
      : previewSide === 'right'
        ? currentCard.right
        : null;

  return (
    <header className="shrink-0 select-none">
      {/* Top bamboo trim */}
      <div className="bamboo-strip-top h-2 w-full" />

      {/* Utility bar + date */}
      <div className="flex items-center justify-between gap-2 px-3.5 pt-2.5 pb-1.5">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-base font-bold text-[#1e1a16] whitespace-nowrap">
              {formatTurnDate(turn, locale)}
            </span>
            <span className="text-[11px] font-medium text-[#766855] tabular-nums whitespace-nowrap">
              {t.seasonProgress}
              {turn} {t.ofTotal}
            </span>
          </div>
          {/* Thin ink progress bar */}
          <div className="mt-1 h-1 w-32 overflow-hidden rounded-full bg-[#cfc09f]/70">
            <div
              className="h-full rounded-full bg-[#a82b20] transition-transform duration-300 ease-out origin-left"
              style={{ transform: `scaleX(${progressPct / 100})` }}
            />
          </div>
        </div>

        {/* Compact square utility buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleLocale();
            }}
            aria-label={locale === 'zh' ? 'Switch to English' : '切换为中文'}
            className="flex h-8 min-w-[34px] items-center justify-center rounded border border-[#8f7b58]/35 bg-[#f7f0e0]/85 px-1.5 text-[11px] font-bold text-[#3b3228] transition-colors hover:bg-[#eadcb9] cursor-pointer whitespace-nowrap"
          >
            {t.langSwitch}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenGallery();
            }}
            aria-label={t.unlockedEndings}
            className="flex h-8 w-8 items-center justify-center rounded border border-[#8f7b58]/35 bg-[#f7f0e0]/85 text-[#3b3228] transition-colors hover:bg-[#eadcb9] cursor-pointer"
          >
            <BookIcon className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? t.soundOff : t.soundOn}
            className="flex h-8 w-8 items-center justify-center rounded border border-[#8f7b58]/35 bg-[#f7f0e0]/85 text-[#3b3228] transition-colors hover:bg-[#eadcb9] cursor-pointer"
          >
            <SoundIcon muted={muted} className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label={t.pause}
            className="flex h-8 w-8 items-center justify-center rounded border border-[#8f7b58]/35 bg-[#f7f0e0]/85 text-[#3b3228] transition-colors hover:bg-[#eadcb9] cursor-pointer"
          >
            <PauseIcon className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            aria-label={t.restart}
            className="flex h-8 w-8 items-center justify-center rounded border border-[#8f7b58]/35 bg-[#f7f0e0]/85 text-[#3b3228] transition-colors hover:bg-[#eadcb9] cursor-pointer"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Four core balance stats with preview dots */}
      <div
        className="mx-3.5 grid grid-cols-4 gap-2 rounded-lg border border-[#8f7b58]/35 bg-[#e9dcc0]/70 px-2.5 py-2"
        title={t.dangerZeroTitle}
      >
        {STAT_ORDER.map((key) => {
          const val = stats[key];
          const danger = getDangerLevel(val);
          const isCritical = danger === 'critical_low' || danger === 'critical_high';
          const isWarn = danger === 'warn_low' || danger === 'warn_high';
          const delta = previewChoice?.effect.stats[key] ?? 0;
          const dotSize = Math.abs(delta) >= 10 ? 'h-2.5 w-2.5' : 'h-1.5 w-1.5';

          return (
            <div key={key} className="flex flex-col items-center gap-1" data-testid={`stat-${key}`}>
              {/* Preview hint dot (no exact numeric leak!) */}
              <div className="flex h-3 items-center justify-center">
                {delta !== 0 ? (
                  <span
                    className={`${dotSize} rounded-full transition-transform duration-150 ${
                      delta > 0 ? 'bg-[#35594f]' : 'bg-[#a82b20]'
                    }`}
                    aria-label={delta > 0 ? 'increase' : 'decrease'}
                  />
                ) : (
                  <span className="h-1 w-1 rounded-full bg-transparent" />
                )}
              </div>

              {/* Icon + subtle meter */}
              <div
                className={`relative flex h-9 w-9 items-center justify-center rounded-md border ${
                  isCritical
                    ? 'border-[#a82b20] bg-[#a82b20]/10 text-[#a82b20]'
                    : isWarn
                      ? 'border-[#8f6b32] bg-[#f7f0e0] text-[#7c5619]'
                      : 'border-[#8f7b58]/40 bg-[#f7f0e0]/90 text-[#2c251e]'
                } transition-colors overflow-hidden`}
              >
                {/* Ink fill level from bottom */}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 transition-transform duration-300 ease-out origin-bottom"
                  style={{
                    height: '100%',
                    transform: `scaleY(${val / 100})`,
                    backgroundColor: isCritical
                      ? 'rgba(168, 43, 32, 0.22)'
                      : isWarn
                        ? 'rgba(143, 107, 50, 0.2)'
                        : 'rgba(53, 89, 79, 0.14)',
                  }}
                />
                <StatIcon stat={key} className="relative z-10 h-5 w-5" />
              </div>

              <div className="flex items-baseline gap-1 text-[11px] leading-none">
                <span className="font-medium text-[#4a3f32]">{STAT_LABELS[key][locale]}</span>
                <span
                  className={`tabular-nums font-bold ${
                    isCritical ? 'text-[#a82b20]' : 'text-[#2c251e]'
                  }`}
                >
                  {val}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle Wei / Shu / Wu faction attitude strip */}
      <div className="mt-1.5 flex items-center justify-center gap-3.5 px-4 text-[11px] text-[#5e5243]">
        {FACTION_ORDER.map((fk) => {
          const mood = factions[fk];
          const previewDelta = previewChoice?.effect.factions?.[fk] ?? 0;
          const moodText = MOOD_LABELS[mood]?.[locale] ?? MOOD_LABELS[0][locale];
          const raidLabel =
            fk === 'wei'
              ? locale === 'zh'
                ? '兵-3'
                : 'Army-3'
              : fk === 'shu'
                ? locale === 'zh'
                  ? '望-3'
                  : 'Fame-3'
                : locale === 'zh'
                  ? '粮-3'
                  : 'Grain-3';
          return (
            <div key={fk} className="flex items-center gap-1 whitespace-nowrap">
              <span
                className="font-display inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-sm px-1 text-[11px] font-bold text-[#f7f0e0]"
                style={{ backgroundColor: FACTION_COLOR[fk] }}
              >
                {FACTION_LABELS[fk][locale]}
              </span>
              <span
                className={`font-medium ${
                  mood <= -2
                    ? 'text-[#a82b20] font-bold'
                    : mood >= 2
                      ? 'text-[#2f5a44] font-bold'
                      : 'text-[#5e5243]'
                }`}
              >
                {mood <= -2 ? `${moodText}·${raidLabel}` : moodText}
              </span>
              {previewDelta !== 0 && (
                <span
                  className={`text-[10px] font-bold ${
                    previewDelta > 0 ? 'text-[#2f5a44]' : 'text-[#a82b20]'
                  }`}
                >
                  {previewDelta > 0 ? '↑' : '↓'}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </header>
  );
}
