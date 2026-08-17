import React, { useState, useMemo, useCallback } from 'react';
import { Chess } from 'chess.js';
import { ChessBoardWrapper } from '../board/ChessBoardWrapper';
import { usePlayer } from '../../hooks/usePlayer';
import { useChessAudio } from '../../hooks/useChessAudio';
import { TACTICAL_PUZZLES } from '../../assets/tacticsData';
import type { TacticalPuzzle, TacticsCategory } from '../../types/chess.types';
import { 
  Zap, 
  Flame, 
  Lightbulb, 
  RotateCcw, 
  ArrowRight, 
  ShieldAlert, 
  Award, 
  CheckCircle, 
  Loader2, 
  Crown, 
  Layers, 
  Sparkles,
  Gauge
} from 'lucide-react';
import confetti from 'canvas-confetti';

type FilterTheme = TacticsCategory | 'all';
type DifficultyLevel = 'all' | 'beginner' | 'intermediate' | 'master';

interface DifficultyConfig {
  id: DifficultyLevel;
  label: string;
  min: number;
  max: number;
  colorClass: string;
}

const DIFFICULTY_CONFIGS: DifficultyConfig[] = [
  { id: 'all', label: 'Любой ELO', min: 0, max: 9999, colorClass: 'text-slate-300' },
  { id: 'beginner', label: '900 – 1100 (Начинающий)', min: 900, max: 1100, colorClass: 'text-emerald-400' },
  { id: 'intermediate', label: '1101 – 1250 (Любитель)', min: 1101, max: 1250, colorClass: 'text-sky-400' },
  { id: 'master', label: '1251+ (Мастер)', min: 1251, max: 9999, colorClass: 'text-purple-400' },
];

