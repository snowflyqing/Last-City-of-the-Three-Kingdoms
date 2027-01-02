import React, { useEffect, useRef, useState } from 'react';
import { isTimingSweetSpot, TACTIC_LIST, TACTIC_META } from '../game/battle';
import { KINGDOM_DEFS, STRATAGEM_DEFS } from '../game/catalog';
import { getUnitLabel } from '../game/map';
import { BattleState, Locale, StratagemId, TacticId } from '../game/types';

const BATTLE_SKILL_EFFECT: Record<StratagemId, { zh: string; en: string }> = {
  empty_fort: { zh: '敌-18 我+16', en: 'E-18 Y+16' },
  borrow_arrows: { zh: '敌-28 我+10', en: 'E-28 Y+10' },
  hidden_passage: { zh: '敌-34', en: 'E-34' },
  chain_plot: { zh: '敌-22 破步', en: 'E-22 Inf' },
};

interface BattleModalProps {
  locale: Locale;
  battle: BattleState;
  stratagems: StratagemId[];
  isGameOver?: boolean;
  onPlayRound: (tactic: TacticId, perfectTiming: boolean) => void;
  onUseBattleStratagem: (index: number) => void;
  onRetreat: () => void;
  onClose: () => void;
}

export function BattleModal({
  locale,
  battle,
  stratagems,
  isGameOver = false,
  onPlayRound,
  onUseBattleStratagem,
  onRetreat,
  onClose,
}: BattleModalProps) {
  const [armedTactic, setArmedTactic] = useState<TacticId | null>(null);
  const [ringProgress, setRingProgress] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const enemyColor = KINGDOM_DEFS[battle.enemyFaction].color;
  const lastLog = battle.logs[battle.logs.length - 1];

  // Closing timing seal ring animation when a tactic is armed
  useEffect(() => {
    if (!armedTactic) return;
    startRef.current = performance.now();
    const duration = 2200;

    const tick = (now: number) => {
      const p = Math.min(1, (now - startRef.current) / duration);
      setRingProgress(p);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        // Auto-resolve if player didn't tap early
        const tactic = armedTactic;
        setArmedTactic(null);
        setRingProgress(0);
        setFeedback(locale === 'zh' ? '落印稍迟' : 'Late seal');
        onPlayRound(tactic, false);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [armedTactic, locale, onPlayRound]);

  const handleSealStrike = () => {
    if (!armedTactic) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const perfect = isTimingSweetSpot(ringProgress);
    const tactic = armedTactic;
    setArmedTactic(null);
    setRingProgress(0);
    setFeedback(
      perfect
        ? locale === 'zh'
          ? '神威·会心落印！'
          : 'PERFECT SEAL!'
        : locale === 'zh'
          ? '落印交锋'
          : 'Seal struck'
    );
    onPlayRound(tactic, perfect);
  };

  useEffect(() => {
    if (!armedTactic) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleSealStrike();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const enemyPct = Math.max(0, Math.min(100, Math.round((battle.enemyHp / battle.enemyMaxHp) * 100)));
  const playerPct = Math.max(0, Math.min(100, Math.round((battle.playerHp / battle.playerMaxHp) * 100)));
  const inSweetSpot = isTimingSweetSpot(ringProgress);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181410]/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'zh' ? '阵前交锋' : 'Battle Clash'}
    >
      <div className="paper-surface flex w-full max-w-[400px] flex-col rounded-xl border-2 border-[#8f7b58]/60 shadow-2xl overflow-hidden">
        <div className="bamboo-strip-top h-2.5 w-full" />

        {/* Battle header */}
        <div className="flex items-center justify-between border-b border-[#8f7b58]/30 px-4 py-2.5">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-[#8a3a26]">
              <span>
                {battle.isDefensiveSiege
                  ? locale === 'zh'
                    ? `守城反击 · 第 ${battle.round} 合`
                    : `DEFENSE · ROUND ${battle.round}`
                  : locale === 'zh'
                    ? `夺城之战 · 第 ${battle.round} 合`
                    : `SIEGE · ROUND ${battle.round}`}
              </span>
              {!battle.isDefensiveSiege && battle.armyType === 'cavalry' && (
                <span className="rounded bg-[#8a3a26]/12 px-1 py-0.5 text-[9.5px] font-bold text-[#8a3a26]">
                  {locale === 'zh' ? '骑+25%' : 'Cav+25%'}
                </span>
              )}
              {battle.isFinalBoss && (
                <span className="rounded bg-[#a82b20] px-1 py-0.5 text-[9.5px] font-bold text-[#f7f0e0]">
                  {locale === 'zh'
                    ? battle.bossPhaseTriggered
                      ? '决战·二阶'
                      : '末城决战'
                    : battle.bossPhaseTriggered
                      ? 'FINAL P2'
                      : 'FINAL'}
                </span>
              )}
              {battle.isDefensiveSiege && (
                <span className="rounded bg-[#2f5a44]/12 px-1 py-0.5 text-[9.5px] font-bold text-[#2f5a44]">
                  {locale === 'zh' ? '墙防减损' : 'Wall -dmg'}
                </span>
              )}
            </div>
            <h2 className="font-display text-xl font-bold text-[#1e1a16]">
              {battle.targetName[locale]}
            </h2>
          </div>
          <button
            type="button"
            data-testid={battle.result === 'ongoing' ? 'battle-retreat-btn' : 'battle-close-btn'}
            onClick={battle.result === 'ongoing' ? onRetreat : onClose}
            className="min-h-[34px] rounded border border-[#8f7b58]/40 bg-[#f7f0e0] px-3 text-xs font-semibold text-[#3b3228] hover:bg-[#eadcb9] cursor-pointer whitespace-nowrap"
          >
            {battle.result === 'ongoing'
              ? locale === 'zh'
                ? '鸣金收兵'
                : 'Retreat'
              : isGameOver
                ? locale === 'zh'
                  ? '查看结局'
                  : 'Ending'
                : locale === 'zh'
                  ? '返回沙盘'
                  : 'Close'}
          </button>
        </div>

        <div className="p-4">
          {/* Enemy General HP & Intent */}
          <div className="rounded-lg border border-[#8f7b58]/35 bg-[#f7f0e0]/85 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="font-display inline-flex h-6 w-6 items-center justify-center rounded text-xs font-bold text-[#f7f0e0]"
                  style={{ backgroundColor: enemyColor }}
                >
                  {KINGDOM_DEFS[battle.enemyFaction].seal.zh}
                </span>
                <span className="font-display text-base font-bold text-[#1e1a16]">
                  {battle.enemyName[locale]}
                </span>
              </div>
              <span className="text-xs font-bold text-[#a82b20] tabular-nums">
                {battle.enemyHp}/{battle.enemyMaxHp}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#d8cbb0]">
              <div
                className="h-full transition-all duration-200"
                style={{ width: `${enemyPct}%`, backgroundColor: enemyColor }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-[#5e5243]">
              <span>
                {locale === 'zh' ? '敌军下合动向：' : 'Enemy intent: '}
                <strong className="text-[#a82b20]">
                  {battle.scoutRevealed || battle.round > 1
                    ? getUnitLabel(battle.enemyIntent, locale)
                    : locale === 'zh'
                      ? '未探明（先派细作可显露）'
                      : 'Hidden (Scout reveals)'}
                </strong>
              </span>
            </div>
          </div>

          {/* Player HP */}
          <div className="mt-2.5 rounded-lg border border-[#8f7b58]/35 bg-[#f7f0e0]/85 p-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-display font-bold text-[#1e1a16]">
                {locale === 'zh' ? '我军士气' : 'Your Force'}
              </span>
              <span className="font-bold text-[#2f5a44] tabular-nums">
                {battle.playerHp}/{battle.playerMaxHp}
              </span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#d8cbb0]">
              <div
                className="h-full bg-[#2f5a44] transition-all duration-200"
                style={{ width: `${playerPct}%` }}
              />
            </div>
          </div>

          {/* Last round log or timing feedback */}
          <div className="mt-2.5 flex min-h-[24px] items-center justify-center text-xs font-medium text-[#5e5243]">
            {feedback ? (
              <span className="font-display font-bold text-[#a82b20]">{feedback}</span>
            ) : battle.isFinalBoss && battle.bossPhaseTriggered && lastLog ? (
              <span className="font-bold text-[#a82b20]">
                {locale === 'zh'
                  ? `敌军二阶援军已至！本合 敌-${lastLog.enemyDmg} / 我-${lastLog.playerDmg}`
                  : `Boss Phase 2 reinforced! E-${lastLog.enemyDmg} / Y-${lastLog.playerDmg}`}
              </span>
            ) : lastLog ? (
              <span>
                {TACTIC_META[lastLog.playerTactic].name[locale]} →{' '}
                {getUnitLabel(lastLog.enemyUnit, locale)} (
                {lastLog.outcome === 'counter'
                  ? locale === 'zh'
                    ? '克制'
                    : 'Counter'
                  : lastLog.outcome === 'countered'
                    ? locale === 'zh'
                      ? '受制'
                      : 'Weak'
                    : locale === 'zh'
                      ? '均势'
                      : 'Even'}
                ) · <strong className="text-[#a82b20]">{locale === 'zh' ? `敌-${lastLog.enemyDmg}` : `E-${lastLog.enemyDmg}`}</strong>{' '}
                / <strong className="text-[#344a63]">{locale === 'zh' ? `我-${lastLog.playerDmg}` : `Y-${lastLog.playerDmg}`}</strong>
              </span>
            ) : (
              <span>
                {locale === 'zh'
                  ? '火攻克步卒 · 伏兵克骑兵 · 坚壁克攻城'
                  : 'Fire > Infantry · Ambush > Cavalry · Fortify > Siege'}
              </span>
            )}
          </div>

          {/* Result screen vs Active Tactics */}
          {battle.result !== 'ongoing' ? (
            <div
              className="mt-2.5 flex flex-col gap-2.5 rounded-lg border border-[#8f7b58]/45 bg-[#f7f0e0] p-3 text-center"
              data-testid="battle-settlement-panel"
            >
              <div className="flex items-center justify-center gap-2.5">
                <div
                  className={`font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-xl font-bold text-[#f7f0e0] shadow-sm ${
                    battle.result === 'won'
                      ? 'bg-[#2f5a44]'
                      : battle.result === 'retreated'
                        ? 'bg-[#8f6b32]'
                        : 'bg-[#a82b20]'
                  }`}
                >
                  {battle.result === 'won'
                    ? locale === 'zh'
                      ? '克'
                      : 'W'
                    : battle.result === 'retreated'
                      ? locale === 'zh'
                        ? '退'
                        : 'R'
                      : locale === 'zh'
                        ? '败'
                        : 'L'}
                </div>
                <div className="text-left">
                  <div className="text-[10.5px] font-medium text-[#766855]">
                    {locale === 'zh'
                      ? `战斗结算 · 共 ${battle.round} 合${battle.skillsUsed ? ` · 施计${battle.skillsUsed}次` : ''}`
                      : `BATTLE REPORT · R${battle.round}${battle.skillsUsed ? ` · ${battle.skillsUsed} skill` : ''}`}
                  </div>
                  <div className="font-display text-lg font-bold leading-tight text-[#1e1a16]">
                    {battle.result === 'won'
                      ? battle.isDefensiveSiege
                        ? locale === 'zh'
                          ? `${battle.targetName.zh}守城大捷`
                          : `${battle.targetName.en} Held!`
                        : locale === 'zh'
                          ? `攻克${battle.targetName.zh}！`
                          : `${battle.targetName.en} Captured!`
                      : battle.result === 'retreated'
                        ? locale === 'zh'
                          ? '鸣金收兵 · 撤回休整'
                          : 'Orderly Retreat'
                        : locale === 'zh'
                          ? '攻坚受挫 · 退回守城'
                          : 'Assault Repelled'}
                  </div>
                </div>
              </div>

              {/* Mutual casualties comparison */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-md border border-[#8f7b58]/30 bg-[#efe4cc]/70 px-2 py-1.5">
                  <div className="text-[10px] text-[#766855]">
                    {locale === 'zh' ? '我军兵力折损' : 'Your Army Loss'}
                  </div>
                  <div className="font-display text-lg font-bold text-[#a82b20] tabular-nums">
                    -{battle.armyLost ?? (battle.result === 'lost' ? 20 : 12)}
                  </div>
                  <div className="text-[9.5px] text-[#5e5243]">
                    {battle.isDefensiveSiege
                      ? locale === 'zh'
                        ? '城墙减免战损'
                        : 'Wall mitigated'
                      : locale === 'zh'
                        ? `余士气 ${battle.playerHp}/${battle.playerMaxHp}`
                        : `HP ${battle.playerHp}/${battle.playerMaxHp}`}
                  </div>
                </div>
                <div className="rounded-md border border-[#8f7b58]/30 bg-[#efe4cc]/70 px-2 py-1.5">
                  <div className="text-[10px] text-[#766855]">
                    {locale === 'zh' ? '敌军守军折损' : 'Enemy Loss'}
                  </div>
                  <div className="font-display text-lg font-bold text-[#2f5a44] tabular-nums">
                    {battle.capturedNode
                      ? locale === 'zh'
                        ? '溃灭'
                        : 'Broken'
                      : (battle.enemyGarrisonLost ?? 0) > 0
                        ? `-${battle.enemyGarrisonLost}`
                        : '0'}
                  </div>
                  <div className="text-[9.5px] text-[#5e5243]">
                    {battle.capturedNode
                      ? locale === 'zh'
                        ? '城池易主（驻1队）'
                        : 'Captured (1 gar.)'
                      : locale === 'zh'
                        ? `敌将余 ${battle.enemyHp}/${battle.enemyMaxHp}`
                        : `Enemy ${battle.enemyHp}/${battle.enemyMaxHp}`}
                  </div>
                </div>
              </div>

              {/* Rewards / penalties strip */}
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold tabular-nums">
                {(battle.fameDelta ?? 0) !== 0 && (
                  <span className={(battle.fameDelta ?? 0) > 0 ? 'text-[#2f5a44]' : 'text-[#a82b20]'}>
                    {locale === 'zh'
                      ? `名望 ${(battle.fameDelta ?? 0) > 0 ? `+${battle.fameDelta}` : battle.fameDelta}`
                      : `Fame ${(battle.fameDelta ?? 0) > 0 ? `+${battle.fameDelta}` : battle.fameDelta}`}
                  </span>
                )}
                {(battle.grainDelta ?? 0) > 0 && (
                  <span className="text-[#2f5a44]">
                    {locale === 'zh' ? `缴获粮草 +${battle.grainDelta}` : `Grain +${battle.grainDelta}`}
                  </span>
                )}
                {battle.result === 'retreated' && (
                  <span className="text-[#766855]">
                    {locale === 'zh' ? '保留余部，未获城池' : 'Force preserved'}
                  </span>
                )}
              </div>

              <button
                type="button"
                data-testid="battle-settlement-close"
                onClick={onClose}
                className="font-display min-h-[42px] w-full rounded-lg border-2 border-[#7f1e15] bg-[#a82b20] px-4 py-2 text-base font-bold text-[#f7f0e0] hover:bg-[#93241a] cursor-pointer"
              >
                {isGameOver
                  ? locale === 'zh'
                    ? '查看结局 →'
                    : 'View Ending →'
                  : locale === 'zh'
                    ? '返还疆域沙盘'
                    : 'Return to Map'}
              </button>
            </div>
          ) : armedTactic ? (
            /* Closing Vermilion Timing Seal Ring */
            <button
              type="button"
              onClick={handleSealStrike}
              data-testid="battle-seal-strike"
              className="mt-3 flex w-full flex-col items-center justify-center rounded-xl border-2 border-[#8f6b32] bg-[#f7f0e0] py-4 cursor-pointer active:scale-[0.98]"
            >
              <div className="relative flex h-24 w-24 items-center justify-center">
                {/* Golden sweet-spot ring */}
                <div
                  className="absolute inset-3 rounded-full border-[6px] border-[#d69f3a]/55"
                  aria-hidden="true"
                />
                {/* Shrinking outer seal ring */}
                <div
                  className="absolute rounded-full border-4 transition-none"
                  style={{
                    inset: `${ringProgress * 32}%`,
                    borderColor: inSweetSpot ? '#2f5a44' : '#a82b20',
                  }}
                />
                <span className="font-display relative z-10 text-xl font-bold text-[#1e1a16]">
                  {TACTIC_META[armedTactic].name[locale]}
                </span>
              </div>
              <span className={`mt-2 text-xs font-bold ${inSweetSpot ? 'text-[#2f5a44]' : 'text-[#a82b20]'}`}>
                {locale === 'zh' ? '落入黄环时点击或按空格！' : 'Tap or Space inside the gold ring!'}
              </span>
            </button>
          ) : (
            <div className="mt-2.5 flex flex-col gap-2">
              {battle.isDefensiveSiege ? (
                <div
                  className="rounded border border-[#8f7b58]/35 bg-[#efe4cc]/80 px-2.5 py-1 text-center text-[10.5px] font-medium text-[#5e5243]"
                  data-testid="battle-passive-lock"
                >
                  {locale === 'zh'
                    ? '被动守城：禁施锦囊与奇袭 · 城墙减免战损'
                    : 'Passive defense: skills & Charge locked · Wall mitigates loss'}
                </div>
              ) : (
                stratagems.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5" data-testid="battle-skill-strip">
                    <span className="text-[10.5px] font-bold text-[#2f5a44] shrink-0">
                      {locale === 'zh' ? '主动技能：' : 'Skills:'}
                    </span>
                    {stratagems.map((id, idx) => (
                      <button
                        key={`${id}-${idx}`}
                        type="button"
                        data-testid={`battle-skill-${idx}`}
                        onClick={() => {
                          setFeedback(
                            locale === 'zh'
                              ? `施展「${STRATAGEM_DEFS[id].shortName.zh}」！`
                              : `Used ${STRATAGEM_DEFS[id].shortName.en}!`
                          );
                          onUseBattleStratagem(idx);
                        }}
                        className="inline-flex min-h-[28px] items-center gap-1 rounded border border-[#2f5a44]/60 bg-[#e5efe6] px-2 text-[11px] font-bold text-[#214237] transition-colors hover:bg-[#d6e7d8] active:scale-[0.98] cursor-pointer whitespace-nowrap"
                      >
                        <span>{STRATAGEM_DEFS[id].shortName[locale]}</span>
                        <span className="text-[9.5px] font-medium opacity-80">
                          {BATTLE_SKILL_EFFECT[id][locale]}
                        </span>
                      </button>
                    ))}
                  </div>
                )
              )}

              <div className="grid grid-cols-2 gap-2">
                {TACTIC_LIST.map((id) => {
                  const meta = TACTIC_META[id];
                  const locked = Boolean(battle.isDefensiveSiege && id === 'charge');
                  const isBest =
                    !locked && (battle.scoutRevealed || battle.round > 1) && meta.beats === battle.enemyIntent;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={locked}
                      data-testid={`battle-tactic-${id}`}
                      onClick={() => {
                        if (locked) return;
                        setFeedback(null);
                        setArmedTactic(id);
                      }}
                      className={`flex min-h-[50px] flex-col items-center justify-center rounded-lg border-2 px-2 py-1.5 transition-all ${
                        locked
                          ? 'border-[#8f7b58]/25 bg-[#e2d6bc]/60 text-[#8a7a65] cursor-not-allowed'
                          : isBest
                            ? 'border-[#2f5a44] bg-[#e6efe7] hover:bg-[#dce9de] cursor-pointer active:scale-[0.98]'
                            : 'border-[#8f7b58]/45 bg-[#f7f0e0] hover:bg-[#fffaf0] cursor-pointer active:scale-[0.98]'
                      }`}
                    >
                      <span
                        className="font-display text-base font-bold"
                        style={{ color: locked ? '#8a7a65' : meta.color }}
                      >
                        {meta.name[locale]}
                        {isBest ? ' ★' : ''}
                      </span>
                      <span className="text-[10.5px] text-[#5e5243]">
                        {locked ? (locale === 'zh' ? '被动禁用' : 'Locked') : meta.desc[locale]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
