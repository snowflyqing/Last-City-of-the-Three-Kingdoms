import {
  DefenseLane,
  DefenseLaneId,
  EnemyUnitType,
  FactionKey,
  FactionMood,
  MapNode,
  MapNodeId,
} from './types';

export const DOMINATION_THRESHOLD = 7; // Own 7+ of 9 nodes for early Unification Victory!

interface NodeTemplate {
  id: MapNodeId;
  name: { zh: string; en: string };
  type: MapNode['type'];
  x: number;
  y: number;
  neighbors: MapNodeId[];
  defaultOwner: FactionKey;
  isCapital?: boolean;
}

const NODE_TEMPLATES: NodeTemplate[] = [
  {
    id: 'jizhou',
    name: { zh: '冀州', en: 'Jizhou' },
    type: 'barracks',
    x: 84,
    y: 44,
    neighbors: ['xuchang', 'hanzhong'],
    defaultOwner: 'wei',
  },
  {
    id: 'xuchang',
    name: { zh: '许昌', en: 'Xuchang' },
    type: 'hub',
    x: 220,
    y: 36,
    neighbors: ['jizhou', 'xuzhou', 'guchang'],
    defaultOwner: 'wei',
  },
  {
    id: 'xuzhou',
    name: { zh: '徐州', en: 'Xuzhou' },
    type: 'grain',
    x: 356,
    y: 46,
    neighbors: ['xuchang', 'huainan'],
    defaultOwner: 'wei',
  },
  {
    id: 'hanzhong',
    name: { zh: '汉中', en: 'Hanzhong' },
    type: 'pass',
    x: 78,
    y: 112,
    neighbors: ['jizhou', 'guchang', 'chengdu'],
    defaultOwner: 'shu',
  },
  {
    id: 'guchang',
    name: { zh: '孤城', en: 'Last City' },
    type: 'capital',
    x: 220,
    y: 112,
    neighbors: ['xuchang', 'hanzhong', 'huainan', 'jingzhou'],
    defaultOwner: 'wei',
    isCapital: true,
  },
  {
    id: 'huainan',
    name: { zh: '淮南', en: 'Huainan' },
    type: 'pass',
    x: 362,
    y: 112,
    neighbors: ['xuzhou', 'guchang', 'jianye'],
    defaultOwner: 'wu',
  },
  {
    id: 'chengdu',
    name: { zh: '成都', en: 'Chengdu' },
    type: 'grain',
    x: 84,
    y: 180,
    neighbors: ['hanzhong', 'jingzhou'],
    defaultOwner: 'shu',
  },
  {
    id: 'jingzhou',
    name: { zh: '荆州', en: 'Jingzhou' },
    type: 'grain',
    x: 220,
    y: 184,
    neighbors: ['chengdu', 'guchang', 'jianye'],
    defaultOwner: 'shu',
  },
  {
    id: 'jianye',
    name: { zh: '建业', en: 'Jianye' },
    type: 'barracks',
    x: 356,
    y: 180,
    neighbors: ['huainan', 'jingzhou'],
    defaultOwner: 'wu',
  },
];

export function createInitialMap(kingdom: FactionKey): MapNode[] {
  return NODE_TEMPLATES.map((tpl) => {
    let owner: FactionKey = tpl.defaultOwner;
    let garrison = 2;

    if (tpl.id === 'guchang') {
      owner = kingdom;
      garrison = 3;
    } else if (kingdom === 'wei' && tpl.id === 'xuchang') {
      owner = 'wei';
      garrison = 3;
    } else if (kingdom === 'shu' && tpl.id === 'jingzhou') {
      owner = 'shu';
      garrison = 2;
    } else if (kingdom === 'wu' && tpl.id === 'huainan') {
      owner = 'wu';
      garrison = 2;
    }

    // Balance initial rival strongholds so every kingdom starts with 3-4 adjacent border targets
    if (kingdom === 'wei' && tpl.id === 'hanzhong') owner = 'shu';
    if (kingdom === 'wei' && tpl.id === 'huainan') owner = 'wu';
    if (kingdom === 'shu' && tpl.id === 'xuchang') owner = 'wei';
    if (kingdom === 'shu' && tpl.id === 'huainan') owner = 'wu';
    if (kingdom === 'wu' && tpl.id === 'jingzhou') owner = 'shu';
    if (kingdom === 'wu' && tpl.id === 'xuchang') owner = 'wei';

    return {
      id: tpl.id,
      name: { ...tpl.name },
      type: tpl.type,
      owner,
      garrison,
      x: tpl.x,
      y: tpl.y,
      neighbors: [...tpl.neighbors],
      isCapital: tpl.isCapital,
    };
  });
}

export function getNodeById(nodes: MapNode[], id: MapNodeId): MapNode {
  return nodes.find((n) => n.id === id) ?? nodes[0];
}

