import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Chess } from 'chess.js';
import {
  Activity,
  ArrowRight,
  Award,
  Check,
  CheckCircle,
  Crown,
  Flame,
  Gauge,
  Layers,
  Lightbulb,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { ChessBoardWrapper } from '../board/ChessBoardWrapper';
import { usePlayer } from '../../hooks/usePlayer';
import { useTheme } from '../../hooks/useTheme';
import { TACTICAL_PUZZLES } from '../../assets/tacticsData';

import type {
  TacticalPuzzle,
  TacticsCategory,
} from '../../types/chess.types';

import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Panel } from '../ui/Panel';

type FilterTheme = TacticsCategory | 'all';

type DifficultyLevel =
  | 'all'
  | 'beginner'
  | 'intermediate'
  | 'master';

type PuzzleStatus =
  | 'playing'
  | 'opponent_thinking'
  | 'wrong'
  | 'solved';

interface DifficultyConfig {
  id: DifficultyLevel;
  label: string;
  min: number;
  max: number;
}

interface HintSquares {
  from: string;
  to: string;
}

interface PuzzleRuntime {
  puzzleKey: string;
  currentFen: string;
  moveStep: number;
  status: PuzzleStatus;
  usedHint: boolean;
  hintSquares: HintSquares | null;
  isShaking: boolean;
  lastEloDelta: number | null;
}

const DIFFICULTY_CONFIGS: DifficultyConfig[] = [
  {
    id: 'all',
    label: 'Любой ELO',
    min: 0,
    max: 9999,
  },
  {
    id: 'beginner',
    label: '900 – 1100 · Начинающий',
    min: 900,
    max: 1100,
  },
  {
    id: 'intermediate',
    label: '1101 – 1250 · Любитель',
    min: 1101,
    max: 1250,
  },
  {
    id: 'master',
    label: '1251+ · Мастер',
    min: 1251,
    max: 9999,
  },
];

const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled;
};

