import React from 'react';
import { KINGDOM_DEFS } from '../game/catalog';
import {
  getArmyGrainUpkeep,
  getAttackPreview,
  getEffectiveUpkeepType,
  MARCH_UNLOCK_TURN,
} from '../game/engine';
import { countOwnedNodes, DOMINATION_THRESHOLD, getMapIncome, isAttackable } from '../game/map';
import { ArmyType, FactionKey, Locale, MapNode, MapNodeId } from '../game/types';

interface TerritoryMapProps {
  locale: Locale;
  kingdom: FactionKey;
  turn: number;
  army: number;
  armyType?: ArmyType;
  cavalryUsedThisTurn?: boolean;
  marchCooldown?: number;
  nodes: MapNode[];
  selectedNodeId: MapNodeId;
  enemyMarchFrom: MapNodeId | null;
  enemyMarchTo: MapNodeId | null;
  ap: number;
  onSelectNode: (id: MapNodeId) => void;
  onAttackNode: (id: MapNodeId) => void;
}

const NODE_TYPE_MARK: Record<MapNode['type'], { zh: string; en: string }> = {
  capital: { zh: '都', en: 'CAP' },
  grain: { zh: '粮', en: 'GRN' },
  barracks: { zh: '兵', en: 'ARM' },
  pass: { zh: '关', en: 'PSS' },
  hub: { zh: '望', en: 'FAM' },
};

