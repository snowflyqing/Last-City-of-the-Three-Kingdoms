import React, { useState } from 'react';
import { KINGDOM_DEFS } from '../game/catalog';
import { ALL_ENDINGS, ENDINGS_BY_ID } from '../game/endings';
import { formatTurnDate, UI_TEXT } from '../game/i18n';
import { EndingId, Locale, RunSnapshot, SaveData } from '../game/types';

interface PauseModalProps {
  locale: Locale;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export function PauseModal({ locale, onResume, onRestart, onTitle }: PauseModalProps) {
  const t = UI_TEXT[locale];
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181410]/70 p-5"
      role="dialog"
      aria-modal="true"
      aria-label={t.pausedTitle}
    >
      <div className="paper-surface flex w-full max-w-[340px] flex-col items-center rounded-xl border border-[#8f7b58]/55 px-6 py-6 text-center shadow-2xl">
        <h2 className="font-display text-2xl font-bold text-[#1e1a16]">{t.pausedTitle}</h2>
        <p className="mt-2 text-sm text-[#5e5243]">{t.pausedDesc}</p>
        <div className="mt-6 flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="font-display min-h-[44px] w-full rounded-lg border border-[#7f1e15] bg-[#a82b20] px-4 py-2 text-base font-bold text-[#f7f0e0] hover:bg-[#93241a] cursor-pointer"
          >
            {t.resume}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="min-h-[44px] w-full rounded-lg border border-[#8f7b58]/45 bg-[#f7f0e0] px-4 py-2 text-sm font-medium text-[#2c251e] hover:bg-[#eadcb9] cursor-pointer"
          >
            {t.restart}
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="min-h-[40px] w-full rounded-lg px-4 py-1.5 text-sm font-medium text-[#6e5f4b] hover:text-[#1e1a16] cursor-pointer"
          >
            {t.backToTitle}
          </button>
        </div>
      </div>
    </div>
  );
}

interface GalleryModalProps {
  locale: Locale;
  saveData: SaveData;
  onClose: () => void;
}

