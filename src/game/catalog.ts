import { AdvisorDef, AdvisorId, FactionKey, KingdomDef, StratagemDef, StratagemId } from './types';

export const KINGDOM_DEFS: Record<FactionKey, KingdomDef> = {
  wei: {
    id: 'wei',
    seal: { zh: '魏', en: 'WEI' },
    name: { zh: '曹魏', en: 'Cao Wei' },
    magistrateTitle: { zh: '曹魏太守', en: 'Magistrate of Wei' },
    perk: {
      zh: '每春兵力+2 · 征调时民心更紧',
      en: '+2 Army each Spring · Stricter levies',
    },
    color: '#344a63',
    initialStats: { grain: 52, people: 46, army: 56, fame: 46 },
    initialFactions: { wei: 1, shu: -1, wu: 0 },
  },
  shu: {
    id: 'shu',
    seal: { zh: '蜀', en: 'SHU' },
    name: { zh: '蜀汉', en: 'Shu Han' },
    magistrateTitle: { zh: '蜀汉太守', en: 'Magistrate of Shu' },
    perk: {
      zh: '民心/名望收益+2 · 兵粮偏紧',
      en: '+2 bonus People/Fame gains · Lean stores',
    },
    color: '#2f5a44',
    initialStats: { grain: 46, people: 56, army: 44, fame: 54 },
    initialFactions: { wei: -1, shu: 1, wu: 0 },
  },
  wu: {
    id: 'wu',
    seal: { zh: '吴', en: 'WU' },
    name: { zh: '东吴', en: 'Eastern Wu' },
    magistrateTitle: { zh: '东吴太守', en: 'Magistrate of Wu' },
    perk: {
      zh: '遣使冷却缩至2季 · 粮运更稳',
      en: 'Envoy cooldown 2 turns · Lighter winter',
    },
    color: '#8a3a26',
    initialStats: { grain: 56, people: 48, army: 50, fame: 46 },
    initialFactions: { wei: -1, shu: 0, wu: 1 },
  },
};

export const KINGDOM_LIST: KingdomDef[] = [
  KINGDOM_DEFS.wei,
  KINGDOM_DEFS.shu,
  KINGDOM_DEFS.wu,
];

export const ADVISOR_DEFS: Record<AdvisorId, AdvisorDef> = {
  quartermaster: {
    id: 'quartermaster',
    seal: { zh: '仓', en: 'GRAIN' },
    name: { zh: '军需老吏', en: 'Quartermaster' },
    perk: {
      zh: '每春屯粮+3 · 解锁后勤密策',
      en: '+3 Grain each Spring · Supply secrets',
    },
    accent: '#8f6b32',
  },
  tactician: {
    id: 'tactician',
    seal: { zh: '谋', en: 'PLOT' },
    name: { zh: '游方毒士', en: 'Dark Tactician' },
    perk: {
      zh: '开局解锁狠招密策 · 声望波动更大',
      en: 'Unlocks cunning 3rd options · Bold Fame',
    },
    accent: '#a82b20',
  },
  elder: {
    id: 'elder',
    seal: { zh: '仁', en: 'MERCY' },
    name: { zh: '仁厚里正', en: 'Kind Elder' },
    perk: {
      zh: '冬荒耗粮减半 · 民心更易稳固',
      en: 'Winter drain halved · Calmer folk',
    },
    accent: '#35594f',
  },
};

export const ADVISOR_LIST: AdvisorDef[] = [
  ADVISOR_DEFS.quartermaster,
  ADVISOR_DEFS.tactician,
  ADVISOR_DEFS.elder,
];

export const STRATAGEM_DEFS: Record<StratagemId, StratagemDef> = {
  empty_fort: {
    id: 'empty_fort',
    name: { zh: '《空城计》', en: 'Empty Fort' },
    shortName: { zh: '空城计', en: 'Empty Fort' },
    effect: {
      zh: '本季免兵力/名望损耗，并得名望+6',
      en: 'Blocks Army/Fame losses this turn (+6 Fame)',
    },
  },
  borrow_arrows: {
    id: 'borrow_arrows',
    name: { zh: '《草船借箭》', en: 'Straw Boats' },
    shortName: { zh: '借箭', en: 'Straw Boats' },
    effect: {
      zh: '下笔兵/粮损耗反转为正向收益',
      en: 'Flips next Army/Grain loss into gain',
    },
  },
  hidden_passage: {
    id: 'hidden_passage',
    name: { zh: '《暗度陈仓》', en: 'Hidden Pass' },
    shortName: { zh: '陈仓', en: 'Hidden Pass' },
    effect: {
      zh: '跳过本季奏折，偷渡粮草+8 民心+4',
      en: 'Skips this card & smuggles +8 Grain, +4 People',
    },
  },
  chain_plot: {
    id: 'chain_plot',
    name: { zh: '《连环计》', en: 'Chain Plot' },
    shortName: { zh: '连环计', en: 'Chain Plot' },
    effect: {
      zh: '所有敌视/猜忌势力态度+1',
      en: 'Lifts every Wary/Hostile faction by +1',
    },
  },
};

export const STRATAGEM_POOL: StratagemId[] = [
  'empty_fort',
  'borrow_arrows',
  'hidden_passage',
  'chain_plot',
];

export function getStartingStratagem(advisorId: AdvisorId): StratagemId {
  if (advisorId === 'quartermaster') return 'hidden_passage';
  if (advisorId === 'tactician') return 'empty_fort';
  return 'borrow_arrows';
}