export function countOwnedNodes(nodes: MapNode[], kingdom: FactionKey): number {
  return nodes.filter((n) => n.owner === kingdom).length;
}

export function getAttackableNodes(nodes: MapNode[], kingdom: FactionKey): MapNode[] {
  const ownedIds = new Set(nodes.filter((n) => n.owner === kingdom).map((n) => n.id));
  return nodes.filter(
    (n) => n.owner !== kingdom && n.neighbors.some((nb) => ownedIds.has(nb))
  );
}

export function isAttackable(nodes: MapNode[], kingdom: FactionKey, targetId: MapNodeId): boolean {
  const target = getNodeById(nodes, targetId);
  if (target.owner === kingdom) return false;
  return target.neighbors.some((nb) => getNodeById(nodes, nb).owner === kingdom);
}

export function getMapIncome(
  nodes: MapNode[],
  kingdom: FactionKey
): { grain: number; army: number; fame: number; passCount: number } {
  let grain = 0;
  let army = 0;
  let fame = 0;
  let passCount = 0;
  for (const n of nodes) {
    if (n.owner !== kingdom) continue;
    if (n.type === 'grain') grain += 2;
    else if (n.type === 'barracks') army += 2;
    else if (n.type === 'hub') fame += 2;
    else if (n.type === 'pass') passCount += 1;
    else if (n.type === 'capital') {
      grain += 1;
      fame += 1;
    }
  }
  return { grain, army, fame, passCount };
}

export function pickEnemyMarch(
  nodes: MapNode[],
  kingdom: FactionKey,
  turn: number,
  rng: () => number
): { from: MapNodeId; to: MapNodeId } | null {
  const pairs: { from: MapNodeId; to: MapNodeId; priority: number }[] = [];
  for (const node of nodes) {
    if (node.owner !== kingdom) continue;
    for (const nbId of node.neighbors) {
      const nb = getNodeById(nodes, nbId);
      if (nb.owner !== kingdom) {
        pairs.push({
          from: nb.id,
          to: node.id,
          priority: node.isCapital ? 2 : 1,
        });
      }
    }
  }
  if (pairs.length === 0) return null;
  const idx = Math.floor((rng() * pairs.length + turn) % pairs.length);
  const chosen = pairs[Math.max(0, Math.min(pairs.length - 1, idx))];
  return { from: chosen.from, to: chosen.to };
}

const LANE_DEFS: { id: DefenseLaneId; name: { zh: string; en: string } }[] = [
  { id: 'north', name: { zh: '北门', en: 'North' } },
  { id: 'west', name: { zh: '西门', en: 'West' } },
  { id: 'south', name: { zh: '南门', en: 'South' } },
];

const UNIT_CYCLE: EnemyUnitType[] = ['cavalry', 'infantry', 'siege'];

export function generateDefenseWave(
  turn: number,
  kingdom: FactionKey,
  factions: FactionMood,
  passCount: number,
  rng: () => number
): DefenseLane[] {
  const rivals: FactionKey[] = (['wei', 'shu', 'wu'] as FactionKey[]).filter((f) => f !== kingdom);
  const hostileRivals = rivals.filter((f) => factions[f] <= -1);
  const activeAttacker = (idx: number): FactionKey => {
    const pool = hostileRivals.length > 0 ? hostileRivals : rivals;
    return pool[idx % pool.length];
  };

  // Early game: 2 threatened lanes; Mid/Late or final siege: all 3 lanes heated!
  const activeLaneCount = turn >= 20 || turn % 4 === 0 ? 3 : 2;
  const calmIdx = activeLaneCount === 2 ? Math.floor(rng() * 3) : -1;
  const baseThreat = turn >= 36 ? 3 : turn >= 16 ? 2 : 1;

  return LANE_DEFS.map((lane, i) => {
    if (i === calmIdx) {
      return {
        id: lane.id,
        name: { ...lane.name },
        threat: 0,
        unitType: UNIT_CYCLE[(turn + i) % 3],
        attacker: activeAttacker(i),
        defenders: 0,
        lastResult: 'calm',
      };
    }

    const extra = turn >= 8 && rng() > 0.52 ? 1 : 0;
    const passMitigation = passCount > 0 && i === 0 ? 1 : 0;
    const threat = Math.max(1, Math.min(3, baseThreat + extra - passMitigation));

    return {
      id: lane.id,
      name: { ...lane.name },
      threat,
      unitType: UNIT_CYCLE[Math.floor((rng() * 3 + turn + i) % 3)],
      attacker: activeAttacker(i),
      defenders: 0,
      lastResult: undefined,
    };
  });
}

export function getUnitLabel(unit: EnemyUnitType, locale: 'zh' | 'en'): string {
  if (unit === 'cavalry') return locale === 'zh' ? '骑兵' : 'Cavalry';
  if (unit === 'siege') return locale === 'zh' ? '攻城' : 'Siege';
  return locale === 'zh' ? '步卒' : 'Infantry';
}
