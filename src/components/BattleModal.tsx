import React, { useEffect, useRef, useState } from 'react';
import { isTimingSweetSpot, TACTIC_LIST, TACTIC_META } from '../game/battle';
import { KINGDOM_DEFS } from '../game/catalog';
import { getUnitLabel } from '../game/map';
import { BattleState, Locale, TacticId } from '../game/types';

interface BattleModalProps {
  locale: Locale;
  battle: BattleState;
  onPlayRound: (tactic: TacticId, perfectTiming: boolean) => void;
  onClose: () => void;
}

export function BattleModal({ locale, battle, onPlayRound, onClose }: BattleModalProps) {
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
        <div className="flex items-center justify-between border-b border-[#8f7b58]/30 px-4 py-3">
          <div>
            <div className="text-[11px] font-medium tracking-wider text-[#8a3a26]">
              {locale === 'zh' ? `夺城之战 · 第 ${battle.round} 合` : `SIEGE · ROUND ${battle.round}`}
            </div>
            <h2 className="font-display text-xl font-bold text-[#1e1a16]">
              {battle.targetName[locale]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[34px] rounded border border-[#8f7b58]/40 bg-[#f7f0e0] px-3 text-xs font-semibold text-[#3b3228] hover:bg-[#eadcb9] cursor-pointer whitespace-nowrap"
          >
            {battle.result === 'ongoing'
              ? locale === 'zh'
                ? '鸣金收兵'
                : 'Retreat'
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
            ) : lastLog ? (
              <span>
                {TACTIC_META[lastLog.playerTactic].name[locale]} →{' '}
                {getUnitLabel(lastLog.enemyUnit, locale)} ({lastLog.outcome === 'counter' ? '克制' : lastLog.outcome === 'countered' ? '受制' : '均势'}) · -{lastLog.enemyDmg}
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
            <div className="mt-3 flex flex-col items-center rounded-lg border border-[#8f7b58]/40 bg-[#f7f0e0] p-4 text-center">
              <div
                className={`font-display flex h-12 w-12 items-center justify-center rounded-md text-xl font-bold text-[#f7f0e0] ${
                  battle.result === 'won' ? 'bg-[#2f5a44]' : 'bg-[#a82b20]'
                }`}
              >
                {battle.result === 'won' ? (locale === 'zh' ? '克' : 'W') : locale === 'zh' ? '败' : 'L'}
              </div>
              <div className="font-display mt-2 text-xl font-bold text-[#1e1a16]">
                {battle.result === 'won'
                  ? locale === 'zh'
                    ? `攻克${battle.targetName.zh}！`
                    : `${battle.targetName.en} Captured!`
                  : locale === 'zh'
                    ? '攻坚受挫，退回守城'
                    : 'Assault repelled'}
              </div>
              <p className="mt-1 text-xs text-[#5e5243]">
                {battle.result === 'won'
                  ? locale === 'zh'
                    ? '名望+7 · 缴获粮草+6 · 兵力损耗-4'
                    : 'Fame +7 · Grain +6 · Army -4'
                  : locale === 'zh'
                    ? '兵力-9 · 名望-4'
                    : 'Army -9 · Fame -4'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="font-display mt-3 min-h-[42px] w-full rounded-lg border-2 border-[#7f1e15] bg-[#a82b20] px-4 py-2 text-base font-bold text-[#f7f0e0] cursor-pointer"
              >
                {locale === 'zh' ? '返还疆域沙盘' : 'Return to Map'}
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
            <div className="mt-3 grid grid-cols-2 gap-2">
              {TACTIC_LIST.map((id) => {
                const meta = TACTIC_META[id];
                const isBest = (battle.scoutRevealed || battle.round > 1) && meta.beats === battle.enemyIntent;
                return (
                  <button
                    key={id}
                    type="button"
                    data-testid={`battle-tactic-${id}`}
                    onClick={() => {
                      setFeedback(null);
                      setArmedTactic(id);
                    }}
                    className={`flex min-h-[54px] flex-col items-center justify-center rounded-lg border-2 px-2 py-1.5 transition-all cursor-pointer hover:bg-[#fffaf0] active:scale-[0.98] ${
                      isBest ? 'border-[#2f5a44] bg-[#e6efe7]' : 'border-[#8f7b58]/45 bg-[#f7f0e0]'
                    }`}
                  >
                    <span className="font-display text-base font-bold" style={{ color: meta.color }}>
                      {meta.name[locale]}
                      {isBest ? ' ★' : ''}
                    </span>
                    <span className="text-[10.5px] text-[#5e5243]">{meta.desc[locale]}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