// Функция перемешивания Fisher-Yates
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const TacticsArena: React.FC = () => {
  const { profile, currentRank, recordPuzzleResult } = usePlayer();
  const { playSound } = useChessAudio();

  // Выбранные фильтры: тема и уровень сложности
  const [selectedTheme, setSelectedTheme] = useState<FilterTheme>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('all');

  // Двойная фильтрация: по теме и по ELO
  const filteredPuzzles = useMemo(() => {
    let pool = TACTICAL_PUZZLES;

    // 1. Фильтр по теме
    if (selectedTheme !== 'all') {
      pool = pool.filter((p) => p.theme === selectedTheme);
    }

    // 2. Фильтр по сложности
    const diffConfig = DIFFICULTY_CONFIGS.find((d) => d.id === selectedDifficulty);
    if (diffConfig && diffConfig.id !== 'all') {
      pool = pool.filter((p) => p.rating >= diffConfig.min && p.rating <= diffConfig.max);
    }

    // Запасной fallback, если под редкую комбинацию нет задач
    const finalPool = pool.length > 0 ? pool : TACTICAL_PUZZLES;
    return shuffleArray(finalPool);
  }, [selectedTheme, selectedDifficulty]);

  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const currentPuzzle: TacticalPuzzle = filteredPuzzles[puzzleIndex % filteredPuzzles.length];

  // Стейты текущей задачи
  const [currentFen, setCurrentFen] = useState<string>(currentPuzzle.fen);
  const [prevPuzzleId, setPrevPuzzleId] = useState<string>(currentPuzzle.id);
  const [moveStep, setMoveStep] = useState(0);
  const [status, setStatus] = useState<'playing' | 'opponent_thinking' | 'wrong' | 'solved'>('playing');
  const [usedHint, setUsedHint] = useState(false);
  const [hintSquares, setHintSquares] = useState<{ from: string; to: string } | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [lastEloDelta, setLastEloDelta] = useState<number | null>(null);

  // Сброс стейта при смене задачи или фильтров
  if (currentPuzzle.id !== prevPuzzleId) {
    setPrevPuzzleId(currentPuzzle.id);
    setCurrentFen(currentPuzzle.fen);
    setMoveStep(0);
    setStatus('playing');
    setUsedHint(false);
    setHintSquares(null);
    setIsShaking(false);
    setLastEloDelta(null);
  }

  const activeGame = useMemo(() => {
    try {
      return new Chess(currentFen);
    } catch {
      return new Chess();
    }
  }, [currentFen]);

  // Вычисление комбо-множителя
  const comboMultiplier = useMemo(() => {
    if (profile.currentStreak >= 12) return 'x3.0';
    if (profile.currentStreak >= 8) return 'x2.5';
    if (profile.currentStreak >= 5) return 'x2.0';
    if (profile.currentStreak >= 3) return 'x1.5';
    return null;
  }, [profile.currentStreak]);

  const handlePlayerMove = useCallback(
    (source: string, target: string, promotion: 'q' | 'r' | 'b' | 'n' = 'q'): boolean => {
      if (status === 'opponent_thinking' || status === 'solved') return false;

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

        const isMoveCorrect = playedUci === expectedUci || `${source}${target}` === expectedUci;

        if (isMoveCorrect) {
          if (moveResult.captured) playSound('capture');
          else if (gameInstance.inCheck()) playSound('check');
          else playSound('move');

          const newFen = gameInstance.fen();
          setCurrentFen(newFen);
          setHintSquares(null);

          const nextStep = moveStep + 1;
          setMoveStep(nextStep);

          if (nextStep >= currentPuzzle.solution.length) {
            setStatus('solved');
            playSound('success');
            confetti({ particleCount: 85, spread: 75, origin: { y: 0.6 } });
            setLastEloDelta(recordPuzzleResult(currentPuzzle.theme, true, usedHint).eloDelta);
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
                  setStatus('solved');
                  playSound('success');
                  confetti({ particleCount: 85, spread: 75, origin: { y: 0.6 } });
                  setLastEloDelta(recordPuzzleResult(currentPuzzle.theme, true, usedHint).eloDelta);
                } else {
                  setStatus('playing');
                }
              }
            }, 500);
          }
          return true;
        } else {
          setStatus('wrong');
          playSound('blunder');
          setIsShaking(true);
          setTimeout(() => setIsShaking(false), 400);

          setLastEloDelta(recordPuzzleResult(currentPuzzle.theme, false, usedHint).eloDelta);

          setTimeout(() => {
            setStatus('playing');
          }, 350);

          return false;
        }
      } catch {
        return false;
      }
    },
    [currentFen, moveStep, currentPuzzle, status, usedHint, playSound, recordPuzzleResult]
  );

  const handleHintClick = () => {
    if (status === 'solved' || usedHint || status === 'opponent_thinking') return;
    const exp = currentPuzzle.solution[moveStep];
    if (exp) {
      setHintSquares({
        from: exp.slice(0, 2),
        to: exp.slice(2, 4),
      });
      setUsedHint(true);
    }
  };

  const initialGame = useMemo(() => new Chess(currentPuzzle.fen), [currentPuzzle]);
  const orientation = initialGame.turn() === 'w' ? 'white' : 'black';

  const customSquareStyles = useMemo(() => {
    if (!hintSquares) return {};
    return {
      [hintSquares.from]: {
        backgroundColor: 'rgba(234, 179, 8, 0.75)',
        boxShadow: 'inset 0 0 0 4px #eab308',
      },
      [hintSquares.to]: {
        backgroundColor: 'rgba(59, 130, 246, 0.65)',
        boxShadow: 'inset 0 0 0 4px #3b82f6',
      },
    };
  }, [hintSquares]);

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      {/* Верхняя панель фильтров: Темы и Уровни сложности */}
      <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-lg">
        {/* 1. Селектор тем */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 [scrollbar-width:none]">
          <button
            onClick={() => { setSelectedTheme('all'); setPuzzleIndex(0); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition ${
              selectedTheme === 'all'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 border border-indigo-500'
                : 'bg-slate-800/70 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-700/50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Все темы
          </button>
          <button
            onClick={() => { setSelectedTheme('mate_in_1_2'); setPuzzleIndex(0); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition ${
              selectedTheme === 'mate_in_1_2'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 border border-indigo-500'
                : 'bg-slate-800/70 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-700/50'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" /> Маты
          </button>
          <button
            onClick={() => { setSelectedTheme('motifs'); setPuzzleIndex(0); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition ${
              selectedTheme === 'motifs'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 border border-indigo-500'
                : 'bg-slate-800/70 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-700/50'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-sky-400" /> Мотивы
          </button>
          <button
            onClick={() => { setSelectedTheme('endgame'); setPuzzleIndex(0); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition ${
              selectedTheme === 'endgame'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 border border-indigo-500'
                : 'bg-slate-800/70 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-700/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Эндшпиль
          </button>
        </div>

        {/* 2. Селектор уровней сложности */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Gauge className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={selectedDifficulty}
            onChange={(e) => {
              setSelectedDifficulty(e.target.value as DifficultyLevel);
              setPuzzleIndex(0);
            }}
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-indigo-500 transition cursor-pointer"
          >
            {DIFFICULTY_CONFIGS.map((d) => (
              <option key={d.id} value={d.id} className="bg-slate-900 text-white">
                {d.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Левая колонка: Шахматная доска */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className={isShaking ? 'animate-shake' : ''}>
            <ChessBoardWrapper
              position={currentFen}
              orientation={orientation}
              onMove={handlePlayerMove}
              customSquareStyles={customSquareStyles}
              isDraggable={status === 'playing'}
            />
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-400">
            {status === 'opponent_thinking' ? (
              <span className="flex items-center gap-2 text-indigo-400 font-bold">
                <Loader2 className="w-4 h-4 animate-spin" /> Соперник отвечает...
              </span>
            ) : (
              <>
                <span className={`w-3.5 h-3.5 rounded-full border border-slate-600 ${activeGame.turn() === 'w' ? 'bg-white' : 'bg-slate-900'}`} />
                Ход стороны: <span className="text-white font-bold">{activeGame.turn() === 'w' ? 'Белые' : 'Черные'}</span>
              </>
            )}
          </div>
        </div>

        {/* Правая колонка: Профиль, Карточка задачи и Управление */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between">
              <div className={`px-3 py-1.5 rounded-xl border text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 ${currentRank.colorClass}`}>
                <Award className="w-4 h-4" />
                {currentRank.title}
              </div>

              {/* Блок стрика с комбо-множителем */}
              <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1.5 rounded-xl text-sm font-bold">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>Стрик: {profile.currentStreak}</span>
                {comboMultiplier && (
                  <span className="text-[11px] bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 px-1.5 py-0.5 rounded font-black tracking-wider shadow-sm animate-pulse">
                    {comboMultiplier}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-baseline justify-between border-t border-slate-800/60 pt-4">
              <div>
                <span className="text-xs text-slate-500 uppercase font-semibold">Ваш ELO Рейтинг</span>
                <div className="text-3xl font-black text-white tracking-tight">{profile.elo}</div>
              </div>
              {lastEloDelta !== null && (
                <span className={`text-sm font-bold px-2.5 py-1 rounded-lg ${lastEloDelta >= 0 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                  {lastEloDelta >= 0 ? `+${lastEloDelta}` : lastEloDelta} ELO
                </span>
              )}
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 flex flex-col gap-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  Задача #{puzzleIndex + 1} из {filteredPuzzles.length}
                </span>
                <span className="text-xs bg-slate-800 text-slate-400 px-2.5 py-1 rounded-md font-mono">
                  Сложность: ~{currentPuzzle.rating} ELO
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mt-1.5">{currentPuzzle.description}</h3>
            </div>

            {status === 'playing' && moveStep > 0 && (
              <div className="p-3.5 bg-sky-500/15 border border-sky-500/30 rounded-xl text-sky-300 text-sm font-semibold flex items-center gap-2.5">
                <CheckCircle className="w-5 h-5 text-sky-400 flex-shrink-0" />
                <span>Верно! Соперник ответил. Сделайте следующий победный ход!</span>
              </div>
            )}

            {status === 'solved' && (
              <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm space-y-2">
                <div className="flex items-center justify-between font-bold">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <span>Задача решена! {lastEloDelta !== null && `${lastEloDelta >= 0 ? `+${lastEloDelta}` : lastEloDelta} ELO`}</span>
                  </div>
                  <span className="text-xs uppercase tracking-wider bg-emerald-500/20 px-2 py-1 rounded">Победа</span>
                </div>
                {currentPuzzle.explanation && (
                  <p className="text-xs text-emerald-300/90 border-t border-emerald-500/20 pt-2 leading-relaxed">
                    💡 <span className="font-semibold text-white">Разбор:</span> {currentPuzzle.explanation}
                  </p>
                )}
              </div>
            )}

            {status === 'wrong' && (
              <div className="p-3.5 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-400 text-sm font-semibold flex items-center gap-2.5">
                <ShieldAlert className="w-5 h-5 text-rose-400 flex-shrink-0" />
                <span>Неверный ход! Попробуйте другой вариант.</span>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={handleHintClick}
                disabled={status === 'solved' || usedHint || status === 'opponent_thinking'}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-700 rounded-xl text-sm font-medium transition"
              >
                <Lightbulb className="w-4 h-4 text-yellow-400" />
                {usedHint ? 'Подсказка активна' : 'Подсказка (-100% ELO)'}
              </button>

              {status === 'solved' ? (
                <button
                  onClick={() => setPuzzleIndex((prev) => prev + 1)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/30 transition animate-pulse"
                >
                  Следующая задача <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setCurrentFen(currentPuzzle.fen);
                    setMoveStep(0);
                    setStatus('playing');
                    setHintSquares(null);
                  }}
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-slate-300 transition"
                  title="Сбросить позицию к началу"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};