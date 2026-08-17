import { createContext } from 'react';
import type { BoardTheme, BoardThemeId } from '../types/theme.types';

export interface ThemeContextType {
  boardTheme: BoardTheme;
  setBoardThemeId: (id: BoardThemeId) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);