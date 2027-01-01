import React, { useState } from 'react';
import { KINGDOM_DEFS } from '../game/catalog';
import { getArmyGrainUpkeep, getArmyNextThreshold } from '../game/engine';
import { getUnitLabel } from '../game/map';
import { ArmyType, DefenseLane, DefenseLaneId, FactionKey, Locale } from '../game/types';

interface DefenseBoardProps {
  locale: Locale;
  kingdom: FactionKey;
  army: number;
  armyType?: ArmyType;
  lanes: DefenseLane[];
  garrisonTokens: number;
  totalPool: number;
  scouted: boolean;
  onAssign: (laneId: DefenseLaneId) => void;
  onUnassign: (laneId: DefenseLaneId) => void;
}

export function DefenseBoard({
  locale,
  kingdom,
  army,
  armyType = 'infantry',
  lanes,
  garrisonTokens,
  totalPool,
  scouted,
  onAssign,
  onUnassign,
}: DefenseBoardProps) {
  const [draggingToken, setDraggingToken] = useState(false);
  const [hoverLane, setHoverLane] = useState<DefenseLaneId | null>(null);
  const kingdomColor = KINGDOM_DEFS[kingdom].color;
  const upkeep = getArmyGrainUpkeep(army, armyType);
  const nextTier = getArmyNextThreshold(army);

  return (
    <div className="relative flex h-full min-h-0 w-full flex-col justify-between overflow-hidden px-3 pt-1 pb-1">
      {/* Header status */}
      <div className="flex shrink-0 items-center justify-between text-[11px]">
        <div className="flex items-center gap-2">
          <span className="font-display font-bold text-[#1e1a16]">
            {locale === 'zh' ? '孤城三门布防' : 'City Gate Defense'}
          </span>
          {scouted && (
            <span className="font-semibold text-[#2f5a44]">
              {locale === 'zh' ? '· 敌情已明' : '· Scouted'}
            </span>
          )}
        </div>
        <span className="text-[10.5px] font-medium text-[#2f5a44] whitespace-nowrap">
          {locale === 'zh' ? '墙防减损 · 拖入布防' : 'Wall -dmg · Deploy'}
        </span>
      </div>

      {/* 3 Approach Lanes Sandbox */}
      <div className="my-1 grid min-h-0 flex-1 grid-cols-3 gap-2">
        {lanes.map((lane) => {
          const isCalm = lane.threat <= 0;
          const isHeld = !isCalm && lane.defenders >= lane.threat;
          const isDanger = !isCalm && lane.defenders < lane.threat;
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
              className={`relative flex flex-col items-center justify-between rounded-lg border-2 px-1.5 py-2 transition-all cursor-pointer select-none ${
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
                  <div className="mt-0.5 flex flex-col items-center">
                    <span className="text-[11px] font-bold tracking-wider text-[#a82b20]">
                      {'⚔'.repeat(lane.threat)}
                    </span>
                    <span className="text-[10px] font-medium text-[#5e5243]">
                      {scouted ? getUnitLabel(lane.unitType, locale) : locale === 'zh' ? '兵种?' : 'Unit?'}
                    </span>
                  </div>
                )}
              </div>

              {/* Gate arch wall divider */}
              <div className="my-1 flex h-6 w-full items-center justify-center rounded-sm bg-[#3a3127]/85 text-[10px] font-bold text-[#f7f0e0]">
                {isCalm
                  ? locale === 'zh'
                    ? '安宁'
                    : 'SAFE'
                  : isHeld
                    ? locale === 'zh'
                      ? '固守 ✓'
                      : 'HELD ✓'
                    : locale === 'zh'
                      ? `告急 -${lane.threat - lane.defenders}`
                      : `GAP -${lane.threat - lane.defenders}`}
              </div>

              {/* Assigned Garrison Tokens (兵符) */}
              <div className="flex min-h-[30px] w-full items-center justify-center gap-1">
                {Array.from({ length: lane.defenders }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={locale === 'zh' ? '撤回兵符' : 'Remove token'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUnassign(lane.id);
                    }}
                    className="font-display flex h-6 w-6 items-center justify-center rounded border border-[#f7f0e0]/60 text-[11px] font-bold text-[#f7f0e0] shadow-sm hover:opacity-80 cursor-pointer"
                    style={{ backgroundColor: kingdomColor }}
                  >
                    兵
                  </button>
                ))}
                {lane.defenders === 0 && (
                  <span className="text-[10px] text-[#8a7a65]">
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
              ? `兵${army} · 耗粮-${upkeep}/季${armyType === 'cavalry' ? '(骑×2)' : ''}${nextTier ? ` · 满${nextTier}增符` : ' · 已满档'}`
              : `Army ${army} · -${upkeep}G/t${armyType === 'cavalry' ? '(Cav×2)' : ''}${nextTier ? ` · +tok at ${nextTier}` : ' · max'}`}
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