export function TerritoryMap({
  locale,
  kingdom,
  turn,
  army,
  armyType = 'infantry',
  cavalryUsedThisTurn = false,
  marchCooldown = 0,
  nodes,
  selectedNodeId,
  enemyMarchFrom,
  enemyMarchTo,
  ap,
  onSelectNode,
  onAttackNode,
}: TerritoryMapProps) {
  const owned = countOwnedNodes(nodes, kingdom);
  const income = getMapIncome(nodes, kingdom);
  const effectiveUpkeepType = getEffectiveUpkeepType(armyType, cavalryUsedThisTurn);
  const upkeep = getArmyGrainUpkeep(army, effectiveUpkeepType);
  const netGrain = income.grain - upkeep;
  const selected = nodes.find((n) => n.id === selectedNodeId) ?? nodes[0];
  const selectedAttackable = isAttackable(nodes, kingdom, selected.id);
  const marchLockedEarly = turn < MARCH_UNLOCK_TURN;
  const marchOnCooldown = marchCooldown > 0;
  const canLaunchSelected = selectedAttackable && ap > 0 && !marchLockedEarly && !marchOnCooldown;
  const preview = getAttackPreview(army);
  const isFinalCity = owned + 1 >= DOMINATION_THRESHOLD;

  // Deduplicate road segments
  const edges: [MapNode, MapNode][] = [];
  const seen = new Set<string>();
  for (const node of nodes) {
    for (const nbId of node.neighbors) {
      const key = [node.id, nbId].sort().join('--');
      if (seen.has(key)) continue;
      seen.add(key);
      const nb = nodes.find((n) => n.id === nbId);
      if (nb) edges.push([node, nb]);
    }
  }

  const fromNode = enemyMarchFrom ? nodes.find((n) => n.id === enemyMarchFrom) : null;
  const toNode = enemyMarchTo ? nodes.find((n) => n.id === enemyMarchTo) : null;

  return (
    <div className="relative flex h-full min-h-0 w-full flex-col justify-between overflow-hidden">
      {/* Compact territory status strip */}
      <div className="flex shrink-0 items-center justify-between px-3 pt-1 pb-0.5 text-[11px] text-[#4c4032]">
        <div className="flex items-center gap-2 font-medium tabular-nums">
          <span className="font-display font-bold text-[#1e1a16]">
            {locale === 'zh' ? '九州疆域' : 'Realm'} {owned}/{DOMINATION_THRESHOLD}
          </span>
          <span
            className="text-[#766855] truncate"
            title={
              locale === 'zh'
                ? `城池粮收+${income.grain} · 军耗-${upkeep}${effectiveUpkeepType === 'cavalry' ? (cavalryUsedThisTurn && armyType !== 'cavalry' ? '(本季已出骑×2)' : '(骑×2)') : ''}`
                : `Territory +${income.grain}G · Army upkeep -${upkeep}G${effectiveUpkeepType === 'cavalry' ? ' (Cav×2)' : ''}`
            }
          >
            {locale === 'zh' ? (
              <>
                粮
                <span className={netGrain < 0 ? 'font-semibold text-[#a82b20]' : 'font-semibold text-[#2f5a44]'}>
                  {netGrain >= 0 ? `+${netGrain}` : netGrain}
                </span>
                {` 兵+${income.army} 望+${income.fame}`}
              </>
            ) : (
              <>
                G
                <span className={netGrain < 0 ? 'font-semibold text-[#a82b20]' : 'font-semibold text-[#2f5a44]'}>
                  {netGrain >= 0 ? `+${netGrain}` : netGrain}
                </span>
                {` A+${income.army} F+${income.fame}`}
              </>
            )}
          </span>
        </div>
        <span className="text-[10.5px] font-medium text-[#8a3a26] truncate max-w-[140px]">
          {selectedAttackable
            ? locale === 'zh'
              ? `可攻打：${selected.name.zh}`
              : `Attack: ${selected.name.en}`
            : selected.name[locale]}
        </span>
      </div>

      {/* SVG Ink-wash 9-Node Map */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 overflow-hidden">
        <svg
          viewBox="0 0 440 228"
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full select-none"
          role="region"
          aria-label={locale === 'zh' ? '三国疆域地图' : 'Three Kingdoms Territory Map'}
        >
          <defs>
            <marker
              id="marchArrow"
              markerWidth="7"
              markerHeight="7"
              refX="5"
              refY="3.5"
              orient="auto"
            >
              <path d="M0 0 L7 3.5 L0 7 Z" fill="#a82b20" />
            </marker>
            <radialGradient id="mapInkWash" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#efe4ca" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#cbb892" stopOpacity="0.18" />
            </radialGradient>
          </defs>

          {/* Subtle river & ink parchment terrain wash */}
          <rect
            x="4"
            y="4"
            width="432"
            height="220"
            rx="10"
            fill="url(#mapInkWash)"
            stroke="#8f7b58"
            strokeOpacity="0.32"
            strokeWidth="1"
          />
          {/* Yangtze ink river ribbon */}
          <path
            d="M16 150 Q110 134 195 152 T348 144 T424 156"
            fill="none"
            stroke="#6e8690"
            strokeOpacity="0.24"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Distant north mountain ink ridges */}
          <path
            d="M28 78 L52 60 L74 74 L92 64 L112 78 M320 76 L344 58 L368 74 L392 60 L414 76"
            fill="none"
            stroke="#6e604b"
            strokeOpacity="0.22"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Road network between adjacent cities */}
          {edges.map(([a, b]) => {
            const bothOwned = a.owner === kingdom && b.owner === kingdom;
            const contest = a.owner !== b.owner && (a.owner === kingdom || b.owner === kingdom);
            return (
              <line
                key={`${a.id}-${b.id}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={bothOwned ? KINGDOM_DEFS[kingdom].color : contest ? '#a82b20' : '#7b6a52'}
                strokeOpacity={bothOwned ? 0.62 : contest ? 0.45 : 0.28}
                strokeWidth={bothOwned ? 3 : 1.8}
                strokeDasharray={contest ? '5 4' : undefined}
              />
            );
          })}

          {/* Enemy marching arrow indicator */}
          {fromNode && toNode && (
            <line
              x1={fromNode.x}
              y1={fromNode.y}
              x2={fromNode.x + (toNode.x - fromNode.x) * 0.62}
              y2={fromNode.y + (toNode.y - fromNode.y) * 0.62}
              stroke="#a82b20"
              strokeWidth="2.4"
              strokeDasharray="4 3"
              markerEnd="url(#marchArrow)"
              opacity="0.82"
            />
          )}

          {/* City Nodes */}
          {nodes.map((node) => {
            const isOwned = node.owner === kingdom;
            const canAttack = isAttackable(nodes, kingdom, node.id);
            const isSelected = node.id === selectedNodeId;
            const fill = KINGDOM_DEFS[node.owner].color;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => {
                  onSelectNode(node.id);
                  if (canAttack && isSelected && ap > 0 && !marchLockedEarly && !marchOnCooldown) {
                    onAttackNode(node.id);
                  }
                }}
                className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a82b20]"
                role="button"
                tabIndex={0}
                aria-label={`${node.name[locale]} - ${KINGDOM_DEFS[node.owner].name[locale]}`}
                data-testid={`map-node-${node.id}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNode(node.id);
                  }
                }}
              >
                {/* Attackable border pulse ring */}
                {canAttack && (
                  <circle
                    r={isSelected ? 27 : 24}
                    fill="none"
                    stroke="#a82b20"
                    strokeWidth={isSelected ? 2.4 : 1.6}
                    strokeDasharray="4 3"
                    opacity={isSelected ? 0.95 : 0.7}
                  />
                )}

                {/* Selection ring */}
                {isSelected && (
                  <circle
                    r="23"
                    fill="#f7f0e0"
                    fillOpacity="0.65"
                    stroke="#1e1a16"
                    strokeWidth="1.6"
                  />
                )}

                {/* City seal disc */}
                <circle
                  r={node.isCapital ? 20 : 17}
                  fill={isOwned ? fill : '#f3e8d0'}
                  stroke={fill}
                  strokeWidth={isOwned ? 2.4 : 2.2}
                />

                {/* City name or seal character */}
                <text
                  y={node.isCapital ? 1 : 0}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isOwned ? '#f7f0e0' : fill}
                  fontSize={locale === 'zh' ? 12 : 9.5}
                  fontWeight="700"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {locale === 'zh' ? node.name.zh.slice(0, 2) : node.name.en.slice(0, 3).toUpperCase()}
                </text>

                {/* Resource / type micro badge top-right */}
                <circle cx="14" cy="-14" r="7.5" fill="#f7f0e0" stroke={fill} strokeWidth="1" />
                <text
                  x="14"
                  y="-13.5"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#2d261e"
                  fontSize="7.5"
                  fontWeight="700"
                >
                  {locale === 'zh' ? NODE_TYPE_MARK[node.type].zh : NODE_TYPE_MARK[node.type].en.slice(0, 1)}
                </text>

                {/* Owner label & garrison pips below node */}
                <text
                  y={node.isCapital ? 30 : 27}
                  textAnchor="middle"
                  fill="#231c15"
                  stroke="#ede1c6"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  style={{ paintOrder: 'stroke fill' }}
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {locale === 'zh' ? node.name.zh : node.name.en}
                  {' · '}
                  {'●'.repeat(Math.min(4, node.garrison))}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Inline contextual Attack button + Win/Loss preview when an adjacent enemy city is selected */}
      <div className="flex shrink-0 flex-col gap-0.5 px-3 pb-1 text-[10px]">
        {selectedAttackable ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[#5e5243]">
                {locale === 'zh'
                  ? `${KINGDOM_DEFS[selected.owner].name.zh}守军${selected.garrison}队${preview.lowArmyWarn ? ' · 兵力偏弱!' : ''}`
                  : `${KINGDOM_DEFS[selected.owner].name.en} gar.${selected.garrison}${preview.lowArmyWarn ? ' · Weak!' : ''}`}
              </span>
              <button
                type="button"
                disabled={!canLaunchSelected}
                onClick={() => onAttackNode(selected.id)}
                data-testid="map-attack-btn"
                className={`shrink-0 rounded-md border px-2 py-0.5 text-[10.5px] font-bold transition-colors whitespace-nowrap ${
                  canLaunchSelected
                    ? 'border-[#7f1e15] bg-[#a82b20] text-[#f7f0e0] hover:bg-[#8f2219] cursor-pointer'
                    : 'border-[#8f7b58]/30 bg-[#dfd2b8] text-[#857560] cursor-not-allowed'
                }`}
              >
                {marchLockedEarly
                  ? locale === 'zh'
                    ? `第${MARCH_UNLOCK_TURN}季开战`
                    : `Unlocks S${MARCH_UNLOCK_TURN}`
                  : marchOnCooldown
                    ? locale === 'zh'
                      ? `休整 ${marchCooldown} 季`
                      : `CD ${marchCooldown}t`
                    : isFinalCity
                      ? locale === 'zh'
                        ? `决战${selected.name.zh}(1令)`
                        : `Final ${selected.name.en}`
                      : locale === 'zh'
                        ? `攻${selected.name.zh}(1令)`
                        : `Attack ${selected.name.en}`}
              </button>
            </div>
            <div
              className="flex flex-wrap items-center justify-between gap-x-2 text-[9.5px] leading-tight text-[#6a5b48] tabular-nums"
              data-testid="map-battle-preview"
            >
              <span>
                {locale === 'zh'
                  ? `胜: 兵-${preview.winArmyMin}~${preview.winArmyMax} 粮+${preview.winGrain} 望+${preview.winFame} 关系${preview.winMood}`
                  : `Win: A-${preview.winArmyMin}~${preview.winArmyMax} G+${preview.winGrain} F+${preview.winFame} Mood${preview.winMood}`}
              </span>
              <span className="text-[#a82b20]">
                {locale === 'zh'
                  ? `败: 兵-${preview.loseArmy} 望${preview.loseFame}`
                  : `Lose: A-${preview.loseArmy} F${preview.loseFame}`}
              </span>
            </div>
          </>
        ) : (
          <span className="text-[#766855]">
            {marchLockedEarly
              ? locale === 'zh'
                ? `整军阶段（第${MARCH_UNLOCK_TURN}季解锁出兵）· 占满7城一统天下`
                : `Prep phase (march unlocks S${MARCH_UNLOCK_TURN}) · Hold 7 cities to unify`
              : marchOnCooldown
                ? locale === 'zh'
                  ? `大军休整中（还剩${marchCooldown}季可再攻城）`
                  : `Armies resting (${marchCooldown} season CD before next march)`
                : locale === 'zh'
                  ? '点击红圈敌城查看胜负预估并出兵 · 占满 7 城即一统天下'
                  : 'Tap ringed enemy city to preview & attack · Hold 7 cities to unify'}
          </span>
        )}
      </div>
    </div>
  );
}
