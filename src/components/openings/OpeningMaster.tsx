import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Chess } from 'chess.js';
import { ChessBoardWrapper } from '../board/ChessBoardWrapper';
import { usePlayer } from '../../hooks/usePlayer';
import { useChessAudio } from '../../hooks/useChessAudio';
import { OPENINGS_DATA } from '../../assets/openingsData';
import type { OpeningData } from '../../types/chess.types';
import { BookOpen, Eye, Compass, ShieldCheck, CheckCircle2, AlertTriangle, RotateCcw, Star, Play } from 'lucide-react';
import confetti from 'canvas-confetti';

type Step = 'watch' | 'guided' | 'drill' | 'trap';

export const OpeningMaster: React.FC = () => {
  const { profile, updateOpeningStep } = usePlayer();
  const { playSound } = useChessAudio();

  const [selectedOpening, setSelectedOpening] = useState<OpeningData>(OPENINGS_DATA[0]);
  const [currentStep, setCurrentStep] = useState<Step>('watch');

  const [fen, setFen] = useState<string>(OPENINGS_DATA[0].initialFen);
  const [moveIndex, setMoveIndex] = useState(0);

  const [isPlayingAuto, setIsPlayingAuto] = useState(false);
  const [blunderMsg, setBlunderMsg] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [isStepCompleted, setIsStepCompleted] = useState(false);

  // Стейт для подсветки/стрелок опровержения в режиме ловушки
  const [trapArrows, setTrapArrows] = useState<[string, string, string?][]>([]);

  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Сброс и автоматический первый ход соперника (если играем за черных)
  const resetOpeningState = useCallback((opening: OpeningData, step: Step) => {
    if (autoTimerRef.current) {
      clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }

    const initialFen = opening.initialFen;
    setBlunderMsg(null);
    setIsStepCompleted(false);
    setIsPlayingAuto(false);
    setTrapArrows([]);

    if (step !== 'watch' && step !== 'trap' && opening.playerColor === 'black' && opening.moves.length > 0) {
      const firstMove = opening.moves[0];
      const gameInstance = new Chess(initialFen);
      const move = gameInstance.move({ from: firstMove.from, to: firstMove.to, promotion: 'q' });

      if (move) {
        setFen(initialFen);
        setMoveIndex(0);

        autoTimerRef.current = setTimeout(() => {
          playSound('move');
          setFen(gameInstance.fen());
          setMoveIndex(1);
        }, 350);
        return;
      }
    }

    setFen(initialFen);
    setMoveIndex(0);
  }, [playSound]);

  // Очистка таймеров при размонтировании
  useEffect(() => {
    return () => {
      if (autoTimerRef.current) {
        clearTimeout(autoTimerRef.current);
      }
    };
  }, []);

  const handleStepChange = (newStep: Step) => {
    setCurrentStep(newStep);
    resetOpeningState(selectedOpening, newStep);
  };

  const handleOpeningChange = (newOpening: OpeningData) => {
    setSelectedOpening(newOpening);
    const nextStep = currentStep === 'trap' && (!newOpening.blunderTraps || newOpening.blunderTraps.length === 0)
      ? 'watch'
      : currentStep;
    setCurrentStep(nextStep);
    resetOpeningState(newOpening, nextStep);
  };

  // Автовоспроизведение линии (Шаг 1: Демо)
  const handleStartAutoPlay = () => {
    resetOpeningState(selectedOpening, 'watch');
    setIsPlayingAuto(true);

    const stepMove = (idx: number, currentFenStr: string) => {
      if (idx >= selectedOpening.moves.length) {
        setIsPlayingAuto(false);
        setIsStepCompleted(true);
        updateOpeningStep(selectedOpening.id, 'watch');
        return;
      }

      const nextMoveData = selectedOpening.moves[idx];
      const gameInstance = new Chess(currentFenStr);
      const move = gameInstance.move({ from: nextMoveData.from, to: nextMoveData.to, promotion: 'q' });

      if (move) {
        if (move.captured) playSound('capture');
        else if (gameInstance.inCheck()) playSound('check');
        else playSound('move');

        const nextFen = gameInstance.fen();
        setFen(nextFen);
        setMoveIndex(idx + 1);

        autoTimerRef.current = setTimeout(() => {
          stepMove(idx + 1, nextFen);
        }, 1000);
      }
    };

    autoTimerRef.current = setTimeout(() => {
      stepMove(0, selectedOpening.initialFen);
    }, 400);
  };

  // Постановка позиции ловушки с УЖЕ сделанным ошибочным ходом
  const handleSetupTrapPosition = (fenBefore: string, triggerSan: string) => {
    if (autoTimerRef.current) {
      clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setIsPlayingAuto(false);

    try {
      const g = new Chess(fenBefore);
      const playedBlunder = g.move(triggerSan);
      if (playedBlunder) {
        playSound('blunder');
        setFen(g.fen());
        setTrapArrows([[playedBlunder.from, playedBlunder.to, 'rgba(239, 68, 68, 0.9)']]);
      } else {
        setFen(fenBefore);
      }
    } catch {
      setFen(fenBefore);
    }
  };

  // Воспроизведение цепочки опровержения на доске
  const handlePlayTrapRefutation = (fenBefore: string, triggerSan: string, refutationSans: string[]) => {
    if (autoTimerRef.current) {
      clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }

    const g = new Chess(fenBefore);
    const m = g.move(triggerSan);
    if (!m) return;

    setFen(g.fen());
    setIsPlayingAuto(true);
    setTrapArrows([]);

    const playStep = (stepIdx: number, curFen: string) => {
      if (stepIdx >= refutationSans.length) {
        setIsPlayingAuto(false);
        playSound('success');
        return;
      }

      const currentG = new Chess(curFen);
      const refMove = currentG.move(refutationSans[stepIdx]);

      if (refMove) {
        if (refMove.captured) playSound('capture');
        else if (currentG.inCheck()) playSound('check');
        else playSound('move');

        const nextFen = currentG.fen();
        setFen(nextFen);
        setTrapArrows([[refMove.from, refMove.to, 'rgba(34, 197, 94, 0.9)']]);

        autoTimerRef.current = setTimeout(() => {
          playStep(stepIdx + 1, nextFen);
        }, 900);
      } else {
        setIsPlayingAuto(false);
      }
    };

    autoTimerRef.current = setTimeout(() => {
      playStep(0, g.fen());
    }, 600);
  };

  // Выполнение хода пользователем (Шаги 2 и 3)
  const handleUserMove = (source: string, target: string): boolean => {
    if (currentStep === 'watch' || currentStep === 'trap' || isStepCompleted) return false;

    const expected = selectedOpening.moves[moveIndex];
    if (!expected) return false;

    const blunder = selectedOpening.blunderTraps.find(
      (b) => b.fenBefore === fen && (source + target === b.triggerMoveSan || b.triggerMoveSan.includes(target))
    );

    if (blunder) {
      playSound('blunder');
      setBlunderMsg(blunder.blunderFeedback);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);
      return false;
    }

    try {
      const gameInstance = new Chess(fen);
      const move = gameInstance.move({ from: source, to: target, promotion: 'q' });
      if (!move) return false;

      if (source === expected.from && target === expected.to) {
        if (move.captured) playSound('capture');
        else if (gameInstance.inCheck()) playSound('check');
        else playSound('move');

        const newFen = gameInstance.fen();
        setFen(newFen);
        setBlunderMsg(null);
        const nextIdx = moveIndex + 1;
        setMoveIndex(nextIdx);

        if (nextIdx >= selectedOpening.moves.length) {
          setIsStepCompleted(true);
          playSound('success');
          confetti({ particleCount: 75, spread: 65, origin: { y: 0.65 } });
          updateOpeningStep(selectedOpening.id, currentStep);
        } else {
          setTimeout(() => {
            const oppGame = new Chess(newFen);
            const oppData = selectedOpening.moves[nextIdx];
            const oppMove = oppGame.move({ from: oppData.from, to: oppData.to, promotion: 'q' });

            if (oppMove) {
              if (oppMove.captured) playSound('capture');
              else if (oppGame.inCheck()) playSound('check');
              else playSound('move');

              setFen(oppGame.fen());
              setMoveIndex(nextIdx + 1);

              if (nextIdx + 1 >= selectedOpening.moves.length) {
                setIsStepCompleted(true);
                playSound('success');
                confetti({ particleCount: 75, spread: 65, origin: { y: 0.65 } });
                updateOpeningStep(selectedOpening.id, currentStep);
              }
            }
          }, 450);
        }
        return true;
      } else {
        playSound('blunder');
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 400);
        setBlunderMsg('Этот ход отклоняется от теоретической линии. Попробуйте снова.');
        return false;
      }
    } catch {
      return false;
    }
  };

  const activeMove = selectedOpening.moves[moveIndex];

  const customSquareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    if (currentStep === 'guided' && activeMove) {
      styles[activeMove.from] = { backgroundColor: 'rgba(59, 130, 246, 0.45)', boxShadow: 'inset 0 0 0 3px #3b82f6' };
      styles[activeMove.to] = { backgroundColor: 'rgba(34, 197, 94, 0.45)', boxShadow: 'inset 0 0 0 3px #22c55e' };
    }
    return styles;
  }, [currentStep, activeMove]);

  const customArrows = useMemo(() => {
    if (currentStep === 'trap') {
      return trapArrows;
    }
    if (currentStep === 'guided' && activeMove && activeMove.arrows) {
      return activeMove.arrows;
    }
    return [];
  }, [currentStep, activeMove, trapArrows]);

  const progress = profile.openingProgress[selectedOpening.id] || { stars: 0, completedSteps: { watch: false, guided: false, drill: false } };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Левая колонка: Доска и переключение шагов */}
      <div className="lg:col-span-7 flex flex-col items-center">
        <div className={isShaking ? 'animate-shake' : ''}>
          <ChessBoardWrapper
            position={fen}
            orientation={selectedOpening.playerColor}
            onMove={handleUserMove}
            customSquareStyles={customSquareStyles}
            customArrows={customArrows}
            isDraggable={currentStep !== 'watch' && currentStep !== 'trap' && !isStepCompleted}
          />
        </div>

        {/* Кнопки переключения режимов */}
        <div className="mt-6 flex items-center gap-2 w-full max-w-[500px]">
          <button
            onClick={() => handleStepChange('watch')}
            className={`flex-1 py-2.5 px-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
              currentStep === 'watch'
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
            }`}
          >
            <Eye className="w-4 h-4" /> 1. Демо
          </button>
          <button
            onClick={() => handleStepChange('guided')}
            className={`flex-1 py-2.5 px-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
              currentStep === 'guided'
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
            }`}
          >
            <Compass className="w-4 h-4" /> 2. Разбор
          </button>
          <button
            onClick={() => handleStepChange('drill')}
            className={`flex-1 py-2.5 px-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
              currentStep === 'drill'
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> 3. Дрилл
          </button>

          {selectedOpening.blunderTraps && selectedOpening.blunderTraps.length > 0 && (
            <button
              onClick={() => handleStepChange('trap')}
              className={`flex-1 py-2.5 px-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
                currentStep === 'trap'
                  ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-600/30'
                  : 'bg-slate-900 border-slate-800 text-rose-400 hover:bg-slate-800'
              }`}
            >
              <AlertTriangle className="w-4 h-4" /> 4. Ловушка
            </button>
          )}
        </div>
      </div>

      {/* Правая колонка: Информация, Выпадающий список и Шаги */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs bg-slate-800 text-slate-400 px-2.5 py-1 rounded-md font-mono font-bold">
                {selectedOpening.eco}
              </span>
              <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 px-2.5 py-1 rounded-md font-semibold">
                Играем за: {selectedOpening.playerColor === 'white' ? 'Белых ⚪' : 'Черных ⚫'}
              </span>
            </div>
            <div className="flex items-center gap-1" title={`Мастерство: ${progress.stars} / 3 звёзд`}>
              {[1, 2, 3].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 transition-colors ${
                    star <= progress.stars ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          <h2 className="text-2xl font-black text-white mt-2.5 tracking-tight">
            {selectedOpening.name}
          </h2>

          {/* Выпадающий список (Dropdown) */}
          <div className="mt-4">
            <label htmlFor="opening-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Выберите дебют для тренировки:
            </label>
            <div className="relative">
              <select
                id="opening-select"
                value={selectedOpening.id}
                onChange={(e) => {
                  const found = OPENINGS_DATA.find((o) => o.id === e.target.value);
                  if (found) handleOpeningChange(found);
                }}
                className="w-full appearance-none bg-slate-800/90 hover:bg-slate-800 border border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-white rounded-xl px-4 py-2.5 pr-10 text-sm font-semibold transition cursor-pointer outline-none"
              >
                <optgroup label="── Открытые дебюты (1. e4 e5) ──" className="bg-slate-900 text-slate-400 font-bold">
                  {OPENINGS_DATA.filter((o) => o.category === 'open').map((op) => {
                    const stars = profile.openingProgress[op.id]?.stars || 0;
                    const starIcons = '⭐'.repeat(stars);
                    return (
                      <option key={op.id} value={op.id} className="bg-slate-900 text-white font-normal py-1">
                        [{op.eco}] {op.name} {stars > 0 ? `(${starIcons})` : ''}
                      </option>
                    );
                  })}
                </optgroup>

                <optgroup label="── Полуоткрытые дебюты (1. e4 ...) ──" className="bg-slate-900 text-slate-400 font-bold">
                  {OPENINGS_DATA.filter((o) => o.category === 'semi_open').map((op) => {
                    const stars = profile.openingProgress[op.id]?.stars || 0;
                    const starIcons = '⭐'.repeat(stars);
                    return (
                      <option key={op.id} value={op.id} className="bg-slate-900 text-white font-normal py-1">
                        [{op.eco}] {op.name} {stars > 0 ? `(${starIcons})` : ''}
                      </option>
                    );
                  })}
                </optgroup>

                <optgroup label="── Закрытые дебюты (1. d4 d5) ──" className="bg-slate-900 text-slate-400 font-bold">
                  {OPENINGS_DATA.filter((o) => o.category === 'closed').map((op) => {
                    const stars = profile.openingProgress[op.id]?.stars || 0;
                    const starIcons = '⭐'.repeat(stars);
                    return (
                      <option key={op.id} value={op.id} className="bg-slate-900 text-white font-normal py-1">
                        [{op.eco}] {op.name} {stars > 0 ? `(${starIcons})` : ''}
                      </option>
                    );
                  })}
                </optgroup>

                <optgroup label="── Полузакрытые дебюты (1. d4 ...) ──" className="bg-slate-900 text-slate-400 font-bold">
                  {OPENINGS_DATA.filter((o) => o.category === 'semi_closed').map((op) => {
                    const stars = profile.openingProgress[op.id]?.stars || 0;
                    const starIcons = '⭐'.repeat(stars);
                    return (
                      <option key={op.id} value={op.id} className="bg-slate-900 text-white font-normal py-1">
                        [{op.eco}] {op.name} {stars > 0 ? `(${starIcons})` : ''}
                      </option>
                    );
                  })}
                </optgroup>

                <optgroup label="── Фланговые и редкие дебюты ──" className="bg-slate-900 text-slate-400 font-bold">
                  {OPENINGS_DATA.filter((o) => o.category === 'flank_and_rare').map((op) => {
                    const stars = profile.openingProgress[op.id]?.stars || 0;
                    const starIcons = '⭐'.repeat(stars);
                    return (
                      <option key={op.id} value={op.id} className="bg-slate-900 text-white font-normal py-1">
                        [{op.eco}] {op.name} {stars > 0 ? `(${starIcons})` : ''}
                      </option>
                    );
                  })}
                </optgroup>
              </select>

              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 flex flex-col gap-4">
          {/* Режим 1: Демо */}
          {currentStep === 'watch' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Стратегическая идея
              </h3>
              <ul className="space-y-2 text-sm text-slate-300">
                {selectedOpening.strategicIdeas.map((idea, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-indigo-400 font-bold">•</span>
                    <span>{idea}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={handleStartAutoPlay}
                disabled={isPlayingAuto}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2"
              >
                {isPlayingAuto ? 'Воспроизведение...' : 'Воспроизвести линию'}
              </button>
            </div>
          )}

          {/* Режим 2: Разбор */}
          {currentStep === 'guided' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                <Compass className="w-4 h-4" /> Пошаговый разбор
              </h3>
              {activeMove ? (
                <div className="p-4 bg-slate-800/60 border border-slate-700/50 rounded-xl space-y-2">
                  <div className="text-xs font-mono text-indigo-400 font-bold">Ход: {activeMove.moveSan}</div>
                  <div className="text-sm text-slate-200">{activeMove.explanation}</div>
                </div>
              ) : (
                <div className="p-4 bg-slate-800/60 border border-slate-700/50 rounded-xl text-sm text-slate-400">
                  Линия завершена! Переходите к этапу «3. Дрилл».
                </div>
              )}
            </div>
          )}

          {/* Режим 3: Дрилл */}
          {currentStep === 'drill' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Тест на память
              </h3>
              <p className="text-sm text-slate-300">
                Сделайте все ходы за <span className="font-bold text-white">{selectedOpening.playerColor === 'white' ? 'Белых' : 'Черных'}</span> без визуальных подсказок.
              </p>

              {blunderMsg && (
                <div className="p-3.5 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-400 text-sm font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                  <span>{blunderMsg}</span>
                </div>
              )}
            </div>
          )}

          {/* Режим 4: Ловушка */}
          {currentStep === 'trap' && selectedOpening.blunderTraps && selectedOpening.blunderTraps.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-rose-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Дебютная ловушка и наказание
              </h3>

              {selectedOpening.blunderTraps.map((trap, idx) => (
                <div key={idx} className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-3">
                  <div className="text-xs font-mono bg-rose-500/20 text-rose-300 font-bold px-2 py-1 rounded inline-block">
                    Ошибочный ход: {trap.triggerMoveSan}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {trap.blunderFeedback}
                  </p>
                  <div className="text-xs text-slate-400 border-t border-rose-500/20 pt-2 font-mono">
                    <span className="font-bold text-white">Опровержение: </span>
                    {trap.refutationMoves.join(' → ')}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <button
                      onClick={() => handleSetupTrapPosition(trap.fenBefore, trap.triggerMoveSan)}
                      className="flex-1 py-2 bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-200 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5"
                    >
                      Поставить ошибку на доску
                    </button>
                    <button
                      onClick={() => handlePlayTrapRefutation(trap.fenBefore, trap.triggerMoveSan, trap.refutationMoves)}
                      disabled={isPlayingAuto}
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Опровергнуть
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {isStepCompleted && currentStep !== 'trap' && (
            <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm font-semibold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Этап успешно пройден! ⭐</span>
              </div>
              <button
                onClick={() => {
                  if (currentStep === 'watch') handleStepChange('guided');
                  else if (currentStep === 'guided') handleStepChange('drill');
                }}
                className="text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg transition"
              >
                Далее
              </button>
            </div>
          )}

          <button
            onClick={() => resetOpeningState(selectedOpening, currentStep)}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 mt-2"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Сбросить позицию
          </button>
        </div>
      </div>
    </div>
  );
};