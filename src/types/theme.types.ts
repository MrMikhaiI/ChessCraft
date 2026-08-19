export type BoardThemeId = 'green' | 'wood' | 'midnight' | 'ocean';
export type PieceSetId = 'neo' | 'classic' | 'wood' | 'alpha';
export type SoundPackId = 'standard' | 'wood' | 'arcade';

export interface BoardTheme {
  id: BoardThemeId;
  name: string;
  lightSquareColor: string;
  darkSquareColor: string;
  previewClass: string;
}

export interface PieceSet {
  id: PieceSetId;
  name: string;
  baseUrl: string;
  previewPiece: string;
}

export interface SoundPack {
  id: SoundPackId;
  name: string;
  description: string;
}

export const BOARD_THEMES: Record<BoardThemeId, BoardTheme> = {
  green: {
    id: 'green',
    name: 'Турнирная зелёная',
    lightSquareColor: '#eeeed2',
    darkSquareColor: '#769656',
    previewClass: 'from-[#eeeed2] to-[#769656]',
  },
  wood: {
    id: 'wood',
    name: 'Благородное дерево',
    lightSquareColor: '#f0d9b5',
    darkSquareColor: '#b58863',
    previewClass: 'from-[#f0d9b5] to-[#b58863]',
  },
  midnight: {
    id: 'midnight',
    name: 'Тёмная ночь',
    lightSquareColor: '#475569',
    darkSquareColor: '#1e293b',
    previewClass: 'from-[#475569] to-[#1e293b]',
  },
  ocean: {
    id: 'ocean',
    name: 'Океанический бриз',
    lightSquareColor: '#e0f2fe',
    darkSquareColor: '#0284c7',
    previewClass: 'from-[#e0f2fe] to-[#0284c7]',
  },
};

export const PIECE_SETS: Record<PieceSetId, PieceSet> = {
  neo: {
    id: 'neo',
    name: 'Neo (Современный)',
    baseUrl: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150',
    previewPiece: 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wn.png',
  },
  classic: {
    id: 'classic',
    name: 'Classic (Классика)',
    baseUrl: 'https://images.chesscomfiles.com/chess-themes/pieces/classic/150',
    previewPiece: 'https://images.chesscomfiles.com/chess-themes/pieces/classic/150/wn.png',
  },
  wood: {
    id: 'wood',
    name: 'Wood (Деревянные)',
    baseUrl: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150',
    previewPiece: 'https://images.chesscomfiles.com/chess-themes/pieces/wood/150/wn.png',
  },
  alpha: {
    id: 'alpha',
    name: 'Alpha (Минимализм)',
    baseUrl: 'https://images.chesscomfiles.com/chess-themes/pieces/alpha/150',
    previewPiece: 'https://images.chesscomfiles.com/chess-themes/pieces/alpha/150/wn.png',
  },
};

export const SOUND_PACKS: Record<SoundPackId, SoundPack> = {
  standard: {
    id: 'standard',
    name: 'Электронный клик',
    description: 'Стандартный чистый аудио-сигнал',
  },
  wood: {
    id: 'wood',
    name: 'Деревянная доска',
    description: 'Приглушенный акустический стук дерева',
  },
  arcade: {
    id: 'arcade',
    name: 'Аркада / 8-bit',
    description: 'Ретро звуки с акцентированными частотами',
  },
};

export const getPieceImageUrl = (pieceKey: string, pieceSet: PieceSetId = 'neo') => {
  const set = PIECE_SETS[pieceSet] || PIECE_SETS.neo;
  return `${set.baseUrl}/${pieceKey}.png`;
};