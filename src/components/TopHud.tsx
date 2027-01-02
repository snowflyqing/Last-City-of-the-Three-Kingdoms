import React from 'react';
import { KINGDOM_DEFS } from '../game/catalog';
import { computeGarrisonPool, getArmyGrainUpkeep, getDangerLevel, getEffectiveUpkeepType } from '../game/engine';
import { FACTION_LABELS, MOOD_LABELS, STAT_LABELS, UI_TEXT, formatTurnDate } from '../game/i18n';
import { ArmyType, EventCard, FactionKey, FactionMood, Locale, StatKey, Stats } from '../game/types';
import { BookIcon, PauseIcon, RefreshIcon, SoundIcon, StatIcon } from './HudIcons';

export interface FloatingDelta {
  key: number;
  deltas: Partial<Record<StatKey, number>>;
}

interface TopHudProps {
  locale: Locale;
  kingdom: FactionKey;
  turn: number;
  maxTurns: number;
  stats: Stats;
  armyType?: ArmyType;
  cavalryUsedThisTurn?: boolean;
  barracksCount?: number;
  factions: FactionMood;
  upcomingCards: EventCard[];
  previewSide: 'left' | 'right' | 'third' | null;
  currentCard: EventCard;
  floatingDelta: FloatingDelta | null;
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
  kingdom,
  turn,
  maxTurns,
  stats,
  armyType = 'infantry',
  cavalryUsedThisTurn = false,
  barracksCount = 0,
  factions,
  upcomingCards,
  previewSide,
  currentCard,
  floatingDelta,
  muted,
  onToggleLocale,
  onToggleMute,
  onOpenGallery,
  onPause,
  onRestart,
}: TopHudProps) {
  const t = UI_TEXT[locale];
  const progressPct = Math.min(100, Math.round((turn / maxTurns) * 100));
  const effectiveUpkeepType = getEffectiveUpkeepType(armyType, cavalryUsedThisTurn);
  const armyUpkeep = getArmyGrainUpkeep(stats.army, effectiveUpkeepType);
  const baseTokens = computeGarrisonPool(stats.army, barracksCount);
  const previewChoice =
    previewSide === 'left'
      ? currentCard.left
      : previewSide === 'right'
        ? currentCard.right
        : previewSide === 'third'
          ? currentCard.third ?? null
          : null;

  return (
    <header className="shrink-0 select-none">
      {/* Top bamboo trim */}
      <div className="bamboo-strip-top h-1.5 w-full [@media(min-height:740px)]:h-2" />

      {/* Utility bar + date */}
      <div className="flex items-center justify-between gap-2 px-3 pt-1.5 pb-1 sm:px-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className="font-display inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-[11px] font-bold text-[#f7f0e0]"
              style={{ backgroundColor: KINGDOM_DEFS[kingdom].color }}
              title={KINGDOM_DEFS[kingdom].name[locale]}
              data-testid="hud-kingdom-crest"
            >
              {KINGDOM_DEFS[kingdom].seal.zh}
            </span>
            <span className="font-display text-[15px] font-bold text-[#1e1a16] whitespace-nowrap sm:text-base">
              {formatTurnDate(turn, locale)}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <div className="h-1 w-24 overflow-hidden rounded-full bg-[#cfc09f]/70 sm:w-28">
              <div
                className="h-full rounded-full bg-[#a82b20] transition-transform duration-300 ease-out origin-left"
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>
            <span className="text-[10.5px] font-medium text-[#766855] tabular-nums whitespace-nowrap">
              {t.seasonProgress}
              {turn} {t.ofTotal}
            </span>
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

      {/* Four core balance stats with preview dots + floating delta juice */}
      <div
        className="mx-3 grid grid-cols-4 gap-1.5 rounded-lg border border-[#8f7b58]/35 bg-[#f5ecd7]/70 px-2 py-1.5 sm:mx-3.5 [@media(min-height:740px)]:gap-2 [@media(min-height:740px)]:px-2.5 [@media(min-height:740px)]:py-2"
        title={t.dangerZeroTitle}
      >
        {STAT_ORDER.map((key) => {
          const val = stats[key];
          const danger = getDangerLevel(val);
          const isCritical = danger === 'critical_low' || danger === 'critical_high';
          const isWarn = danger === 'warn_low' || danger === 'warn_high';
          const delta = previewChoice?.effect.stats[key] ?? 0;
          const dotSize = Math.abs(delta) >= 10 ? 'h-2.5 w-2.5' : 'h-1.5 w-1.5';
          const popped = floatingDelta?.deltas[key] ?? 0;

          return (
            <div key={key} className="relative flex flex-col items-center gap-0.5" data-testid={`stat-${key}`}>
              {/* Floating delta badge */}
              {popped !== 0 && floatingDelta && (
                <span
                  key={`${floatingDelta.key}-${key}`}
                  className={`animate-float-delta pointer-events-none absolute -top-2.5 z-20 text-xs font-extrabold tabular-nums ${
                    popped > 0 ? 'text-[#245943]' : 'text-[#a82b20]'
                  }`}
                >
                  {popped > 0 ? `+${popped}` : popped}
                </span>
              )}

              {/* Preview hint dot (no exact numeric leak!) */}
              <div className="flex h-1.5 items-center justify-center [@media(min-height:740px)]:h-2.5">
                {delta !== 0 ? (
                  <span
                    className={`${dotSize} rounded-full transition-transform duration-150 ${
                      delta > 0 ? 'bg-[#35594f]' : 'bg-[#a82b20]'
                    }`}
                  />
                ) : (
                  <span className="h-1 w-1 rounded-full bg-transparent" />
                )}
              </div>

              <div
                className={`relative flex h-7 w-7 [@media(min-height:740px)]:h-9 [@media(min-height:740px)]:w-9 items-center justify-center rounded-md border ${
                  isCritical
                    ? 'border-[#a82b20] bg-[#a82b20]/10 text-[#a82b20]'
                    : isWarn
                      ? 'border-[#8f6b32] bg-[#f7f0e0] text-[#7c5619]'
                      : 'border-[#8f7b58]/40 bg-[#f7f0e0]/90 text-[#2c251e]'
                } transition-colors overflow-hidden`}
              >
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 transition-transform duration-300 ease-out origin-bottom"
                  style={{
                    height: '100%',
                    transform: `scaleY(${val / 100})`,
                    backgroundColor: isCritical
                      ? 'rgba(168, 43, 32, 0.24)'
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
              <span
                className={`mt-0.5 text-[9.5px] leading-none tabular-nums whitespace-nowrap ${
                  key === 'grain'
                    ? 'font-medium text-[#993326]'
                    : key === 'army'
                      ? 'font-medium text-[#344a63]'
                      : 'text-transparent select-none'
                }`}
                aria-hidden={key !== 'grain' && key !== 'army'}
                data-testid={key === 'grain' ? 'hud-grain-upkeep' : key === 'army' ? 'hud-army-tokens' : undefined}
              >
                {key === 'grain'
                  ? locale === 'zh'
                    ? effectiveUpkeepType === 'cavalry'
                      ? `耗粮-${armyUpkeep}·骑`
                      : `耗粮-${armyUpkeep}/季`
                    : effectiveUpkeepType === 'cavalry'
                      ? `-${armyUpkeep}G·C`
                      : `-${armyUpkeep}G/t`
                  : key === 'army'
                    ? locale === 'zh'
                      ? `兵符 ${baseTokens}/季`
                      : `${baseTokens} tok/t`
                    : '·'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Wei / Shu / Wu faction attitude strip */}
      <div className="mt-1 flex items-center justify-center gap-3.5 px-4 text-[11px] text-[#5e5243]">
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
                {fk === kingdom ? `·${t.homeTag}` : ''}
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

      {/* Unboxed 2-season Intel Forecast strip so players can plan ahead */}
      {upcomingCards.length > 0 && (
        <div
          className="mt-1 hidden items-center justify-center gap-2 px-4 text-[10.5px] text-[#6b5c49] [@media(min-height:780px)]:flex"
          data-testid="forecast-strip"
        >
          <span className="font-semibold text-[#8a3a26] shrink-0">{t.forecastLabel}:</span>
          {upcomingCards.slice(0, 2).map((card, i) => (
            <React.Fragment key={`${card.id}-${i}`}>
              {i > 0 && <span aria-hidden="true">·</span>}
              <span className="truncate max-w-[140px]">
                {i === 0 ? t.nextSeason : t.inTwoSeasons} {card.speaker[locale]}
                {card.tag === 'crisis' ? '!' : ''}
              </span>
            </React.Fragment>
          ))}
        </div>
      )}
    </header>
  );
}

