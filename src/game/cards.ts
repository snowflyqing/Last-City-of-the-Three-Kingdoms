import { EventCard } from './types';

export const HOOK_CARD_ID = 'hook_cao_grain';

export const FINAL_CRISIS_IDS = [
  'crisis_final_1',
  'crisis_final_2',
  'crisis_final_3',
  'crisis_final_4',
] as const;

export const EVENT_CARDS: EventCard[] = [
  // 1. 首屏钩子卡：3秒懂玩法
  {
    id: HOOK_CARD_ID,
    speaker: { zh: '曹军使者', en: "Cao Cao's Envoy" },
    role: { zh: '北方急递', en: 'Northern Dispatch' },
    portrait: 'cao_envoy',
    tag: 'hook',
    text: {
      zh: '丞相南下，向贵县借粮三千石。给，还是不给？',
      en: 'Cao Cao marches south and demands 3,000 sacks of grain. Yield or refuse?',
    },
    left: {
      label: { zh: '咬牙给粮', en: 'Hand Over Grain' },
      stamp: { zh: '献', en: 'YIELD' },
      outcomeText: { zh: '车队北去，曹营暂时满意。', en: 'The carts roll north. Wei is appeased.' },
      effect: {
        stats: { grain: -14, people: -6, fame: 4 },
        factions: { wei: 1, shu: -1 },
        setFlags: ['cao_first_yield'],
      },
    },
    right: {
      label: { zh: '闭门拒借', en: 'Close the Gates' },
      stamp: { zh: '拒', en: 'DENY' },
      outcomeText: { zh: '使者拂袖而去，城中百姓暗自叫好。', en: 'The envoy storms off. Townsfolk quietly cheer.' },
      effect: {
        stats: { grain: 6, people: 8, army: -6, fame: 8 },
        factions: { wei: -1, shu: 1 },
        setFlags: ['cao_first_refuse'],
      },
    },
    third: {
      requireAdvisor: 'tactician',
      label: { zh: '掺沙交粮', en: 'Mix Chaff & Sand' },
      stamp: { zh: '诈', en: 'TRICK' },
      outcomeText: { zh: '账面足额交付，实则暗留半仓好米。', en: 'Ledger looks full; half the good millet stays home.' },
      effect: {
        stats: { grain: 4, fame: -6, army: 4 },
        factions: { wei: 0, shu: 1 },
        setFlags: ['cao_first_refuse'],
      },
    },
  },

  // === Story Chain 1: 刘备借城 → 借荆州不还 ===
  {
    id: 'chain_liu_loan',
    speaker: { zh: '刘备', en: 'Liu Bei' },
    role: { zh: '汉室宗亲', en: 'Imperial Uncle' },
    portrait: 'liu_bei',
    tag: 'chain',
    minTurn: 2,
    maxTurn: 28,
    excludeFlag: 'liu_lent_once',
    weight: 2.2,
    text: {
      zh: '孤军携十万百姓南渡，恳请借贵城一角暂歇。',
      en: 'My tired army shields countless refugees. Grant us a corner of your city to rest.',
    },
    left: {
      label: { zh: '开城相迎', en: 'Welcome Him' },
      stamp: { zh: '纳', en: 'ADMIT' },
      outcomeText: { zh: '流民泣谢，粮仓却骤然吃紧。', en: 'Refugees weep in thanks, straining your granaries.' },
      effect: {
        stats: { grain: -12, people: 14, fame: 10, army: 4 },
        factions: { shu: 1, wei: -1 },
        setFlags: ['liu_lent_once'],
      },
    },
    right: {
      label: { zh: '城外设棚', en: 'Camp Outside' },
      stamp: { zh: '缓', en: 'DELAY' },
      outcomeText: { zh: '只赠干粮布匹，稳住了城防。', en: 'You offer dry rations outside the walls.' },
      effect: {
        stats: { grain: -6, army: 4, fame: -6 },
        factions: { shu: 0 },
      },
    },
    third: {
      requireAdvisor: 'elder',
      label: { zh: '结义安民', en: 'Share Half-Hall' },
      stamp: { zh: '义', en: 'BOND' },
      outcomeText: { zh: '仅纳老弱入城、青壮协防，各方赞佩。', en: 'Elders enter, youths guard the wall—praised by all.' },
      effect: {
        stats: { grain: -4, people: 10, army: 6, fame: 6 },
        factions: { shu: 1 },
        setFlags: ['liu_lent_once'],
      },
    },
  },
  {
    id: 'chain_liu_jingzhou',
    speaker: { zh: '张飞', en: 'Zhang Fei' },
    role: { zh: '前部将领', en: 'Vanguard General' },
    portrait: 'general',
    tag: 'chain',
    requireFlag: 'liu_lent_once',
    excludeFlag: 'jingzhou_settled',
    weight: 3,
    text: {
      zh: '那年借的城池与军粮，刘皇叔说：“待取西川后定当奉还！”',
      en: '“About that borrowed garrison—Lord Liu swears he’ll return it after taking the west!”',
    },
    left: {
      label: { zh: '签字画押', en: 'Accept His IOU' },
      stamp: { zh: '信', en: 'TRUST' },
      outcomeText: { zh: '又一张写满仁义的借条锁进了箱底。', en: 'Another noble promise enters your locked chest.' },
      effect: {
        stats: { grain: -8, people: 6, fame: 10, army: -6 },
        factions: { shu: 1, wu: -1 },
        setFlags: ['jingzhou_settled'],
      },
    },
    right: {
      label: { zh: '当场讨要', en: 'Demand Repayment' },
      stamp: { zh: '索', en: 'CLAIM' },
      outcomeText: { zh: '对方留下两车盐铁，双方略生芥蒂。', en: 'They leave two carts of iron salt, coolness lingering.' },
      effect: {
        stats: { grain: 10, army: 6, fame: -8 },
        factions: { shu: -1, wu: 1 },
        setFlags: ['jingzhou_settled'],
      },
    },
  },

  // === Story Chain 2: 空食盒 → 荀彧夜访 ===
  {
    id: 'chain_empty_box',
    speaker: { zh: '魏府密使', en: 'Wei Courier' },
    role: { zh: '深夜叩门', en: 'Midnight Messenger' },
    portrait: 'cao_envoy',
    tag: 'easter_egg',
    minTurn: 4,
    maxTurn: 30,
    excludeFlag: 'empty_box_seen',
    weight: 2,
    text: {
      zh: '许昌送来一只精致漆盒，启封一看——竟是空的。',
      en: 'An ornate lacquer food box arrives from Xuchang. Inside, it is completely empty.',
    },
    left: {
      label: { zh: '照旧谢恩', en: 'Thank Politely' },
      stamp: { zh: '缄', en: 'SILENCE' },
      outcomeText: { zh: '你懂了他的暗示，默默收起食盒。', en: 'You understand the warning and bow in silence.' },
      effect: {
        stats: { fame: 6, people: -6, army: 6 },
        factions: { wei: 1 },
        setFlags: ['empty_box_seen', 'box_understood'],
      },
    },
    right: {
      label: { zh: '填满粟米退回', en: 'Fill & Return' },
      stamp: { zh: '还', en: 'RETURN' },
      outcomeText: { zh: '回敬“尚可食”，魏使变色而归。', en: 'You return it filled with millet. The envoy pales.' },
      effect: {
        stats: { grain: -8, fame: 12, people: 6 },
        factions: { wei: -1 },
        setFlags: ['empty_box_seen'],
      },
    },
  },
  {
    id: 'chain_xun_guest',
    speaker: { zh: '故吏', en: 'Old Clerk' },
    role: { zh: '荀令君门生', en: "Xun Yu's Disciple" },
    portrait: 'scholar',
    tag: 'chain',
    requireFlag: 'box_understood',
    excludeFlag: 'xun_guest_done',
    weight: 3,
    text: {
      zh: '恩师托我送来一份洛阳兵防图：“留给懂进退之人。”',
      en: '“My master sends a northern patrol map—for a magistrate who knows when to bend.”',
    },
    left: {
      label: { zh: '收图留人', en: 'Accept & Shelter' },
      stamp: { zh: '收', en: 'KEEP' },
      outcomeText: { zh: '得一份兵防要略，城防骤稳。', en: 'The patrol map fortifies your defenses.' },
      effect: {
        stats: { army: 12, fame: -6, grain: -4 },
        setFlags: ['xun_guest_done'],
        grantStratagem: 'chain_plot',
        advisorTitle: { zh: '颍川旧吏', en: 'Clerk of Yingchuan' },
      },
    },
    right: {
      label: { zh: '焚图送客', en: 'Burn & Decline' },
      stamp: { zh: '焚', en: 'BURN' },
      outcomeText: { zh: '不沾大族因果，求个夜夜安眠。', en: 'You stay clear of capital intrigue.' },
      effect: {
        stats: { people: 8, fame: -4, grain: 6 },
        setFlags: ['xun_guest_done'],
      },
    },
  },

  // === Story Chain 3: 落魄书生 → 借东风 ===
  {
    id: 'chain_drifter_scholar',
    speaker: { zh: '落魄书生', en: 'Wandering Scholar' },
    role: { zh: '自称观星', en: 'Stargazer' },
    portrait: 'strategist',
    tag: 'chain',
    minTurn: 3,
    maxTurn: 26,
    excludeFlag: 'scholar_met',
    weight: 2.2,
    text: {
      zh: '衣衫褴褛的青年拦马：“给我一斗米，今冬替你算一阵东风。”',
      en: 'A ragged scholar halts your horse: “One bushel of rice, and I’ll predict this winter’s east wind.”',
    },
    left: {
      label: { zh: '礼遇收留', en: 'Host Him' },
      stamp: { zh: '留', en: 'HOST' },
      outcomeText: { zh: '府中多了个整天盯云的怪人。', en: 'A quiet oddity now studies clouds from your roof.' },
      effect: {
        stats: { grain: -10, fame: 6 },
        setFlags: ['scholar_met', 'scholar_kept'],
      },
    },
    right: {
      label: { zh: '挥手驱逐', en: 'Send Away' },
      stamp: { zh: '遣', en: 'DISMISS' },
      outcomeText: { zh: '县衙哪有闲米养江湖术士。', en: 'No spare grain for wandering fortune-tellers.' },
      effect: {
        stats: { grain: 4, army: 4, fame: -6 },
        setFlags: ['scholar_met'],
      },
    },
  },
  {
    id: 'chain_east_wind',
    speaker: { zh: '观星客', en: 'The Stargazer' },
    role: { zh: '急登城楼', en: 'Rushes the Tower' },
    portrait: 'strategist',
    tag: 'chain',
    requireFlag: 'scholar_kept',
    excludeFlag: 'east_wind_used',
    weight: 3,
    text: {
      zh: '“今晚江面必起东南大风！趁火势劫敌船粮，可解燃眉之急。”',
      en: '“A fierce southeast wind rises tonight! Raid the enemy supply barges under cover of smoke.”',
    },
    left: {
      label: { zh: '依计行事', en: 'Heed His Plan' },
      stamp: { zh: '行', en: 'ACT' },
      outcomeText: { zh: '满载谷米的小舟趁夜顺风而归。', en: 'Barges return laden with grain before dawn.' },
      effect: {
        stats: { grain: 16, army: 6, fame: 8 },
        factions: { wu: 1, wei: -1 },
        setFlags: ['east_wind_used'],
        grantStratagem: 'borrow_arrows',
        advisorTitle: { zh: '江夏布衣', en: 'Star Reader' },
      },
    },
    right: {
      label: { zh: '按兵不动', en: 'Stay Put' },
      stamp: { zh: '守', en: 'HOLD' },
      outcomeText: { zh: '虽错失良机，好在城中无一伤亡。', en: 'No gain, yet not a single soldier is lost.' },
      effect: {
        stats: { people: 8, army: 6 },
        setFlags: ['east_wind_used'],
      },
    },
  },

  // === Story Chain 4: 细作潜入 → 反间 ===
  {
    id: 'chain_spy_caught',
    speaker: { zh: '捕头', en: 'Bailiff' },
    role: { zh: '南门擒获', en: 'South Gate Arrest' },
    portrait: 'spy',
    tag: 'chain',
    minTurn: 5,
    maxTurn: 36,
    excludeFlag: 'spy_handled',
    weight: 1.9,
    text: {
      zh: '搜出一名江东细作，袖里藏着贵城的兵力虚实图。',
      en: 'Guards seize an eastern spy carrying sketches of your walls and guard rotations.',
    },
    left: {
      label: { zh: '当众斩首', en: 'Execute Publicly' },
      stamp: { zh: '斩', en: 'EXECUTE' },
      outcomeText: { zh: '军心大振，只是孙营暗记了一笔账。', en: 'Morale steadies, though Wu remembers the insult.' },
      effect: {
        stats: { army: 10, people: -4, fame: 4 },
        factions: { wu: -1 },
        setFlags: ['spy_handled'],
      },
    },
    right: {
      label: { zh: '暗中反间', en: 'Turn Him Double' },
      stamp: { zh: '策', en: 'TURN' },
      outcomeText: { zh: '喂他一份假图，放归南岸。', en: 'You feed him forged numbers and let him slip south.' },
      effect: {
        stats: { grain: -6, fame: 8, army: 4 },
        factions: { wu: 1 },
        setFlags: ['spy_handled', 'spy_turned'],
      },
    },
  },
  {
    id: 'chain_spy_report',
    speaker: { zh: '暗桩密报', en: 'Double Agent' },
    role: { zh: '鸽信传书', en: 'Pigeon Post' },
    portrait: 'spy',
    tag: 'chain',
    requireFlag: 'spy_turned',
    excludeFlag: 'spy_paid_off',
    weight: 2.8,
    text: {
      zh: '昔日细作飞书而来：“江东水军今夜调防，可趁虚低价换铁。”',
      en: 'Your double agent writes: “The fleet shifts tonight—cheap iron is yours for the taking.”',
    },
    left: {
      label: { zh: '出资换铁', en: 'Buy the Iron' },
      stamp: { zh: '市', en: 'TRADE' },
      outcomeText: { zh: '一批精良甲刃悄悄入库。', en: 'Fresh blades quietly replenish the armory.' },
      effect: {
        stats: { grain: -10, army: 14 },
        setFlags: ['spy_paid_off'],
      },
    },
    right: {
      label: { zh: '转告曹营', en: 'Leak to Wei' },
      stamp: { zh: '卖', en: 'LEAK' },
      outcomeText: { zh: '换来魏军赏银，声望却惹争议。', en: 'Wei rewards the tip, though locals whisper.' },
      effect: {
        stats: { grain: 12, fame: -10 },
        factions: { wei: 1, wu: -1 },
        setFlags: ['spy_paid_off'],
      },
    },
  },

  // === Story Chain 5: 瘟疫 → 神医 ===
  {
    id: 'chain_plague',
    speaker: { zh: '坊正', en: 'Ward Elder' },
    role: { zh: '城西急报', en: 'West Ward Alert' },
    portrait: 'refugee',
    tag: 'chain',
    minTurn: 6,
    maxTurn: 38,
    excludeFlag: 'plague_started',
    weight: 1.8,
    text: {
      zh: '城西突发时疫，病倒数十户。封坊，还是开库熬药？',
      en: 'A fever sweeps the west ward. Seal the quarter or open reserves for medicine?',
    },
    left: {
      label: { zh: '开库熬药', en: 'Brew Medicine' },
      stamp: { zh: '救', en: 'TREAT' },
      outcomeText: { zh: '药香飘满街巷，仓粮见底不少。', en: 'Herbal smoke fills the alleys as stores dip.' },
      effect: {
        stats: { grain: -14, people: 12, fame: 8 },
        setFlags: ['plague_started', 'plague_mercy'],
      },
    },
    right: {
      label: { zh: '封坊隔离', en: 'Seal the Ward' },
      stamp: { zh: '封', en: 'SEAL' },
      outcomeText: { zh: '疫病未再蔓延，哭声却彻夜不断。', en: 'The illness stops spreading, at a bitter human cost.' },
      effect: {
        stats: { people: -12, army: 6, grain: 6 },
        setFlags: ['plague_started'],
      },
    },
  },
  {
    id: 'chain_doctor',
    speaker: { zh: '游方医者', en: 'Itinerant Physician' },
    role: { zh: '闻风而来', en: 'Arrives with Herbs' },
    portrait: 'doctor',
    tag: 'chain',
    requireFlag: 'plague_mercy',
    excludeFlag: 'doctor_done',
    weight: 2.8,
    text: {
      zh: '“闻太守倾仓救民，愿留方一卷，并赠随行药草。”',
      en: '“Hearing you spared no grain for the sick, I leave my formulas and dried herbs.”',
    },
    left: {
      label: { zh: '设为医馆', en: 'Open Clinic' },
      stamp: { zh: '立', en: 'FOUND' },
      outcomeText: { zh: '民心愈发凝聚，四乡病患纷纷求医。', en: 'Trust swells as neighboring villagers seek care.' },
      effect: {
        stats: { people: 10, army: 8, fame: 6, grain: -6 },
        setFlags: ['doctor_done'],
        advisorTitle: { zh: '南阳杏林', en: 'Herb Master' },
      },
    },
    right: {
      label: { zh: '药配军营', en: 'Supply the Army' },
      stamp: { zh: '军', en: 'EQUIP' },
      outcomeText: { zh: '伤兵速愈，战备更为齐整。', en: 'Wounded guards recover swiftly.' },
      effect: {
        stats: { army: 12, people: -4 },
        setFlags: ['doctor_done'],
      },
    },
  },

  // === Classic Three Kingdoms Easter Eggs ===
  {
    id: 'egg_empty_fort',
    speaker: { zh: '守城校尉', en: 'Gate Captain' },
    role: { zh: '兵临城下', en: 'Enemy at Gate' },
    portrait: 'strategist',
    tag: 'easter_egg',
    minTurn: 10,
    maxTurn: 42,
    weight: 1.5,
    text: {
      zh: '敌军前锋突至，城中却只剩老弱。不如大开城门，上楼抚琴？',
      en: 'An enemy vanguard arrives while the wall is half-empty. Open the gates and play the zither?',
    },
    left: {
      label: { zh: '豪赌空城计', en: 'Bluff Empty Fort' },
      stamp: { zh: '琴', en: 'BLUFF' },
      outcomeText: { zh: '敌将疑有伏兵，竟果真退去十里！', en: 'Fearing an ambush, the foe retreats ten miles!' },
      effect: {
        stats: { fame: 16, army: -4, people: 8 },
        factions: { wei: -1 },
      },
    },
    right: {
      label: { zh: '闭门抛石', en: 'Hurl Stones' },
      stamp: { zh: '石', en: 'DEFEND' },
      outcomeText: { zh: '老卒拼死拒敌，耗掉不少箭石。', en: 'Stubborn defense holds, costing precious arrows.' },
      effect: {
        stats: { army: -10, grain: -6, fame: -4 },
      },
    },
  },
  {
    id: 'egg_huarong',
    speaker: { zh: '败军猛将', en: 'Beaten Champion' },
    role: { zh: '雨夜过境', en: 'Rainy Pass' },
    portrait: 'general',
    tag: 'easter_egg',
    minTurn: 12,
    maxTurn: 40,
    weight: 1.5,
    text: {
      zh: '暴雨倾盆，一员败逃的红袍大将率残兵抄小路经过城外。',
      en: 'Through pouring rain, a defeated champion leads battered troops along the mountain trail.',
    },
    left: {
      label: { zh: '卖个人情放行', en: 'Let Him Pass' },
      stamp: { zh: '放', en: 'SPARE' },
      outcomeText: { zh: '对方抱拳而去，许下他日相报。', en: 'He bows silently from horseback and rides on.' },
      effect: {
        stats: { fame: 8, army: -4, people: 6 },
        factions: { wei: 1, shu: -1 },
      },
    },
    right: {
      label: { zh: '设伏截马', en: 'Seize Warhorses' },
      stamp: { zh: '截', en: 'SEIZE' },
      outcomeText: { zh: '截下十余匹好马，惹得敌营咬牙。', en: 'A dozen fine mounts enrich your cavalry.' },
      effect: {
        stats: { army: 12, fame: -6, grain: 6 },
        factions: { wei: -1, shu: 1 },
      },
    },
  },
  {
    id: 'egg_borrow_arrows',
    speaker: { zh: '水军都尉', en: 'River Officer' },
    role: { zh: '大雾漫江', en: 'Heavy River Fog' },
    portrait: 'sun_envoy',
    tag: 'easter_egg',
    minTurn: 8,
    maxTurn: 40,
    weight: 1.4,
    text: {
      zh: '今夜江雾伸手不见五指，对岸营垒灯火微明。可派草船一试？',
      en: 'River fog swallows the banks. Dare we row straw-bound boats near the enemy stockade?',
    },
    left: {
      label: { zh: '擂鼓诱箭', en: 'Bait for Arrows' },
      stamp: { zh: '鼓', en: 'BAIT' },
      outcomeText: { zh: '满船羽箭归来，军械大丰收。', en: 'Boats return bristling with free arrows.' },
      effect: {
        stats: { army: 12, fame: 10, grain: -6 },
        factions: { wu: 1, wei: -1 },
      },
    },
    right: {
      label: { zh: '趁雾运粮', en: 'Smuggle Grain' },
      stamp: { zh: '渡', en: 'FERRY' },
      outcomeText: { zh: '避开冲突，安稳渡回一船粟米。', en: 'Quietly slip a barge of millet past the fog.' },
      effect: {
        stats: { grain: 12, people: 4, army: -4 },
      },
    },
  },

  // === Faction Diplomacy ===
  {
    id: 'fac_sun_marriage',
    speaker: { zh: '江东媒使', en: 'Wu Matchmaker' },
    role: { zh: '吴侯锦礼', en: 'Silken Proposal' },
    portrait: 'sun_envoy',
    tag: 'faction',
    minTurn: 7,
    maxTurn: 38,
    weight: 1.5,
    text: {
      zh: '吴侯愿结秦晋之好，但需贵县开放渡口三年、免收关税。',
      en: 'Sun Quan proposes a marriage alliance—in exchange for three years of duty-free river passage.',
    },
    left: {
      label: { zh: '允诺通商', en: 'Grant Passage' },
      stamp: { zh: '盟', en: 'ALLY' },
      outcomeText: { zh: '东吴商船往来如梭，税收却少了大半。', en: 'Eastern trade booms, though toll revenues dip.' },
      effect: {
        stats: { grain: -6, fame: 10, people: 6 },
        factions: { wu: 1, wei: -1 },
      },
    },
    right: {
      label: { zh: '婉拒联姻', en: 'Politely Decline' },
      stamp: { zh: '辞', en: 'DECLINE' },
      outcomeText: { zh: '保住渡口岁入，江东使者微笑道别。', en: 'Tolls remain intact; the envoy leaves smiling coolly.' },
      effect: {
        stats: { grain: 10, fame: -6, army: 4 },
        factions: { wu: -1 },
      },
    },
  },
  {
    id: 'fac_wei_tax',
    speaker: { zh: '督邮', en: 'Inspector' },
    role: { zh: '许昌征调', en: 'Northern Levy' },
    portrait: 'edict',
    tag: 'faction',
    minTurn: 3,
    weight: 1.4,
    text: {
      zh: '朝廷发下矫诏，命贵县今秋加征三成丁税以充北伐军费。',
      en: 'An edict arrives demanding a thirty percent hike in autumn taxes for the northern army.',
    },
    left: {
      label: { zh: '奉诏加征', en: 'Enforce Levy' },
      stamp: { zh: '征', en: 'TAX' },
      outcomeText: { zh: '官仓充盈，坊间怨声四起。', en: 'Coffers swell as bitter grumbling fills the market.' },
      effect: {
        stats: { grain: 12, people: -12, fame: -4 },
        factions: { wei: 1 },
      },
    },
    right: {
      label: { zh: '上表哭穷', en: 'Plead Poverty' },
      stamp: { zh: '免', en: 'PLEAD' },
      outcomeText: { zh: '交出一份灾情账簿，免去一半赋税。', en: 'Your grim ledger persuades them to cut the levy.' },
      effect: {
        stats: { people: 10, grain: -4, fame: 6 },
        factions: { wei: -1 },
      },
    },
  },
  {
    id: 'fac_shu_recruit',
    speaker: { zh: '蜀军参军', en: 'Shu Recruiter' },
    role: { zh: '慕名而来', en: 'Recruitment' },
    portrait: 'liu_bei',
    tag: 'faction',
    minTurn: 5,
    weight: 1.4,
    text: {
      zh: '“汉室将倾，愿在贵城贴榜募兵五百，自备行粮！”',
      en: '“May we post recruitment banners for 500 volunteers? We’ll bring our own rations.”',
    },
    left: {
      label: { zh: '准其募兵', en: 'Allow Banners' },
      stamp: { zh: '准', en: 'ALLOW' },
      outcomeText: { zh: '不少青壮随队西去，换来几箱粟米。', en: 'Youth march west; several sacks of grain remain.' },
      effect: {
        stats: { army: -10, grain: 10, fame: 6 },
        factions: { shu: 1, wei: -1 },
      },
    },
    right: {
      label: { zh: '留作己用', en: 'Keep Recruits' },
      stamp: { zh: '禁', en: 'FORBID' },
      outcomeText: { zh: '青壮留守本乡，城防更为扎实。', en: 'Local youth stay to guard your own walls.' },
      effect: {
        stats: { army: 10, people: 4, fame: -6 },
        factions: { shu: -1 },
      },
    },
  },
  {
    id: 'fac_wu_salt',
    speaker: { zh: '江商', en: 'River Merchant' },
    role: { zh: '私盐船队', en: 'Salt Convoy' },
    portrait: 'merchant',
    tag: 'faction',
    minTurn: 4,
    weight: 1.3,
    text: {
      zh: '一队无照私盐船停泊码头，船主愿拿三成铁料换个放行。',
      en: 'Unlicensed salt barges dock at dusk, offering a third in iron ore for silence.',
    },
    left: {
      label: { zh: '默许换铁', en: 'Take the Iron' },
      stamp: { zh: '通', en: 'TRADE' },
      outcomeText: { zh: '铁匠铺昼夜不停，兵甲焕然一新。', en: 'Forges blaze through the night upgrading armor.' },
      effect: {
        stats: { army: 10, grain: 4, fame: -8 },
        factions: { wu: 1 },
      },
    },
    right: {
      label: { zh: '查扣分民', en: 'Confiscate All' },
      stamp: { zh: '扣', en: 'SEIZE' },
      outcomeText: { zh: '盐包平价售予百姓，官声颇佳。', en: 'Salt goes to the market cheaply, winning praise.' },
      effect: {
        stats: { people: 10, fame: 8, army: -4 },
        factions: { wu: -1 },
      },
    },
  },

  // === Core Routine Dilemmas ===
  {
    id: 'rou_locust',
    speaker: { zh: '农官', en: 'Farm Bailiff' },
    role: { zh: '郊野急报', en: 'Field Disaster' },
    portrait: 'omen',
    tag: 'routine',
    weight: 1.3,
    text: {
      zh: '遮天蔽日的蝗群逼近东郊麦田，再不动手便要颗粒无收。',
      en: 'A cloud of locusts nears the east wheat fields. Act fast or lose the harvest.',
    },
    left: {
      label: { zh: '调兵捕蝗', en: 'Send Soldiers' },
      stamp: { zh: '扑', en: 'SWEEP' },
      outcomeText: { zh: '保全七成秋收，士卒累得叫苦连天。', en: 'Most crops survive, though guards are exhausted.' },
      effect: {
        stats: { grain: 10, army: -8, people: 4 },
      },
    },
    right: {
      label: { zh: '开仓救荒', en: 'Open Granaries' },
      stamp: { zh: '赈', en: 'RELIEF' },
      outcomeText: { zh: '麦田损毁大半，幸而人心未散。', en: 'The fields suffer, yet the city stays calm.' },
      effect: {
        stats: { grain: -12, people: 10, fame: 6 },
      },
    },
  },
  {
    id: 'rou_gentry_hoard',
    speaker: { zh: '县丞', en: 'Vice Magistrate' },
    role: { zh: '粮价飞涨', en: 'Price Spike' },
    portrait: 'gentry',
    tag: 'routine',
    weight: 1.3,
    text: {
      zh: '城中三大豪族暗中囤粮抬价，穷户已买不起一升米。',
      en: 'Three wealthy clans hoard grain to drive up prices. Commoners can barely afford a cup.',
    },
    left: {
      label: { zh: '强开私仓', en: 'Force Granaries' },
      stamp: { zh: '抄', en: 'SEIZE' },
      outcomeText: { zh: '百姓欢呼雀跃，豪族暗中咬牙切齿。', en: 'Citizens cheer; the clans silently plot.' },
      effect: {
        stats: { grain: 12, people: 10, fame: -10, army: -4 },
      },
    },
    right: {
      label: { zh: '平价官买', en: 'Negotiate Price' },
      stamp: { zh: '议', en: 'BARTER' },
      outcomeText: { zh: '虽费些军资，城内总算相安无事。', en: 'Costly, yet peace holds between rich and poor.' },
      effect: {
        stats: { grain: -6, army: -4, fame: 10 },
      },
    },
    third: {
      requireAdvisor: 'quartermaster',
      label: { zh: '以盐易谷', en: 'Salt-for-Grain Swap' },
      stamp: { zh: '易', en: 'SWAP' },
      outcomeText: { zh: '借官盐平价换谷，豪族不敢再抬价。', en: 'State salt undercuts the hoarding clans cleanly.' },
      effect: {
        stats: { grain: 10, people: 6, fame: 4 },
      },
    },
  },
  {
    id: 'rou_deserters',
    speaker: { zh: '都伯', en: 'Squad Leader' },
    role: { zh: '溃兵乞降', en: 'Deserters' },
    portrait: 'general',
    tag: 'routine',
    weight: 1.3,
    text: {
      zh: '三百余名溃兵丟盔弃甲叩关，称愿效死命，只求一口饱饭。',
      en: 'Three hundred defeated soldiers beg at the gate—willing to fight for a single hot meal.',
    },
    left: {
      label: { zh: '编入守军', en: 'Enlist Them' },
      stamp: { zh: '收', en: 'ENLIST' },
      outcomeText: { zh: '城头兵力大增，只是粮袋又瘪了一圈。', en: 'Ramparts grow thicker; food sacks shrink.' },
      effect: {
        stats: { army: 14, grain: -10, people: -4 },
      },
    },
    right: {
      label: { zh: '散给盘缠', en: 'Pay Them Off' },
      stamp: { zh: '散', en: 'DISMISS' },
      outcomeText: { zh: '溃兵离去，乡里少了一场潜在兵祸。', en: 'They move on peacefully, sparing the streets.' },
      effect: {
        stats: { people: 8, grain: -4, army: -6 },
      },
    },
  },
  {
    id: 'rou_dyke_repair',
    speaker: { zh: '工曹', en: 'Works Officer' },
    role: { zh: '春汛预警', en: 'Flood Warning' },
    portrait: 'refugee',
    tag: 'routine',
    weight: 1.2,
    text: {
      zh: '汉水暴涨，东堤现出裂纹。须征民夫抢修，否则淹及良田。',
      en: 'The Han River swells and cracks appear in the east dike. Conscript labor before fields flood.',
    },
    left: {
      label: { zh: '即刻修堤', en: 'Repair Now' },
      stamp: { zh: '筑', en: 'REPAIR' },
      outcomeText: { zh: '堤坝稳如磐石，民夫略显怨气。', en: 'The dike holds firm, though workers grumble.' },
      effect: {
        stats: { grain: 10, people: -8, fame: 4 },
      },
    },
    right: {
      label: { zh: '迁民避水', en: 'Evacuate Lowlands' },
      stamp: { zh: '迁', en: 'MOVE' },
      outcomeText: { zh: '百姓感念爱民，东郊稻田却遭水浸。', en: 'Lives are spared, though paddies drown.' },
      effect: {
        stats: { people: 10, grain: -12, fame: 6 },
      },
    },
  },
  {
    id: 'rou_warhorse',
    speaker: { zh: '凉州马贩', en: 'Horse Trader' },
    role: { zh: '西来商旅', en: 'Caravan' },
    portrait: 'merchant',
    tag: 'routine',
    weight: 1.2,
    text: {
      zh: '胡商牵来三十匹良驹，只要粟米，不问来路。',
      en: 'A western trader offers thirty fine warhorses strictly for grain, no questions asked.',
    },
    left: {
      label: { zh: '粮换战马', en: 'Buy Horses' },
      stamp: { zh: '购', en: 'BUY' },
      outcomeText: { zh: '骑队成形，军威顿增三分。', en: 'A swift cavalry scout troop takes shape.' },
      effect: {
        stats: { grain: -12, army: 12 },
      },
    },
    right: {
      label: { zh: '婉拒交易', en: 'Pass the Deal' },
      stamp: { zh: '罢', en: 'PASS' },
      outcomeText: { zh: '留住了过冬口粮，人心更稳。', en: 'Winter grain stays locked inside the granary.' },
      effect: {
        stats: { grain: 8, people: 4, army: -4 },
      },
    },
  },
  {
    id: 'rou_bandits',
    speaker: { zh: '驿卒', en: 'Courier' },
    role: { zh: '官道截杀', en: 'Road Ambushed' },
    portrait: 'spy',
    tag: 'routine',
    weight: 1.2,
    text: {
      zh: '山贼霸占官道劫掠商旅，出兵清剿恐伤元气，招安则失颜面。',
      en: 'Mountain bandits choke the main road. Attack to risk losses, or bribe them for peace.',
    },
    left: {
      label: { zh: '发兵清剿', en: 'Clear the Pass' },
      stamp: { zh: '剿', en: 'STRIKE' },
      outcomeText: { zh: '官道重开，缴获不少脏粮。', en: 'The road reopens with recovered spoils.' },
      effect: {
        stats: { army: -8, grain: 10, fame: 8 },
      },
    },
    right: {
      label: { zh: '招安收编', en: 'Offer Amnesty' },
      stamp: { zh: '招', en: 'AMNESTY' },
      outcomeText: { zh: '山贼下了山，城中却添了些风波。', en: 'Bandits join your ranks, unsettling townsfolk.' },
      effect: {
        stats: { army: 10, people: -8, fame: -6 },
      },
    },
  },
  {
    id: 'rou_academy',
    speaker: { zh: '老祭酒', en: 'Elder Scholar' },
    role: { zh: '请开县学', en: 'Petition' },
    portrait: 'scholar',
    tag: 'routine',
    weight: 1.15,
    text: {
      zh: '“乱世更要读书明理，请太守拨粮重修县学，教化乡里。”',
      en: '“Even in chaos, learning anchors the heart. Grant grain to rebuild the county school.”',
    },
    left: {
      label: { zh: '拨粮兴学', en: 'Fund School' },
      stamp: { zh: '兴', en: 'FUND' },
      outcomeText: { zh: '朗朗书声传遍小城，远近士子称颂。', en: 'Reading echoes again, raising your renown.' },
      effect: {
        stats: { grain: -8, people: 8, fame: 12 },
      },
    },
    right: {
      label: { zh: '改作粮仓', en: 'Use as Depot' },
      stamp: { zh: '仓', en: 'STORE' },
      outcomeText: { zh: '实实在在多存了三间屋的粟米。', en: 'Three dry halls now store extra grain.' },
      effect: {
        stats: { grain: 10, fame: -10, people: -4 },
      },
    },
  },
  {
    id: 'rou_harvest_feast',
    speaker: { zh: '里正', en: 'Village Chief' },
    role: { zh: '岁暮祈年', en: 'Autumn Festival' },
    portrait: 'refugee',
    tag: 'routine',
    weight: 1.15,
    text: {
      zh: '今秋薄有收成，百姓盼着办场社祭驱散战乱晦气。',
      en: 'A modest harvest arrives. Townsfolk hope for a small festival to lift their spirits.',
    },
    left: {
      label: { zh: '与民同乐', en: 'Hold Festival' },
      stamp: { zh: '乐', en: 'FEAST' },
      outcomeText: { zh: '久违的笑声飘过长街。', en: 'Rare laughter drifts along the lantern-lit street.' },
      effect: {
        stats: { grain: -10, people: 14, fame: 6 },
      },
    },
    right: {
      label: { zh: '节俭度荒', en: 'Save for Winter' },
      stamp: { zh: '俭', en: 'SAVE' },
      outcomeText: { zh: '大家虽失望，也理解乱世艰难。', en: 'Disappointment fades beneath winter prudence.' },
      effect: {
        stats: { grain: 8, people: -6, army: 4 },
      },
    },
  },
  {
    id: 'rou_rumor',
    speaker: { zh: '酒肆掌柜', en: 'Innkeeper' },
    role: { zh: '市井流言', en: 'Rumors' },
    portrait: 'gentry',
    tag: 'routine',
    weight: 1.2,
    text: {
      zh: '酒馆里传疯了，说太守暗中藏着传国玉玺的拓本。',
      en: 'Tavern gossip claims you secretly hide a rubbing of the Imperial Seal.',
    },
    left: {
      label: { zh: '严查造谣', en: 'Crush Rumor' },
      stamp: { zh: '查', en: 'CRACK' },
      outcomeText: { zh: '流言一夜绝迹，街头气氛骤然冷清。', en: 'Whispers vanish as streets grow guarded.' },
      effect: {
        stats: { people: -8, fame: -6, army: 8 },
      },
    },
    right: {
      label: { zh: '一笑置之', en: 'Laugh It Off' },
      stamp: { zh: '笑', en: 'IGNORE' },
      outcomeText: { zh: '胆识传开，也惹来几道猜忌目光。', en: 'Your calm wins awe—and sharpens rival eyes.' },
      effect: {
        stats: { fame: 10, people: 6 },
        factions: { wei: -1 },
      },
    },
  },
  {
    id: 'rou_smithy',
    speaker: { zh: '铁匠头领', en: 'Head Smith' },
    role: { zh: '农具军械', en: 'Iron Dilemma' },
    portrait: 'general',
    tag: 'routine',
    weight: 1.2,
    text: {
      zh: '今年生铁紧缺：先打锄头保秋耕，还是先铸长矛守城门？',
      en: 'Iron is scarce: forge hoes for the harvest, or spears for the parapet?',
    },
    left: {
      label: { zh: '铸造长矛', en: 'Forge Spears' },
      stamp: { zh: '兵', en: 'SPEARS' },
      outcomeText: { zh: '守城军械齐全，农田进度慢了半拍。', en: 'New spear tips shine while fields lag.' },
      effect: {
        stats: { army: 12, grain: -8 },
      },
    },
    right: {
      label: { zh: '打造农具', en: 'Forge Hoes' },
      stamp: { zh: '农', en: 'HOES' },
      outcomeText: { zh: '田地开垦顺利，军库只好凑合修补。', en: 'Ploughs multiply while old blades get patched.' },
      effect: {
        stats: { grain: 12, army: -8, people: 4 },
      },
    },
  },
  {
    id: 'rou_omen_comet',
    speaker: { zh: '太史遗老', en: 'Old Astrologer' },
    role: { zh: '荧惑守心', en: 'Crimson Comet' },
    portrait: 'omen',
    tag: 'routine',
    weight: 1.1,
    text: {
      zh: '昨夜彗星扫过西南天际，百姓惊呼天下又要大乱。',
      en: 'A pale comet arcs across the southwest sky. Crowds panic at the omen.',
    },
    left: {
      label: { zh: '顺天大赦', en: 'Grant Pardon' },
      stamp: { zh: '赦', en: 'PARDON' },
      outcomeText: { zh: '释放轻罪犯人，民怨顿时消散。', en: 'Minor prisoners go free, calming the panic.' },
      effect: {
        stats: { people: 10, army: -6, fame: 8 },
      },
    },
    right: {
      label: { zh: '斥为妖言', en: 'Dismiss It' },
      stamp: { zh: '斥', en: 'DISMISS' },
      outcomeText: { zh: '整饬巡夜宵禁，城内恢复井然秩序。', en: 'Night patrols restore quiet discipline.' },
      effect: {
        stats: { army: 8, people: -6, fame: -4 },
      },
    },
  },
  {
    id: 'rou_refugee_flood',
    speaker: { zh: '南门校尉', en: 'South Guard' },
    role: { zh: '百户叩关', en: 'Refugees' },
    portrait: 'refugee',
    tag: 'routine',
    weight: 1.25,
    text: {
      zh: '战火烧到邻县，上百户携老扶幼的难民跪在吊桥外哭求入城。',
      en: 'War burns the next county. A hundred families kneel beyond the drawbridge.',
    },
    left: {
      label: { zh: '放桥收容', en: 'Lower Bridge' },
      stamp: { zh: '入', en: 'ADMIT' },
      outcomeText: { zh: '城中多了一批劳力，也多了一百张嘴。', en: 'New hands arrive—along with hungry mouths.' },
      effect: {
        stats: { people: 12, grain: -10, fame: 6 },
      },
    },
    right: {
      label: { zh: '给粮遣往', en: 'Give Rations Only' },
      stamp: { zh: '送', en: 'GUIDE' },
      outcomeText: { zh: '每人分得三日干粮，指引向南逃难。', en: 'They receive trail rations and head south.' },
      effect: {
        stats: { grain: -4, people: -6, army: 4 },
      },
    },
  },
  {
    id: 'rou_old_general',
    speaker: { zh: '白发宿将', en: 'Veteran Captain' },
    role: { zh: '兵权微词', en: 'Garrison Grumble' },
    portrait: 'general',
    tag: 'routine',
    weight: 1.2,
    text: {
      zh: '老将醉后拍案：“文官岂懂排兵布阵？不如把城门虎符交我保管！”',
      en: 'A veteran slams his cup: “Scholars don’t know sieges—hand me the tiger tally!”',
    },
    left: {
      label: { zh: '赏酒安抚', en: 'Toast & Pacify' },
      stamp: { zh: '慰', en: 'PACIFY' },
      outcomeText: { zh: '稳住老将面子，虎符依然贴身收着。', en: 'Pride cooled, the tally stays in your sleeve.' },
      effect: {
        stats: { army: 6, fame: -6, grain: -4 },
      },
    },
    right: {
      label: { zh: '夺职削权', en: 'Strip Command' },
      stamp: { zh: '削', en: 'REVOKE' },
      outcomeText: { zh: '文官重掌兵柄，军心一阵浮动。', en: 'Authority returns, though guards murmur.' },
      effect: {
        stats: { army: -12, fame: 10, people: 4 },
      },
    },
  },
  {
    id: 'rou_secret_tunnel',
    speaker: { zh: '司库', en: 'Treasurer' },
    role: { zh: '旧窖新发现', en: 'Hidden Vault' },
    portrait: 'gentry',
    tag: 'routine',
    weight: 1.15,
    text: {
      zh: '修葺县衙后院时挖出前任留下的暗窖，竟藏着不少陈谷与铜钱。',
      en: 'Workers unearth a sealed vault beneath your courtyard, full of old millet and coins.',
    },
    left: {
      label: { zh: '尽数充公', en: 'Declare Publicly' },
      stamp: { zh: '公', en: 'DECLARE' },
      outcomeText: { zh: '清廉之名传遍乡野，充实了公库。', en: 'Your honesty shines across the county.' },
      effect: {
        stats: { grain: 10, fame: 10, people: 4 },
      },
    },
    right: {
      label: { zh: '暗充军饷', en: 'Fund Garrison' },
      stamp: { zh: '密', en: 'SECRET' },
      outcomeText: { zh: '守军悄悄领到双倍饷银，士气大盛。', en: 'Guards receive quiet bonuses, loyalty soaring.' },
      effect: {
        stats: { army: 12, fame: -6, grain: 4 },
      },
    },
  },
  {
    id: 'rou_envoy_gift',
    speaker: { zh: '无名游侠', en: 'Wandering Knight' },
    role: { zh: '借刀除害', en: 'Bounty Offer' },
    portrait: 'spy',
    tag: 'routine',
    weight: 1.15,
    text: {
      zh: '一位侠客毛遂自荐：“给十斤粟米，我去替你除掉城外勒索的豪强。”',
      en: 'A lone knight offers: “Ten measures of grain, and I’ll silence the extortionist outside town.”',
    },
    left: {
      label: { zh: '暗中雇佣', en: 'Hire Quietly' },
      stamp: { zh: '雇', en: 'HIRE' },
      outcomeText: { zh: '次日恶霸人间蒸发，百姓拍手称快。', en: 'By dawn the tyrant vanishes; townsfolk rejoice.' },
      effect: {
        stats: { grain: -6, people: 10, fame: -6 },
      },
    },
    right: {
      label: { zh: '正道缉捕', en: 'Arrest Legally' },
      stamp: { zh: '法', en: 'LAW' },
      outcomeText: { zh: '调兵明捕虽费周折，却赢得名士称许。', en: 'Public arrest takes effort but wins scholar praise.' },
      effect: {
        stats: { army: -6, fame: 12, people: 4 },
      },
    },
  },
  {
    id: 'rou_forged_seal',
    speaker: { zh: '主簿', en: 'Chief Clerk' },
    role: { zh: '公文有诈', en: 'Forged Seal' },
    portrait: 'edict',
    tag: 'routine',
    weight: 1.15,
    text: {
      zh: '收到一封盖着残缺大印的调粮令，字迹潦草，恐是伪造。',
      en: 'A grain requisition bears a chipped seal and hurried ink—likely forged.',
    },
    left: {
      label: { zh: '扣人盘查', en: 'Detain Courier' },
      stamp: { zh: '审', en: 'DETAIN' },
      outcomeText: { zh: '果然抓获假使，却也得罪了背后势力。', en: 'A fraud exposed, though powerful backers scowl.' },
      effect: {
        stats: { fame: 8, grain: 8, army: -6 },
      },
    },
    right: {
      label: { zh: '将计就计', en: 'Play Along' },
      stamp: { zh: '佯', en: 'FEIGN' },
      outcomeText: { zh: '送出一车掺沙陈米，既敷衍又不吃亏。', en: 'You send sand-mixed chaff, sparing real stores.' },
      effect: {
        stats: { grain: 4, fame: -8, people: 6 },
      },
    },
  },
  {
    id: 'rou_burn_granary',
    speaker: { zh: '更夫', en: 'Night Watch' },
    role: { zh: '东仓走水', en: 'Fire in Store' },
    portrait: 'omen',
    tag: 'routine',
    weight: 1.2,
    text: {
      zh: '子夜东仓突燃大火！救粮还是先护相邻民宅？',
      en: 'Fire erupts in the east granary at midnight! Save the grain or shield nearby homes?',
    },
    left: {
      label: { zh: '死保粮仓', en: 'Save Granary' },
      stamp: { zh: '粮', en: 'GRAIN' },
      outcomeText: { zh: '保住大半谷米，两户民房化作焦土。', en: 'Most grain survives; two cottages turn to ash.' },
      effect: {
        stats: { grain: 6, people: -12, army: -4 },
      },
    },
    right: {
      label: { zh: '先护民宅', en: 'Save Homes' },
      stamp: { zh: '民', en: 'HOMES' },
      outcomeText: { zh: '无一人伤亡，粮仓却烧去一角。', en: 'No lives lost, though a corner of the store burns.' },
      effect: {
        stats: { grain: -12, people: 10, fame: 6 },
      },
    },
  },
  {
    id: 'rou_poet_visit',
    speaker: { zh: '名士', en: 'Renowned Poet' },
    role: { zh: '路过题诗', en: 'Passing Visit' },
    portrait: 'scholar',
    tag: 'routine',
    weight: 1.1,
    text: {
      zh: '江南名士避难路过，若设宴款待，一篇赞歌便能传遍三方。',
      en: 'A celebrated southern poet passes through. A banquet could echo your name across three realms.',
    },
    left: {
      label: { zh: '盛情题诗', en: 'Host Banquet' },
      stamp: { zh: '宴', en: 'HOST' },
      outcomeText: { zh: '佳句传遍荆楚，声名一时无两。', en: 'His verse spreads far, elevating your name.' },
      effect: {
        stats: { grain: -8, fame: 14, people: 4 },
      },
    },
    right: {
      label: { zh: '清茶送别', en: 'Offer Plain Tea' },
      stamp: { zh: '淡', en: 'MODEST' },
      outcomeText: { zh: '省下酒宴银钱，名士淡笑挥袖而去。', en: 'You save the coin; the poet leaves quietly.' },
      effect: {
        stats: { grain: 6, fame: -8, people: 4 },
      },
    },
  },
  {
    id: 'rou_night_raid',
    speaker: { zh: '哨骑', en: 'Scout' },
    role: { zh: '敌踪逼近', en: 'Scouts Spotted' },
    portrait: 'siege',
    tag: 'routine',
    minTurn: 8,
    weight: 1.25,
    text: {
      zh: '十里外发现不明游骑，似在测绘我城水门。',
      en: 'Unmarked riders scout our water gates ten miles off.',
    },
    left: {
      label: { zh: '先发袭营', en: 'Ambush Scouts' },
      stamp: { zh: '袭', en: 'AMBUSH' },
      outcomeText: { zh: '击退斥候，缴获几张军用舆图。', en: 'Riders scatter, dropping useful field maps.' },
      effect: {
        stats: { army: -6, fame: 8, grain: 6 },
      },
    },
    right: {
      label: { zh: '加高水栅', en: 'Reinforce Gate' },
      stamp: { zh: '固', en: 'FORTIFY' },
      outcomeText: { zh: '守备森严，对方兜了一圈悻悻退去。', en: 'Strong gates deter the scouts without blood.' },
      effect: {
        stats: { army: 8, grain: -8 },
      },
    },
  },
  {
    id: 'rou_river_toll',
    speaker: { zh: '渡口官', en: 'Ferry Master' },
    role: { zh: '船只拥堵', en: 'Ferry Jam' },
    portrait: 'merchant',
    tag: 'routine',
    weight: 1.15,
    text: {
      zh: '渡口滞留大量货船，若加收过河费，足以贴补三个月军粮。',
      en: 'Merchant boats pile up at the crossing. Raising tolls covers three months of rations.',
    },
    left: {
      label: { zh: '趁势加税', en: 'Raise Tolls' },
      stamp: { zh: '税', en: 'TOLL' },
      outcomeText: { zh: '钱粮到手，商客怨声载道。', en: 'Coffers fill as traders curse the crossing.' },
      effect: {
        stats: { grain: 12, people: -8, fame: -6 },
      },
    },
    right: {
      label: { zh: '疏通减费', en: 'Ease Passage' },
      stamp: { zh: '通', en: 'EASE' },
      outcomeText: { zh: '百业兴旺，四方皆赞你宽厚。', en: 'Trade flows smoothly and your mercy is praised.' },
      effect: {
        stats: { people: 8, fame: 8, grain: -6 },
      },
    },
  },
  {
    id: 'rou_veteran_pension',
    speaker: { zh: '伤卒遗孀', en: 'Veteran Kin' },
    role: { zh: '衙前陈情', en: 'Petition' },
    portrait: 'refugee',
    tag: 'routine',
    weight: 1.15,
    text: {
      zh: '守城伤残的老卒们围在衙门外，盼着发下拖欠已久的抚恤粮。',
      en: 'Wounded veterans gather outside the yamen, awaiting overdue pension grain.',
    },
    left: {
      label: { zh: '全额发放', en: 'Pay in Full' },
      stamp: { zh: '恤', en: 'PAY' },
      outcomeText: { zh: '全军热泪盈眶，人人愿为太守效死。', en: 'Loyalty surges through the garrison and town.' },
      effect: {
        stats: { grain: -10, army: 8, people: 8 },
      },
    },
    right: {
      label: { zh: '先欠一半', en: 'Pay Half Now' },
      stamp: { zh: '欠', en: 'DEFER' },
      outcomeText: { zh: '暂解燃眉，老卒沉默散去。', en: 'They disperse in heavy silence.' },
      effect: {
        stats: { grain: 6, army: -10, people: -6 },
      },
    },
  },

  // === Historical Milestones (208–219 AD) & Late-Game Variety ===
  {
    id: 'hist_208_chibi',
    speaker: { zh: '沿江斥候', en: 'River Scout' },
    role: { zh: '建安十三年 · 赤壁', en: '208 AD · Red Cliffs' },
    portrait: 'siege',
    tag: 'easter_egg',
    minTurn: 4,
    maxTurn: 9,
    weight: 3,
    text: {
      zh: '赤壁方向红光映天，北军连环战船焚毁过半！乱局骤变，此城何策？',
      en: 'Crimson glare lights Red Cliffs as northern chained fleets burn! How does your city react?',
    },
    left: {
      label: { zh: '救抚南来伤卒', en: 'Aid Survivors' },
      stamp: { zh: '赈', en: 'SHELTER' },
      outcomeText: { zh: '收留百余溃卒与百姓，耗粮不少却赢得盛名。', en: 'You shelter survivors; grain dips while renown grows.' },
      effect: {
        stats: { grain: -8, people: 8, army: 6, fame: 6 },
        factions: { wei: 1 },
      },
    },
    right: {
      label: { zh: '借势截收军械', en: 'Salvage Flotsam' },
      stamp: { zh: '收', en: 'SALVAGE' },
      outcomeText: { zh: '趁夜捞起大批铁甲箭矢，军备焕然一新。', en: 'Boats haul salvaged iron and arrows ashore before dawn.' },
      effect: {
        stats: { army: 10, grain: 4, fame: -6 },
        factions: { wu: 1, wei: -1 },
      },
    },
  },
  {
    id: 'hist_210_zhouyu',
    speaker: { zh: '江东信使', en: 'Wu Herald' },
    role: { zh: '建安十五年 · 巴丘', en: '210 AD · Baqiu' },
    portrait: 'sun_envoy',
    tag: 'faction',
    minTurn: 9,
    maxTurn: 14,
    weight: 2.8,
    text: {
      zh: '江东大都督病逝巴丘，长江防线人心惶惶，吴使来探我城虚实。',
      en: 'Zhou Yu dies at Baqiu. Unease ripples down the Yangtze as a Wu envoy tests your stance.',
    },
    left: {
      label: { zh: '遣使吊唁', en: 'Send Condolences' },
      stamp: { zh: '吊', en: 'MOURN' },
      outcomeText: { zh: '厚礼致哀，东吴感念礼数。', en: 'Proper rites soften eastern tension.' },
      effect: {
        stats: { grain: -6, fame: 8 },
        factions: { wu: 1 },
      },
    },
    right: {
      label: { zh: '增防南渡', en: 'Fortify South Ferry' },
      stamp: { zh: '防', en: 'GUARD' },
      outcomeText: { zh: '严守南岸渡口，稳住军心却令吴使不悦。', en: 'Tight ferries calm guards yet irk the envoy.' },
      effect: {
        stats: { army: 8, grain: -4, fame: -4 },
        factions: { wu: -1 },
      },
    },
  },
  {
    id: 'hist_211_tongguan',
    speaker: { zh: '西陲驿卒', en: 'West Courier' },
    role: { zh: '建安十六年 · 潼关', en: '211 AD · Tongguan' },
    portrait: 'general',
    tag: 'faction',
    minTurn: 13,
    maxTurn: 18,
    weight: 2.8,
    text: {
      zh: '关中铁骑鏖战潼关，粮价一日三涨。西商愿拿战马换我城粟米。',
      en: 'Western cavalry clashes at Tongguan. Caravans rush to trade steeds for your millet.',
    },
    left: {
      label: { zh: '开市易马', en: 'Trade for Steeds' },
      stamp: { zh: '市', en: 'TRADE' },
      outcomeText: { zh: '粮仓薄了几分，铁骑添了战力。', en: 'Granaries dip as strong mounts join your yard.' },
      effect: {
        stats: { grain: -10, army: 10, people: -4 },
      },
    },
    right: {
      label: { zh: '闭关平价', en: 'Stabilize Market' },
      stamp: { zh: '稳', en: 'STEADY' },
      outcomeText: { zh: '保住百姓口粮，错失良马交易。', en: 'Local grain prices hold calm and fair.' },
      effect: {
        stats: { grain: 6, people: 8, army: -4 },
      },
    },
  },
  {
    id: 'hist_213_weiduke',
    speaker: { zh: '许昌诏使', en: 'Imperial Envoy' },
    role: { zh: '建安十八年 · 魏公', en: '213 AD · Duke of Wei' },
    portrait: 'edict',
    tag: 'faction',
    minTurn: 20,
    maxTurn: 25,
    weight: 2.8,
    text: {
      zh: '丞相受封魏公、加九锡，各地郡守争相奉表祝贺。你可要随大流？',
      en: 'Cao Cao is named Duke of Wei. Magistrates race to send praise. Will you join them?',
    },
    left: {
      label: { zh: '奉表称贺', en: 'Send Tribute' },
      stamp: { zh: '贺', en: 'HONOR' },
      outcomeText: { zh: '北境压力骤减，士族却暗叹汉室衰微。', en: 'Northern pressure eases; scholars sigh softly.' },
      effect: {
        stats: { grain: -6, fame: -6, army: 6 },
        factions: { wei: 1, shu: -1 },
      },
    },
    right: {
      label: { zh: '托病未赴', en: 'Feign Illness' },
      stamp: { zh: '托', en: 'EVADE' },
      outcomeText: { zh: '守住清议名声，北面目光却愈发冷峻。', en: 'You keep loyalist honor as Wei eyes harden.' },
      effect: {
        stats: { fame: 8, people: 6, army: -4 },
        factions: { wei: -1, shu: 1 },
      },
    },
  },
  {
    id: 'hist_214_yizhou',
    speaker: { zh: '西川行商', en: 'Sichuan Trader' },
    role: { zh: '建安十九年 · 益州', en: '214 AD · Yi Province' },
    portrait: 'liu_bei',
    tag: 'faction',
    minTurn: 24,
    maxTurn: 29,
    weight: 2.8,
    text: {
      zh: '刘皇叔已定成都、得天府之国。蜀中商路重开，盐铁锦缎涌入城中。',
      en: 'Liu Bei secures Chengdu! Western trade reopens with salt, iron, and silk.',
    },
    left: {
      label: { zh: '开放互市', en: 'Open Trade' },
      stamp: { zh: '通', en: 'TRADE' },
      outcomeText: { zh: '市井繁华，粮草与民心双丰收。', en: 'Markets thrive, lifting both grain and morale.' },
      effect: {
        stats: { grain: 8, people: 6, fame: 4 },
        factions: { shu: 1 },
      },
    },
    right: {
      label: { zh: '严查夹带', en: 'Tax & Inspect' },
      stamp: { zh: '税', en: 'AUDIT' },
      outcomeText: { zh: '截获一批私铁充实武库，略伤西商情谊。', en: 'Seized iron bolsters guards at a slight diplomatic cost.' },
      effect: {
        stats: { army: 8, grain: 4, fame: -4 },
        factions: { shu: -1 },
      },
    },
  },
  {
    id: 'hist_215_hefei',
    speaker: { zh: '江淮塘报', en: 'Frontier Post' },
    role: { zh: '建安二十年 · 合肥', en: '215 AD · Hefei' },
    portrait: 'general',
    tag: 'faction',
    minTurn: 28,
    maxTurn: 33,
    weight: 2.8,
    text: {
      zh: '合肥血战震动天下，八百精骑冲破十万大军！守将请太守整训精锐。',
      en: 'News of the Hefei clash roars across the land! Captains urge drilling an elite vanguard.',
    },
    left: {
      label: { zh: '效法精兵', en: 'Drill Elite' },
      stamp: { zh: '练', en: 'DRILL' },
      outcomeText: { zh: '操演昼夜不息，城防战力大增。', en: 'Intense drills sharpen your garrison edge.' },
      effect: {
        stats: { army: 10, grain: -8, people: -4 },
      },
    },
    right: {
      label: { zh: '修缮城池', en: 'Repair Ramparts' },
      stamp: { zh: '筑', en: 'WALL' },
      outcomeText: { zh: '加厚垛口与护城濠，少折锐气稳扎稳打。', en: 'Thicker parapets steady morale with lower cost.' },
      effect: {
        stats: { people: 6, army: 4, grain: -6 },
      },
    },
  },
  {
    id: 'hist_217_plague_yan',
    speaker: { zh: '老医官', en: 'Old Physician' },
    role: { zh: '建安二十二年 · 大疫', en: '217 AD · Great Plague' },
    portrait: 'doctor',
    tag: 'easter_egg',
    minTurn: 34,
    maxTurn: 39,
    weight: 2.8,
    text: {
      zh: '时疫席卷中原，家家有僵尸之痛，室室有号泣之哀。仓粮告急，如何施救？',
      en: 'A grim epidemic sweeps the central plains. Granaries run thin—how will you answer?',
    },
    left: {
      label: { zh: '煮粥施药', en: 'Distribute Cure' },
      stamp: { zh: '救', en: 'SAVE' },
      outcomeText: { zh: '百姓泣谢太守活命之恩，仓廪缩减一截。', en: 'Mercy saves countless families at grain expense.' },
      effect: {
        stats: { grain: -10, people: 12, fame: 6 },
      },
    },
    right: {
      label: { zh: '严控出入', en: 'Quarantine Gates' },
      stamp: { zh: '禁', en: 'SEAL' },
      outcomeText: { zh: '疫情未入内城，只是外坊怨声难平。', en: 'The inner wall stays clear, though resentment lingers.' },
      effect: {
        stats: { people: -8, army: 6, grain: 6 },
      },
    },
  },
  {
    id: 'hist_219_hanzhong',
    speaker: { zh: '西境急使', en: 'Western Rider' },
    role: { zh: '建安二十四年 · 汉中', en: '219 AD · Hanzhong' },
    portrait: 'siege',
    tag: 'easter_egg',
    minTurn: 40,
    maxTurn: 44,
    weight: 3,
    text: {
      zh: '定军山烽烟未歇，汉中易主！魏蜀主帅争锋，孤城夹在南北通道之间。',
      en: 'Hanzhong changes hands after Mount Dingjun! Your city sits right between north and south.',
    },
    left: {
      label: { zh: '严守要隘', en: 'Hold the Pass' },
      stamp: { zh: '守', en: 'HOLD' },
      outcomeText: { zh: '闭关自保，两边大军皆不敢轻越。', en: 'Firm gates deter both giants from crossing.' },
      effect: {
        stats: { army: 8, grain: -6, fame: 4 },
      },
    },
    right: {
      label: { zh: '互派质子', en: 'Balance Envoys' },
      stamp: { zh: '和', en: 'PARLEY' },
      outcomeText: { zh: '两头周旋暂息刀兵，耗去些许名望。', en: 'Delicate parley buys calm at slight renown cost.' },
      effect: {
        stats: { grain: 4, fame: -6, people: 6 },
        factions: { wei: 1, shu: 1 },
      },
    },
  },
  {
    id: 'late_grain_convoy',
    speaker: { zh: '粮台主事', en: 'Supply Clerk' },
    role: { zh: '岁末盘库', en: 'Late Audit' },
    portrait: 'merchant',
    tag: 'routine',
    minTurn: 26,
    weight: 1.6,
    text: {
      zh: '连年征战，商路断续。有车队冒雪运来陈谷，却索价颇高。',
      en: 'Years of war choke roads. A snowbound convoy brings millet at a steep price.',
    },
    left: {
      label: { zh: '高价购粮', en: 'Buy Dear Grain' },
      stamp: { zh: '购', en: 'BUY' },
      outcomeText: { zh: '仓内稍丰，名望与士卒待遇略降。', en: 'Stores refill while renown dips slightly.' },
      effect: {
        stats: { grain: 12, fame: -6, army: -4 },
      },
    },
    right: {
      label: { zh: '护送返乡', en: 'Hire Escort' },
      stamp: { zh: '护', en: 'ESCORT' },
      outcomeText: { zh: '保其安全往返，换来一份薄利与信义。', en: 'Safe escort wins modest millet and trust.' },
      effect: {
        stats: { grain: 4, people: 6, fame: 6, army: -6 },
      },
    },
  },
  {
    id: 'late_veteran_hall',
    speaker: { zh: '军中老校', en: 'Old Officer' },
    role: { zh: '老兵请归', en: 'Tired Veterans' },
    portrait: 'scholar',
    tag: 'routine',
    minTurn: 28,
    weight: 1.6,
    text: {
      zh: '十载戍边，不少老卒头发花白，恳请解甲归田安度晚年。',
      en: 'After ten winters on the wall, graying veterans ask to return to their farms.',
    },
    left: {
      label: { zh: '厚赏放归', en: 'Retire With Pay' },
      stamp: { zh: '归', en: 'RELEASE' },
      outcomeText: { zh: '兵力略减，百姓感佩，秋耕更勤。', en: 'Ranks thin yet grateful hands fill the fields.' },
      effect: {
        stats: { army: -8, people: 10, grain: 6 },
      },
    },
    right: {
      label: { zh: '升职留任', en: 'Promote & Keep' },
      stamp: { zh: '留', en: 'KEEP' },
      outcomeText: { zh: '老兵留守城头，粮耗随之增加。', en: 'Veterans remain on post, consuming extra grain.' },
      effect: {
        stats: { army: 8, grain: -8, people: -4 },
      },
    },
  },

  // === Final Crisis Wave (Turns 45–48: 差一点成功的终局压迫) ===
  {
    id: 'crisis_final_1',
    speaker: { zh: '北方急递', en: 'Northern Ultimatum' },
    role: { zh: '终局大考 · 一', en: 'Final Siege · I' },
    portrait: 'siege',
    tag: 'crisis',
    text: {
      zh: '公元二百一十九年春！曹魏大军陈兵北境，限你三日献城纳降！',
      en: 'Spring 219 AD! Wei armies mass at the north border, demanding surrender in three days!',
    },
    left: {
      label: { zh: '虚与委蛇', en: 'Stall With Tribute' },
      stamp: { zh: '拖', en: 'STALL' },
      outcomeText: { zh: '送去假降表与薄礼，争得一季喘息。', en: 'A vague letter and token grain buy one season.' },
      effect: {
        stats: { grain: -10, fame: -6, army: 4 },
        factions: { wei: 1, shu: -1 },
      },
    },
    right: {
      label: { zh: '擂鼓死守', en: 'Hold the Wall' },
      stamp: { zh: '战', en: 'HOLD' },
      outcomeText: { zh: '全城血誓不降，魏军迟疑观望。', en: 'Your grim defiance makes the vanguard pause.' },
      effect: {
        stats: { army: -10, people: 8, fame: 10 },
        factions: { wei: -1 },
      },
    },
    third: {
      label: { zh: '焚草虚张', en: 'Light False Beacons' },
      stamp: { zh: '疑', en: 'FEINT' },
      outcomeText: { zh: '四山齐燃疑兵烽火，敌军退舍十里！', en: 'False beacons ring every ridge; Wei hesitates!' },
      effect: {
        stats: { grain: -5, army: 6, fame: 8 },
        factions: { wei: 0 },
      },
    },
  },
  {
    id: 'crisis_final_2',
    speaker: { zh: '西蜀使者', en: 'Shu Envoy' },
    role: { zh: '终局大考 · 二', en: 'Final Siege · II' },
    portrait: 'liu_bei',
    tag: 'crisis',
    text: {
      zh: '汉中大捷后，蜀军急征粮道！若不借道，便是公然抗命。',
      en: 'After Hanzhong, Shu demands your roads for their supply line—refusal means war.',
    },
    left: {
      label: { zh: '借道供粮', en: 'Open the Roads' },
      stamp: { zh: '借', en: 'OPEN' },
      outcomeText: { zh: '蜀旗匆匆过境，仓库薄了不少。', en: 'Shu banners hurry through, thinning your stores.' },
      effect: {
        stats: { grain: -10, people: 4, fame: 6 },
        factions: { shu: 1, wu: -1 },
      },
    },
    right: {
      label: { zh: '据险自守', en: 'Seal the Pass' },
      stamp: { zh: '拒', en: 'SEAL' },
      outcomeText: { zh: '孤城紧锁，险险逼退先头部队。', en: 'Locked gates turn back their advance scouts.' },
      effect: {
        stats: { army: -8, grain: 8, fame: -6 },
        factions: { shu: -1 },
      },
    },
  },
  {
    id: 'crisis_final_3',
    speaker: { zh: '东吴战船', en: 'Wu Warfleet' },
    role: { zh: '终局大考 · 三', en: 'Final Siege · III' },
    portrait: 'sun_envoy',
    tag: 'crisis',
    text: {
      zh: '江雾再起，白衣船队封锁南岸水路！全城断了外来盐铁。',
      en: 'White-robed Wu marines blockade the southern river! Salt and iron vanish overnight.',
    },
    left: {
      label: { zh: '私约互市', en: 'Secret Pact' },
      stamp: { zh: '和', en: 'PACT' },
      outcomeText: { zh: '暗中达成默契，南岸重开一条小渡。', en: 'A quiet pact reopens a single midnight ferry.' },
      effect: {
        stats: { grain: 8, fame: -8, people: 6 },
        factions: { wu: 1, wei: -1 },
      },
    },
    right: {
      label: { zh: '焚船示威', en: 'Fire Ships' },
      stamp: { zh: '火', en: 'BURN' },
      outcomeText: { zh: '数艘小舟起火，吴军暂退江心。', en: 'Flaming skiffs push the blockade back mid-river.' },
      effect: {
        stats: { army: -8, grain: -6, fame: 10 },
        factions: { wu: -1 },
      },
    },
  },
  {
    id: 'crisis_final_4',
    speaker: { zh: '满城父老', en: 'City Elders' },
    role: { zh: '终局大考 · 四', en: 'Final Siege · IV' },
    portrait: 'edict',
    tag: 'crisis',
    text: {
      zh: '建安二十四年冬，三分鼎立前夜！最后一封檄文摆在案头：此城，何去何从？',
      en: 'Winter 219 AD — eve of the Three Kingdoms! One final decree rests on your desk: where does this city stand?',
    },
    left: {
      label: { zh: '挂印保境', en: 'Hold Neutrality' },
      stamp: { zh: '守', en: 'HOLD' },
      outcomeText: { zh: '十二载烽火散尽，孤城稳如磐石！', en: 'Twelve years of fire fade. Your city endures!' },
      effect: {
        stats: { people: 8, army: 4, grain: 4 },
      },
    },
    right: {
      label: { zh: '奉表通和', en: 'Parley With All' },
      stamp: { zh: '和', en: 'PARLEY' },
      outcomeText: { zh: '三方皆不愿先动兵，孤城终见太平！', en: 'No warlord dares strike first. Peace dawns!' },
      effect: {
        stats: { fame: 6, people: 6, grain: -4 },
      },
    },
  },
];
