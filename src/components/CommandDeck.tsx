import React from 'react';
import { STRATAGEM_DEFS } from '../game/catalog';
import { MARCH_UNLOCK_TURN } from '../game/engine';
import { ApActionId, ArmyType, Locale, StratagemId } from '../game/types';
import { StratagemIcon } from './HudIcons';

interface CommandDeckProps {
  locale: Locale;
  turn?: number;
  ap: number;
  maxAp: number;
  edictResolved: boolean;
  scouted: boolean;
  armyType: ArmyType;
  cavalryUsedThisTurn?: boolean;
  diplomacyCooldown?: number;
  marchCooldown?: number;
  stratagems: StratagemId[];
  canAttackAny: boolean;
  onApAction: (action: ApActionId) => void;
  onOpenDiplomacy: () => void;
  onToggleArmyType: (next: ArmyType) => void;
  onOpenEdict: () => void;
  onFocusAttack: () => void;
  onUseStratagem: (index: number) => void;
  onEndSeason: () => void;
}

function CommandIcon({
  id,
  className = 'h-4 w-4',
}: {
  id: 'farm' | 'drill' | 'scout' | 'envoy' | 'march' | 'edict';
  className?: string;
}) {
  switch (id) {
    case 'farm':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 20V7M12 11c-2.2 0-4-1.8-4-4 2.2 0 4 1.8 4 4zm0 0c2.2 0 4-1.8 4-4-2.2 0-4 1.8-4 4zm0 4.5c-2.4 0-4.4-1.9-4.4-4.2 2.4 0 4.4 1.9 4.4 4.2zm0 0c2.4 0 4.4-1.9 4.4-4.2-2.4 0-4.4 1.9-4.4 4.2z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'drill':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3.5l7 3v5c0 4.2-2.9 7.8-7 9-4.1-1.2-7-4.8-7-9v-5l7-3z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M12 8.5v7M9.5 11.5L12 9l2.5 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'scout':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'envoy':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="6" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M5 7.5l7 5 7-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'march':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M5 19l11-11M14 5l5 5-2 2-5-5 2-2zM7 14l3 3M5 19l2-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 19l-5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'edict':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="5.5" y="4" width="13" height="16" rx="2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M9 8.5h6M9 12h6M9 15.5h3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
  }
}

