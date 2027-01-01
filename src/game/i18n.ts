import { FactionKey, Locale, StatKey } from './types';

export const SEASONS_ZH = ['春', '夏', '秋', '冬'] as const;
export const SEASONS_EN = ['Spring', 'Summer', 'Autumn', 'Winter'] as const;

export type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter';

export function getSeasonKey(turn: number): SeasonKey {
  const index = Math.max(0, Math.floor(turn) - 1) % 4;
  return (['spring', 'summer', 'autumn', 'winter'] as const)[index];
}

export function formatTurnDate(turn: number, locale: Locale): string {
  const clamped = Math.max(1, Math.min(48, Math.floor(turn)));
  const index = clamped - 1;
  const year = 208 + Math.floor(index / 4);
  const seasonIdx = index % 4;
  if (locale === 'zh') {
    const jianAn = 13 + Math.floor(index / 4);
    return `建安${toChineseNumber(jianAn)}年 · ${SEASONS_ZH[seasonIdx]}`;
  }
  return `${year} AD · ${SEASONS_EN[seasonIdx]}`;
}

export function formatYearShort(turn: number, locale: Locale): string {
  const index = Math.max(0, Math.floor(turn) - 1);
  const year = 208 + Math.floor(index / 4);
  return locale === 'zh' ? `${year}年` : `${year}`;
}

