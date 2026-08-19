import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from 'react';

import {
  Chess,
  validateFen,
  type Square,
  type PieceSymbol,
  type Color,
} from 'chess.js';

import { ChessBoardWrapper } from '../board/ChessBoardWrapper';
import { useTheme } from '../../hooks/useTheme';
import { getPieceImageUrl } from '../../types/theme.types';

import {
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  ChevronsLeft,
  ChevronsRight,
  RefreshCw,
  Copy,
  Check,
  Edit3,
  Play,
  Trash2,
  Layers,
  FileText,
  Cpu,
  Loader2,
  Navigation,
} from 'lucide-react';

const START_FEN =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const STOCKFISH_DEPTH = 22;

const ANALYSIS_API_URL =
  import.meta.env.VITE_ANALYSIS_API_URL ||
  'http://localhost:8000/api/analyze';

const PALETTE_PIECES: Array<{
  type: PieceSymbol;
  color: Color;
}> = [
  { type: 'k', color: 'w' },
  { type: 'q', color: 'w' },
  { type: 'r', color: 'w' },
  { type: 'b', color: 'w' },
  { type: 'n', color: 'w' },
  { type: 'p', color: 'w' },

  { type: 'k', color: 'b' },
  { type: 'q', color: 'b' },
  { type: 'r', color: 'b' },
  { type: 'b', color: 'b' },
  { type: 'n', color: 'b' },
  { type: 'p', color: 'b' },
];

type EngineSource = 'stockfish';

type EngineEval = {
  score: number;
  mate: number | null;
  bestMove: string | null;
  depth: number | null;
  source: EngineSource;
};

type PositionValidation = {
  isValid: boolean;
  game: Chess | null;
  error?: string;
};

/**
 * Проверка FEN.
 */
const validatePosition = (
  fen: string
): PositionValidation => {
  const normalizedFen =
    fen.trim();

  if (!normalizedFen) {
    return {
      isValid: false,
      game: null,
      error: 'FEN пустой',
    };
  }

  const fenValidation =
    validateFen(normalizedFen);

  if (!fenValidation.ok) {
    return {
      isValid: false,
      game: null,
      error:
        fenValidation.error ||
        'Некорректный FEN',
    };
  }

  try {
    const game =
      new Chess(normalizedFen);

    const boardPieces = game
      .board()
      .flat()
      .filter(Boolean);

    const whiteKings =
      boardPieces.filter(
        (piece) =>
          piece?.type === 'k' &&
          piece?.color === 'w'
      ).length;

    const blackKings =
      boardPieces.filter(
        (piece) =>
          piece?.type === 'k' &&
          piece?.color === 'b'
      ).length;

    if (
      whiteKings !== 1 ||
      blackKings !== 1
    ) {
      return {
        isValid: false,
        game: null,
        error:
          'Для анализа нужны ровно один белый и один чёрный король.',
      };
    }

    return {
      isValid: true,
      game,
    };
  } catch (error) {
    return {
      isValid: false,
      game: null,
      error:
        error instanceof Error
          ? error.message
          : 'Не удалось загрузить позицию',
    };
  }
};

/**
 * UCI -> SAN.
 *
 * e2e4  -> e4
 * g1f3  -> Nf3
 * e7e8q -> e8=Q
 */
const uciToSan = (
  game: Chess,
  uci: string | null
): string | null => {
  if (
    !uci ||
    uci.length < 4 ||
    uci === '(none)'
  ) {
    return null;
  }

  try {
    const move = game.move({
      from: uci.slice(0, 2) as Square,
      to: uci.slice(2, 4) as Square,
      promotion:
        uci.length >= 5
          ? (uci[4] as
              | 'q'
              | 'r'
              | 'b'
              | 'n')
          : undefined,
    });

    return move?.san ?? uci;
  } catch {
    return uci;
  }
};

/**
 * PGN.
 *
 * Если партия начинается из нестандартного FEN,
 * сохраняем SetUp/FEN.
 */
