import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StratagemIcon } from './components/HudIcons';
import { CityHorizonStrip, MountainBackdrop } from './components/InkArt';
import { MemorialCard } from './components/MemorialCard';
import { GameOverModal, GalleryModal, PauseModal } from './components/Modals';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import { sound } from './game/audio';
import { ALL_ENDINGS } from './game/endings';
import {
  applyChoice,
  createInitialGameState,
  grantAdStratagem,
  MAX_TURNS,
  STREAK_THRESHOLD,
  useStratagem,
} from './game/engine';
import { UI_TEXT } from './game/i18n';
import { detectBrowserLocale, registerAdHook, triggerShowAd } from './game/platform';
import { loadSave, recordRunResult, savePreferences } from './game/storage';
import { GameState, Locale, SaveData } from './game/types';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => loadSave());
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = loadSave();
    return saved.locale ?? detectBrowserLocale();
  });
  const [muted, setMuted] = useState<boolean>(() => Boolean(loadSave().muted));
  const [game, setGame] = useState<GameState>(() =>
    createInitialGameState(shouldAutostart() ? 'playing' : 'title')
  );
  const [previewSide, setPreviewSide] = useState<'left' | 'right' | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [outcomeFlash, setOutcomeFlash] = useState<{
    stamp: string;
    text: string;
    key: number;
  } | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const outcomeTimerRef = useRef<number | null>(null);
  const flashKeyRef = useRef(0);
  const saveRef = useRef(saveData);
  saveRef.current = saveData;

  const t = UI_TEXT[locale];

  // Register H5 platform ad hook once
  useEffect(() => {
    registerAdHook();
  }, []);

  // Sync mute state to Web Audio engine
  useEffect(() => {
    sound.setMuted(muted);
  }, [muted]);

  // Mirror state machine to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = game.screen;
  }, [game.screen]);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2200);
  }, []);

  const flashOutcome = useCallback((stamp: string, text: string) => {
    if (outcomeTimerRef.current !== null) {
      window.clearTimeout(outcomeTimerRef.current);
    }
    flashKeyRef.current += 1;
    setOutcomeFlash({ stamp, text, key: flashKeyRef.current });
    outcomeTimerRef.current = window.setTimeout(() => {
      setOutcomeFlash(null);
    }, 1900);
  }, []);

  const handleToggleLocale = useCallback(() => {
    setLocale((prev) => {
      const next: Locale = prev === 'zh' ? 'en' : 'zh';
      setSaveData((s) => savePreferences(s, { locale: next }));
      return next;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      setSaveData((s) => savePreferences(s, { muted: next }));
      return next;
    });
  }, []);

  const startFreshRun = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGalleryOpen(false);
    setPreviewSide(null);
    setOutcomeFlash(null);
    sound.playCardFlip();
    setGame(createInitialGameState('playing'));
  }, []);

  const handleStart = useCallback(() => {
    startFreshRun();
  }, [startFreshRun]);

  const handlePlayAgain = useCallback(async () => {
    await triggerShowAd('restart');
    startFreshRun();
  }, [startFreshRun]);

  const handleChoose = useCallback(
    (side: 'left' | 'right') => {
      if (galleryOpen) return;
      setPreviewSide(null);
      setGame((prev) => {
        if (prev.screen !== 'playing') return prev;
        const result = applyChoice(prev, side);
        const choice = side === 'left' ? prev.currentCard.left : prev.currentCard.right;
        sound.playStampSeal();
        const extras: string[] = [];
        if (result.pressure.winterHit) {
          extras.push(`${UI_TEXT[locale].winterNote} ${prev.turn >= 24 ? '-5' : '-4'}`);
        }
        if (result.pressure.hostileFactions.length > 0) {
          extras.push(`${UI_TEXT[locale].hostileRaidNote} ×${result.pressure.hostileFactions.length}`);
        }
        const combinedText =
          extras.length > 0
            ? `${choice.outcomeText[locale]} (${extras.join(' · ')})`
            : choice.outcomeText[locale];
        flashOutcome(choice.stamp[locale], combinedText);

        if (result.ended && result.endingId && result.state.snapshot) {
          const isVictory = result.endingId.startsWith('victory');
          if (isVictory) {
            sound.playChime(true);
          } else {
            sound.playDrum();
          }
          const { next, isNewBest, isNewEnding } = recordRunResult(
            saveRef.current,
            result.state.snapshot.turnsSurvived,
            result.endingId
          );
          saveRef.current = next;
          setSaveData(next);
          return {
            ...result.state,
            snapshot: {
              ...result.state.snapshot,
              isNewBest,
              isNewEnding,
            },
          };
        }

        if (result.state.turn >= MAX_TURNS - 3 && prev.turn < MAX_TURNS - 3) {
          sound.playDrum();
        } else if (result.advisorJoined) {
          sound.playChime(false);
          showToast(UI_TEXT[locale].advisorJoinedToast);
        } else if (result.pressure.hostileFactions.length > 0) {
          sound.playDrum();
        } else {
          sound.playCardFlip();
        }

        return result.state;
      });
    },
    [flashOutcome, galleryOpen, locale, showToast]
  );

  const handleUseStratagem = useCallback(() => {
    if (game.screen !== 'playing' || game.stratagems <= 0 || galleryOpen) return;
    sound.playChime(false);
    setPreviewSide(null);
    setGame((prev) => useStratagem(prev));
    showToast(UI_TEXT[locale].stratagemUsedToast);
  }, [game.screen, game.stratagems, galleryOpen, locale, showToast]);

  const handleAdStratagem = useCallback(async () => {
    if (game.screen !== 'playing' || game.adStrategyUsed) return;
    const ok = await triggerShowAd('stratagem_reward');
    if (ok) {
      sound.playChime(false);
      setGame((prev) => grantAdStratagem(prev));
      showToast(UI_TEXT[locale].advisorJoinedToast);
    }
  }, [game.screen, game.adStrategyUsed, locale, showToast]);

  const handlePauseToggle = useCallback(() => {
    setGame((prev) => {
      if (prev.screen === 'playing') return { ...prev, screen: 'paused' };
      if (prev.screen === 'paused') return { ...prev, screen: 'playing' };
      return prev;
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (galleryOpen) {
        if (e.key === 'Escape') setGalleryOpen(false);
        return;
      }

      if (game.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStart();
        }
        return;
      }

      if (game.screen === 'paused') {
        if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
          e.preventDefault();
          handlePauseToggle();
        }
        return;
      }

      if (game.screen === 'gameover') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePlayAgain();
        }
        return;
      }

      // Active play shortcuts
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        handleChoose('left');
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleChoose('right');
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleUseStratagem();
      } else if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handlePauseToggle();
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        handleToggleMute();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        startFreshRun();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    galleryOpen,
    game.screen,
    handleChoose,
    handlePauseToggle,
    handlePlayAgain,
    handleStart,
    handleToggleMute,
    handleUseStratagem,
    startFreshRun,
  ]);

  const isFinalCrisis = game.turn >= MAX_TURNS - 3;
  const isWinterTurn = game.turn % 4 === 0;
  const anyCritical =
    game.stats.grain <= 18 ||
    game.stats.grain >= 82 ||
    game.stats.people <= 18 ||
    game.stats.people >= 82 ||
    game.stats.army <= 18 ||
    game.stats.army >= 82 ||
    game.stats.fame <= 18 ||
    game.stats.fame >= 82;

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#1b1712] sm:px-4 sm:py-4">
      <MountainBackdrop />

      {/* Centered portrait H5 scroll frame (full viewport on phone, framed 480×800 scroll on desktop) */}
      <div
        className="paper-surface relative z-10 flex h-[100dvh] w-full max-w-[480px] flex-col overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.62)] sm:h-[min(812px,94vh)] sm:rounded-xl sm:border sm:border-[#8f7b58]/50"
      >
        {/* Subtle crisis edge vignette */}
        {(isFinalCrisis || anyCritical) && game.screen === 'playing' && (
          <div
            aria-hidden="true"
            className="animate-crisis-vignette pointer-events-none absolute inset-0 z-30"
            style={{
              boxShadow: 'inset 0 0 64px rgba(168, 43, 32, 0.36)',
            }}
          />
        )}

        {game.screen === 'title' ? (
          <TitleScreen
            locale={locale}
            muted={muted}
            saveData={saveData}
            totalEndings={ALL_ENDINGS.length}
            onStart={handleStart}
            onToggleLocale={handleToggleLocale}
            onToggleMute={handleToggleMute}
            onOpenGallery={() => setGalleryOpen(true)}
          />
        ) : (
          <div className="relative flex h-full flex-col justify-between">
            <TopHud
              locale={locale}
              turn={game.turn}
              maxTurns={game.maxTurns}
              stats={game.stats}
              factions={game.factions}
              previewSide={previewSide}
              currentCard={game.currentCard}
              muted={muted}
              onToggleLocale={handleToggleLocale}
              onToggleMute={handleToggleMute}
              onOpenGallery={() => setGalleryOpen(true)}
              onPause={handlePauseToggle}
              onRestart={startFreshRun}
            />

            {/* Subtle outcome flash directly under the factions strip */}
            <div className="flex h-7 items-center justify-center px-4">
              {outcomeFlash ? (
                <div
                  key={outcomeFlash.key}
                  className="animate-toast flex max-w-full items-center gap-2 text-xs text-[#463c30]"
                >
                  <span className="font-display rounded-sm border border-[#a82b20] bg-[#a82b20]/10 px-1.5 py-0.5 text-[11px] font-bold text-[#a82b20] shrink-0">
                    {outcomeFlash.stamp}
                  </span>
                  <span className="truncate">{outcomeFlash.text}</span>
                </div>
              ) : toast ? (
                <div className="animate-toast rounded bg-[#2f5a44] px-3 py-0.5 text-xs font-medium text-[#f7f0e0]">
                  {toast}
                </div>
              ) : (
                <div className="flex items-center gap-3 text-[11px] text-[#7a6b56] tabular-nums">
                  <span>
                    {t.streakLabel} {game.streak}/{STREAK_THRESHOLD}
                  </span>
                  {isWinterTurn && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#a82b20]">
                        {t.winterNote} {game.turn >= 24 ? '-5' : '-4'}
                      </span>
                    </>
                  )}
                  {game.advisors.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#35594f] font-medium">
                        {t.advisorBadge}: {game.advisors[game.advisors.length - 1][locale]}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Central draggable memorial card */}
            <MemorialCard
              card={game.currentCard}
              turn={game.turn}
              locale={locale}
              isFinalCrisis={isFinalCrisis}
              onPreviewChange={setPreviewSide}
              onChoose={handleChoose}
            />

            {/* Bottom dual-choice buttons + Stratagem dock */}
            <footer className="shrink-0 px-4 pt-1 pb-2">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onMouseEnter={() => setPreviewSide('left')}
                  onMouseLeave={() => setPreviewSide(null)}
                  onFocus={() => setPreviewSide('left')}
                  onBlur={() => setPreviewSide(null)}
                  onClick={() => handleChoose('left')}
                  className="font-display flex min-h-[50px] flex-col items-center justify-center rounded-lg border-2 border-[#8f7b58]/55 bg-[#f7f0e0] px-3 py-1.5 text-[#1e1a16] shadow-sm transition-all duration-150 hover:border-[#a82b20] hover:bg-[#fffaf0] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#a82b20] cursor-pointer"
                >
                  <span className="text-[15px] font-bold leading-tight">
                    {game.currentCard.left.label[locale]}
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium text-[#766855]">
                    {t.swipeLeftHint} · ←
                  </span>
                </button>

                <button
                  type="button"
                  onMouseEnter={() => setPreviewSide('right')}
                  onMouseLeave={() => setPreviewSide(null)}
                  onFocus={() => setPreviewSide('right')}
                  onBlur={() => setPreviewSide(null)}
                  onClick={() => handleChoose('right')}
                  className="font-display flex min-h-[50px] flex-col items-center justify-center rounded-lg border-2 border-[#8f7b58]/55 bg-[#f7f0e0] px-3 py-1.5 text-[#1e1a16] shadow-sm transition-all duration-150 hover:border-[#a82b20] hover:bg-[#fffaf0] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#a82b20] cursor-pointer"
                >
                  <span className="text-[15px] font-bold leading-tight">
                    {game.currentCard.right.label[locale]}
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium text-[#766855]">
                    {t.swipeRightHint} · →
                  </span>
                </button>
              </div>

              {/* Stratagem silk pouch control (or ad refill hook once empty) */}
              <div className="mt-2.5 flex items-center justify-center">
                {game.stratagems > 0 ? (
                  <button
                    type="button"
                    onClick={handleUseStratagem}
                    title={t.stratagemHint}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#35594f]/45 bg-[#35594f]/10 px-4 py-1 text-xs font-semibold text-[#23433b] transition-colors hover:bg-[#35594f]/18 focus-visible:outline-2 focus-visible:outline-[#35594f] cursor-pointer whitespace-nowrap"
                  >
                    <StratagemIcon className="h-4 w-4 text-[#2f5a44]" />
                    <span>{t.stratagemBtn}</span>
                    <span className="tabular-nums font-bold">×{game.stratagems}</span>
                  </button>
                ) : !game.adStrategyUsed ? (
                  <button
                    type="button"
                    onClick={handleAdStratagem}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#8f6b32]/50 bg-[#8f6b32]/10 px-4 py-1 text-xs font-semibold text-[#6f4f1c] transition-colors hover:bg-[#8f6b32]/20 cursor-pointer whitespace-nowrap"
                  >
                    <StratagemIcon className="h-4 w-4" />
                    <span>{t.stratagemAdBtn}</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-[#8a7a64]">{t.stratagemBtn} ×0</span>
                )}
              </div>
            </footer>

            <div className="shrink-0">
              <CityHorizonStrip isCrisis={isFinalCrisis} />
              <div className="bamboo-strip-top h-2 w-full" />
            </div>
          </div>
        )}

        {/* Modals */}
        {game.screen === 'paused' && !galleryOpen && (
          <PauseModal
            locale={locale}
            onResume={handlePauseToggle}
            onRestart={startFreshRun}
            onTitle={() => {
              setPreviewSide(null);
              setGame(createInitialGameState('title'));
            }}
          />
        )}

        {game.screen === 'gameover' && game.snapshot && !galleryOpen && (
          <GameOverModal
            locale={locale}
            snapshot={game.snapshot}
            saveData={saveData}
            onPlayAgain={handlePlayAgain}
            onOpenGallery={() => setGalleryOpen(true)}
          />
        )}

        {galleryOpen && (
          <GalleryModal
            locale={locale}
            saveData={saveData}
            onClose={() => setGalleryOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
