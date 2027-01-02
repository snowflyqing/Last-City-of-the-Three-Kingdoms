import React, { useState } from 'react';
import { getCounterOutcome } from '../game/battle';
import { KINGDOM_DEFS } from '../game/catalog';
import {
  getArmyGrainUpkeep,
  getArmyNextThreshold,
  getEffectiveUpkeepType,
  getWallUpgradeCost,
  MAX_WALL_LEVEL,
} from '../game/engine';
import { getUnitLabel } from '../game/map';
import { ArmyType, DefenseLane, DefenseLaneId, FactionKey, Locale } from '../game/types';

type FormationId = 'fire' | 'ambush' | 'fortify';
const FORMATIONS: { id: FormationId; zh: string; en: string }[] = [
  { id: 'fire', zh: '火', en: 'F' },
  { id: 'ambush', zh: '伏', en: 'A' },
  { id: 'fortify', zh: '壁', en: 'W' },
];

interface DefenseBoardProps {
  locale: Locale;
  kingdom: FactionKey;
  army: number;
  grain?: number;
  ap?: number;
  wallLevel?: number;
  armyType?: ArmyType;
  cavalryUsedThisTurn?: boolean;
  defenseBattleDone?: boolean;
  lanes: DefenseLane[];
  garrisonTokens: number;
  totalPool: number;
  scouted: boolean;
  onAssign: (laneId: DefenseLaneId) => void;
  onUnassign: (laneId: DefenseLaneId) => void;
  onSetFormation: (laneId: DefenseLaneId, formation: FormationId | undefined) => void;
  onLaunchDefenseBattle: (laneId: DefenseLaneId) => void;
  onUpgradeWall?: () => void;
}

export function DefenseBoard({
  locale,
  kingdom,
  army,
  grain = 50,
  ap = 0,
  wallLevel = 0,
  armyType = 'infantry',
  cavalryUsedThisTurn = false,
  defenseBattleDone = false,
  lanes,
  garrisonTokens,
  totalPool,
  scouted,
  onAssign,
  onUnassign,
  onSetFormation,
  onLaunchDefenseBattle,
  onUpgradeWall,
}: DefenseBoardProps) {
  const [draggingToken, setDraggingToken] = useState(false);
  const [hoverLane, setHoverLane] = useState<DefenseLaneId | null>(null);
  const kingdomColor = KINGDOM_DEFS[kingdom].color;
  const effectiveUpkeepType = getEffectiveUpkeepType(armyType, cavalryUsedThisTurn);
  const upkeep = getArmyGrainUpkeep(army, effectiveUpkeepType);
  const nextTier = getArmyNextThreshold(army);
  const wallCost = getWallUpgradeCost(wallLevel);
  const canUpgradeWall = Boolean(onUpgradeWall) && wallLevel < MAX_WALL_LEVEL && ap > 0 && grain > wallCost;

  return (
    <div className="relative flex h-full min-h-0 w-full flex-col justify-between overflow-hidden px-3 pt-1 pb-1">
      {/* Header status + Wall upgrade */}
      <div className="flex shrink-0 items-center justify-between gap-2 text-[10.5px]">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="font-display font-bold text-[#1e1a16] whitespace-nowrap">
            {locale === 'zh' ? '三门布防' : 'Gates'}
          </span>
          <span className="font-semibold text-[#344a63] whitespace-nowrap" data-testid="defense-wall-level">
            {locale === 'zh' ? `墙Lv.${wallLevel}` : `Wall ${wallLevel}`}
          </span>
          {scouted && (
            <span className="truncate font-semibold text-[#2f5a44]">
              {locale === 'zh' ? '·已探' : '·Open'}
            </span>
          )}
        </div>
        {onUpgradeWall && (
          <button
            type="button"
            disabled={!canUpgradeWall}
            data-testid="upgrade-wall-btn"
            onClick={onUpgradeWall}
            title={
              locale === 'zh'
                ? '消耗1令与粮草筑墙，减免破城损失并在Lv.2+削减敌门威势'
                : 'Spend 1 AP & grain to upgrade walls (softer breaches, Lv.2+ lowers gate threat)'
            }
            className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold leading-none whitespace-nowrap transition-colors ${
              wallLevel >= MAX_WALL_LEVEL
                ? 'border-[#2f5a44]/40 bg-[#e5efe6] text-[#2f5a44] cursor-default'
                : canUpgradeWall
                  ? 'border-[#344a63]/70 bg-[#e8eff5] text-[#1c2f44] hover:bg-[#d8e5f0] cursor-pointer'
                  : 'border-[#8f7b58]/30 bg-[#dfd2b8]/70 text-[#8a7a65] cursor-not-allowed'
            }`}
          >
            {wallLevel >= MAX_WALL_LEVEL
              ? locale === 'zh'
                ? '城墙已满'
                : 'Wall Max'
              : locale === 'zh'
                ? `筑墙(1令·粮${wallCost})`
                : `Wall(${wallCost}G)`}
          </button>
        )}
      </div>

      {/* 3 Approach Lanes Sandbox */}
      <div className="my-1 grid min-h-0 flex-1 grid-cols-3 gap-1.5 [@media(min-height:740px)]:gap-2">
        {lanes.map((lane) => {
          const isCalm = lane.threat <= 0;
          const countered = !isCalm && Boolean(lane.formation && getCounterOutcome(lane.formation, lane.unitType) === 'counter');
          const effectiveThreat = isCalm ? 0 : Math.max(1, lane.threat - (countered ? 1 : 0));
          const isHeld = !isCalm && lane.defenders >= effectiveThreat;
          const isDanger = !isCalm && lane.defenders < effectiveThreat;
          const isDropHot = hoverLane === lane.id;

          return (
            <div
              key={lane.id}
              data-testid={`defense-lane-${lane.id}`}
              onDragOver={(e) => {
                e.preventDefault();
                setHoverLane(lane.id);
              }}
              onDragLeave={() => setHoverLane(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDraggingToken(false);
                setHoverLane(null);
                onAssign(lane.id);
              }}
              onClick={() => {
                if (garrisonTokens > 0 && lane.defenders < 3) {
                  onAssign(lane.id);
                } else if (lane.defenders > 0) {
                  onUnassign(lane.id);
                }
              }}
              className={`relative flex flex-col items-center justify-between rounded-lg border-2 px-1.5 py-1.5 [@media(min-height:740px)]:py-2 transition-all cursor-pointer select-none ${
                isDropHot
                  ? 'border-[#a82b20] bg-[#fffaf0] scale-[1.02]'
                  : isCalm
                    ? 'border-[#8f7b58]/28 bg-[#ede2ca]/55'
                    : isHeld
                      ? 'border-[#2f5a44]/65 bg-[#e6efe7]/85'
                      : 'border-[#a82b20]/60 bg-[#f7eae4]/90'
              }`}
            >
              {/* Threat side (top of lane) */}
              <div className="flex w-full flex-col items-center gap-0.5">
                <div className="flex items-center gap-1">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: isCalm ? '#9d907b' : KINGDOM_DEFS[lane.attacker].color,
                    }}
                  />
                  <span className="font-display text-xs font-bold text-[#1e1a16]">
                    {lane.name[locale]}
                  </span>
                </div>

                {isCalm ? (
                  <span className="mt-1 text-[10px] font-medium text-[#766855]">
                    {locale === 'zh' ? '无敌情' : 'Calm'}
                  </span>
                ) : (
                  <div className="flex flex-col items-center leading-tight">
                    <span className="text-[11px] font-bold tracking-wider text-[#a82b20]">
                      {'⚔'.repeat(lane.threat)}
                    </span>
                    <span className="text-[9.5px] font-medium text-[#5e5243]">
                      {scouted ? getUnitLabel(lane.unitType, locale) : locale === 'zh' ? '兵种?' : 'Unit?'}
                    </span>
                  </div>
                )}
              </div>

              {/* Counter Formation chips (火/伏/壁) when lane is threatened */}
              {!isCalm && (
                <div
                  className="my-0.5 flex items-center gap-0.5"
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`defense-formation-${lane.id}`}
                >
                  {FORMATIONS.map((f) => {
                    const active = lane.formation === f.id;
                    const isBest = scouted && getCounterOutcome(f.id, lane.unitType) === 'counter';
                    return (
                      <button
                        key={f.id}
                        type="button"
                        data-testid={`defense-form-${lane.id}-${f.id}`}
                        onClick={() => onSetFormation(lane.id, active ? undefined : f.id)}
                        title={
                          locale === 'zh'
                            ? `${f.id === 'fire' ? '火攻克步卒' : f.id === 'ambush' ? '伏兵克骑兵' : '坚壁克攻城'}（克制减敌威1）`
                            : `${f.id === 'fire' ? 'Fire > Inf' : f.id === 'ambush' ? 'Ambush > Cav' : 'Wall > Siege'} (-1 threat)`
                        }
                        className={`flex h-5 min-w-[20px] items-center justify-center rounded border px-1 text-[9.5px] font-bold leading-none cursor-pointer transition-colors ${
                          active
                            ? countered && f.id === lane.formation
                              ? 'border-[#2f5a44] bg-[#2f5a44] text-[#f7f0e0]'
                              : 'border-[#5c5142] bg-[#5c5142] text-[#f7f0e0]'
                            : isBest
                              ? 'border-[#2f5a44]/80 bg-[#e5efe6] text-[#214237]'
                              : 'border-[#8f7b58]/35 bg-[#f7f0e0]/85 text-[#5e5243] hover:bg-[#fffaf0]'
                        }`}
                      >
                        {f[locale]}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Gate arch wall divider */}
              <div className="my-0.5 flex h-5.5 w-full items-center justify-center rounded-sm bg-[#3a3127]/85 text-[9.5px] font-bold text-[#f7f0e0]">
                {isCalm
                  ? locale === 'zh'
                    ? '安宁'
                    : 'SAFE'
                  : isHeld
                    ? countered
                      ? locale === 'zh'
                        ? '克敌·守 ✓'
                        : 'CTR ✓'
                      : locale === 'zh'
                        ? '固守 ✓'
                        : 'HELD ✓'
                    : locale === 'zh'
                      ? `告急 -${effectiveThreat - lane.defenders}`
                      : `GAP -${effectiveThreat - lane.defenders}`}
              </div>

              {/* Assigned Garrison Tokens (兵符) + 0-AP passive defense clash */}
              <div className="flex w-full flex-col items-center gap-1">
                <div className="flex min-h-[24px] w-full items-center justify-center gap-0.5">
                  {Array.from({ length: lane.defenders }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={locale === 'zh' ? '撤回兵符' : 'Remove token'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onUnassign(lane.id);
                      }}
                      className="font-display flex h-5.5 w-5.5 items-center justify-center rounded border border-[#f7f0e0]/60 text-[10px] font-bold text-[#f7f0e0] shadow-sm hover:opacity-80 cursor-pointer"
                      style={{ backgroundColor: kingdomColor }}
                    >
                      兵
                    </button>
                  ))}
                  {lane.defenders === 0 && (
                    <span className="text-[9.5px] text-[#8a7a65]">
                      {isDanger
                        ? locale === 'zh'
                          ? '点此派兵'
                          : 'Tap +1'
                        : locale === 'zh'
                          ? '空防'
                          : 'Empty'}
                    </span>
                  )}
                </div>

                {!isCalm && (
                  <button
                    type="button"
                    disabled={defenseBattleDone}
                    data-testid={`defense-clash-${lane.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!defenseBattleDone) onLaunchDefenseBattle(lane.id);
                    }}
                    className={`w-full rounded border py-0.5 text-[9.5px] font-bold leading-tight transition-colors whitespace-nowrap ${
                      defenseBattleDone
                        ? 'border-[#8f7b58]/25 bg-[#dfd2b8]/70 text-[#8a7a65] cursor-not-allowed'
                        : 'border-[#344a63]/70 bg-[#e8eff5] text-[#1c2f44] hover:bg-[#d8e5f0] cursor-pointer'
                    }`}
                  >
                    {defenseBattleDone
                      ? locale === 'zh'
                        ? '已迎战'
                        : 'Fought'
                      : locale === 'zh'
                        ? '迎战(0令)'
                        : 'Defend(0)'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Draggable Garrison Token Tray (兵符池) */}
      <div className="flex items-center justify-between gap-2 rounded-md border border-[#8f7b58]/35 bg-[#efe4cc]/85 px-2.5 py-1.5">
        <div className="flex min-w-0 flex-col leading-tight">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#3b3228]">
            <span>{locale === 'zh' ? '待派兵符' : 'Tokens'}</span>
            <span className="tabular-nums text-[#766855]">
              {garrisonTokens}/{totalPool}
            </span>
          </div>
          <span className="mt-0.5 truncate text-[10px] text-[#766855] tabular-nums">
            {locale === 'zh'
              ? `兵${army} · 耗粮-${upkeep}/季${effectiveUpkeepType === 'cavalry' ? (cavalryUsedThisTurn && armyType !== 'cavalry' ? '(已出骑×2)' : '(骑×2)') : ''}${nextTier ? ` · 满${nextTier}增符` : ' · 已满档'}`
              : `Army ${army} · -${upkeep}G/t${effectiveUpkeepType === 'cavalry' ? '(Cav×2)' : ''}${nextTier ? ` · +tok at ${nextTier}` : ' · max'}`}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {Array.from({ length: garrisonTokens }).map((_, idx) => (
            <div
              key={idx}
              draggable
              onDragStart={() => setDraggingToken(true)}
              onDragEnd={() => {
                setDraggingToken(false);
                setHoverLane(null);
              }}
              data-testid={`garrison-token-${idx}`}
              className={`font-display flex h-7 w-7 cursor-grab items-center justify-center rounded border border-[#f7f0e0]/60 text-xs font-bold text-[#f7f0e0] shadow-sm transition-transform active:scale-95 ${
                draggingToken ? 'opacity-60' : ''
              }`}
              style={{ backgroundColor: kingdomColor }}
              title={locale === 'zh' ? '拖拽至上方城门' : 'Drag to a gate above'}
            >
              符
            </div>
          ))}
          {garrisonTokens === 0 && (
            <span className="text-[10.5px] font-medium text-[#2f5a44] whitespace-nowrap">
              {locale === 'zh' ? '已全部部署' : 'All deployed'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