const buildPgn = (
  history: string[],
  moveNotations: string[]
): string => {
  try {
    const initialFen =
      history[0] || START_FEN;

    const game =
      new Chess(initialFen);

    if (
      initialFen !== START_FEN
    ) {
      game.setHeader(
        'SetUp',
        '1'
      );

      game.setHeader(
        'FEN',
        initialFen
      );
    }

    for (
      const san of moveNotations
    ) {
      try {
        game.move(san);
      } catch {
        break;
      }
    }

    return game.pgn();
  } catch {
    return moveNotations.join(
      ' '
    );
  }
};

export const AnalysisBoard: React.FC =
  () => {
    const { pieceSet } =
      useTheme();

    const [history, setHistory] =
      useState<string[]>([
        START_FEN,
      ]);

    const [
      moveNotations,
      setMoveNotations,
    ] = useState<string[]>([]);

    const [
      currentStep,
      setCurrentStep,
    ] = useState(0);

    const [
      orientation,
      setOrientation,
    ] = useState<
      'white' | 'black'
    >('white');

    const [
      isEngineActive,
      setIsEngineActive,
    ] = useState(true);

    const [
      isEditorMode,
      setIsEditorMode,
    ] = useState(false);

    const [
      selectedPalettePiece,
      setSelectedPalettePiece,
    ] = useState<
      | {
          type: PieceSymbol;
          color: Color;
        }
      | 'trash'
    >({
      type: 'p',
      color: 'w',
    });

    const [
      editorTurn,
      setEditorTurn,
    ] = useState<Color>('w');

    const [
      fenInput,
      setFenInput,
    ] = useState('');

    const [
      copiedType,
      setCopiedType,
    ] = useState<
      'fen' | 'pgn' | null
    >(null);

    const [
      engineEval,
      setEngineEval,
    ] = useState<EngineEval>({
      score: 0,
      mate: null,
      bestMove: null,
      depth: null,
      source: 'stockfish',
    });

    /**
     * Последний полностью завершённый анализ.
     */
    const [
      evaluatedFen,
      setEvaluatedFen,
    ] = useState<string | null>(
      null
    );

    const currentFen =
      history[currentStep] ||
      START_FEN;

    /**
     * Refs.
     */

    const currentStepRef =
      useRef(currentStep);

    const historyRef =
      useRef(history);

    const analysisRequestIdRef =
      useRef(0);

    /**
     * Refs обновляются только в effects.
     *
     * Никаких ref.current = ... во время render.
     */
    useEffect(() => {
      currentStepRef.current =
        currentStep;
    }, [currentStep]);

    useEffect(() => {
      historyRef.current =
        history;
    }, [history]);

    /**
     * Валидация текущей позиции.
     */
    const currentPositionValidation =
      useMemo(
        () =>
          validatePosition(
            currentFen
          ),
        [currentFen]
      );

    const isAnalyzablePosition =
      currentPositionValidation.isValid &&
      currentPositionValidation.game !==
        null;

    /**
     * Индикатор загрузки.
     */
    const isEngineLoading =
      isEngineActive &&
      !isEditorMode &&
      isAnalyzablePosition &&
      evaluatedFen !== currentFen;

    useEffect(() => {
  if (
    !isEngineActive ||
    isEditorMode ||
    !isAnalyzablePosition
  ) {
    return;
  }

  if (
    evaluatedFen === currentFen
  ) {
    return;
  }

  const requestId =
    ++analysisRequestIdRef.current;

  const controller =
    new AbortController();

  const analyze = async () => {
    try {
      setEngineEval({
        score: 0,
        mate: null,
        bestMove: null,
        depth: null,
        source: 'stockfish',
      });

      const response =
        await fetch(
          ANALYSIS_API_URL,
          {
            method: 'POST',
            headers: {
              'Content-Type':
                'application/json',
              Accept:
                'application/json',
            },
            body: JSON.stringify({
              fen: currentFen,
              depth:
                STOCKFISH_DEPTH,
            }),
            signal:
              controller.signal,
          }
        );

      if (
        requestId !==
        analysisRequestIdRef.current
      ) {
        return;
      }

      if (!response.ok) {
        const errorText =
          await response.text();

        throw new Error(
          `Analysis API HTTP ${response.status}: ${errorText}`
        );
      }

      const data: {
        score: number | null;
        mate: number | null;
        bestMove: string | null;
        depth: number | null;
      } =
        await response.json();

      if (
        requestId !==
        analysisRequestIdRef.current
      ) {
        return;
      }

      /*
       * Преобразуем UCI bestMove:
       * e7e5 -> e5
       * g1f3 -> Nf3
       */
      const bestMoveSan =
        data.bestMove
          ? uciToSan(
              currentPositionValidation.game!,
              data.bestMove
            )
          : null;

      setEngineEval({
        score:
          typeof data.score ===
          'number'
            ? data.score
            : 0,

        mate:
          typeof data.mate ===
          'number'
            ? data.mate
            : null,

        bestMove:
          bestMoveSan,

        depth:
          typeof data.depth ===
          'number'
            ? data.depth
            : null,

        source:
          'stockfish',
      });

      setEvaluatedFen(
        currentFen
      );
    } catch (error) {
      if (
        error instanceof
          DOMException &&
        error.name ===
          'AbortError'
      ) {
        return;
      }

      if (
        error instanceof Error &&
        error.name ===
          'AbortError'
      ) {
        return;
      }

      if (
        requestId !==
        analysisRequestIdRef.current
      ) {
        return;
      }

      console.error(
        'Stockfish analysis error:',
        error
      );

      setEngineEval({
        score: 0,
        mate: null,
        bestMove: null,
        depth: null,
        source: 'stockfish',
      });
    }
  };

  void analyze();

  return () => {
    controller.abort();
  };
}, [
  currentFen,
  evaluatedFen,
  isAnalyzablePosition,
  isEditorMode,
  isEngineActive,
  currentPositionValidation.game,
]);

    /**
     * Переключение движка.
     */
    const toggleEngine =
  useCallback(() => {
    setIsEngineActive(
      (previous) => !previous
    );

    setEvaluatedFen(null);
  }, []);

    /**
     * Переключение редактора.
     */
    const toggleEditorMode =
      useCallback(() => {
        const nextMode =
          !isEditorMode;

        /** 
*/

        if (nextMode) {
          try {
            const game =
              new Chess(
                currentFen
              );

            setEditorTurn(
              game.turn()
            );
          } catch {
            const parts =
              currentFen.split(
                /\s+/
              );

            setEditorTurn(
              parts[1] === 'b'
                ? 'b'
                : 'w'
            );
          }
        }

        setIsEditorMode(
          nextMode
        );

        setEvaluatedFen(
          null
        );
      }, [
        currentFen,
        isEditorMode,
      ]);

    /**
     * Смена стороны хода в редакторе.
     */
    const handleTurnToggle =
      useCallback(
        (newTurn: Color) => {
          /** 
*/

          setEditorTurn(
            newTurn
          );

          try {
            const game =
              new Chess(
                currentFen
              );

            const parts =
              game
                .fen()
                .split(
                  /\s+/
                );

            parts[1] =
              newTurn;

            parts[3] = '-';

            setHistory([
              parts.join(' '),
            ]);

            setMoveNotations(
              []
            );

            setCurrentStep(
              0
            );

            setEvaluatedFen(
              null
            );
          } catch {
            const parts =
              currentFen.split(
                /\s+/
              );

            while (
              parts.length <
              6
            ) {
              parts.push(
                '-'
              );
            }

            parts[1] =
              newTurn;

            parts[3] = '-';

            setHistory([
              parts.join(' '),
            ]);

            setMoveNotations(
              []
            );

            setCurrentStep(
              0
            );

            setEvaluatedFen(
              null
            );
          }
        },
        [
          currentFen,
        ]
      );

    /**
     * Редактор позиции.
     */
    const handleEditorSquareClick =
      useCallback(
        (
          targetSquare: Square
        ) => {
          try {
            let tempGame: Chess;

            try {
              tempGame =
                new Chess(
                  currentFen
                );
            } catch {
              tempGame =
                new Chess();

              tempGame.clear();
            }

            if (
              selectedPalettePiece !==
              'trash'
            ) {
              /*
               * При установке короля
               * сначала удаляем старого.
               */
              if (
                selectedPalettePiece.type ===
                'k'
              ) {
                const files = [
                  'a',
                  'b',
                  'c',
                  'd',
                  'e',
                  'f',
                  'g',
                  'h',
                ];

                const board =
                  tempGame.board();

                for (
                  let row = 0;
                  row < 8;
                  row++
                ) {
                  for (
                    let col = 0;
                    col < 8;
                    col++
                  ) {
                    const piece =
                      board[row][
                        col
                      ];

                    if (
                      piece?.type ===
                        'k' &&
                      piece?.color ===
                        selectedPalettePiece.color
                    ) {
                      tempGame.remove(
                        `${files[col]}${
                          8 - row
                        }` as Square
                      );
                    }
                  }
                }
              }

              const placed =
                tempGame.put(
                  {
                    type:
                      selectedPalettePiece.type,
                    color:
                      selectedPalettePiece.color,
                  },
                  targetSquare
                );

              if (!placed) {
                return;
              }
            } else {
              tempGame.remove(
                targetSquare
              );
            }

            const parts =
              tempGame
                .fen()
                .split(
                  /\s+/
                );

            parts[1] =
              editorTurn;

            parts[2] = '-';
            parts[3] = '-';
            parts[4] = '0';
            parts[5] = '1';

            const finalFen =
              parts.join(' ');

            /** 
*/

            setHistory([
              finalFen,
            ]);

            setMoveNotations(
              []
            );

            setCurrentStep(
              0
            );

            setEvaluatedFen(
              null
            );
          } catch (error) {
            console.warn(
              'Invalid piece placement',
              error
            );
          }
        },
        [
          currentFen,
          editorTurn,
          selectedPalettePiece,
        ]
      );

    /**
     * Ход на доске.
     */
    const handleMove =
      useCallback(
        (
          source: string,
          target: string,
          promotion:
            | 'q'
            | 'r'
            | 'b'
            | 'n' = 'q'
        ): boolean => {
          if (isEditorMode) {
            return false;
          }

          const step =
            currentStepRef.current;

          const fen =
            historyRef.current[
              step
            ] || START_FEN;

          try {
            const tempGame =
              new Chess(fen);

            const moveResult =
              tempGame.move({
                from:
                  source as Square,
                to:
                  target as Square,
                promotion,
              });

            if (!moveResult) {
              return false;
            }

            const newFen =
              tempGame.fen();

            const nextStep =
              step + 1;

            /** 
*/

            setMoveNotations(
              (previous) => [
                ...previous.slice(
                  0,
                  step
                ),
                moveResult.san,
              ]
            );

            setHistory(
              (previous) => [
                ...previous.slice(
                  0,
                  nextStep
                ),
                newFen,
              ]
            );

            setCurrentStep(
              nextStep
            );

setEngineEval({
  score: 0,
  mate: null,
  bestMove: null,
  depth: null,
  source: 'stockfish',
});

setEvaluatedFen(null);

            return true;
          } catch {
            return false;
          }
        },
        [
          isEditorMode,
        ]
      );

    /**
     * Навигация.
     */
    const goToStart =
      useCallback(() => {
        /** 
*/

        setCurrentStep(
          0
        );

        setEvaluatedFen(
          null
        );
      }, []);

    const goToEnd =
      useCallback(() => {
        /** 
*/

        setCurrentStep(
          history.length - 1
        );

        setEvaluatedFen(
          null
        );
      }, [
        history.length,
      ]);

    const goPrev =
      useCallback(() => {
        /** 
*/

        setCurrentStep(
          (previous) =>
            Math.max(
              0,
              previous - 1
            )
        );

        setEvaluatedFen(
          null
        );
      }, []);

    const goNext =
      useCallback(() => {
        /** 
*/

        setCurrentStep(
          (previous) =>
            Math.min(
              history.length - 1,
              previous + 1
            )
        );

        setEvaluatedFen(
          null
        );
      }, [
        history.length,
      ]);

    /**
     * Сброс.
     */
    const resetToStart =
      useCallback(() => {

        setHistory([
          START_FEN,
        ]);

        setMoveNotations(
          []
        );

        setCurrentStep(
          0
        );

        setIsEditorMode(
          false
        );

        setEditorTurn(
          'w'
        );

        setEngineEval({
          score: 0,
          mate: null,
          bestMove: null,
          depth: null,
          source:
            'stockfish',
        });

        setEvaluatedFen(
          null
        );
      }, []);

    /**
     * Очистить доску.
     */
    const clearBoard =
      useCallback(() => {
        const emptyFen =
          '8/8/8/8/8/8/8/8 w - - 0 1';

        setHistory([
          emptyFen,
        ]);

        setMoveNotations(
          []
        );

        setCurrentStep(
          0
        );

        setIsEditorMode(
          true
        );

        setEditorTurn(
          'w'
        );

        setEngineEval({
          score: 0,
          mate: null,
          bestMove: null,
          depth: null,
          source:
            'stockfish',
        });

        setEvaluatedFen(
          null
        );
      }, []);

    /**
     * Импорт FEN.
     */
    const handleLoadFen =
      useCallback(() => {
        const rawFen =
          fenInput.trim();

        if (!rawFen) {
          return;
        }

        const validation =
          validatePosition(
            rawFen
          );

        if (
          !validation.isValid ||
          !validation.game
        ) {
          alert(
            validation.error ||
              'Ошибка: некорректная FEN-позиция.'
          );

          return;
        }

        const normalizedFen =
          validation.game.fen();

        setHistory([
          normalizedFen,
        ]);

        setMoveNotations(
          []
        );

        setCurrentStep(
          0
        );

        setFenInput(
          ''
        );

        setIsEditorMode(
          false
        );

        setEditorTurn(
          validation.game.turn()
        );

        setEngineEval({
  score: 0,
  mate: null,
  bestMove: null,
  depth: null,
  source: 'stockfish',
});

setEvaluatedFen(null);

      }, [
        fenInput,
      ]);

    /**
     * Clipboard.
     */
    const copyToClipboard =
      useCallback(
        async (
          text: string,
          type: 'fen' | 'pgn'
        ) => {
          try {
            await navigator.clipboard.writeText(
              text
            );

            setCopiedType(
              type
            );

            window.setTimeout(
              () => {
                setCopiedType(
                  null
                );
              },
              2000
            );
          } catch {
            alert(
              'Не удалось скопировать текст.'
            );
          }
        },
        []
      );

    const fullPgn =
      useMemo(
        () =>
          buildPgn(
            history,
            moveNotations
          ),
        [
          history,
          moveNotations,
        ]
      );

    /**
     * Номер хода.
     */
    const moveNumber =
      useMemo(() => {
        const parts =
          currentFen.split(
            /\s+/
          );

        const parsed =
          Number.parseInt(
            parts[5] ?? '1',
            10
          );

        return Number.isFinite(
          parsed
        )
          ? parsed
          : 1;
      }, [currentFen]);

    /**
     * Eval bar.
     */
    const whiteEvalPercent =
      useMemo(() => {
        if (
          engineEval.mate !==
          null
        ) {
          return engineEval.mate >
            0
            ? 100
            : 0;
        }

        const clamped =
          Math.max(
            -10,
            Math.min(
              10,
              engineEval.score
            )
          );

        return (
          50 +
          (clamped / 10) *
            45
        );
      }, [engineEval]);

    /**
     * Текст оценки.
     */
    const displayEvalText =
      useMemo(() => {
        if (
          isEngineLoading
        ) {
          return engineEval.depth !==
            null
            ? `${engineEval.depth}`
            : '...';
        }

        if (
          engineEval.mate !==
          null
        ) {
          return engineEval.mate >
            0
            ? `+M${engineEval.mate}`
            : `-M${Math.abs(
                engineEval.mate
              )}`;
        }

        if (
          Math.abs(
            engineEval.score
          ) < 0.05
        ) {
          return '0.0';
        }

        return engineEval.score >
          0
          ? `+${engineEval.score.toFixed(
              1
            )}`
          : engineEval.score.toFixed(
              1
            );
      }, [
        engineEval,
        isEngineLoading,
      ]);

    return (
      <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Шапка */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-gradient-to-tr from-teal-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-teal-500/20 flex-shrink-0">
              <Layers className="w-6 h-6 text-white" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  Аналитическая доска
                </h2>

                <span className="text-[10px] bg-teal-500/10 border border-teal-500/30 text-teal-400 font-bold px-2 py-0.5 rounded-md">
                  Stockfish 18
                </span>
              </div>

              <p className="text-xs text-slate-400 mt-0.5">
  {isEngineLoading
    ? `Анализ позиции${
        engineEval.depth
          ? ` · depth ${engineEval.depth}`
          : ''
      }`
    : `Stockfish 18${
        engineEval.depth
          ? ` · depth ${engineEval.depth}`
          : ''
      }`}
</p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={
                toggleEngine
              }
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                isEngineActive
                  ? 'bg-teal-500/15 border-teal-500/40 text-teal-400 shadow-sm'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
              title="Включить/выключить анализ позиции"
            >
              {isEngineLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Cpu className="w-3.5 h-3.5" />
              )}

              <span>
                Движок:{' '}
                {isEngineActive
                  ? 'ВКЛ'
                  : 'ВЫКЛ'}
              </span>
            </button>

            <button
              onClick={
                toggleEditorMode
              }
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 border ${
                isEditorMode
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
            >
              {isEditorMode ? (
                <Play className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Edit3 className="w-3.5 h-3.5" />
              )}

              <span>
                {isEditorMode
                  ? 'Играть'
                  : 'Редактор'}
              </span>
            </button>

            <button
              onClick={() =>
                setOrientation(
                  (previous) =>
                    previous ===
                    'white'
                      ? 'black'
                      : 'white'
                )
              }
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-xl transition"
              title="Перевернуть доску"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Левая колонка */}
          <div className="lg:col-span-7 flex flex-col items-center gap-4">
            <div className="flex items-stretch gap-3 w-full max-w-[530px]">
              {isEngineActive &&
                !isEditorMode && (
                  <div className="w-7 sm:w-8 bg-slate-900 border-2 border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between relative shadow-lg flex-shrink-0 select-none">
                    <div
                      style={{
                        height: `${
                          100 -
                          whiteEvalPercent
                        }%`,
                      }}
                      className="bg-slate-900 transition-all duration-300 w-full"
                    />

                    <div
                      style={{
                        height: `${whiteEvalPercent}%`,
                      }}
                      className="bg-slate-100 transition-all duration-300 w-full"
                    />

                    <div
                      className={`absolute left-0 right-0 py-0.5 text-center text-[10px] font-black font-mono transition-all duration-300 ${
                        whiteEvalPercent >=
                        50
                          ? 'bottom-1 text-slate-900'
                          : 'top-1 text-white'
                      }`}
                    >
                      {displayEvalText}
                    </div>
                  </div>
                )}

              <div className="flex-1 min-w-0">
                <ChessBoardWrapper
                  position={
                    currentFen
                  }
                  orientation={
                    orientation
                  }
                  onMove={
                    isEditorMode
                      ? undefined
                      : handleMove
                  }
                  onSquareClick={
                    isEditorMode
                      ? handleEditorSquareClick
                      : undefined
                  }
                  isDraggable={
                    !isEditorMode
                  }
                />
              </div>
            </div>

            {/* Лучший ход */}
            {isEngineActive &&
              !isEditorMode &&
              engineEval.bestMove && (
                <div className="w-full max-w-[530px] bg-slate-900/80 border border-slate-800 rounded-2xl px-4 py-2.5 flex items-center justify-between text-xs shadow-md">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Navigation className="w-3.5 h-3.5 text-teal-400" />

                    <span>
                      Лучший ход:
                    </span>

                    <span className="font-mono font-bold text-white bg-slate-800 px-2 py-0.5 rounded">
                      {
                        engineEval.bestMove
                      }
                    </span>
                  </div>

                  <span className="text-[10px] text-slate-500 font-mono">
  {engineEval.depth
    ? `Stockfish 18 · depth ${engineEval.depth}`
    : 'Stockfish 18'}
</span>
                </div>
              )}

            {/* Редактор */}
            {isEditorMode && (
              <div className="w-full max-w-[530px] bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-4 shadow-xl animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div>
                    <h4 className="font-black text-sm text-white">
                      Режим расстановки фигур
                    </h4>

                    <p className="text-xs text-slate-400">
                      Кликните по фигуре,
                      затем по клетке доски
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                    <span className="text-[11px] text-slate-400 px-1 font-semibold">
                      Ход:
                    </span>

                    <button
                      onClick={() =>
                        handleTurnToggle(
                          'w'
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg font-bold transition ${
                        editorTurn ===
                        'w'
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Белые
                    </button>

                    <button
                      onClick={() =>
                        handleTurnToggle(
                          'b'
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg font-bold transition ${
                        editorTurn ===
                        'b'
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Чёрные
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5 bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
                  {PALETTE_PIECES.map(
                    (
                      piece,
                      index
                    ) => {
                      const isSelected =
                        selectedPalettePiece !==
                          'trash' &&
                        selectedPalettePiece.type ===
                          piece.type &&
                        selectedPalettePiece.color ===
                          piece.color;

                      return (
                        <button
                          key={`${piece.color}${piece.type}-${index}`}
                          onClick={() =>
                            setSelectedPalettePiece(
                              piece
                            )
                          }
                          className={`aspect-square rounded-xl p-1.5 flex items-center justify-center transition border ${
                            isSelected
                              ? 'bg-indigo-600/30 border-indigo-500 ring-2 ring-indigo-500/50 shadow-md'
                              : 'bg-slate-900/80 border-slate-800 hover:bg-slate-800'
                          }`}
                        >
                          <img
                            src={getPieceImageUrl(
                              `${piece.color}${piece.type}`,
                              pieceSet.id
                            )}
                            alt={`${piece.color}${piece.type}`}
                            className="w-full h-full object-contain pointer-events-none"
                          />
                        </button>
                      );
                    }
                  )}

                  <button
                    onClick={() =>
                      setSelectedPalettePiece(
                        'trash'
                      )
                    }
                    className={`aspect-square rounded-xl flex items-center justify-center transition border ${
                      selectedPalettePiece ===
                      'trash'
                        ? 'bg-rose-500/30 border-rose-500 ring-2 ring-rose-500/50 text-rose-400 shadow-md'
                        : 'bg-slate-900/80 border-slate-800 hover:bg-slate-800 text-slate-400'
                    }`}
                    title="Удалить фигуру с клетки"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={
                      resetToStart
                    }
                    className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
                  >
                    Начальная позиция
                  </button>

                  <button
                    onClick={
                      clearBoard
                    }
                    className="flex-1 py-2 bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-500/30 rounded-xl text-xs font-semibold transition"
                  >
                    Очистить всё
                  </button>
                </div>
              </div>
            )}

            {/* Навигация */}
            {!isEditorMode && (
              <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl shadow-md">
                <button
                  onClick={
                    goToStart
                  }
                  disabled={
                    currentStep ===
                    0
                  }
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 hover:text-white rounded-xl transition"
                  title="В начало"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>

                <button
                  onClick={
                    goPrev
                  }
                  disabled={
                    currentStep ===
                    0
                  }
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 hover:text-white rounded-xl transition"
                  title="Назад"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <button
                  onClick={
                    goNext
                  }
                  disabled={
                    currentStep >=
                    history.length -
                      1
                  }
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 hover:text-white rounded-xl transition"
                  title="Вперёд"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={
                    goToEnd
                  }
                  disabled={
                    currentStep >=
                    history.length -
                      1
                  }
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 hover:text-white rounded-xl transition"
                  title="В конец"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>

                <div className="h-5 w-px bg-slate-800 mx-1" />

                <button
                  onClick={
                    resetToStart
                  }
                  className="p-2.5 bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-xl transition"
                  title="Сброс позиции"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Правая колонка */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* История */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-teal-400" />
                  История ходов
                </span>

                <span className="text-xs text-slate-500 font-mono">
                  Ход #{moveNumber}
                </span>
              </div>

              <div className="max-h-[220px] overflow-y-auto pr-1 space-y-1 text-xs">
                {moveNotations.length ===
                0 ? (
                  <div className="py-8 text-center text-slate-500 font-medium">
                    Сделайте ход на доске для записи партии
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5">
                    {Array.from({
                      length:
                        Math.ceil(
                          moveNotations.length /
                            2
                        ),
                    }).map(
                      (
                        _,
                        moveIdx
                      ) => {
                        const whiteIdx =
                          moveIdx * 2;

                        const blackIdx =
                          moveIdx * 2 +
                          1;

                        const isWhiteActive =
                          currentStep ===
                          whiteIdx +
                            1;

                        const isBlackActive =
                          currentStep ===
                          blackIdx +
                            1;

                        return (
                          <React.Fragment
                            key={
                              moveIdx
                            }
                          >
                            <div className="col-span-2 flex items-center gap-1 bg-slate-950/40 p-1 rounded-xl border border-slate-800/60">
                              <span className="w-7 text-slate-500 font-mono text-[11px] px-1 font-bold">
                                {moveIdx +
                                  1}
                                .
                              </span>

                              <button
                                onClick={() =>
                                  setCurrentStep(
                                    whiteIdx +
                                      1
                                  )
                                }
                                className={`flex-1 py-1 px-2 rounded-lg font-mono text-left transition font-semibold ${
                                  isWhiteActive
                                    ? 'bg-teal-600 text-white'
                                    : 'text-slate-300 hover:bg-slate-800'
                                }`}
                              >
                                {
                                  moveNotations[
                                    whiteIdx
                                  ]
                                }
                              </button>

                              {moveNotations[
                                blackIdx
                              ] && (
                                <button
                                  onClick={() =>
                                    setCurrentStep(
                                      blackIdx +
                                        1
                                    )
                                  }
                                  className={`flex-1 py-1 px-2 rounded-lg font-mono text-left transition font-semibold ${
                                    isBlackActive
                                      ? 'bg-teal-600 text-white'
                                      : 'text-slate-300 hover:bg-slate-800'
                                  }`}
                                >
                                  {
                                    moveNotations[
                                      blackIdx
                                    ]
                                  }
                                </button>
                              )}
                            </div>
                          </React.Fragment>
                        );
                      }
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* FEN / PGN */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Импорт / Экспорт
              </h3>

              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 font-medium">
                  Текущий FEN:
                </span>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={currentFen}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 select-all focus:outline-none"
                  />

                  <button
                    onClick={() =>
                      void copyToClipboard(
                        currentFen,
                        'fen'
                      )
                    }
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition flex-shrink-0"
                    title="Скопировать FEN"
                  >
                    {copiedType ===
                    'fen' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 font-medium">
                  Загрузить свой FEN:
                </span>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Вставьте FEN код позиции..."
                    value={fenInput}
                    onChange={(
                      event
                    ) =>
                      setFenInput(
                        event.target.value
                      )
                    }
                    onKeyDown={(
                      event
                    ) => {
                      if (
                        event.key ===
                        'Enter'
                      ) {
                        handleLoadFen();
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:outline-none focus:border-teal-500 transition"
                  />

                  <button
                    onClick={
                      handleLoadFen
                    }
                    className="px-3.5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition flex-shrink-0"
                  >
                    Загрузить
                  </button>
                </div>
              </div>

              {moveNotations.length >
                0 && (
                <div className="pt-2 border-t border-slate-800/80">
                  <button
                    onClick={() =>
                      void copyToClipboard(
                        fullPgn,
                        'pgn'
                      )
                    }
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-bold border border-slate-700 transition flex items-center justify-center gap-2"
                  >
                    {copiedType ===
                    'pgn' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}

                    <span>
                      Скопировать PGN партии
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };
