import React, { useState, useRef } from 'react';
import { Chess, type Square } from 'chess.js';
import { useTheme } from '../../hooks/useTheme';
import { PromotionModal } from './PromotionModal';

interface ChessBoardWrapperProps {
  position: string;
  orientation?: 'white' | 'black';
  onMove?: (source: string, target: string, promotion?: 'q' | 'r' | 'b' | 'n') => boolean;
  customSquareStyles?: Record<string, React.CSSProperties>;
  customArrows?: [string, string, string?][];
  isDraggable?: boolean;
}

const PIECE_IMAGES: Record<string, string> = {
  wp: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wp.png',
  wn: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wn.png',
  wb: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wb.png',
  wr: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wr.png',
  wq: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wq.png',
  wk: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wk.png',
  bp: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bp.png',
  bn: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bn.png',
  bb: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bb.png',
  br: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/br.png',
  bq: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bq.png',
  bk: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bk.png',
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

interface DrawnArrow {
  from: string;
  to: string;
  color: string;
}

export const ChessBoardWrapper: React.FC<ChessBoardWrapperProps> = ({
  position,
  orientation = 'white',
  onMove,
  customSquareStyles = {},
  customArrows = [],
  isDraggable = true,
}) => {
  const { boardTheme } = useTheme();
  const boardRef = useRef<HTMLDivElement>(null);

  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [prevPosition, setPrevPosition] = useState<string>(position);

  // Состояние для превращения пешки
  const [pendingPromotion, setPendingPromotion] = useState<{
    source: string;
    target: string;
    color: 'w' | 'b';
  } | null>(null);

  const [dragState, setDragState] = useState<{
    sourceSquare: string;
    pieceKey: string;
    x: number;
    y: number;
    startX: number;
    startY: number;
    hasDragged: boolean;
  } | null>(null);

  const [userArrows, setUserArrows] = useState<DrawnArrow[]>([]);
  const [userHighlights, setUserHighlights] = useState<Record<string, string>>({});
  const rightClickStartRef = useRef<string | null>(null);

  // Сброс стейта при смене position
  if (position !== prevPosition) {
    setPrevPosition(position);
    setSelectedSquare(null);
    setDragState(null);
    setPendingPromotion(null);
    setUserArrows([]);
    setUserHighlights({});
  }

  const game = React.useMemo(() => {
    try {
      return new Chess(position);
    } catch {
      return new Chess();
    }
  }, [position]);

  const displayRanks = orientation === 'white' ? RANKS : [...RANKS].reverse();
  const displayFiles = orientation === 'white' ? FILES : [...FILES].reverse();

  const getSquareFromCoords = (clientX: number, clientY: number): string | null => {
    if (!boardRef.current) return null;
    const rect = boardRef.current.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }

    const col = Math.floor(((clientX - rect.left) / rect.width) * 8);
    const row = Math.floor(((clientY - rect.top) / rect.height) * 8);

    if (col >= 0 && col < 8 && row >= 0 && row < 8) {
      return `${displayFiles[col]}${displayRanks[row]}`;
    }
    return null;
  };

  const getSquareCenter = (square: string) => {
    const colIdx = displayFiles.indexOf(square[0]);
    const rowIdx = displayRanks.indexOf(square[1]);
    return {
      x: colIdx * 12.5 + 6.25,
      y: rowIdx * 12.5 + 6.25,
    };
  };

  // Проверка: является ли ход превращением пешки
  const checkIsPromotion = (source: string, target: string): boolean => {
    const piece = game.get(source as Square);
    if (!piece || piece.type !== 'p') return false;

    const isWhitePromotion = piece.color === 'w' && source[1] === '7' && target[1] === '8';
    const isBlackPromotion = piece.color === 'b' && source[1] === '2' && target[1] === '1';

    return isWhitePromotion || isBlackPromotion;
  };

  // Выполнение хода с проверкой превращения
  const executeMove = (source: string, target: string) => {
    if (!onMove) return;

    const piece = game.get(source as Square);
    if (piece && checkIsPromotion(source, target)) {
      setPendingPromotion({
        source,
        target,
        color: piece.color,
      });
      return;
    }

    onMove(source, target);
  };

  // Подтверждение выбора фигуры превращения
  const handlePromotionSelect = (promotionPiece: 'q' | 'r' | 'b' | 'n') => {
    if (pendingPromotion && onMove) {
      onMove(pendingPromotion.source, pendingPromotion.target, promotionPiece);
    }
    setPendingPromotion(null);
    setSelectedSquare(null);
  };

  // ЛКМ / Тап
  const handlePointerDown = (e: React.PointerEvent, square: string) => {
    if (e.button !== 0 || pendingPromotion) return;

    if (userArrows.length > 0 || Object.keys(userHighlights).length > 0) {
      setUserArrows([]);
      setUserHighlights({});
    }

    if (!isDraggable || !onMove) return;

    const piece = game.get(square as Square);
    const isCurrentTurnPiece = piece && piece.color === game.turn();

    if (selectedSquare && selectedSquare !== square && !isCurrentTurnPiece) {
      executeMove(selectedSquare, square);
      setSelectedSquare(null);
      return;
    }

    if (isCurrentTurnPiece) {
      setSelectedSquare(square);
      setDragState({
        sourceSquare: square,
        pieceKey: `${piece.color}${piece.type}`,
        x: e.clientX,
        y: e.clientY,
        startX: e.clientX,
        startY: e.clientY,
        hasDragged: false,
      });
    } else {
      setSelectedSquare(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState) return;
    const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            hasDragged: prev.hasDragged || dist > 5,
          }
        : null
    );
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragState) return;
    const targetSquare = getSquareFromCoords(e.clientX, e.clientY);

    if (dragState.hasDragged && targetSquare && targetSquare !== dragState.sourceSquare) {
      executeMove(dragState.sourceSquare, targetSquare);
      setSelectedSquare(null);
    } else if (!dragState.hasDragged) {
      setSelectedSquare(dragState.sourceSquare);
    }

    setDragState(null);
  };

  // ПКМ
  const handleRightDown = (e: React.MouseEvent, square: string) => {
    if (e.button === 2) {
      rightClickStartRef.current = square;
    }
  };

  const handleRightUp = (e: React.MouseEvent, square: string) => {
    if (e.button === 2 && rightClickStartRef.current) {
      const startSquare = rightClickStartRef.current;
      rightClickStartRef.current = null;

      if (startSquare === square) {
        setUserHighlights((prev) => {
          const next = { ...prev };
          if (next[square]) delete next[square];
          else next[square] = 'rgba(239, 68, 68, 0.5)';
          return next;
        });
      } else {
        setUserArrows((prev) => {
          const exists = prev.some((a) => a.from === startSquare && a.to === square);
          if (exists) {
            return prev.filter((a) => !(a.from === startSquare && a.to === square));
          } else {
            return [...prev, { from: startSquare, to: square, color: 'rgba(249, 115, 22, 0.85)' }];
          }
        });
      }
    }
  };

  const allArrows: DrawnArrow[] = [
    ...customArrows.map(([from, to, color]) => ({
      from,
      to,
      color: color || 'rgba(59, 130, 246, 0.8)',
    })),
    ...userArrows,
  ];

  return (
    <div
      ref={boardRef}
      onContextMenu={(e) => e.preventDefault()}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="relative w-full max-w-[500px] aspect-square rounded-2xl overflow-hidden shadow-2xl shadow-indigo-950/40 border-4 border-slate-800 bg-slate-900 grid grid-cols-8 grid-rows-8 select-none touch-none transition-all duration-300"
    >
      {/* Клетки и фигуры */}
      {displayRanks.map((rank, rIdx) =>
        displayFiles.map((file, fIdx) => {
          const square = `${file}${rank}` as Square;
          const isLight = (rIdx + fIdx) % 2 === 0;
          const piece = game.get(square);
          const isSelected = selectedSquare === square;
          const isBeingDragged = dragState?.hasDragged && dragState.sourceSquare === square;
          const userHighlight = userHighlights[square];
          const customStyle = customSquareStyles[square] || {};

          const squareBgColor = Object.keys(customStyle).length > 0
            ? undefined
            : isLight
            ? boardTheme.lightSquareColor
            : boardTheme.darkSquareColor;

          return (
            <div
              key={square}
              onPointerDown={(e) => handlePointerDown(e, square)}
              onMouseDown={(e) => handleRightDown(e, square)}
              onMouseUp={(e) => handleRightUp(e, square)}
              style={{
                backgroundColor: squareBgColor,
                ...customStyle,
              }}
              className={`relative flex items-center justify-center transition-colors cursor-pointer ${
                isSelected ? '!bg-[#f7ec74] ring-4 ring-amber-400 z-10' : ''
              }`}
            >
              {userHighlight && (
                <div style={{ backgroundColor: userHighlight }} className="absolute inset-0 z-0 pointer-events-none rounded-sm" />
              )}

              {fIdx === 0 && (
                <span
                  style={{
                    color: isLight ? boardTheme.darkSquareColor : boardTheme.lightSquareColor,
                  }}
                  className="absolute top-1 left-1.5 text-[11px] font-bold z-10 pointer-events-none opacity-80"
                >
                  {rank}
                </span>
              )}
              {rIdx === 7 && (
                <span
                  style={{
                    color: isLight ? boardTheme.darkSquareColor : boardTheme.lightSquareColor,
                  }}
                  className="absolute bottom-0.5 right-1.5 text-[11px] font-bold z-10 pointer-events-none opacity-80"
                >
                  {file}
                </span>
              )}

              {piece && (
                <img
                  src={PIECE_IMAGES[`${piece.color}${piece.type}`]}
                  alt={`${piece.color} ${piece.type}`}
                  draggable={false}
                  className={`w-[84%] h-[84%] object-contain z-10 pointer-events-none select-none transition-opacity ${
                    isBeingDragged ? 'opacity-25' : 'opacity-100'
                  }`}
                />
              )}
            </div>
          );
        })
      )}

      {/* Плавающая фигура под курсором */}
      {dragState && dragState.hasDragged && (
        <div
          style={{
            position: 'fixed',
            left: dragState.x,
            top: dragState.y,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            zIndex: 100,
          }}
          className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center drop-shadow-2xl scale-110"
        >
          <img
            src={PIECE_IMAGES[dragState.pieceKey]}
            alt="dragged piece"
            draggable={false}
            className="w-full h-full object-contain select-none"
          />
        </div>
      )}

      {/* Стрелки */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-20" viewBox="0 0 100 100">
        <defs>
          <marker id="arrowhead" markerWidth="4" markerHeight="4" refX="2.5" refY="2" orient="auto">
            <polygon points="0 0, 4 2, 0 4" fill="rgba(249, 115, 22, 0.9)" />
          </marker>
          <marker id="arrowhead-blue" markerWidth="4" markerHeight="4" refX="2.5" refY="2" orient="auto">
            <polygon points="0 0, 4 2, 0 4" fill="rgba(59, 130, 246, 0.9)" />
          </marker>
        </defs>

        {allArrows.map((arrow, idx) => {
          const fromPos = getSquareCenter(arrow.from);
          const toPos = getSquareCenter(arrow.to);
          const isBlue = arrow.color.includes('59, 130, 246') || arrow.color.includes('blue');

          const dx = toPos.x - fromPos.x;
          const dy = toPos.y - fromPos.y;
          const angle = Math.atan2(dy, dx);
          const endX = toPos.x - Math.cos(angle) * 3.5;
          const endY = toPos.y - Math.sin(angle) * 3.5;

          return (
            <line
              key={`${arrow.from}-${arrow.to}-${idx}`}
              x1={fromPos.x}
              y1={fromPos.y}
              x2={endX}
              y2={endY}
              stroke={arrow.color}
              strokeWidth="2.4"
              strokeLinecap="round"
              markerEnd={isBlue ? 'url(#arrowhead-blue)' : 'url(#arrowhead)'}
              opacity="0.88"
            />
          );
        })}
      </svg>
      
      {/* Окно выбора фигуры превращения над клеткой */}
      {pendingPromotion && (
        <PromotionModal
          isOpen={Boolean(pendingPromotion)}
          color={pendingPromotion.color}
          targetSquare={pendingPromotion.target}
          orientation={orientation}
          onSelect={handlePromotionSelect}
          onCancel={() => setPendingPromotion(null)}
        />
      )}
    </div>
  );
};