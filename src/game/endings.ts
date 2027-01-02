import { EndingDef, EndingId } from './types';

export const ALL_ENDINGS: EndingDef[] = [
  {
    id: 'grain_low',
    isVictory: false,
    seal: { zh: '饥', en: 'FAMINE' },
    title: { zh: '易子而食', en: 'Starved Citadel' },
    epitaph: { zh: '仓廪空虚，饿殍满道', en: 'Empty Granaries, Silent Streets' },
    summary: {
      zh: '最后一口谷米也耗尽了。城中哗变，守卒深夜打开北门，孤城未待敌军来攻便已倾覆。',
      en: 'The final sack of millet ran dry. Starving soldiers opened the north gate before any siege engine arrived.',
    },
    hint: { zh: '粮草归零', en: 'Grain reaches 0' },
  },
  {
    id: 'grain_high',
    isVictory: false,
    seal: { zh: '寇', en: 'PLUNDER' },
    title: { zh: '满仓招寇', en: 'Plundered Granary' },
    epitaph: { zh: '怀璧其罪，粮多惹祸', en: 'Wealth Invites the Wolf' },
    summary: {
      zh: '你囤下了远超一县之用的谷粮。消息传遍荆襄，各路军马蜂拥而至，将孤城洗劫一空。',
      en: 'Word of your overflowing storehouses crossed the Han River. Rival armies descended to seize the harvest.',
    },
    hint: { zh: '粮草爆满', en: 'Grain reaches 100' },
  },
  {
    id: 'people_low',
    isVictory: false,
    seal: { zh: '离', en: 'DESERT' },
    title: { zh: '众叛亲离', en: 'Abandoned Gates' },
    epitaph: { zh: '水能载舟，亦能覆舟', en: 'The Tide Turns Against You' },
    summary: {
      zh: '苛政与重赋耗尽了最后一丝忍耐。乡绅与百姓悄悄递上降书，你在寂静的县衙中被绑送敌营。',
      en: 'Heavy levies broke the townsfolk. At midnight, villagers delivered the keys of the wall to your rival.',
    },
    hint: { zh: '民心归零', en: 'People reaches 0' },
  },
  {
    id: 'people_high',
    isVictory: false,
    seal: { zh: '拥', en: 'CROWN' },
    title: { zh: '黄袍加身', en: 'Reluctant Usurper' },
    epitaph: { zh: '百姓爱戴，诸侯难容', en: 'Too Beloved to Survive' },
    summary: {
      zh: '万民请愿奉你为州牧，甚至有人私缝龙纹。流言一夜传至许昌与江东，大军借讨逆之名踏平了城池。',
      en: 'The people hailed you as their savior. Rumors of a new lord sped to the capitals, drawing a punitive crusade.',
    },
    hint: { zh: '民心爆满', en: 'People reaches 100' },
  },
  {
    id: 'army_low',
    isVictory: false,
    seal: { zh: '破', en: 'FALL' },
    title: { zh: '孤城破灭', en: 'Fallen Ramparts' },
    epitaph: { zh: '无兵可守，烽火吞城', en: 'Walls Without Shields' },
    summary: {
      zh: '城墙上只剩残破旗帜与几位老卒。乱军一夜翻过土垒，县志上只留下一行匆匆的亡城记录。',
      en: 'Barely a dozen tired guards held the parapet. Raiders scaled the earthen wall before dawn.',
    },
    hint: { zh: '兵力归零', en: 'Army reaches 0' },
  },
  {
    id: 'army_high',
    isVictory: false,
    seal: { zh: '叛', en: 'COUP' },
    title: { zh: '鸠占鹊巢', en: "General's Coup" },
    epitaph: { zh: '兵权太重，反受其乱', en: 'Swords Turn Inward' },
    summary: {
      zh: '麾下精兵强将威震一郡，却再也不听文官号令。偏将一声令下，你被礼送出境，改名换姓终老。',
      en: 'Your garrison grew stronger than your authority. One quiet morning, your chief general claimed the seal.',
    },
    hint: { zh: '兵力爆满', en: 'Army reaches 100' },
  },
  {
    id: 'fame_low',
    isVictory: false,
    seal: { zh: '忘', en: 'FADE' },
    title: { zh: '籍籍无名', en: 'Erased from Annals' },
    epitaph: { zh: '无人问津，沦为筹码', en: 'A Forgotten Pawn' },
    summary: {
      zh: '三方诸侯在酒宴上随手划界，把你治下的小城当作陪嫁筹码交换出去，连你的名字都无人提起。',
      en: 'Warlords traded your county over wine as a minor concession. History never bothered to record your name.',
    },
    hint: { zh: '名望归零', en: 'Fame reaches 0' },
  },
  {
    id: 'fame_high',
    isVictory: false,
    seal: { zh: '忌', en: 'DREAD' },
    title: { zh: '功高震主', en: 'Marked for Death' },
    epitaph: { zh: '木秀于林，风必摧之', en: 'The Tallest Tree Breaks' },
    summary: {
      zh: '你的贤名传遍四海，却同时惊动了魏、蜀、吴三位枭雄。一道密诏与一杯毒酒，同日抵达县衙。',
      en: 'Your fame eclipsed neighboring governors. A gilded decree and a cup of poisoned wine arrived on the same day.',
    },
    hint: { zh: '名望爆满', en: 'Fame reaches 100' },
  },
  {
    id: 'victory_three_kingdoms',
    isVictory: true,
    seal: { zh: '分', en: 'TRIUMPH' },
    title: { zh: '天下三分', en: 'Three Kingdoms Dawn' },
    epitaph: { zh: '夹缝十二载，终见鼎足立', en: 'Survived Twelve Years of Fire' },
    summary: {
      zh: '公元二百二十年，曹魏、蜀汉、东吴鼎足而立。你在三大巨头的阴影下守住了整座孤城，青史铭记。',
      en: 'In 220 AD, Wei, Shu, and Wu settled into balance. Your small city outlasted every storm, etched into history.',
    },
    hint: { zh: '撑过建安十三年至220年（48季）', en: 'Survive all 48 seasons (208–220 AD)' },
  },
  {
    id: 'victory_unify',
    isVictory: true,
    seal: { zh: '统', en: 'UNIFY' },
    title: { zh: '一统天下', en: 'Realm Unified' },
    epitaph: { zh: '横扫九州，天下归心', en: 'Nine Provinces Under One Banner' },
    summary: {
      zh: '挥师平定九州重镇，提前终结乱世烽烟。你的威名传遍天下，青史铭记此役。',
      en: 'Sweeping across the realm, your banners ended the era of division early and forged lasting peace.',
    },
    hint: { zh: '攻占 7 座城池提前一统', en: 'Capture 7 of 9 cities to unify early' },
  },
  {
    id: 'victory_hermit',
    isVictory: true,
    isSecret: true,
    seal: { zh: '隐', en: 'HERMIT' },
    title: { zh: '乱世桃源', en: 'Peach Blossom Haven' },
    epitaph: { zh: '不争天下，自成桃源', en: 'Free of Warlords and Crowns' },
    summary: {
      zh: '天下三分尘埃落定，你却未向任何一方低头。挂印辞官归隐山林，身后是一座安居乐业的孤城。',
      en: 'When the dust settled in 220 AD, you owed no warlord a debt. Hanging up your seal, you left a city at peace.',
    },
    hint: {
      zh: '通关且三方皆中立以上、留1枚锦囊，并达成32季均衡或完成救疫与借城链',
      en: 'Win with all factions ≥0, 1+ tactic left, and 32 balanced seasons or mercy+loan chains',
    },
  },
];

export const ENDINGS_BY_ID: Record<EndingId, EndingDef> = ALL_ENDINGS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<EndingId, EndingDef>
);