function toChineseNumber(n: number): string {
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (n <= 10) return n === 10 ? '十' : digits[n];
  if (n < 20) return `十${digits[n - 10]}`;
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${digits[tens]}十${ones > 0 ? digits[ones] : ''}`;
}

export const STAT_LABELS: Record<StatKey, { zh: string; en: string }> = {
  grain: { zh: '粮草', en: 'Grain' },
  people: { zh: '民心', en: 'People' },
  army: { zh: '兵力', en: 'Army' },
  fame: { zh: '名望', en: 'Fame' },
};

export const FACTION_LABELS: Record<FactionKey, { zh: string; en: string }> = {
  wei: { zh: '曹', en: 'Wei' },
  shu: { zh: '刘', en: 'Shu' },
  wu: { zh: '孙', en: 'Wu' },
};

export const MOOD_LABELS: Record<number, { zh: string; en: string }> = {
  [-2]: { zh: '敌视', en: 'Hostile' },
  [-1]: { zh: '猜忌', en: 'Wary' },
  0: { zh: '中立', en: 'Neutral' },
  1: { zh: '示好', en: 'Warm' },
  2: { zh: '结盟', en: 'Allied' },
};

export const UI_TEXT = {
  zh: {
    gameTitle: '乱世孤城',
    gameSubtitle: '建安十三年 · 208–220',
    hookLine: '曹操借粮，给还是不给？',
    chooseKingdom: '择主归附',
    chooseAdvisor: '择一幕僚',
    homeTag: '本',
    springArmyNote: '春训兵',
    startGame: '开始执政',
    continueHint: '夺城沙盘 · 布防兵符 · 令箭施政 · 阵前落印',
    bestRecord: '最高执政',
    seasonUnit: '季',
    unlockedEndings: '结局图鉴',
    langSwitch: 'EN',
    soundOn: '静音',
    soundOff: '开启音效',
    pause: '暂停',
    resume: '继续',
    restart: '重开',
    backToTitle: '返回封面',
    endingsTitle: '结局图鉴',
    close: '关闭',
    seasonProgress: '季',
    ofTotal: '/ 48',
    stratagemBtn: '锦囊',
    stratagemEmpty: '无锦囊',
    stratagemHint: '点击施展当前战术锦囊',
    stratagemAdBtn: '求一计（广告）',
    diplomacyBtn: '遣使',
    diplomacyTitle: '主动遣使外交',
    diplomacySub: '打破被动局面，每 3 季可出使一次',
    diplomacyCooldownLabel: '冷却',
    diplomacyGiftTitle: '厚礼示好',
    diplomacyGiftDesc: '耗粮草 -8，令最敌对一方态度 +1（并得名望 +4）',
    diplomacyMarketTitle: '开市通商',
    diplomacyMarketDesc: '调兵护商（兵力 -7），换取粮草 +11、民心 +5',
    diplomacyRumorTitle: '离间风声',
    diplomacyRumorDesc: '耗名望 -7，缓和所有敌视势力各 +1，并获粟米 +6',
    forecastLabel: '军情预告',
    nextSeason: '下季',
    inTwoSeasons: '两季后',
    thirdChoiceTag: '密策',
    buffEmptyFort: '空城计生效：本季免兵力/名望损耗',
    buffBorrowArrows: '草船借箭生效：下笔兵/粮损耗转为收益',
    streakLabel: '稳政连击',
    advisorBadge: '幕僚',
    crisisAlert: '大军压境',
    swipeLeftHint: '左滑',
    swipeRightHint: '右滑',
    pausedTitle: '暂歇片刻',
    pausedDesc: '孤城灯火未熄，随时可再批奏折。',
    victoryTag: '守城大成',
    defeatTag: '孤城落幕',
    chronicleTitle: '太守列传',
    tenureLabel: '执政时长',
    bestLabel: '历史最佳',
    newBest: '新纪录',
    newEnding: '新解锁结局',
    decisionsLabel: '关键批阅',
    advisorsLabel: '延揽贤才',
    noneText: '无',
    playAgain: '再守一城',
    viewEndings: '查看图鉴',
    shareBtn: '复制战绩',
    copiedToast: '战绩已复制',
    noEndingUnlocked: '尚未解锁此结局',
    secretLabel: '隐藏',
    victoryLabel: '通关',
    failLabel: '落幕',
    advisorJoinedToast: '名士来投，赐新锦囊',
    diplomacyDoneToast: '使者已出发，局势生变',
    dangerLow: '告急',
    dangerHigh: '过盛',
    dangerZeroTitle: '归零或爆满皆会败亡',
    yearShort: '年',
    winterNote: '冬耗粮',
    hostileRaidNote: '敌袭扣',
    springNote: '春屯',
    elderWinterNote: '仁政减半',
  },
  en: {
    gameTitle: 'Last City',
    gameSubtitle: 'Three Kingdoms · 208–220 AD',
    hookLine: 'Cao Cao demands your grain. Yield or refuse?',
    chooseKingdom: 'Swear Allegiance',
    chooseAdvisor: 'Advisor',
    homeTag: 'Home',
    springArmyNote: 'Drill',
    startGame: 'Take Office',
    continueHint: 'Map Conquest · Gate Defense · 3 Tallies · Battle Duels',
    bestRecord: 'Best Reign',
    seasonUnit: 'seasons',
    unlockedEndings: 'Endings',
    langSwitch: '中',
    soundOn: 'Mute',
    soundOff: 'Unmute',
    pause: 'Pause',
    resume: 'Resume',
    restart: 'Restart',
    backToTitle: 'Title',
    endingsTitle: 'Chronicle of Endings',
    close: 'Close',
    seasonProgress: 'S',
    ofTotal: '/ 48',
    stratagemBtn: 'Stratagem',
    stratagemEmpty: 'No Tactic',
    stratagemHint: 'Click to trigger a named tactic',
    stratagemAdBtn: 'Request Aid (Ad)',
    diplomacyBtn: 'Envoy',
    diplomacyTitle: 'Dispatch an Envoy',
    diplomacySub: 'Act proactively once every 3 seasons',
    diplomacyCooldownLabel: 'CD',
    diplomacyGiftTitle: 'Tribute Gift',
    diplomacyGiftDesc: 'Pay -8 Grain to warm your most hostile faction +1 (+4 Fame)',
    diplomacyMarketTitle: 'Open Market',
    diplomacyMarketDesc: 'Assign -7 Army escort to gain +11 Grain & +5 People',
    diplomacyRumorTitle: 'Sow Discord',
    diplomacyRumorDesc: 'Spend -7 Fame to lift every hostile faction +1 (+6 Grain)',
    forecastLabel: 'Intel',
    nextSeason: 'Next',
    inTwoSeasons: '+2',
    thirdChoiceTag: 'Secret',
    buffEmptyFort: 'Empty Fort active: blocks Army/Fame losses',
    buffBorrowArrows: 'Straw Boats active: flips next Army/Grain loss',
    streakLabel: 'Streak',
    advisorBadge: 'Advisor',
    crisisAlert: 'Siege Imminent',
    swipeLeftHint: 'Swipe Left',
    swipeRightHint: 'Swipe Right',
    pausedTitle: 'Paused',
    pausedDesc: 'The lantern burns steady. Resume whenever ready.',
    victoryTag: 'Victory',
    defeatTag: 'Reign Ended',
    chronicleTitle: 'Magistrate Chronicle',
    tenureLabel: 'Seasons Held',
    bestLabel: 'Best Record',
    newBest: 'New Best',
    newEnding: 'New Ending',
    decisionsLabel: 'Key Edicts',
    advisorsLabel: 'Advisors',
    noneText: 'None',
    playAgain: 'Play Again',
    viewEndings: 'View Endings',
    shareBtn: 'Copy Result',
    copiedToast: 'Copied',
    noEndingUnlocked: 'Ending not yet discovered',
    secretLabel: 'Secret',
    victoryLabel: 'Victory',
    failLabel: 'Ending',
    advisorJoinedToast: 'Sage joined — new tactic gained',
    diplomacyDoneToast: 'Envoy dispatched — balance shifted',
    dangerLow: 'Low',
    dangerHigh: 'Overfull',
    dangerZeroTitle: 'Zero or 100 ends your reign',
    yearShort: 'AD',
    winterNote: 'Winter',
    hostileRaidNote: 'Raid',
    springNote: 'Spring',
    elderWinterNote: 'Halved',
  },
} as const;
