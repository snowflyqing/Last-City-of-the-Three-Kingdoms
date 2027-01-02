import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DiplomacyModal } from './components/ActionSheet';
import { BattleModal } from './components/BattleModal';
import { CommandDeck } from './components/CommandDeck';
import { DefenseBoard } from './components/DefenseBoard';
import { DefenseResolutionModal } from './components/DefenseResolutionModal';
import { CityHorizonStrip, MountainBackdrop } from './components/InkArt';
import { MemorialCard } from './components/MemorialCard';
import { GalleryModal, GameOverModal, PauseModal } from './components/Modals';
import { TerritoryMap } from './components/TerritoryMap';
import { TitleScreen } from './components/TitleScreen';
import { FloatingDelta, TopHud } from './components/TopHud';
import { sound } from './game/audio';
import { KINGDOM_DEFS, STRATAGEM_DEFS } from './game/catalog';
import { ALL_ENDINGS } from './game/endings';
import {
  applyApAction,
  applyChoice,
  applyDiplomacy,
  assignGarrisonToken,
  canUseThirdChoice,
  closeBattle,
  createInitialGameState,
  endSeason,
  getDiplomacyCooldown,
  launchBattleOnNode,
  launchDefenseBattleOnLane,
  MARCH_UNLOCK_TURN,
  MAX_TURNS,
  playBattleRoundAction,
  retreatBattle,
  selectMapNode,
  setArmyType,
  setBoardView,
  setDefenseLaneFormation,
  unassignGarrisonToken,
  upgradeCityWall,
  useBattleStratagem,
  useStratagem,
} from './game/engine';
import { getSeasonKey, STAT_LABELS, UI_TEXT } from './game/i18n';
import { getAttackableNodes } from './game/map';
import { detectBrowserLocale, registerAdHook, triggerShowAd } from './game/platform';
import { loadSave, recordRunResult, savePreferences } from './game/storage';
import {
  AdvisorId,
  ApActionId,
  ArmyType,
  DefenseLaneId,
  DiplomacyActionId,
  EndingId,
  FactionKey,
  GameState,
  Locale,
  MapNodeId,
  SaveData,
  SeasonResolution,
  StatKey,
  TacticId,
} from './game/types';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

const SNOW_FLAKES = [
  { left: '8%', delay: '0s', size: 3 },
  { left: '24%', delay: '1.1s', size: 2.5 },
  { left: '42%', delay: '2.3s', size: 3.2 },
  { left: '61%', delay: '0.7s', size: 2.6 },
  { left: '78%', delay: '1.9s', size: 3 },
  { left: '91%', delay: '3.1s', size: 2.4 },
];

const CHOICE_STAT_ORDER: StatKey[] = ['grain', 'people', 'army', 'fame'];

function ChoiceStatHints({
  stats,
  locale,
}: {
  stats: Partial<Record<StatKey, number>>;
  locale: Locale;
}) {
  const items = CHOICE_STAT_ORDER.filter((k) => {
    const val = stats[k];
    return typeof val === 'number' && val !== 0;
  });
  if (items.length === 0) return null;
  return (
    <span className="mt-0.5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 font-sans text-[10px] font-semibold leading-tight">
      {items.map((k) => {
        const isUp = (stats[k] ?? 0) > 0;
        return (
          <span
            key={k}
            className={`whitespace-nowrap ${isUp ? 'text-[#2f5a44]' : 'text-[#a82b20]'}`}
          >
            {STAT_LABELS[k][locale]} {isUp ? '↑' : '↓'}
          </span>
        );
      })}
    </span>
  );
}

export default function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => loadSave());
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = loadSave();
    return saved.locale ?? detectBrowserLocale();
  });
  const [selectedKingdom, setSelectedKingdom] = useState<FactionKey>(
    () => loadSave().preferredKingdom ?? 'wei'
  );
  const [selectedAdvisor, setSelectedAdvisor] = useState<AdvisorId>(
    () => loadSave().preferredAdvisor ?? 'tactician'
  );
  const [muted, setMuted] = useState<boolean>(() => Boolean(loadSave().muted));
  const [game, setGame] = useState<GameState>(() => {
    const saved = loadSave();
    const initialAdv = saved.preferredAdvisor ?? 'tactician';
    const initialKingdom = saved.preferredKingdom ?? 'wei';
    return createInitialGameState(
      shouldAutostart() ? 'playing' : 'title',
      initialAdv,
      initialKingdom
    );
  });
  const [previewSide, setPreviewSide] = useState<'left' | 'right' | 'third' | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [diplomacyOpen, setDiplomacyOpen] = useState(false);
  const [defenseReport, setDefenseReport] = useState<SeasonResolution | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [slamStamp, setSlamStamp] = useState<{ key: number; text: string } | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [floatingDelta, setFloatingDelta] = useState<FloatingDelta | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const slamTimerRef = useRef<number | null>(null);
  const floatTimerRef = useRef<number | null>(null);
  const seqRef = useRef(0);
  const saveRef = useRef(saveData);
  saveRef.current = saveData;

  const t = UI_TEXT[locale];
  const season = getSeasonKey(game.turn);

  useEffect(() => {
    registerAdHook();
  }, []);

  useEffect(() => {
    sound.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    document.body.dataset.state = game.screen;
  }, [game.screen]);

  const triggerJuice = useCallback(
    (stamp: string | null, deltas: Partial<Record<StatKey, number>>, heavy = false) => {
      seqRef.current += 1;
      const k = seqRef.current;
      if (stamp) {
        if (slamTimerRef.current !== null) window.clearTimeout(slamTimerRef.current);
        setSlamStamp({ key: k, text: stamp });
        slamTimerRef.current = window.setTimeout(() => setSlamStamp(null), 440);
      }
      if (Object.keys(deltas).length > 0) {
        if (floatTimerRef.current !== null) window.clearTimeout(floatTimerRef.current);
        setFloatingDelta({ key: k, deltas });
        floatTimerRef.current = window.setTimeout(() => setFloatingDelta(null), 1000);
      }
      if (heavy) setShakeKey(k);
    },
    []
  );

  const showToast = useCallback((message: string) => {
    if (!message) return;
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const finalizeGameOver = useCallback((turnsSurvived: number, endingId: EndingId) => {
    const { next, isNewBest, isNewEnding } = recordRunResult(
      saveRef.current,
      turnsSurvived,
      endingId
    );
    saveRef.current = next;
    setSaveData(next);
    return { isNewBest, isNewEnding };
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

  const handleSelectKingdom = useCallback((id: FactionKey) => {
    setSelectedKingdom(id);
    setSaveData((s) => savePreferences(s, { preferredKingdom: id }));
  }, []);

  const handleSelectAdvisor = useCallback((id: AdvisorId) => {
    setSelectedAdvisor(id);
    setSaveData((s) => savePreferences(s, { preferredAdvisor: id }));
  }, []);

  const startFreshRun = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGalleryOpen(false);
    setDiplomacyOpen(false);
    setDefenseReport(null);
    setPreviewSide(null);
    setSlamStamp(null);
    setFloatingDelta(null);
    setToast(null);
    sound.playCardFlip();
    setGame(createInitialGameState('playing', selectedAdvisor, selectedKingdom));
  }, [selectedAdvisor, selectedKingdom]);

  const handlePlayAgain = useCallback(async () => {
    await triggerShowAd('restart');
    startFreshRun();
  }, [startFreshRun]);

  // --- Memorial Edict Card Resolution ---
  const handleChoose = useCallback(
    (side: 'left' | 'right' | 'third') => {
      if (galleryOpen) return;
      setPreviewSide(null);
      setGame((prev) => {
        if (prev.screen !== 'playing') return prev;
        const result = applyChoice(prev, side);
        const choice =
          side === 'third' && prev.currentCard.third
            ? prev.currentCard.third
            : side === 'right'
              ? prev.currentCard.right
              : prev.currentCard.left;

        sound.playStampSeal();
        triggerJuice(choice.stamp[locale], result.state.lastOutcome?.statDeltas ?? {}, result.ended || side === 'third');
        showToast(`${choice.stamp[locale]} · ${choice.outcomeText[locale]}`);

        if (result.ended && result.endingId && result.state.snapshot) {
          if (result.endingId.startsWith('victory')) sound.playChime(true);
          else sound.playDrum();
          const meta = finalizeGameOver(result.state.snapshot.turnsSurvived, result.endingId);
          return { ...result.state, snapshot: { ...result.state.snapshot, ...meta } };
        }
        if (result.advisorJoined || result.stratagemGranted) {
          sound.playChime(false);
        }
        return result.state;
      });
    },
    [finalizeGameOver, galleryOpen, locale, showToast, triggerJuice]
  );

  // --- AP Free-Order Actions ---
  const handleApAction = useCallback(
    (action: ApActionId) => {
      setGame((prev) => {
        const res = applyApAction(prev, action);
        if (res.state === prev) return prev;
        sound.playCardFlip();
        triggerJuice(null, res.deltas, res.ended);
        showToast(locale === 'zh' ? res.toastZh : res.toastEn);

        if (res.ended && res.endingId && res.state.snapshot) {
          sound.playDrum();
          const meta = finalizeGameOver(res.state.snapshot.turnsSurvived, res.endingId);
          return { ...res.state, snapshot: { ...res.state.snapshot, ...meta } };
        }
        return res.state;
      });
    },
    [finalizeGameOver, locale, showToast, triggerJuice]
  );

  // --- Defense Token Deploy/Recall ---
  const handleAssignToken = useCallback((laneId: DefenseLaneId) => {
    sound.playStampSeal();
    setGame((prev) => assignGarrisonToken(prev, laneId));
  }, []);

  const handleUnassignToken = useCallback((laneId: DefenseLaneId) => {
    sound.playCardFlip();
    setGame((prev) => unassignGarrisonToken(prev, laneId));
  }, []);

  const handleSetLaneFormation = useCallback(
    (laneId: DefenseLaneId, formation: 'fire' | 'ambush' | 'fortify' | undefined) => {
      sound.playCardFlip();
      setGame((prev) => setDefenseLaneFormation(prev, laneId, formation));
    },
    []
  );

  const handleLaunchDefenseBattle = useCallback(
    (laneId: DefenseLaneId) => {
      sound.playDrum();
      setGame((prev) => {
        const res = launchDefenseBattleOnLane(prev, laneId);
        if (!res.started) {
          showToast(locale === 'zh' ? '本季已迎战或该门无敌情' : 'Already fought or calm gate');
        }
        return res.state;
      });
    },
    [locale, showToast]
  );

  // --- Active Diplomacy & City Wall Upgrade ---
  const handleApplyDiplomacy = useCallback(
    (action: DiplomacyActionId) => {
      setDiplomacyOpen(false);
      setGame((prev) => {
        const res = applyDiplomacy(prev, action);
        if (res.state === prev) return prev;
        sound.playStampSeal();
        triggerJuice(locale === 'zh' ? '使' : 'ENV', res.deltas, res.ended);
        showToast(t.diplomacyDoneToast);
        if (res.ended && res.endingId && res.state.snapshot) {
          sound.playDrum();
          const meta = finalizeGameOver(res.state.snapshot.turnsSurvived, res.endingId);
          return { ...res.state, snapshot: { ...res.state.snapshot, ...meta } };
        }
        return res.state;
      });
    },
    [finalizeGameOver, locale, showToast, t.diplomacyDoneToast, triggerJuice]
  );

  const handleUpgradeWall = useCallback(() => {
    setGame((prev) => {
      const res = upgradeCityWall(prev);
      if (!res.upgraded) {
        showToast(locale === 'zh' ? res.toastZh : res.toastEn);
        return prev;
      }
      sound.playStampSeal();
      triggerJuice(locale === 'zh' ? '筑' : 'WALL', { grain: -res.cost }, false);
      showToast(locale === 'zh' ? res.toastZh : res.toastEn);
      return res.state;
    });
  }, [locale, showToast, triggerJuice]);

  // --- Map & Battle Clash Duel ---
  const handleAttackNode = useCallback(
    (nodeId: MapNodeId) => {
      setGame((prev) => {
        const res = launchBattleOnNode(prev, nodeId);
        if (!res.started) {
          const msg =
            prev.turn < MARCH_UNLOCK_TURN
              ? locale === 'zh'
                ? `第 ${MARCH_UNLOCK_TURN} 季方解锁主动出兵`
                : `Offensive march unlocks on Season ${MARCH_UNLOCK_TURN}`
              : prev.marchCooldown > 0
                ? locale === 'zh'
                  ? `大军休整中（冷却 ${prev.marchCooldown} 季）`
                  : `Armies resting (${prev.marchCooldown}t cooldown)`
                : locale === 'zh'
                  ? '令箭不足或城池不接壤'
                  : 'No AP or unreachable city';
          showToast(msg);
          return prev;
        }
        sound.playDrum();
        return res.state;
      });
    },
    [locale, showToast]
  );

  const handleFocusAttack = useCallback(() => {
    setGame((prev) => {
      const targets = getAttackableNodes(prev.mapNodes, prev.kingdom);
      if (targets.length === 0) return prev;
      const chosen =
        targets.find((n) => n.id === prev.selectedNodeId) ?? targets[0];
      const res = launchBattleOnNode({ ...prev, boardView: 'map' }, chosen.id);
      if (!res.started) {
        const msg =
          prev.turn < MARCH_UNLOCK_TURN
            ? locale === 'zh'
              ? `第 ${MARCH_UNLOCK_TURN} 季方解锁主动出兵`
              : `Offensive march unlocks on Season ${MARCH_UNLOCK_TURN}`
            : prev.marchCooldown > 0
              ? locale === 'zh'
                ? `大军休整中（冷却 ${prev.marchCooldown} 季）`
                : `Armies resting (${prev.marchCooldown}t cooldown)`
              : locale === 'zh'
                ? '令箭不足'
                : 'No AP remaining';
        showToast(msg);
        return prev;
      }
      sound.playDrum();
      return res.state;
    });
  }, [locale, showToast]);

  const handlePlayBattleRound = useCallback(
    (tactic: TacticId, perfectTiming: boolean) => {
      setGame((prev) => {
        const res = playBattleRoundAction(prev, tactic, perfectTiming);
        if (perfectTiming) sound.playChime(false);
        else sound.playStampSeal();

        if (res.ended && res.endingId && res.state.snapshot) {
          const isVic = res.endingId.startsWith('victory');
          if (isVic) sound.playChime(true);
          else sound.playDrum();
          const meta = finalizeGameOver(res.state.snapshot.turnsSurvived, res.endingId);
          return { ...res.state, snapshot: { ...res.state.snapshot, ...meta } };
        }
        if (res.capturedNode) {
          sound.playChime(true);
          showToast(locale === 'zh' ? '攻克重镇！疆域扩张' : 'City captured!');
        }
        return res.state;
      });
    },
    [finalizeGameOver, locale, showToast]
  );

  const handleToggleArmyType = useCallback(
    (nextType: ArmyType) => {
      setGame((prev) => {
        if (prev.armyType === nextType) return prev;
        sound.playCardFlip();
        showToast(
          nextType === 'cavalry'
            ? locale === 'zh'
              ? '编组骑兵：耗粮×2 · 攻城伤+25% 士气+10'
              : 'Cavalry: 2x grain · +25% siege dmg & +10 morale'
            : prev.cavalryUsedThisTurn
              ? locale === 'zh'
                ? '已切回步卒（本季曾出骑，仍按×2计粮）'
                : 'Switched to Infantry (2x grain still locked this turn)'
              : locale === 'zh'
                ? '编组步卒：常规粮耗'
                : 'Infantry: normal grain upkeep'
        );
        return setArmyType(prev, nextType);
      });
    },
    [locale, showToast]
  );

  const handleUseBattleStratagem = useCallback(
    (idx: number) => {
      setGame((prev) => {
        const res = useBattleStratagem(prev, idx);
        if (!res.usedId) return prev;
        sound.playChime(res.capturedNode);
        if (res.ended && res.endingId && res.state.snapshot) {
          const isVic = res.endingId.startsWith('victory');
          if (isVic) sound.playChime(true);
          else sound.playDrum();
          const meta = finalizeGameOver(res.state.snapshot.turnsSurvived, res.endingId);
          return { ...res.state, snapshot: { ...res.state.snapshot, ...meta } };
        }
        if (res.capturedNode) {
          showToast(locale === 'zh' ? '奇谋破城！疆域扩张' : 'City captured by stratagem!');
        }
        return res.state;
      });
    },
    [finalizeGameOver, locale, showToast]
  );

  const handleUseStratagem = useCallback(
    (idx: number) => {
      setGame((prev) => {
        const res = useStratagem(prev, idx);
        if (!res.usedId) return prev;
        sound.playChime(false);
        const def = STRATAGEM_DEFS[res.usedId];
        triggerJuice(def.shortName[locale], res.deltas, false);
        showToast(`${def.name[locale]} · ${def.effect[locale]}`);
        return res.state;
      });
    },
    [locale, showToast, triggerJuice]
  );

  const handleEndSeason = useCallback(() => {
    setGame((prev) => {
      if (prev.screen !== 'playing' || prev.battle || prev.edictOpen || defenseReport) return prev;
      const res = endSeason(prev);
      if (res.resolution.breachedLanes > 0) {
        sound.playDrum();
      } else {
        sound.playStampSeal();
      }
      triggerJuice(
        res.resolution.breachedLanes > 0 ? (locale === 'zh' ? '破城' : 'BREACH') : locale === 'zh' ? '守稳' : 'HELD',
        res.deltas,
        res.ended || res.resolution.breachedLanes > 0
      );
      setDefenseReport(res.resolution);

      if (res.ended && res.endingId && res.state.snapshot) {
        if (res.endingId.startsWith('victory')) sound.playChime(true);
        else sound.playDrum();
        const meta = finalizeGameOver(res.state.snapshot.turnsSurvived, res.endingId);
        return { ...res.state, snapshot: { ...res.state.snapshot, ...meta } };
      }
      return res.state;
    });
  }, [defenseReport, finalizeGameOver, locale, triggerJuice]);

  const handlePauseToggle = useCallback(() => {
    setGame((prev) => {
      if (prev.screen === 'playing') return { ...prev, screen: 'paused' };
      if (prev.screen === 'paused') return { ...prev, screen: 'playing' };
      return prev;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (galleryOpen) {
        if (e.key === 'Escape') setGalleryOpen(false);
        return;
      }
      if (diplomacyOpen) {
        if (e.key === 'Escape') setDiplomacyOpen(false);
        return;
      }
      if (defenseReport) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setDefenseReport(null);
        }
        return;
      }
      if (game.battle) {
        if (e.key === 'Escape') {
          setGame((p) => (p.battle?.result === 'ongoing' ? retreatBattle(p) : closeBattle(p)));
        }
        return;
      }
      if (game.edictOpen && game.screen === 'playing') {
        if (e.key === 'Escape') setGame((p) => ({ ...p, edictOpen: false }));
        else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
          e.preventDefault();
          handleChoose('left');
        } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
          e.preventDefault();
          handleChoose('right');
        } else if (e.key === 'ArrowUp' && canUseThirdChoice(game.currentCard, game.advisorId)) {
          e.preventDefault();
          handleChoose('third');
        }
        return;
      }
      if (game.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startFreshRun();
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

      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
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
    defenseReport,
    diplomacyOpen,
    galleryOpen,
    game.advisorId,
    game.battle,
    game.currentCard,
    game.edictOpen,
    game.screen,
    handleChoose,
    handlePauseToggle,
    handlePlayAgain,
    handleToggleMute,
    startFreshRun,
  ]);

  const isFinalCrisis = game.turn >= MAX_TURNS - 3;
  const hasThird = canUseThirdChoice(game.currentCard, game.advisorId);
  const canAttackAny = getAttackableNodes(game.mapNodes, game.kingdom).length > 0;
  const breachedLaneCount = game.defenseLanes.filter((l) => l.threat > l.defenders).length;
  const barracksCount = game.mapNodes.filter(
    (n) => n.owner === game.kingdom && n.type === 'barracks'
  ).length;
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

      <div
        key={shakeKey > 0 ? `shake-${shakeKey % 2}` : 'scroll-root'}
        className={`paper-surface ${game.screen === 'playing' ? `season-${season}` : ''} ${
          shakeKey > 0 ? 'animate-scroll-shake' : ''
        } relative z-10 flex h-[100dvh] w-full max-w-[480px] flex-col overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.62)] sm:h-[min(820px,95vh)] sm:rounded-xl sm:border sm:border-[#8f7b58]/50`}
      >
        {game.screen === 'playing' && season === 'winter' && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
            {SNOW_FLAKES.map((flake, i) => (
              <span
                key={i}
                className="animate-snow absolute top-0 rounded-full bg-white/80"
                style={{ left: flake.left, width: flake.size, height: flake.size, animationDelay: flake.delay }}
              />
            ))}
          </div>
        )}

        {(isFinalCrisis || anyCritical) && game.screen === 'playing' && (
          <div
            aria-hidden="true"
            className="animate-crisis-vignette pointer-events-none absolute inset-0 z-30"
            style={{ boxShadow: 'inset 0 0 64px rgba(168, 43, 32, 0.36)' }}
          />
        )}

        {game.screen === 'title' ? (
          <TitleScreen
            locale={locale}
            muted={muted}
            saveData={saveData}
            selectedKingdom={selectedKingdom}
            selectedAdvisor={selectedAdvisor}
            totalEndings={ALL_ENDINGS.length}
            onSelectKingdom={handleSelectKingdom}
            onSelectAdvisor={handleSelectAdvisor}
            onStart={startFreshRun}
            onToggleLocale={handleToggleLocale}
            onToggleMute={handleToggleMute}
            onOpenGallery={() => setGalleryOpen(true)}
          />
        ) : (
          <div className="relative flex h-full min-h-0 flex-col justify-between overflow-hidden">
            <TopHud
              locale={locale}
              kingdom={game.kingdom}
              turn={game.turn}
              maxTurns={game.maxTurns}
              stats={game.stats}
              armyType={game.armyType}
              cavalryUsedThisTurn={game.cavalryUsedThisTurn}
              barracksCount={barracksCount}
              factions={game.factions}
              upcomingCards={game.upcomingCards}
              previewSide={previewSide}
              currentCard={game.currentCard}
              floatingDelta={floatingDelta}
              muted={muted}
              onToggleLocale={handleToggleLocale}
              onToggleMute={handleToggleMute}
              onOpenGallery={() => setGalleryOpen(true)}
              onPause={handlePauseToggle}
              onRestart={startFreshRun}
            />

            {/* Board View Switcher: 九州疆域 (Map) / 孤城布防 (Defense) */}
            <div className="mx-3 mt-1 shrink-0 flex items-center justify-between gap-2">
              <div className="grid flex-1 grid-cols-2 gap-1 rounded-md border border-[#8f7b58]/35 bg-[#e6d7b7]/70 p-0.5">
                <button
                  type="button"
                  data-testid="tab-map"
                  onClick={() => setGame((p) => setBoardView(p, 'map'))}
                  className={`font-display min-h-[28px] rounded px-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    game.boardView === 'map'
                      ? 'bg-[#f7f0e0] text-[#1e1a16] shadow-sm'
                      : 'text-[#6a5b48] hover:text-[#1e1a16]'
                  }`}
                >
                  {locale === 'zh' ? '九州疆域 · 夺城' : 'Realm Map'}
                </button>
                <button
                  type="button"
                  data-testid="tab-defense"
                  onClick={() => setGame((p) => setBoardView(p, 'defense'))}
                  className={`font-display min-h-[28px] rounded px-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    game.boardView === 'defense'
                      ? 'bg-[#f7f0e0] text-[#1e1a16] shadow-sm'
                      : 'text-[#6a5b48] hover:text-[#1e1a16]'
                  }`}
                >
                  {locale === 'zh'
                    ? `城防布阵${breachedLaneCount > 0 ? ` (${breachedLaneCount}急)` : ''}`
                    : `Defense${breachedLaneCount > 0 ? ` (${breachedLaneCount}!)` : ''}`}
                </button>
              </div>
            </div>

            {/* Interactive Dual Board Area (Map or 3-Lane Defense Sandbox) */}
            <div className="relative flex-1 min-h-0 overflow-hidden">
              {game.boardView === 'map' ? (
                <TerritoryMap
                  locale={locale}
                  kingdom={game.kingdom}
                  turn={game.turn}
                  army={game.stats.army}
                  armyType={game.armyType}
                  cavalryUsedThisTurn={game.cavalryUsedThisTurn}
                  marchCooldown={game.marchCooldown}
                  nodes={game.mapNodes}
                  selectedNodeId={game.selectedNodeId}
                  enemyMarchFrom={game.enemyMarchFrom}
                  enemyMarchTo={game.enemyMarchTo}
                  ap={game.ap}
                  onSelectNode={(id) => setGame((p) => selectMapNode(p, id))}
                  onAttackNode={handleAttackNode}
                />
              ) : (
                <DefenseBoard
                  locale={locale}
                  kingdom={game.kingdom}
                  army={game.stats.army}
                  grain={game.stats.grain}
                  ap={game.ap}
                  wallLevel={game.wallLevel}
                  armyType={game.armyType}
                  cavalryUsedThisTurn={game.cavalryUsedThisTurn}
                  defenseBattleDone={game.defenseBattleDoneThisTurn}
                  lanes={game.defenseLanes}
                  garrisonTokens={game.garrisonTokens}
                  totalPool={game.totalGarrisonPool}
                  scouted={game.scouted}
                  onAssign={handleAssignToken}
                  onUnassign={handleUnassignToken}
                  onSetFormation={handleSetLaneFormation}
                  onLaunchDefenseBattle={handleLaunchDefenseBattle}
                  onUpgradeWall={handleUpgradeWall}
                />
              )}

              {/* Transient feedback toast anchored inside board */}
              {toast && (
                <div className="animate-toast pointer-events-none absolute bottom-1.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded bg-[#231d17]/90 px-3 py-1 text-[11px] font-medium text-[#f7f0e0] shadow-lg">
                  {toast}
                </div>
              )}
            </div>

            {/* 3-AP Command Deck */}
            <CommandDeck
              locale={locale}
              turn={game.turn}
              ap={game.ap}
              maxAp={game.maxAp}
              edictResolved={game.edictResolvedThisTurn}
              scouted={game.scouted}
              armyType={game.armyType}
              cavalryUsedThisTurn={game.cavalryUsedThisTurn}
              diplomacyCooldown={game.diplomacyCooldown}
              marchCooldown={game.marchCooldown}
              stratagems={game.stratagems}
              canAttackAny={canAttackAny}
              onApAction={handleApAction}
              onOpenDiplomacy={() => setDiplomacyOpen(true)}
              onToggleArmyType={handleToggleArmyType}
              onOpenEdict={() => setGame((p) => ({ ...p, edictOpen: true }))}
              onFocusAttack={handleFocusAttack}
              onUseStratagem={handleUseStratagem}
              onEndSeason={handleEndSeason}
            />

            <div className="shrink-0">
              <div className="hidden [@media(min-height:740px)]:block">
                <CityHorizonStrip
                  isCrisis={isFinalCrisis}
                  season={season}
                  stats={game.stats}
                  bannerColor={KINGDOM_DEFS[game.kingdom].color}
                />
              </div>
              <div className="bamboo-strip-top h-1.5 w-full [@media(min-height:740px)]:h-2" />
            </div>
          </div>
        )}

        {/* Memorial Edict Drawer Overlay (0 AP, swipe or tap!) */}
        {game.screen === 'playing' && game.edictOpen && !game.battle && (
          <div
            className="fixed inset-0 z-40 flex items-center justify-center bg-[#181410]/74 p-3"
            role="dialog"
            aria-modal="true"
            aria-label={locale === 'zh' ? '批阅奏折' : 'Imperial Edict'}
          >
            <div className="paper-surface flex w-full max-w-[430px] flex-col rounded-xl border-2 border-[#8f7b58]/55 shadow-2xl overflow-hidden">
              <div className="bamboo-strip-top h-2 w-full" />
              <div className="flex items-center justify-between border-b border-[#8f7b58]/25 px-4 py-2">
                <span className="font-display text-sm font-bold text-[#1e1a16]">
                  {locale === 'zh' ? '本季奏折（0令箭 · 随时批阅）' : 'Season Edict (Free)'}
                </span>
                <button
                  type="button"
                  onClick={() => setGame((p) => ({ ...p, edictOpen: false }))}
                  className="rounded border border-[#8f7b58]/40 bg-[#f7f0e0] px-2.5 py-0.5 text-xs font-semibold text-[#3b3228] cursor-pointer"
                >
                  {t.close}
                </button>
              </div>

              <div className="py-2">
                <MemorialCard
                  card={game.currentCard}
                  turn={game.turn}
                  locale={locale}
                  isFinalCrisis={isFinalCrisis}
                  activeBuff={game.activeBuff}
                  slamStamp={slamStamp}
                  onPreviewChange={setPreviewSide}
                  onChoose={handleChoose}
                />
              </div>

              <div className="px-4 pb-3">
                {hasThird && game.currentCard.third && (
                  <button
                    type="button"
                    data-testid="edict-choice-third"
                    onClick={() => handleChoose('third')}
                    className="font-display mb-2 flex min-h-[42px] w-full flex-col items-center justify-center rounded-lg border border-[#8f6b32] bg-[#f4e5c3] px-3 py-1.5 text-sm font-bold text-[#614213] hover:bg-[#efe0b6] cursor-pointer"
                  >
                    <span className="flex items-center justify-center gap-1.5 leading-snug">
                      <span className="text-[10.5px] uppercase text-[#8a3a26]">{t.thirdChoiceTag} · ↑</span>
                      <span>{game.currentCard.third.label[locale]}</span>
                    </span>
                    <ChoiceStatHints stats={game.currentCard.third.effect.stats} locale={locale} />
                  </button>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="edict-choice-left"
                    onClick={() => handleChoose('left')}
                    className="font-display flex min-h-[48px] flex-col items-center justify-center rounded-lg border-2 border-[#8f7b58]/55 bg-[#f7f0e0] px-2 py-1.5 text-sm font-bold leading-snug text-[#1e1a16] hover:border-[#a82b20] cursor-pointer"
                  >
                    <span>{game.currentCard.left.label[locale]}</span>
                    <ChoiceStatHints stats={game.currentCard.left.effect.stats} locale={locale} />
                  </button>
                  <button
                    type="button"
                    data-testid="edict-choice-right"
                    onClick={() => handleChoose('right')}
                    className="font-display flex min-h-[48px] flex-col items-center justify-center rounded-lg border-2 border-[#8f7b58]/55 bg-[#f7f0e0] px-2 py-1.5 text-sm font-bold leading-snug text-[#1e1a16] hover:border-[#a82b20] cursor-pointer"
                  >
                    <span>{game.currentCard.right.label[locale]}</span>
                    <ChoiceStatHints stats={game.currentCard.right.effect.stats} locale={locale} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Battle Clash Duel & Settlement Modal (also shown before GameOver if battle ended the run) */}
        {game.battle && (game.screen === 'playing' || game.screen === 'gameover') && (
          <BattleModal
            locale={locale}
            battle={game.battle}
            stratagems={game.stratagems}
            isGameOver={game.screen === 'gameover'}
            onPlayRound={handlePlayBattleRound}
            onUseBattleStratagem={handleUseBattleStratagem}
            onRetreat={() =>
              setGame((p) => {
                const next = retreatBattle(p);
                if (next.screen === 'gameover' && next.snapshot) {
                  sound.playDrum();
                  const meta = finalizeGameOver(next.snapshot.turnsSurvived, next.snapshot.endingId);
                  return { ...next, snapshot: { ...next.snapshot, ...meta } };
                }
                sound.playCardFlip();
                return next;
              })
            }
            onClose={() => setGame((p) => closeBattle(p))}
          />
        )}

        {/* Defense & Season Settlement Modal */}
        {defenseReport && !game.battle && (game.screen === 'playing' || game.screen === 'gameover') && (
          <DefenseResolutionModal
            locale={locale}
            resolution={defenseReport}
            isGameOver={game.screen === 'gameover'}
            onContinue={() => setDefenseReport(null)}
          />
        )}

        {game.screen === 'paused' && !galleryOpen && (
          <PauseModal
            locale={locale}
            onResume={handlePauseToggle}
            onRestart={startFreshRun}
            onTitle={() => {
              setPreviewSide(null);
              setDefenseReport(null);
              setGame(createInitialGameState('title', selectedAdvisor, selectedKingdom));
            }}
          />
        )}

        {game.screen === 'gameover' && game.snapshot && !galleryOpen && !game.battle && !defenseReport && (
          <GameOverModal
            locale={locale}
            snapshot={game.snapshot}
            saveData={saveData}
            onPlayAgain={handlePlayAgain}
            onOpenGallery={() => setGalleryOpen(true)}
          />
        )}

        {diplomacyOpen && game.screen === 'playing' && (
          <DiplomacyModal
            locale={locale}
            stats={game.stats}
            cooldownTurns={getDiplomacyCooldown(game.kingdom)}
            onSelect={handleApplyDiplomacy}
            onClose={() => setDiplomacyOpen(false)}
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
