import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Chess } from 'chess.js';
import { ChessBoardWrapper } from '../board/ChessBoardWrapper';
import { usePlayer } from '../../hooks/usePlayer';
import { useTheme } from '../../hooks/useTheme';
import { TACTICAL_PUZZLES } from '../../assets/tacticsData';
import type { TacticalPuzzle } from '../../types/chess.types';
import { 
  Timer, 
  Flame, 
  Heart, 
  RotateCcw, 
  Trophy, 
  Zap,
  Infinity as InfinityIcon,
  Hourglass,
  AlertTriangle,
  LogOut
} from 'lucide-react';
import confetti from 'canvas-confetti';

export type RushMode = '1m' | '3m' | '5m' | 'survival';

interface ModeConfig {
  id: RushMode;
  title: string;
  subtitle: string;
  duration: number | null;
  icon: React.ElementType;
  colorClass: string;
  borderClass: string;
}

const RUSH_MODES: ModeConfig[] = [
  {
    id: '1m',
    title: 'Блиц (1 мин)',
    subtitle: 'Максимальная скорость и реакция',
    duration: 60,
    icon: Zap,
    colorClass: 'text-amber-400',
    borderClass: 'hover:border-amber-500/50',
  },
  {
    id: '3m',
    title: 'Классика (3 мин)',
    subtitle: 'Баланс между скоростью и точностью',
    duration: 180,
    icon: Timer,
    colorClass: 'text-indigo-400',
    borderClass: 'hover:border-indigo-500/50',
  },
  {
    id: '5m',
    title: 'Марафон (5 мин)',
    subtitle: 'Глубокий расчёт и концентрация',
    duration: 300,
    icon: Hourglass,
    colorClass: 'text-sky-400',
    borderClass: 'hover:border-sky-500/50',
  },
  {
    id: 'survival',
    title: 'Выживание (Survival)',
    subtitle: 'Без таймера — только 3 жизни',
    duration: null,
    icon: InfinityIcon,
    colorClass: 'text-emerald-400',
    borderClass: 'hover:border-emerald-500/50',
  },
];

interface PuzzleRushProps {
  onRunningStateChange?: (isRunning: boolean) => void;
}

