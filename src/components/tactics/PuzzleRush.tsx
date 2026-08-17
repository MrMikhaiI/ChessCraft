import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Chess } from 'chess.js';
import { ChessBoardWrapper } from '../board/ChessBoardWrapper';
import { useChessAudio } from '../../hooks/useChessAudio';
import { TACTICAL_PUZZLES } from '../../assets/tacticsData';
import type { TacticalPuzzle } from '../../types/chess.types';
import { 
  Timer, 
  Flame, 
  Heart, 
  RotateCcw, 
  Trophy, 
  Zap 
} from 'lucide-react';
import confetti from 'canvas-confetti';

type RushDuration = 60 | 180; // 1 минута или 3 минуты

export const PuzzleRush: React.FC = () => {
  const { playSound } = useChessAudio();

  // Состояние забега: лобби, игра, завершено
  const [gameState, setGameState] = useState<'lobby' | 'running' | 'finished'>('lobby');
  const [duration, setDuration] = useState<RushDuration>(180);
  const [timeLeft, setTimeLeft] = useState<number>(180);

  // Сортируем задачи по возрастанию сложности для штурма
  const rushPuzzles = useMemo(() => {
    return [...TACTICAL_PUZZLES].sort((a, b) => a.rating - b.rating);
  }, []);

  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const currentPuzzle: TacticalPuzzle = rushPuzzles[puzzleIndex % rushPuzzles.length];

  // Игровая статистика забега
  const [score, setScore] = useState(0);
  const [strikes, setStrikes] = useState(0); // Ошибки (макс 3)
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  // Стейты доски
  const [currentFen, setCurrentFen] = useState<string>(currentPuzzle.fen);
  const [moveStep, setMoveStep] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [status, setStatus] = useState<'playing' | 'opponent_thinking'>('playing');

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Завершение игры (объявлено до useEffect)
  const finishGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameState('finished');
    playSound('success');
    confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
  }, [playSound]);

  // Запуск таймера
  useEffect(() => {
    if (gameState === 'running') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            finishGame();
            return 0;
          }
          if (prev === 10) playSound('blunder'); // Сигнал последних 10 секунд
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, finishGame, playSound]);

  // Старт забега
  const startRush = (selectedDuration: RushDuration) => {
    setDuration(selectedDuration);
    setTimeLeft(selectedDuration);
    setScore(0);
    setStrikes(0);
    setCurrentStreak(0);
    setBestStreak(0);
    setPuzzleIndex(0);
    setCurrentFen(rushPuzzles[0].fen);
    setMoveStep(0);
    setStatus('playing');
    setGameState('running');
    playSound('move');
  };

  // Переход к следующей задаче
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

  // Обработка хода игрока
  const handlePlayerMove = useCallback(
    (source: string, target: string, promotion: 'q' | 'r' | 'b' | 'n' = 'q'): boolean => {
      if (gameState !== 'running' || status === 'opponent_thinking') return false;

      const gameInstance = new Chess(currentFen);
      const expectedUci = currentPuzzle.solution[moveStep];

      try {
        const moveResult = gameInstance.move({
          from: source,
          to: target,
          promotion, // <-- используем переданное превращение
        });

        if (!moveResult) return false;

        const playedUci = moveResult.promotion
          ? `${source}${target}${moveResult.promotion}`
          : `${source}${target}`;

        const isMoveCorrect =
          playedUci === expectedUci || `${source}${target}` === expectedUci;

        if (isMoveCorrect) {
          // ход верный...
          // остальной код без изменений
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
    [gameState, status, currentFen, currentPuzzle, moveStep, nextPuzzle, playSound]
  );

  const initialGame = useMemo(() => new Chess(currentPuzzle.fen), [currentPuzzle]);
  const orientation = initialGame.turn() === 'w' ? 'white' : 'black';

  // Форматирование времени MM:SS
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      {/* 1. ЭКРАН ЛОББИ (ВЫБОР РЕЖИМА) */}
      {gameState === 'lobby' && (
        <div className="max-w-xl mx-auto bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl backdrop-blur-md">
          <div className="w-16 h-16 bg-gradient-to-tr from-amber-500 to-rose-500 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Zap className="w-8 h-8 text-slate-950 fill-slate-950" />
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Штурм задач
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Решите как можно больше задач на время! У вас есть <span className="text-rose-400 font-bold">3 жизни</span>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => startRush(60)}
              className="p-5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/50 rounded-2xl text-left transition group shadow-md"
            >
              <div className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Timer className="w-4 h-4" /> 1 Минута
              </div>
              <div className="text-lg font-bold text-white mt-1 group-hover:text-amber-300 transition">
                Блиц-штурм
              </div>
              <p className="text-xs text-slate-400 mt-1">Максимальная скорость и реакция.</p>
            </button>

            <button
              onClick={() => startRush(180)}
              className="p-5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-indigo-500/50 rounded-2xl text-left transition group shadow-md"
            >
              <div className="text-xs font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Timer className="w-4 h-4" /> 3 Минуты
              </div>
              <div className="text-lg font-bold text-white mt-1 group-hover:text-indigo-300 transition">
                Классика
              </div>
              <p className="text-xs text-slate-400 mt-1">Баланс между точностью и темпом.</p>
            </button>
          </div>
        </div>
      )}

      {/* 2. ЭКРАН ЗАБЕГА (ШТУРМ В ПРОЦЕССЕ) */}
      {gameState === 'running' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Доска */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className={isShaking ? 'animate-shake' : ''}>
              <ChessBoardWrapper
                position={currentFen}
                orientation={orientation}
                onMove={handlePlayerMove}
                isDraggable={status === 'playing'}
              />
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-400">
              <span className={`w-3.5 h-3.5 rounded-full border border-slate-600 ${initialGame.turn() === 'w' ? 'bg-white' : 'bg-slate-900'}`} />
              Ход: <span className="text-white font-bold">{initialGame.turn() === 'w' ? 'Белые' : 'Черные'}</span>
            </div>
          </div>

          {/* Панель показателей */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Таймер, Счёт и Жизни */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <div className={`flex items-center gap-2 font-mono text-2xl font-black px-3.5 py-1.5 rounded-xl border ${
                  timeLeft <= 15 
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse' 
                    : 'bg-slate-800 text-white border-slate-700'
                }`}>
                  <Timer className="w-5 h-5" />
                  {formatTime(timeLeft)}
                </div>

                {/* Индикаторы 3 жизней */}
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
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 uppercase font-semibold">Сложность</span>
                <span className="text-xs bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded">
                  ~{currentPuzzle.rating} ELO
                </span>
              </div>
              <h3 className="text-base font-bold text-white">{currentPuzzle.description}</h3>
            </div>
          </div>
        </div>
      )}

      {/* 3. ЭКРАН ИТОГОВ (РЕЗУЛЬТАТЫ ЗАБЕГА) */}
      {gameState === 'finished' && (
        <div className="max-w-md mx-auto bg-slate-900/95 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl">
          <div className="w-20 h-20 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-3xl mx-auto flex items-center justify-center shadow-xl shadow-amber-500/20 animate-bounce">
            <Trophy className="w-10 h-10 text-slate-950" />
          </div>

          <div>
            <h2 className="text-3xl font-black text-white">Штурм завершён!</h2>
            <p className="text-sm text-slate-400 mt-1">Отличная тренировка тактического зрения</p>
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
              onClick={() => startRush(duration)}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Играть снова ({duration === 60 ? '1 мин' : '3 мин'})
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
    </div>
  );
};