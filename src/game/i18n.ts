import { FactionKey, Locale, StatKey } from './types';

export const SEASONS_ZH = ['春', '夏', '秋', '冬'] as const;
export const SEASONS_EN = ['Spring', 'Summer', 'Autumn', 'Winter'] as const;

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
    startGame: '开始执政',
    continueHint: '点击按钮、拖拽奏折或按 ← / → 键批阅',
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
    stratagemHint: '缓兵改奏 · 稳住四维并换一张奏折',
    stratagemAdBtn: '求一计（广告）',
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
    copiedToast: '战绩已复制，可粘贴分享',
    noEndingUnlocked: '尚未解锁此结局',
    secretLabel: '隐藏',
    victoryLabel: '通关',
    failLabel: '落幕',
    advisorJoinedToast: '名士来投，赐锦囊一枚',
    stratagemUsedToast: '启用锦囊，暂缓危机',
    dangerLow: '告急',
    dangerHigh: '过盛',
    dangerZeroTitle: '归零或爆满皆会败亡',
    yearShort: '年',
    winterNote: '冬耗粮',
    hostileRaidNote: '敌袭扣',
    eraEarly: '初乱',
    eraMid: '群雄争锋',
    eraLate: '烽火连天',
  },
  en: {
    gameTitle: 'Last City',
    gameSubtitle: 'Three Kingdoms · 208–220 AD',
    hookLine: 'Cao Cao demands your grain. Yield or refuse?',
    startGame: 'Take Office',
    continueHint: 'Click buttons, drag the scroll, or press ← / →',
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
    stratagemHint: 'Stabilize critical stats and draw a new memorial',
    stratagemAdBtn: 'Request Aid (Ad)',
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
    copiedToast: 'Result copied for sharing',
    noEndingUnlocked: 'Ending not yet discovered',
    secretLabel: 'Secret',
    victoryLabel: 'Victory',
    failLabel: 'Ending',
    advisorJoinedToast: 'A sage joins your court (+1 Stratagem)',
    stratagemUsedToast: 'Stratagem played — crisis averted',
    dangerLow: 'Low',
    dangerHigh: 'Overfull',
    dangerZeroTitle: 'Zero or 100 ends your reign',
    yearShort: 'AD',
    winterNote: 'Winter',
    hostileRaidNote: 'Raid',
    eraEarly: 'Storms',
    eraMid: 'Escalating',
    eraLate: 'All-Out War',
  },
} as const;
