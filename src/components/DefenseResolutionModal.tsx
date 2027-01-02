import React from 'react';
import { KINGDOM_DEFS } from '../game/catalog';
import { formatTurnDate } from '../game/i18n';
import { getUnitLabel } from '../game/map';
import { Locale, SeasonResolution } from '../game/types';

interface DefenseResolutionModalProps {
  locale: Locale;
  resolution: SeasonResolution;
  isGameOver: boolean;
  onContinue: () => void;
}

export function DefenseResolutionModal({
  locale,
  resolution,
  isGameOver,
  onContinue,
}: DefenseResolutionModalProps) {
  const hasAttacks = resolution.heldLanes + resolution.breachedLanes > 0;
  const breached = resolution.breachedLanes > 0;
  const sealChar = breached ? (locale === 'zh' ? '破' : '!') : hasAttacks ? (locale === 'zh' ? '守' : 'H') : locale === 'zh' ? '安' : '✓';
  const sealBg = breached ? 'bg-[#a82b20]' : hasAttacks ? 'bg-[#2f5a44]' : 'bg-[#5c5142]';
  const titleText = breached
    ? locale === 'zh'
      ? `城防告急 · 破城 ${resolution.breachedLanes} 处`
      : `Walls Breached (${resolution.breachedLanes})`
    : hasAttacks
      ? locale === 'zh'
        ? `守城捷报 · 全线固守`
        : `Defense Held · All Gates Safe`
      : locale === 'zh'
        ? '本季安宁 · 整饬内政'
        : 'Quiet Season · Supply Settled';

  const netGrain =
    resolution.incomeGrain -
    resolution.armyUpkeep +
    resolution.winterDrain -
    (resolution.breachedGrainLoss ?? 0);
  const defLoss = resolution.defenseArmyLoss ?? 0;
  const enemyLoss = resolution.enemyGarrisonLost ?? 0;
  const isCavalry = resolution.armyType === 'cavalry';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181410]/80 p-3"
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'zh' ? '守城战报结算' : 'Defense Battle Settlement'}
      data-testid="defense-resolution-modal"
    >
      <div className="paper-surface flex w-full max-w-[400px] flex-col overflow-hidden rounded-xl border-2 border-[#8f7b58]/60 shadow-2xl">
        <div className="bamboo-strip-top h-2 w-full" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#8f7b58]/30 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <div
              className={`font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-lg font-bold text-[#f7f0e0] shadow-sm ${sealBg}`}
            >
              {sealChar}
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-[#766855]">
                <span>{formatTurnDate(resolution.turn, locale)}</span>
                {isCavalry && (
                  <span className="rounded bg-[#8a3a26]/12 px-1 py-0.5 text-[9.5px] font-bold text-[#8a3a26]">
                    {locale === 'zh' ? '骑×2耗粮' : 'Cav×2'}
                  </span>
                )}
              </div>
              <h2 className="font-display text-lg font-bold leading-tight text-[#1e1a16]">
                {titleText}
              </h2>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 p-3.5">
          {/* 3-Gate Battle Breakdown */}
          {resolution.lanes && resolution.lanes.length > 0 && (
            <div className="grid grid-cols-3 gap-1.5" data-testid="defense-settlement-lanes">
              {resolution.lanes.map((lane) => {
                const status = lane.lastResult ?? (lane.threat <= 0 ? 'calm' : lane.defenders >= lane.threat ? 'held' : 'breached');
                const effectiveThreat = lane.threat <= 0 ? 0 : Math.max(1, lane.threat - (lane.countered ? 1 : 0));
                const gap = Math.max(0, effectiveThreat - lane.defenders);
                const cardCls =
                  status === 'breached'
                    ? 'border-[#a82b20]/60 bg-[#f8e8e2]'
                    : status === 'held'
                      ? 'border-[#2f5a44]/60 bg-[#e6efe7]'
                      : 'border-[#8f7b58]/30 bg-[#efe4cc]/65';
                return (
                  <div
                    key={lane.id}
                    className={`flex flex-col items-center rounded-lg border px-1.5 py-2 text-center ${cardCls}`}
                  >
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#1e1a16]">
                      <span
                        className="inline-block h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: status === 'calm' ? '#9d907b' : KINGDOM_DEFS[lane.attacker].color,
                        }}
                      />
                      <span>{lane.name[locale]}</span>
                    </div>
                    {status === 'calm' ? (
                      <span className="mt-1 text-[10px] text-[#766855]">
                        {locale === 'zh' ? '无敌情' : 'Calm'}
                      </span>
                    ) : (
                      <>
                        <div className="mt-0.5 text-[10px] text-[#5e5243] tabular-nums">
                          {locale === 'zh'
                            ? `攻${effectiveThreat} / 守${lane.defenders}`
                            : `Atk ${effectiveThreat} / Def ${lane.defenders}`}
                        </div>
                        <div className="text-[9.5px] text-[#766855]">
                          {getUnitLabel(lane.unitType, locale)}
                          {lane.countered && (
                            <span className="ml-0.5 font-bold text-[#2f5a44]">
                              {locale === 'zh' ? '·克' : '·Ctr'}
                            </span>
                          )}
                        </div>
                      </>
                    )}
                    <span
                      className={`mt-1 text-[10px] font-bold ${
                        status === 'breached'
                          ? 'text-[#a82b20]'
                          : status === 'held'
                            ? 'text-[#2f5a44]'
                            : 'text-[#6a5b48]'
                      }`}
                    >
                      {status === 'breached'
                        ? locale === 'zh'
                          ? `破城 -${gap}`
                          : `Breach -${gap}`
                        : status === 'held'
                          ? locale === 'zh'
                            ? '固守 ✓'
                            : 'Held ✓'
                          : locale === 'zh'
                            ? '安宁'
                            : 'Safe'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Side-by-side Mutual Casualties */}
          <div className="grid grid-cols-2 gap-2" data-testid="defense-settlement-casualties">
            <div className="rounded-lg border border-[#8f7b58]/35 bg-[#f7f0e0] px-2.5 py-2 text-center">
              <div className="text-[10px] font-medium text-[#766855]">
                {locale === 'zh' ? '我军守城折损' : 'Your Casualties'}
              </div>
              <div className={`font-display mt-0.5 text-lg font-bold tabular-nums ${defLoss > 0 ? 'text-[#a82b20]' : 'text-[#2f5a44]'}`}>
                {defLoss > 0 ? `-${defLoss}` : '0'}
              </div>
              <div className="text-[9.5px] font-medium text-[#2f5a44]">
                {defLoss > 0
                  ? resolution.passMitigated
                    ? locale === 'zh'
                      ? `城墙${resolution.wallLevel ? `Lv.${resolution.wallLevel}` : ''}与关隘减损`
                      : `Wall${resolution.wallLevel ? ` ${resolution.wallLevel}` : ''} + Pass`
                    : locale === 'zh'
                      ? `城墙${resolution.wallLevel ? `Lv.${resolution.wallLevel}` : ''}减免战损`
                      : `Wall${resolution.wallLevel ? ` ${resolution.wallLevel}` : ''} mitigated`
                  : locale === 'zh'
                    ? '未交锋'
                    : 'No clash'}
              </div>
            </div>

            <div className="rounded-lg border border-[#8f7b58]/35 bg-[#f7f0e0] px-2.5 py-2 text-center">
              <div className="text-[10px] font-medium text-[#766855]">
                {locale === 'zh' ? '敌军来犯战损' : 'Enemy Impact'}
              </div>
              <div
                className={`font-display mt-0.5 text-lg font-bold tabular-nums ${
                  resolution.lostCityName
                    ? 'text-[#a82b20]'
                    : enemyLoss > 0
                      ? 'text-[#2f5a44]'
                      : 'text-[#6a5b48]'
                }`}
              >
                {resolution.lostCityName
                  ? locale === 'zh'
                    ? '破关夺城'
                    : 'City Lost'
                  : enemyLoss > 0
                    ? `-${enemyLoss}`
                    : '0'}
              </div>
              <div className="truncate text-[9.5px] text-[#5e5243]">
                {resolution.lostCityName
                  ? locale === 'zh'
                    ? `${resolution.lostCityName.zh}失守!`
                    : `Lost ${resolution.lostCityName.en}!`
                  : enemyLoss > 0 && resolution.enemyMarchFromName
                    ? locale === 'zh'
                      ? `${resolution.enemyMarchFromName.zh}守军受创`
                      : `${resolution.enemyMarchFromName.en} weakened`
                    : locale === 'zh'
                      ? '敌未受损'
                      : 'Intact'}
              </div>
            </div>
          </div>

          {/* Supply & Economy Breakdown */}
          <div className="rounded-lg border border-[#8f7b58]/35 bg-[#efe4cc]/70 px-3 py-2 text-[11px] text-[#4c4032]">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 tabular-nums">
              <span>
                {locale === 'zh' ? '城池粮收 ' : 'Income '}
                <strong className="text-[#2f5a44]">+{resolution.incomeGrain}</strong>
              </span>
              <span>
                {locale === 'zh' ? '军耗 ' : 'Upkeep '}
                <strong className="text-[#a82b20]">
                  -{resolution.armyUpkeep}
                  {isCavalry ? (locale === 'zh' ? '(骑×2)' : '(Cav)') : ''}
                </strong>
              </span>
              {resolution.winterDrain < 0 && (
                <span>
                  {locale === 'zh' ? '冬荒 ' : 'Winter '}
                  <strong className="text-[#a82b20]">{resolution.winterDrain}</strong>
                </span>
              )}
              {(resolution.breachedGrainLoss ?? 0) > 0 && (
                <span>
                  {locale === 'zh' ? '劫粮 ' : 'Raid '}
                  <strong className="text-[#a82b20]">-{resolution.breachedGrainLoss}</strong>
                </span>
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#8f7b58]/25 pt-1 text-[10.5px] font-semibold tabular-nums">
              <span>
                {locale === 'zh' ? '粮草净变：' : 'Net Grain: '}
                <span className={netGrain >= 0 ? 'text-[#2f5a44]' : 'text-[#a82b20]'}>
                  {netGrain >= 0 ? `+${netGrain}` : netGrain}
                </span>
              </span>
              <span className="flex items-center gap-2">
                {(resolution.breachedPeopleLoss ?? 0) > 0 && (
                  <span className="text-[#a82b20]">
                    {locale === 'zh' ? `民心-${resolution.breachedPeopleLoss}` : `People-${resolution.breachedPeopleLoss}`}
                  </span>
                )}
                {(resolution.heldFameGain ?? 0) > 0 && (
                  <span className="text-[#2f5a44]">
                    {locale === 'zh' ? `名望+${resolution.heldFameGain}` : `Fame+${resolution.heldFameGain}`}
                  </span>
                )}
                {resolution.incomeFame > 0 && (
                  <span className="text-[#344a63]">
                    {locale === 'zh' ? `城望+${resolution.incomeFame}` : `F+${resolution.incomeFame}`}
                  </span>
                )}
              </span>
            </div>
          </div>

          <button
            type="button"
            data-testid="defense-resolution-continue"
            onClick={onContinue}
            className="font-display min-h-[42px] w-full rounded-lg border-2 border-[#7f1e15] bg-[#a82b20] px-4 py-2 text-base font-bold tracking-wider text-[#f7f0e0] shadow-sm transition-colors hover:bg-[#93241a] active:scale-[0.98] cursor-pointer"
          >
            {isGameOver
              ? locale === 'zh'
                ? '查看结局 →'
                : 'View Ending →'
              : locale === 'zh'
                ? '进入下季 →'
                : 'Next Season →'}
          </button>
        </div>
      </div>
    </div>
  );
}
