export type BoardThemeId = 'green' | 'wood' | 'midnight' | 'ocean';

export interface BoardTheme {
  id: BoardThemeId;
  name: string;
  lightSquareColor: string;
  darkSquareColor: string;
  previewClass: string;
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