export const TacticsArena: React.FC = () => {
  const {
    profile,
    currentRank,
    recordPuzzleResult,
  } = usePlayer();

  const { playSound } = useTheme();

  const [selectedTheme, setSelectedTheme] =
    useState<FilterTheme>('all');

  const [selectedDifficulty, setSelectedDifficulty] =
    useState<DifficultyLevel>('all');

  const [puzzleIndex, setPuzzleIndex] = useState(0);

  const opponentTimeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  /*
   * Формируем пул задач.
   *
   * Перемешивание происходит только
   * при изменении выбранных фильтров.
   */
  const filteredPuzzles = useMemo(() => {
    let pool = TACTICAL_PUZZLES;

    if (selectedTheme !== 'all') {
      pool = pool.filter(
        (puzzle) =>
          puzzle.theme === selectedTheme
      );
    }

    const difficultyConfig =
      DIFFICULTY_CONFIGS.find(
        (item) =>
          item.id === selectedDifficulty
      );

    if (
      difficultyConfig &&
      difficultyConfig.id !== 'all'
    ) {
      pool = pool.filter(
        (puzzle) =>
          puzzle.rating >= difficultyConfig.min &&
          puzzle.rating <= difficultyConfig.max
      );
    }

    /*
     * Если для комбинации фильтров нет задач,
     * возвращаем весь набор.
     */
    const finalPool =
      pool.length > 0
        ? pool
        : TACTICAL_PUZZLES;

    return shuffleArray(finalPool);
  }, [selectedTheme, selectedDifficulty]);

  /*
   * Текущая задача.
   */
  const currentPuzzle: TacticalPuzzle | null =
    filteredPuzzles.length > 0
      ? filteredPuzzles[
          puzzleIndex % filteredPuzzles.length
        ]
      : null;

  /*
   * Уникальный ключ текущей задачи.
   *
   * Он меняется при:
   * - переходе к следующей задаче;
   * - смене темы;
   * - смене сложности.
   *
   * Благодаря этому нам больше не нужен useEffect,
   * который синхронизирует состояние с currentPuzzle.
   */
  const puzzleKey = currentPuzzle
    ? `${selectedTheme}:${selectedDifficulty}:${puzzleIndex}:${currentPuzzle.fen}`
    : 'empty';

  /*
   * Runtime-состояние текущей задачи.
   *
   * Важно: при смене puzzleKey мы НЕ вызываем setState
   * внутри render/effect. Вместо этого ниже используется
   * derived runtime с начальными значениями новой задачи.
   */
  const [runtimeState, setRuntimeState] =
    useState<PuzzleRuntime>(() => ({
      puzzleKey: currentPuzzle
        ? `${selectedTheme}:${selectedDifficulty}:${puzzleIndex}:${currentPuzzle.fen}`
        : 'empty',
      currentFen:
        currentPuzzle?.fen ?? '',
      moveStep: 0,
      status: 'playing',
      usedHint: false,
      hintSquares: null,
      isShaking: false,
      lastEloDelta: null,
    }));

  /*
   * Если задача изменилась, используем чистое состояние
   * новой задачи без синхронного setState.
   */
  const runtime: PuzzleRuntime =
    runtimeState.puzzleKey === puzzleKey
      ? runtimeState
      : {
          puzzleKey,
          currentFen:
            currentPuzzle?.fen ?? '',
          moveStep: 0,
          status: 'playing',
          usedHint: false,
          hintSquares: null,
          isShaking: false,
          lastEloDelta: null,
        };

  const {
    currentFen,
    moveStep,
    status,
    usedHint,
    hintSquares,
    isShaking,
    lastEloDelta,
  } = runtime;

  /*
   * Очистка таймера ответа соперника
   * при размонтировании.
   */
  useEffect(() => {
    return () => {
      if (opponentTimeoutRef.current) {
        clearTimeout(opponentTimeoutRef.current);
        opponentTimeoutRef.current = null;
      }
    };
  }, []);

  const activeGame = useMemo(() => {
    try {
      return new Chess(currentFen);
    } catch {
      return new Chess();
    }
  }, [currentFen]);

  const orientation = useMemo(() => {
    if (!currentPuzzle) {
      return 'white' as const;
    }

    try {
      const puzzleGame = new Chess(
        currentPuzzle.fen
      );

      return puzzleGame.turn() === 'w'
        ? ('white' as const)
        : ('black' as const);
    } catch {
      return 'white' as const;
    }
  }, [currentPuzzle]);

  const comboMultiplier = useMemo(() => {
    if (profile.currentStreak >= 12) {
      return 'x3.0';
    }

    if (profile.currentStreak >= 8) {
      return 'x2.5';
    }

    if (profile.currentStreak >= 5) {
      return 'x2.0';
    }

    if (profile.currentStreak >= 3) {
      return 'x1.5';
    }

    return null;
  }, [profile.currentStreak]);

  const finishPuzzle = useCallback(
    (
      puzzle: TacticalPuzzle,
      puzzleUsedHint: boolean
    ) => {
      setRuntimeState((previous) => {
        if (previous.puzzleKey !== puzzleKey) {
          return previous;
        }

        return {
          ...previous,
          status: 'solved',
        };
      });

      playSound('success');

      confetti({
        particleCount: 85,
        spread: 75,
        origin: {
          y: 0.6,
        },
      });

      const result = recordPuzzleResult(
        puzzle.theme,
        true,
        puzzleUsedHint
      );

      setRuntimeState((previous) => {
        if (previous.puzzleKey !== puzzleKey) {
          return previous;
        }

        return {
          ...previous,
          lastEloDelta: result.eloDelta,
        };
      });
    },
    [
      puzzleKey,
      playSound,
      recordPuzzleResult,
    ]
  );

  const handlePlayerMove = useCallback(
    (
      source: string,
      target: string,
      promotion:
        | 'q'
        | 'r'
        | 'b'
        | 'n' = 'q'
    ): boolean => {
      if (
        !currentPuzzle ||
        status === 'opponent_thinking' ||
        status === 'solved'
      ) {
        return false;
      }

      const expectedUci =
        currentPuzzle.solution[moveStep];

      if (!expectedUci) {
        return false;
      }

      const gameInstance = new Chess(
        currentFen
      );

      try {
        const moveResult =
          gameInstance.move({
            from: source,
            to: target,
            promotion,
          });

        if (!moveResult) {
          return false;
        }

        const playedUci =
          moveResult.promotion
            ? `${source}${target}${moveResult.promotion}`
            : `${source}${target}`;

        /*
         * Поддерживаем оба варианта:
         * e2e4
         * e7e8q
         */
        const isMoveCorrect =
          playedUci === expectedUci ||
          `${source}${target}` === expectedUci;

        if (!isMoveCorrect) {
          setRuntimeState((previous) => {
            if (previous.puzzleKey !== puzzleKey) {
              return previous;
            }

            return {
              ...previous,
              status: 'wrong',
              isShaking: true,
            };
          });

          playSound('blunder');

          window.setTimeout(() => {
            setRuntimeState((previous) => {
              if (previous.puzzleKey !== puzzleKey) {
                return previous;
              }

              return {
                ...previous,
                isShaking: false,
              };
            });
          }, 400);

          const result =
            recordPuzzleResult(
              currentPuzzle.theme,
              false,
              usedHint
            );

          setRuntimeState((previous) => {
            if (previous.puzzleKey !== puzzleKey) {
              return previous;
            }

            return {
              ...previous,
              lastEloDelta:
                result.eloDelta,
            };
          });

          window.setTimeout(() => {
            setRuntimeState((previous) => {
              if (previous.puzzleKey !== puzzleKey) {
                return previous;
              }

              return {
                ...previous,
                status: 'playing',
              };
            });
          }, 350);

          return false;
        }

        /*
         * Правильный ход.
         */
        if (moveResult.captured) {
          playSound('capture');
        } else if (gameInstance.inCheck()) {
          playSound('check');
        } else {
          playSound('move');
        }

        const newFen = gameInstance.fen();
        const nextStep = moveStep + 1;

        setRuntimeState((previous) => {
          if (previous.puzzleKey !== puzzleKey) {
            return previous;
          }

          return {
            ...previous,
            currentFen: newFen,
            hintSquares: null,
            moveStep: nextStep,
          };
        });

        /*
         * Если решение закончено после нашего хода.
         */
        if (
          nextStep >=
          currentPuzzle.solution.length
        ) {
          finishPuzzle(
            currentPuzzle,
            usedHint
          );

          return true;
        }

        /*
         * Теперь должен ответить соперник.
         */
        setRuntimeState((previous) => {
          if (previous.puzzleKey !== puzzleKey) {
            return previous;
          }

          return {
            ...previous,
            status: 'opponent_thinking',
          };
        });

        const opponentUci =
          currentPuzzle.solution[nextStep];

        if (!opponentUci) {
          finishPuzzle(
            currentPuzzle,
            usedHint
          );

          return true;
        }

        /*
         * Очищаем предыдущий таймер.
         */
        if (opponentTimeoutRef.current) {
          clearTimeout(
            opponentTimeoutRef.current
          );
        }

        opponentTimeoutRef.current =
          window.setTimeout(() => {
            const opponentGame =
              new Chess(newFen);

            const opponentFrom =
              opponentUci.slice(0, 2);

            const opponentTo =
              opponentUci.slice(2, 4);

            const opponentPromotion =
              opponentUci.length > 4
                ? opponentUci[4]
                : 'q';

            try {
              const opponentMove =
                opponentGame.move({
                  from: opponentFrom,
                  to: opponentTo,
                  promotion:
                    opponentPromotion as
                      | 'q'
                      | 'r'
                      | 'b'
                      | 'n',
                });

              if (!opponentMove) {
                setRuntimeState(
                  (previous) => {
                    if (
                      previous.puzzleKey !==
                      puzzleKey
                    ) {
                      return previous;
                    }

                    return {
                      ...previous,
                      status: 'playing',
                    };
                  }
                );

                return;
              }

              if (opponentMove.captured) {
                playSound('capture');
              } else if (
                opponentGame.inCheck()
              ) {
                playSound('check');
              } else {
                playSound('move');
              }

              const opponentFen =
                opponentGame.fen();

              const afterOpponentStep =
                nextStep + 1;

              setRuntimeState(
                (previous) => {
                  if (
                    previous.puzzleKey !==
                    puzzleKey
                  ) {
                    return previous;
                  }

                  return {
                    ...previous,
                    currentFen:
                      opponentFen,
                    moveStep:
                      afterOpponentStep,
                    status:
                      afterOpponentStep >=
                      currentPuzzle.solution.length
                        ? 'solved'
                        : 'playing',
                  };
                }
              );

              /*
               * Если решение заканчивается
               * ответом соперника.
               */
              if (
                afterOpponentStep >=
                currentPuzzle.solution.length
              ) {
                finishPuzzle(
                  currentPuzzle,
                  usedHint
                );
              }
            } catch {
              setRuntimeState(
                (previous) => {
                  if (
                    previous.puzzleKey !==
                    puzzleKey
                  ) {
                    return previous;
                  }

                  return {
                    ...previous,
                    status: 'playing',
                  };
                }
              );
            } finally {
              opponentTimeoutRef.current =
                null;
            }
          }, 500);

        return true;
      } catch {
        return false;
      }
    },
    [
      currentFen,
      currentPuzzle,
      finishPuzzle,
      moveStep,
      playSound,
      puzzleKey,
      recordPuzzleResult,
      status,
      usedHint,
    ]
  );

  const handleHintClick = useCallback(() => {
    if (
      !currentPuzzle ||
      status === 'solved' ||
      status === 'opponent_thinking' ||
      usedHint
    ) {
      return;
    }

    const expectedMove =
      currentPuzzle.solution[moveStep];

    if (!expectedMove) {
      return;
    }

    setRuntimeState((previous) => {
      if (previous.puzzleKey !== puzzleKey) {
        return previous;
      }

      return {
        ...previous,
        hintSquares: {
          from: expectedMove.slice(0, 2),
          to: expectedMove.slice(2, 4),
        },
        usedHint: true,
      };
    });
  }, [
    currentPuzzle,
    moveStep,
    puzzleKey,
    status,
    usedHint,
  ]);

  const resetPuzzle = useCallback(() => {
    if (!currentPuzzle) {
      return;
    }

    if (opponentTimeoutRef.current) {
      clearTimeout(
        opponentTimeoutRef.current
      );

      opponentTimeoutRef.current = null;
    }

    setRuntimeState({
      puzzleKey,
      currentFen: currentPuzzle.fen,
      moveStep: 0,
      status: 'playing',
      usedHint: false,
      hintSquares: null,
      isShaking: false,
      lastEloDelta: null,
    });
  }, [currentPuzzle, puzzleKey]);

  const selectTheme = useCallback(
    (theme: FilterTheme) => {
      if (opponentTimeoutRef.current) {
        clearTimeout(
          opponentTimeoutRef.current
        );

        opponentTimeoutRef.current = null;
      }

      setSelectedTheme(theme);
      setPuzzleIndex(0);
    },
    []
  );

  const selectDifficulty = useCallback(
    (difficulty: DifficultyLevel) => {
      if (opponentTimeoutRef.current) {
        clearTimeout(
          opponentTimeoutRef.current
        );

        opponentTimeoutRef.current = null;
      }

      setSelectedDifficulty(difficulty);
      setPuzzleIndex(0);
    },
    []
  );

  const handleNextPuzzle = useCallback(() => {
    if (opponentTimeoutRef.current) {
      clearTimeout(
        opponentTimeoutRef.current
      );

      opponentTimeoutRef.current = null;
    }

    setPuzzleIndex(
      (previous) => previous + 1
    );
  }, []);

  const customSquareStyles = useMemo(() => {
    if (!hintSquares) {
      return {};
    }

    return {
      [hintSquares.from]: {
        backgroundColor:
          'rgba(232, 184, 109, 0.75)',
        boxShadow:
          'inset 0 0 0 3px #e8b86d',
      },

      [hintSquares.to]: {
        backgroundColor:
          'rgba(105, 217, 111, 0.55)',
        boxShadow:
          'inset 0 0 0 3px #69d96f',
      },
    };
  }, [hintSquares]);

  /*
   * Теоретическая защита от пустого набора.
   */
  if (!currentPuzzle) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Panel className="p-8 text-center">
          <p className="text-sm text-chess-muted">
            Задачи не найдены.
          </p>
        </Panel>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Page heading */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chess-accent/10">
              <Zap className="h-4 w-4 text-chess-accent" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-chess-accent">
              ChessCraft Training
            </span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-chess-text sm:text-4xl">
            Тактики
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-chess-muted">
            Улучшайте тактическое зрение, находя
            лучшие ходы в реальных шахматных
            позициях.
          </p>
        </div>

        <Badge variant="accent">
          <Activity className="mr-1.5 h-3 w-3" />
          Tactical Arena
        </Badge>
      </div>

      {/* Filters */}
      <Panel className="mb-6 p-3 sm:p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            <button
              type="button"
              onClick={() =>
                selectTheme('all')
              }
              className={[
                'inline-flex shrink-0 items-center gap-1.5 rounded-xl',
                'border px-3 py-2 text-xs font-semibold',
                'transition-all duration-200',
                selectedTheme === 'all'
                  ? 'border-chess-accent/30 bg-chess-accent/10 text-chess-accent-bright'
                  : 'border-chess-border bg-chess-surface-elevated text-chess-muted hover:border-chess-accent/20 hover:text-chess-text',
              ].join(' ')}
            >
              <Layers className="h-3.5 w-3.5" />
              Все темы
            </button>

            <button
              type="button"
              onClick={() =>
                selectTheme(
                  'mate_in_1_2'
                )
              }
              className={[
                'inline-flex shrink-0 items-center gap-1.5 rounded-xl',
                'border px-3 py-2 text-xs font-semibold',
                'transition-all duration-200',
                selectedTheme ===
                'mate_in_1_2'
                  ? 'border-chess-accent/30 bg-chess-accent/10 text-chess-accent-bright'
                  : 'border-chess-border bg-chess-surface-elevated text-chess-muted hover:border-chess-accent/20 hover:text-chess-text',
              ].join(' ')}
            >
              <Crown className="h-3.5 w-3.5 text-chess-warning" />
              Маты
            </button>

            <button
              type="button"
              onClick={() =>
                selectTheme('motifs')
              }
              className={[
                'inline-flex shrink-0 items-center gap-1.5 rounded-xl',
                'border px-3 py-2 text-xs font-semibold',
                'transition-all duration-200',
                selectedTheme === 'motifs'
                  ? 'border-chess-accent/30 bg-chess-accent/10 text-chess-accent-bright'
                  : 'border-chess-border bg-chess-surface-elevated text-chess-muted hover:border-chess-accent/20 hover:text-chess-text',
              ].join(' ')}
            >
              <Zap className="h-3.5 w-3.5 text-sky-400" />
              Мотивы
            </button>

            <button
              type="button"
              onClick={() =>
                selectTheme('endgame')
              }
              className={[
                'inline-flex shrink-0 items-center gap-1.5 rounded-xl',
                'border px-3 py-2 text-xs font-semibold',
                'transition-all duration-200',
                selectedTheme === 'endgame'
                  ? 'border-chess-accent/30 bg-chess-accent/10 text-chess-accent-bright'
                  : 'border-chess-border bg-chess-surface-elevated text-chess-muted hover:border-chess-accent/20 hover:text-chess-text',
              ].join(' ')}
            >
              <Sparkles className="h-3.5 w-3.5 text-chess-success" />
              Эндшпиль
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Gauge className="h-4 w-4 text-chess-muted" />

            <select
              value={selectedDifficulty}
              onChange={(event) =>
                selectDifficulty(
                  event.target
                    .value as DifficultyLevel
                )
              }
              className={[
                'rounded-xl border border-chess-border-strong',
                'bg-chess-surface-elevated px-3 py-2',
                'text-xs font-semibold text-chess-text',
                'outline-none transition',
                'focus:border-chess-accent/50',
              ].join(' ')}
            >
              {DIFFICULTY_CONFIGS.map(
                (difficulty) => (
                  <option
                    key={difficulty.id}
                    value={difficulty.id}
                    className="bg-[#0f1712] text-white"
                  >
                    {difficulty.label}
                  </option>
                )
              )}
            </select>
          </div>
        </div>
      </Panel>

      {/* Main training area */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
        {/* Board */}
        <Card className="overflow-hidden p-3 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-chess-subtle">
                Current position
              </p>

              <p className="mt-1 text-sm font-medium text-chess-muted">
                Найдите лучший ход
              </p>
            </div>

            <Badge variant="default">
              {currentPuzzle.rating} ELO
            </Badge>
          </div>

          <div className="flex flex-col items-center">
            <div
              className={[
                'w-full max-w-[720px]',
                isShaking
                  ? 'animate-shake'
                  : '',
              ].join(' ')}
            >
              <ChessBoardWrapper
                position={currentFen}
                orientation={orientation}
                onMove={handlePlayerMove}
                customSquareStyles={
                  customSquareStyles
                }
                isDraggable={
                  status === 'playing'
                }
              />
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-chess-muted">
              {status ===
              'opponent_thinking' ? (
                <span className="flex items-center gap-2 text-chess-accent">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Соперник отвечает...
                </span>
              ) : (
                <>
                  <span
                    className={[
                      'h-3 w-3 rounded-full border',
                      'border-chess-border-strong',
                      activeGame.turn() ===
                      'w'
                        ? 'bg-white'
                        : 'bg-[#111714]',
                    ].join(' ')}
                  />

                  Ход стороны:{' '}

                  <span className="font-semibold text-chess-text">
                    {activeGame.turn() ===
                    'w'
                      ? 'Белые'
                      : 'Чёрные'}
                  </span>
                </>
              )}
            </div>
          </div>
        </Card>

        {/* Sidebar */}
        <div className="flex flex-col gap-5">
          {/* Progress */}
          <Panel elevated className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-chess-subtle">
                  Ваш прогресс
                </p>

                <div className="mt-3 flex items-center gap-2">
                  <Award className="h-5 w-5 text-chess-accent" />

                  <span
                    className={`text-sm font-semibold ${currentRank.colorClass}`}
                  >
                    {currentRank.title}
                  </span>
                </div>
              </div>

              <Badge variant="accent">
                Rank
              </Badge>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-chess-border bg-chess-surface/70 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-chess-subtle">
                  ELO рейтинг
                </p>

                <p className="mt-1 text-3xl font-semibold tracking-tight text-chess-text">
                  {profile.elo}
                </p>

                {lastEloDelta !==
                  null && (
                  <p
                    className={[
                      'mt-1 text-xs font-semibold',
                      lastEloDelta >= 0
                        ? 'text-chess-success'
                        : 'text-chess-danger',
                    ].join(' ')}
                  >
                    {lastEloDelta >= 0
                      ? `+${lastEloDelta}`
                      : lastEloDelta}{' '}
                    после задачи
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-chess-border bg-chess-surface/70 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-chess-subtle">
                  Серия
                </p>

                <div className="mt-1 flex items-center gap-2">
                  <Flame className="h-5 w-5 text-chess-warning" />

                  <span className="text-3xl font-semibold tracking-tight text-chess-text">
                    {profile.currentStreak}
                  </span>
                </div>

                {comboMultiplier && (
                  <Badge
                    variant="warning"
                    className="mt-2"
                  >
                    {comboMultiplier} combo
                  </Badge>
                )}
              </div>
            </div>
          </Panel>

          {/* Puzzle */}
          <Card className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-chess-accent">
                  Задача {puzzleIndex + 1}{' '}
                  из {filteredPuzzles.length}
                </p>

                <h2 className="mt-2 text-xl font-semibold tracking-tight text-chess-text">
                  {currentPuzzle.description}
                </h2>
              </div>

              <Badge variant="default">
                ~{currentPuzzle.rating}
              </Badge>
            </div>

            {/* Correct move */}
            {status === 'playing' &&
              moveStep > 0 && (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-sky-400/20 bg-sky-400/10 p-3.5 text-sm text-sky-300">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />

                  <span className="leading-5">
                    Верно! Соперник ответил.
                    Найдите следующий
                    победный ход.
                  </span>
                </div>
              )}

            {/* Solved */}
            {status === 'solved' && (
              <div className="mt-5 rounded-xl border border-chess-success/25 bg-chess-success/10 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-chess-success" />

                    <span className="font-semibold text-chess-success">
                      Задача решена!
                    </span>
                  </div>

                  {lastEloDelta !==
                    null && (
                    <Badge variant="success">
                      {lastEloDelta >=
                      0
                        ? `+${lastEloDelta}`
                        : lastEloDelta}{' '}
                      ELO
                    </Badge>
                  )}
                </div>

                {currentPuzzle.explanation && (
                  <div className="mt-3 border-t border-chess-success/15 pt-3">
                    <p className="text-xs leading-5 text-chess-muted">
                      <span className="font-semibold text-chess-text">
                        Разбор:
                      </span>{' '}
                      {
                        currentPuzzle.explanation
                      }
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Wrong */}
            {status === 'wrong' && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-chess-danger/25 bg-chess-danger/10 p-3.5 text-sm text-chess-danger">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />

                <span className="leading-5">
                  Неверный ход. Попробуйте
                  другой вариант.
                </span>
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 flex gap-2">
              <Button
                variant="secondary"
                onClick={
                  handleHintClick
                }
                disabled={
                  status === 'solved' ||
                  usedHint ||
                  status ===
                    'opponent_thinking'
                }
                className="flex-1"
              >
                <Lightbulb className="h-4 w-4 text-chess-warning" />

                {usedHint
                  ? 'Подсказка активна'
                  : 'Подсказка'}
              </Button>

              {status === 'solved' ? (
                <Button
                  onClick={
                    handleNextPuzzle
                  }
                  className="flex-1"
                >
                  Следующая
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  onClick={
                    resetPuzzle
                  }
                  className="px-3"
                  title="Сбросить позицию"
                  aria-label="Сбросить позицию"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* Hint warning */}
            {usedHint &&
              status !== 'solved' && (
                <p className="mt-3 text-center text-[11px] text-chess-warning">
                  Подсказка снижает награду
                  за задачу.
                </p>
              )}
          </Card>

          {/* Training hint */}
          <Panel className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-chess-accent/10">
                <Zap className="h-4 w-4 text-chess-accent" />
              </div>

              <div>
                <p className="text-xs font-semibold text-chess-text">
                  Совет
                </p>

                <p className="mt-1 text-xs leading-5 text-chess-muted">
                  Сначала проверьте шахи,
                  взятия и прямые угрозы.
                  Только потом ищите
                  тихие тактические идеи.
                </p>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
};