export function CommandDeck({
  locale,
  turn = 1,
  ap,
  maxAp,
  edictResolved,
  scouted,
  armyType,
  cavalryUsedThisTurn = false,
  diplomacyCooldown = 0,
  marchCooldown = 0,
  stratagems,
  canAttackAny,
  onApAction,
  onOpenDiplomacy,
  onToggleArmyType,
  onOpenEdict,
  onFocusAttack,
  onUseStratagem,
  onEndSeason,
}: CommandDeckProps) {
  const readyToEnd = ap === 0 || edictResolved;
  const marchLockedEarly = turn < MARCH_UNLOCK_TURN;
  const marchOnCooldown = marchCooldown > 0;

  const actions: {
    id: 'farm' | 'drill' | 'scout' | 'envoy' | 'march';
    label: string;
    sub: string;
    disabled: boolean;
    tone: 'default' | 'accent' | 'combat';
    onClick: () => void;
    testId: string;
  }[] = [
    {
      id: 'farm',
      label: locale === 'zh' ? '屯田' : 'Farm',
      sub: locale === 'zh' ? '+粮民' : '+G/P',
      disabled: ap <= 0,
      tone: 'default',
      onClick: () => onApAction('farm'),
      testId: 'ap-farm',
    },
    {
      id: 'drill',
      label: locale === 'zh' ? '征兵' : 'Draft',
      sub: locale === 'zh' ? '-民+兵' : '-P+A',
      disabled: ap <= 0,
      tone: 'default',
      onClick: () => onApAction('drill'),
      testId: 'ap-drill',
    },
    {
      id: 'scout',
      label: scouted ? (locale === 'zh' ? '已探' : 'Done') : locale === 'zh' ? '探敌' : 'Scout',
      sub: scouted ? (locale === 'zh' ? '明阵' : 'Open') : locale === 'zh' ? '显敌' : 'Info',
      disabled: ap <= 0 || scouted,
      tone: !scouted && ap > 0 ? 'accent' : 'default',
      onClick: () => onApAction('scout'),
      testId: 'ap-scout',
    },
    {
      id: 'envoy',
      label: locale === 'zh' ? '遣使' : 'Envoy',
      sub:
        diplomacyCooldown > 0
          ? locale === 'zh'
            ? `冷${diplomacyCooldown}季`
            : `CD ${diplomacyCooldown}`
          : locale === 'zh'
            ? '外交'
            : 'Diplo',
      disabled: diplomacyCooldown > 0,
      tone: diplomacyCooldown === 0 ? 'accent' : 'default',
      onClick: onOpenDiplomacy,
      testId: 'ap-envoy',
    },
    {
      id: 'march',
      label: locale === 'zh' ? '夺城' : 'March',
      sub: marchLockedEarly
        ? locale === 'zh'
          ? `${MARCH_UNLOCK_TURN}季开`
          : `S${MARCH_UNLOCK_TURN}+`
        : marchOnCooldown
          ? locale === 'zh'
            ? `休${marchCooldown}季`
            : `CD ${marchCooldown}`
          : locale === 'zh'
            ? '交锋'
            : 'Duel',
      disabled: ap <= 0 || !canAttackAny || marchLockedEarly || marchOnCooldown,
      tone: 'combat',
      onClick: onFocusAttack,
      testId: 'ap-march',
    },
  ];

  return (
    <section
      className="shrink-0 border-t border-[#8f7b58]/35 bg-[#ece0c4]/94 px-3 pt-1.5 pb-1.5 [@media(min-height:740px)]:pt-2 [@media(min-height:740px)]:pb-2"
      aria-label={locale === 'zh' ? '执政令台' : 'Command Dock'}
    >
      {/* Row 1: Bamboo Tallies (AP) + Held Stratagems */}
      <div className="mb-1.5 flex items-center justify-between gap-2 [@media(min-height:740px)]:mb-2">
        <div className="flex items-center gap-1.5" data-testid="ap-tallies">
          <span className="font-display text-xs font-bold tracking-wide text-[#3b3228]">
            {locale === 'zh' ? '令箭' : 'Tallies'}
          </span>
          <div className="flex items-center gap-1" aria-hidden="true">
            {Array.from({ length: maxAp }).map((_, i) => (
              <span
                key={i}
                className={`inline-block h-3.5 w-2 rounded-[2px] transition-all ${
                  i < ap
                    ? 'bg-[#a82b20] shadow-[0_1px_2px_rgba(127,30,21,0.45)]'
                    : 'bg-[#cbbba0]'
                }`}
              />
            ))}
          </div>
          <span className="tabular-nums text-[11px] font-bold text-[#5a4e3f]">
            {ap}/{maxAp}
          </span>
        </div>

        <div
          className="flex shrink-0 items-center rounded border border-[#8f7b58]/40 bg-[#e2d4b7] p-0.5 text-[10.5px] font-bold"
          role="group"
          aria-label={locale === 'zh' ? '兵种编成' : 'Army Type'}
          data-testid="army-type-toggle"
          title={
            cavalryUsedThisTurn && armyType !== 'cavalry'
              ? locale === 'zh'
                ? '本季已派骑兵出征，结算仍按骑兵×2计粮'
                : 'Cavalry marched this season — 2x grain upkeep locked'
              : locale === 'zh'
                ? '骑兵：耗粮×2，主动攻城伤+25%且士气+10（出征后本季按骑计粮）'
                : 'Cavalry: 2x grain upkeep, +25% offense dmg & +10 morale'
          }
        >
          <button
            type="button"
            data-testid="army-type-infantry"
            onClick={() => onToggleArmyType('infantry')}
            aria-pressed={armyType === 'infantry'}
            className={`h-5 rounded-[3px] px-1.5 leading-none transition-colors cursor-pointer whitespace-nowrap ${
              armyType === 'infantry'
                ? cavalryUsedThisTurn
                  ? 'bg-[#f4e5c3] text-[#7c5619] shadow-xs'
                  : 'bg-[#f7f0e0] text-[#1e1a16] shadow-xs'
                : 'text-[#6a5b48] hover:text-[#1e1a16]'
            }`}
          >
            {locale === 'zh' ? (cavalryUsedThisTurn && armyType === 'infantry' ? '步·锁' : '步') : cavalryUsedThisTurn && armyType === 'infantry' ? 'Inf*' : 'Inf'}
          </button>
          <button
            type="button"
            data-testid="army-type-cavalry"
            onClick={() => onToggleArmyType('cavalry')}
            aria-pressed={armyType === 'cavalry'}
            className={`h-5 rounded-[3px] px-1.5 leading-none transition-colors cursor-pointer whitespace-nowrap ${
              armyType === 'cavalry'
                ? 'bg-[#8a3a26] text-[#f7f0e0] shadow-xs'
                : 'text-[#6a5b48] hover:text-[#1e1a16]'
            }`}
          >
            {locale === 'zh' ? '骑×2' : 'Cav×2'}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {stratagems.slice(0, 2).map((id, idx) => (
            <button
              key={`${id}-${idx}`}
              type="button"
              onClick={() => onUseStratagem(idx)}
              title={STRATAGEM_DEFS[id].effect[locale]}
              className="inline-flex h-6 items-center gap-1 rounded border border-[#2f5a44]/50 bg-[#e5efe6] px-1.5 text-[10.5px] font-semibold text-[#214237] transition-colors hover:bg-[#d6e7d8] cursor-pointer whitespace-nowrap"
            >
              <StratagemIcon className="h-3 w-3 text-[#2f5a44]" />
              <span>{STRATAGEM_DEFS[id].shortName[locale]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Row 2: Single-Row 5-Icon AP Action Bar */}
      <div className="grid grid-cols-5 gap-1.5">
        {actions.map((act) => {
          const baseCls = act.disabled
            ? 'border-[#8f7b58]/20 bg-[#e2d6bc]/60 text-[#968773] cursor-not-allowed'
            : act.tone === 'combat'
              ? 'border-[#344a63]/75 bg-[#e8eff5] text-[#1c2f44] hover:bg-[#dce7f1] active:scale-[0.97] cursor-pointer'
              : act.tone === 'accent'
                ? 'border-[#8f6b32]/65 bg-[#faf1dc] text-[#593c10] hover:bg-[#f5e7c4] active:scale-[0.97] cursor-pointer'
                : 'border-[#8f7b58]/42 bg-[#f8f2e4] text-[#241d17] hover:bg-[#fffbf2] active:scale-[0.97] cursor-pointer';

          return (
            <button
              key={act.id}
              type="button"
              disabled={act.disabled}
              data-testid={act.testId}
              onClick={act.onClick}
              className={`flex min-h-[44px] [@media(min-height:740px)]:min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-lg border px-1 py-1 [@media(min-height:740px)]:py-1.5 transition-all whitespace-nowrap ${baseCls}`}
            >
              <CommandIcon
                id={act.id}
                className={`h-4 w-4 ${
                  act.disabled
                    ? 'opacity-50'
                    : act.tone === 'combat'
                      ? 'text-[#344a63]'
                      : act.tone === 'accent'
                        ? 'text-[#8f6b32]'
                        : 'text-[#5b4d3c]'
                }`}
              />
              <span className="font-display text-[12.5px] font-bold leading-none">
                {act.label}
              </span>
              <span className="text-[9.5px] opacity-75 leading-none">{act.sub}</span>
            </button>
          );
        })}
      </div>

      {/* Row 3: Unified Turn Footer — Free Edict (left) + End Season (right) */}
      <div className="mt-1.5 flex items-center gap-2 [@media(min-height:740px)]:mt-2">
        <button
          type="button"
          disabled={edictResolved}
          data-testid="ap-edict"
          onClick={onOpenEdict}
          className={`font-display relative flex min-h-[38px] [@media(min-height:740px)]:min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[13.5px] font-bold transition-all whitespace-nowrap ${
            edictResolved
              ? 'border-[#8f7b58]/25 bg-[#e3d7be]/70 text-[#867661] cursor-not-allowed'
              : 'border-[#a82b20]/70 bg-[#fbf2ea] text-[#8f2118] hover:bg-[#f7e5d6] active:scale-[0.98] cursor-pointer'
          }`}
        >
          {!edictResolved && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#a82b20] shrink-0"
            />
          )}
          <CommandIcon id="edict" className="h-3.5 w-3.5 shrink-0" />
          <span>
            {edictResolved
              ? locale === 'zh'
                ? '奏折已批'
                : 'Edict Done'
              : locale === 'zh'
                ? '批阅奏折'
                : 'Edict'}
          </span>
        </button>

        <button
          type="button"
          data-testid="end-season-btn"
          onClick={onEndSeason}
          className={`font-display flex min-h-[38px] [@media(min-height:740px)]:min-h-[42px] flex-[1.35] items-center justify-center gap-1.5 rounded-lg border-2 px-3 text-[14.5px] font-bold tracking-wider transition-all whitespace-nowrap cursor-pointer active:scale-[0.98] ${
            readyToEnd
              ? 'border-[#7f1e15] bg-[#a82b20] text-[#f7f0e0] shadow-[0_3px_10px_rgba(127,30,21,0.28)] hover:bg-[#93241a]'
              : 'border-[#7e6a4a]/65 bg-[#f7f0e0] text-[#2b231b] hover:bg-[#efe2c4]'
          }`}
        >
          <span>{locale === 'zh' ? '结算本季' : 'End Season'}</span>
          <span aria-hidden="true" className="text-xs opacity-90">
            →
          </span>
        </button>
      </div>
    </section>
  );
}