export function GalleryModal({ locale, saveData, onClose }: GalleryModalProps) {
  const t = UI_TEXT[locale];
  const unlockedSet = new Set<EndingId>(saveData.unlockedEndings);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181410]/72 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.endingsTitle}
    >
      <div className="paper-surface flex max-h-[84vh] w-full max-w-[440px] flex-col rounded-xl border border-[#8f7b58]/55 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#8f7b58]/30 px-5 py-3.5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1e1a16]">{t.endingsTitle}</h2>
            <p className="text-xs text-[#766855] tabular-nums">
              {saveData.unlockedEndings.length} / {ALL_ENDINGS.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] rounded-md border border-[#8f7b58]/40 bg-[#f7f0e0] px-3.5 text-xs font-semibold text-[#2c251e] hover:bg-[#eadcb9] cursor-pointer whitespace-nowrap"
          >
            {t.close}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
          {ALL_ENDINGS.map((ending) => {
            const unlocked = unlockedSet.has(ending.id);
            return (
              <div
                key={ending.id}
                className={`flex items-start gap-3 rounded-lg border px-3.5 py-3 ${
                  unlocked
                    ? 'border-[#8f7b58]/40 bg-[#f7f0e0]/90'
                    : 'border-[#8f7b58]/20 bg-[#e5d8bc]/55 opacity-80'
                }`}
              >
                <div
                  className={`font-display flex h-11 w-11 shrink-0 items-center justify-center rounded border text-xs font-bold ${
                    unlocked
                      ? ending.isVictory
                        ? 'border-[#2f5a44] bg-[#2f5a44] text-[#f7f0e0]'
                        : 'border-[#a82b20] bg-[#a82b20] text-[#f7f0e0]'
                      : 'border-[#8f7b58]/40 bg-[#d8c9aa] text-[#6d5f4c]'
                  }`}
                >
                  {unlocked ? ending.seal[locale].slice(0, 2) : '?'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold text-[#1e1a16]">
                      {unlocked ? ending.title[locale] : locale === 'zh' ? '？？？' : '???'}
                    </span>
                    <span className="text-[11px] text-[#766855]">
                      {ending.isSecret
                        ? t.secretLabel
                        : ending.isVictory
                          ? t.victoryLabel
                          : t.failLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5e5243]">
                    {unlocked ? ending.summary[locale] : ending.hint[locale]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface GameOverModalProps {
  locale: Locale;
  snapshot: RunSnapshot;
  saveData: SaveData;
  onPlayAgain: () => void;
  onOpenGallery: () => void;
}

export function GameOverModal({
  locale,
  snapshot,
  saveData,
  onPlayAgain,
  onOpenGallery,
}: GameOverModalProps) {
  const t = UI_TEXT[locale];
  const ending = ENDINGS_BY_ID[snapshot.endingId];
  const kingdomTitle = KINGDOM_DEFS[snapshot.kingdom].magistrateTitle[locale];
  const [copied, setCopied] = useState(false);

  const handleCopyShare = async () => {
    const shareText =
      locale === 'zh'
        ? `【乱世孤城 · ${kingdomTitle}】我守到了${formatTurnDate(snapshot.turnsSurvived, 'zh')}（${snapshot.turnsSurvived}/48季），解锁结局《${ending.title.zh}》——“${ending.epitaph.zh}”`
        : `[Last City · ${kingdomTitle}] Survived ${snapshot.turnsSurvived}/48 seasons (${formatTurnDate(snapshot.turnsSurvived, 'en')}) — Ending: ${ending.title.en} (${ending.epitaph.en})`;
    try {
      await navigator.clipboard?.writeText(shareText);
    } catch {
      // Clipboard may be blocked inside iframe — still show feedback briefly
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181410]/76 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.chronicleTitle}
    >
      <div className="paper-surface flex max-h-[90vh] w-full max-w-[400px] flex-col rounded-xl border-2 border-[#8f7b58]/55 shadow-2xl overflow-hidden">
        <div className="bamboo-strip-top h-2.5 w-full shrink-0" />

        <div className="flex-1 overflow-y-auto px-5 py-5 text-center">
          <p className="text-xs font-medium tracking-widest text-[#766855]">
            {ending.isVictory ? t.victoryTag : t.defeatTag} · {kingdomTitle}
          </p>

          {/* Vermilion / Jade outcome seal */}
          <div className="mt-3 flex flex-col items-center">
            <div
              className={`animate-seal-pop font-display flex h-16 w-16 items-center justify-center rounded-md border-2 text-2xl font-bold shadow-md ${
                ending.isVictory
                  ? 'border-[#2f5a44] bg-[#2f5a44] text-[#f7f0e0]'
                  : 'border-[#7f1e15] bg-[#a82b20] text-[#f7f0e0]'
              }`}
            >
              {ending.seal[locale]}
            </div>
            <h2 className="font-display mt-3 text-3xl font-bold text-[#1e1a16]">
              {ending.title[locale]}
            </h2>
            <p className="mt-1 font-display text-sm text-[#7a3127]">
              「{ending.epitaph[locale]}」
            </p>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#463c30]">
            {snapshot.endingId === 'victory_unify'
              ? locale === 'zh'
                ? `${formatTurnDate(snapshot.turnsSurvived, 'zh')}（第 ${snapshot.turnsSurvived} 季），${ending.summary.zh}`
                : `${formatTurnDate(snapshot.turnsSurvived, 'en')} (Season ${snapshot.turnsSurvived}): ${ending.summary.en}`
              : ending.summary[locale]}
          </p>

          {/* Crisp numeric chronicle strip */}
          <div className="mt-4 grid grid-cols-3 gap-2 border-y border-[#8f7b58]/30 py-3">
            <div>
              <div className="text-[11px] text-[#766855]">{t.tenureLabel}</div>
              <div className="font-display mt-0.5 text-xl font-bold text-[#1e1a16] tabular-nums">
                {snapshot.turnsSurvived}
                <span className="ml-0.5 text-xs font-normal text-[#766855]">/48</span>
              </div>
              <div className="mt-0.5 text-[9.5px] font-medium text-[#766855]">
                {formatTurnDate(snapshot.turnsSurvived, locale)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#766855]">{t.bestLabel}</div>
              <div className="font-display mt-0.5 text-xl font-bold text-[#1e1a16] tabular-nums">
                {saveData.bestTurns}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#766855]">{t.unlockedEndings}</div>
              <div className="font-display mt-0.5 text-xl font-bold text-[#1e1a16] tabular-nums">
                {saveData.unlockedEndings.length}
                <span className="ml-0.5 text-xs font-normal text-[#766855]">
                  /{ALL_ENDINGS.length}
                </span>
              </div>
            </div>
          </div>

          {/* Unboxed highlights */}
          {(snapshot.isNewBest || snapshot.isNewEnding) && (
            <div className="mt-2.5 flex items-center justify-center gap-3 text-xs font-bold text-[#a82b20]">
              {snapshot.isNewBest && <span>{t.newBest}</span>}
              {snapshot.isNewBest && snapshot.isNewEnding && <span aria-hidden="true">·</span>}
              {snapshot.isNewEnding && <span>{t.newEnding}</span>}
            </div>
          )}

          {snapshot.highlights.length > 0 && (
            <div className="mt-3 text-left">
              <div className="text-[11px] font-medium text-[#766855]">{t.decisionsLabel}</div>
              <ul className="mt-1 space-y-1 text-xs text-[#4a3f32]">
                {snapshot.highlights.slice(-3).map((item, idx) => (
                  <li key={`${item.cardId}-${idx}`} className="flex justify-between gap-2 border-b border-[#8f7b58]/15 pb-1">
                    <span className="truncate text-[#6e5f4b]">
                      {item.speaker[locale]}
                    </span>
                    <span className="shrink-0 font-medium text-[#1e1a16]">
                      {item.choice[locale]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Primary + secondary actions */}
          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              data-start="true"
              onClick={onPlayAgain}
              className="font-display min-h-[46px] w-full rounded-lg border-2 border-[#7f1e15] bg-[#a82b20] px-5 py-2 text-lg font-bold tracking-wider text-[#f7f0e0] hover:bg-[#93241a] cursor-pointer"
            >
              {t.playAgain}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyShare}
                className="min-h-[40px] rounded-lg border border-[#8f7b58]/40 bg-[#f7f0e0] px-3 text-xs font-semibold text-[#2c251e] hover:bg-[#eadcb9] cursor-pointer whitespace-nowrap"
              >
                {copied ? t.copiedToast.slice(0, 6) : t.shareBtn}
              </button>
              <button
                type="button"
                onClick={onOpenGallery}
                className="min-h-[40px] rounded-lg border border-[#8f7b58]/40 bg-[#f7f0e0] px-3 text-xs font-semibold text-[#2c251e] hover:bg-[#eadcb9] cursor-pointer whitespace-nowrap"
              >
                {t.viewEndings}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
