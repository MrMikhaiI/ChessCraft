import React from 'react';
import { useTheme } from '../../hooks/useTheme';
import { getPieceImageUrl } from '../../types/theme.types';

interface PromotionModalProps {
  isOpen: boolean;
  color: 'w' | 'b';
  targetSquare: string;
  orientation?: 'white' | 'black';
  onSelect: (piece: 'q' | 'r' | 'b' | 'n') => void;
  onCancel: () => void;
}

const PROMOTION_PIECES: Array<'q' | 'n' | 'r' | 'b'> = ['q', 'n', 'r', 'b'];
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export const PromotionModal: React.FC<PromotionModalProps> = ({
  isOpen,
  color,
  targetSquare,
  orientation = 'white',
  onSelect,
  onCancel,
}) => {
  const { pieceSet } = useTheme();
  if (!isOpen || !targetSquare) return null;

  const displayFiles = orientation === 'white' ? FILES : [...FILES].reverse();
  const file = targetSquare[0];
  const fileIndex = displayFiles.indexOf(file);
  const leftPercent = fileIndex >= 0 ? fileIndex * 12.5 : 0;

  const rank = targetSquare[1];
  const isTop = (orientation === 'white' && rank === '8') || (orientation === 'black' && rank === '1');

  return (
    <div 
      className="absolute inset-0 z-50 select-none cursor-default bg-black/10"
      onClick={onCancel}
    >
      <div 
        style={{
          left: `${leftPercent}%`,
          top: isTop ? '0%' : 'auto',
          bottom: !isTop ? '0%' : 'auto',
          width: '12.5%',
        }}
        className="absolute z-50 flex flex-col bg-slate-900/95 border-2 border-indigo-500 rounded-xl shadow-2xl overflow-hidden backdrop-blur-md animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {PROMOTION_PIECES.map((type) => {
          const pieceKey = `${color}${type}`;
          return (
            <button
              key={type}
              onClick={() => onSelect(type)}
              className="w-full aspect-square p-1.5 hover:bg-indigo-600/40 transition-colors flex items-center justify-center border-b border-slate-800 last:border-b-0 group"
            >
              <img
                src={getPieceImageUrl(pieceKey, pieceSet.id)}
                alt={type}
                className="w-[85%] h-[85%] object-contain drop-shadow-md group-hover:scale-110 transition-transform pointer-events-none"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};