export const PuzzleRush: React.FC<PuzzleRushProps> = ({ onRunningStateChange }) => {
  const { recordRushResult } = usePlayer();
  const { playSound } = useTheme();

  const [gameState, setGameState] = useState<'lobby' | 'running' | 'finished'>('lobby');
  const [selectedMode, setSelectedMode] = useState<RushMode>('3m');
  const [timeLeft, setTimeLeft] = useState<number | null>(180);
  const [isConfirmExitOpen, setIsConfirmExitOpen] = useState(false);

  // Оповещаем родительский App о статусе забега
  useEffect(() => {
    onRunningStateChange?.(gameState === 'running');
  }, [gameState, onRunningStateChange]);

  const rushPuzzles = useMemo(() => {
    return [...TACTICAL_PUZZLES].sort((a, b) => a.rating - b.rating);
  }, []);

  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const currentPuzzle: TacticalPuzzle = rushPuzzles[puzzleIndex % rushPuzzles.length];

  const [score, setScore] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const [currentFen, setCurrentFen] = useState<string>(currentPuzzle.fen);
  const [moveStep, setMoveStep] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [status, setStatus] = useState<'playing' | 'opponent_thinking'>('playing');

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const finishGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameState('finished');
    setIsConfirmExitOpen(false);
    playSound('success');
    confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
    if (recordRushResult) {
      recordRushResult(score);
    }
  }, [playSound, recordRushResult, score]);

  // Запуск таймера
  useEffect(() => {
    if (gameState === 'running' && timeLeft !== null && !isConfirmExitOpen) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            finishGame();
            return 0;
          }
          if (prev === 10) playSound('blunder');
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, timeLeft, isConfirmExitOpen, finishGame, playSound]);

  const startRush = (modeId: RushMode) => {
    const modeConfig = RUSH_MODES.find((m) => m.id === modeId) || RUSH_MODES[1];
    setSelectedMode(modeId);
    setTimeLeft(modeConfig.duration);
    setScore(0);
    setStrikes(0);
    setCurrentStreak(0);
    setBestStreak(0);
    setPuzzleIndex(0);
    setCurrentFen(rushPuzzles[0].fen);
    setMoveStep(0);
    setStatus('playing');
    setGameState('running');
    setIsConfirmExitOpen(false);
    playSound('move');
  };

  const handleAbortRush = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsConfirmExitOpen(false);
    setGameState('lobby');
  };

  const nextPuzzle = useCallback((solved: boolean) => {
    if (solved) {
      setScore((prev) => prev + 1);
      setCurrentStreak((prev) => {
        const nextStr = prev + 1;
        setBestStreak((b) => Math.max(b, nextStr));
        return nextStr;
      });
      playSound('success');
    } else {
      const nextStrikes = strikes + 1;
      setStrikes(nextStrikes);
      setCurrentStreak(0);
      playSound('blunder');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);

      if (nextStrikes >= 3) {
        finishGame();
        return;
      }
    }

    setPuzzleIndex((prevIdx) => {
      const nextIdx = prevIdx + 1;
      const nextP = rushPuzzles[nextIdx % rushPuzzles.length];
      setCurrentFen(nextP.fen);
      setMoveStep(0);
      setStatus('playing');
      return nextIdx;
    });
  }, [strikes, finishGame, playSound, rushPuzzles]);

  const handlePlayerMove = useCallback(
    (source: string, target: string, promotion: 'q' | 'r' | 'b' | 'n' = 'q'): boolean => {
      if (gameState !== 'running' || status === 'opponent_thinking' || isConfirmExitOpen) return false;

      const gameInstance = new Chess(currentFen);
      const expectedUci = currentPuzzle.solution[moveStep];

      try {
        const moveResult = gameInstance.move({
          from: source,
          to: target,
          promotion,
        });

        if (!moveResult) return false;

        const playedUci = moveResult.promotion
          ? `${source}${target}${moveResult.promotion}`
          : `${source}${target}`;

        const isMoveCorrect =
          playedUci === expectedUci || `${source}${target}` === expectedUci;

        if (isMoveCorrect) {
          if (moveResult.captured) playSound('capture');
          else if (gameInstance.inCheck()) playSound('check');
          else playSound('move');

          const newFen = gameInstance.fen();
          setCurrentFen(newFen);

          const nextStep = moveStep + 1;
          setMoveStep(nextStep);

          if (nextStep >= currentPuzzle.solution.length) {
            nextPuzzle(true);
          } else {
            setStatus('opponent_thinking');
            const oppUci = currentPuzzle.solution[nextStep];

            setTimeout(() => {
              const oppGame = new Chess(newFen);
              const oppFrom = oppUci.slice(0, 2);
              const oppTo = oppUci.slice(2, 4);
              const oppPromotion = oppUci.length > 4 ? oppUci[4] : 'q';
              const oppMove = oppGame.move({ from: oppFrom, to: oppTo, promotion: oppPromotion });

              if (oppMove) {
                if (oppMove.captured) playSound('capture');
                else if (oppGame.inCheck()) playSound('check');
                else playSound('move');

                setCurrentFen(oppGame.fen());
                const afterOppStep = nextStep + 1;
                setMoveStep(afterOppStep);

                if (afterOppStep >= currentPuzzle.solution.length) {
                  nextPuzzle(true);
                } else {
                  setStatus('playing');
                }
              }
            }, 300);
          }
          return true;
        } else {
          nextPuzzle(false);
          return false;
        }
      } catch {
        return false;
      }
    },
    [gameState, status, isConfirmExitOpen, currentFen, currentPuzzle, moveStep, nextPuzzle, playSound]
  );

  const initialGame = useMemo(() => new Chess(currentPuzzle.fen), [currentPuzzle]);
  const orientation = initialGame.turn() === 'w' ? 'white' : 'black';

  const formatTime = (sec: number | null) => {
    if (sec === null) return '∞';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const activeModeConfig = RUSH_MODES.find((m) => m.id === selectedMode) || RUSH_MODES[1];

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6 relative">
      {/* 1. ЭКРАН ЛОББИ */}
      {gameState === 'lobby' && (
        <div className="max-w-2xl mx-auto bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl backdrop-blur-md">
          <div className="w-16 h-16 bg-gradient-to-tr from-amber-500 to-rose-500 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Zap className="w-8 h-8 text-slate-950 fill-slate-950" />
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Штурм задач
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Решайте задачи с нарастающей сложностью. У вас есть ровно <span className="text-rose-400 font-bold">3 жизни</span>!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {RUSH_MODES.map((mode) => {
              const IconComp = mode.icon;
              return (
                <button
                  key={mode.id}
                  onClick={() => startRush(mode.id)}
                  className={`p-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 ${mode.borderClass} rounded-2xl text-left transition group shadow-md flex flex-col justify-between`}
                >
                  <div className={`text-xs font-black uppercase tracking-wider ${mode.colorClass} flex items-center gap-1.5`}>
                    <IconComp className="w-4 h-4" /> {mode.title}
                  </div>
                  <p className="text-xs text-slate-400 mt-2">{mode.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. ЭКРАН ЗАБЕГА */}
      {gameState === 'running' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Доска */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className={isShaking ? 'animate-shake' : ''}>
              <ChessBoardWrapper
                position={currentFen}
                orientation={orientation}
                onMove={handlePlayerMove}
                isDraggable={status === 'playing' && !isConfirmExitOpen}
              />
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-400">
              <span className={`w-3.5 h-3.5 rounded-full border border-slate-600 ${initialGame.turn() === 'w' ? 'bg-white' : 'bg-slate-900'}`} />
              Ход: <span className="text-white font-bold">{initialGame.turn() === 'w' ? 'Белые' : 'Черные'}</span>
            </div>
          </div>

          {/* Панель показателей */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <div className={`flex items-center gap-2 font-mono text-2xl font-black px-3.5 py-1.5 rounded-xl border ${
                  timeLeft !== null && timeLeft <= 15 
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse' 
                    : 'bg-slate-800 text-white border-slate-700'
                }`}>
                  {timeLeft === null ? (
                    <>
                      <InfinityIcon className="w-6 h-6 text-emerald-400" />
                      <span className="text-sm font-sans font-bold text-emerald-400">Survival</span>
                    </>
                  ) : (
                    <>
                      <Timer className="w-5 h-5" />
                      {formatTime(timeLeft)}
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700">
                  {[1, 2, 3].map((heart) => (
                    <Heart
                      key={heart}
                      className={`w-5 h-5 transition-all ${
                        heart <= (3 - strikes)
                          ? 'text-rose-500 fill-rose-500'
                          : 'text-slate-600 scale-90'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-baseline justify-between border-t border-slate-800 pt-4">
                <div>
                  <span className="text-xs text-slate-400 uppercase font-semibold">Решено задач</span>
                  <div className="text-4xl font-black text-amber-400 tracking-tight">{score}</div>
                </div>

                <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1.5 rounded-xl text-sm font-bold">
                  <Flame className="w-4 h-4 fill-amber-500" />
                  <span>Стрик: {currentStreak}</span>
                </div>
              </div>
            </div>

            {/* Карточка текущей задачи */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div>
                <span className="text-xs text-slate-400 uppercase font-semibold">Сложность</span>
                <div className="flex items-center justify-between mt-1">
                  <h3 className="text-base font-bold text-white">{currentPuzzle.description}</h3>
                  <span className="text-xs bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded ml-2 flex-shrink-0">
                    ~{currentPuzzle.rating} ELO
                  </span>
                </div>
              </div>

              {/* Кнопка сдачи / выхода */}
              <button
                onClick={() => setIsConfirmExitOpen(true)}
                className="w-full py-2.5 px-4 bg-slate-800/60 hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 border border-slate-700/60 hover:border-rose-500/30 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" /> Завершить забег
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. ЭКРАН ИТОГОВ */}
      {gameState === 'finished' && (
        <div className="max-w-md mx-auto bg-slate-900/95 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl">
          <div className="w-20 h-20 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-3xl mx-auto flex items-center justify-center shadow-xl shadow-amber-500/20 animate-bounce">
            <Trophy className="w-10 h-10 text-slate-950" />
          </div>

          <div>
            <h2 className="text-3xl font-black text-white">Штурм завершён!</h2>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
              Режим: <span className="text-indigo-400">{activeModeConfig.title}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
            <div className="text-left">
              <span className="text-xs text-slate-400 font-semibold uppercase">Счёт (Score)</span>
              <div className="text-3xl font-black text-amber-400 mt-0.5">{score}</div>
            </div>
            <div className="text-left">
              <span className="text-xs text-slate-400 font-semibold uppercase">Лучший стрик</span>
              <div className="text-3xl font-black text-indigo-400 mt-0.5">{bestStreak} 🔥</div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            <button
              onClick={() => startRush(selectedMode)}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Играть снова ({activeModeConfig.title})
            </button>
            <button
              onClick={() => setGameState('lobby')}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-sm transition"
            >
              Сменить режим
            </button>
          </div>
        </div>
      )}

      {/* МОДАЛЬНОЕ ОКНО ПОДТВЕРЖДЕНИЯ ВЫХОДА */}
      {isConfirmExitOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setIsConfirmExitOpen(false)}
        >
          <div 
            className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl mx-auto flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-black text-white">Выйти из штурма?</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Текущий прогресс забега (решено: <span className="text-amber-400 font-bold">{score}</span>) будет сброшен без сохранения рекорда.
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                onClick={() => setIsConfirmExitOpen(false)}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-indigo-600/20"
              >
                Продолжить штурм
              </button>
              <button
                onClick={handleAbortRush}
                className="w-full py-2.5 bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-500/30 font-semibold text-xs rounded-xl transition"
              >
                Да, выйти в меню
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};