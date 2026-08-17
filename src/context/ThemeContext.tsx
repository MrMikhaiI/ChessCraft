import React, { useState, useEffect } from 'react';
import { BOARD_THEMES } from '../types/theme.types';
import type { BoardThemeId } from '../types/theme.types';
import { ThemeContext } from './themeContextDef';

const THEME_STORAGE_KEY = 'chesscraft_board_theme';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeId] = useState<BoardThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as BoardThemeId;
      if (saved && BOARD_THEMES[saved]) {
        return saved;
      }
    } catch (e) {
      console.error(e);
    }
    return 'green';
  });

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, themeId);
  }, [themeId]);

  const boardTheme = BOARD_THEMES[themeId] || BOARD_THEMES.green;

  return (
    <ThemeContext.Provider value={{ boardTheme, setBoardThemeId: setThemeId }}>
      {children}
    </ThemeContext.Provider>
  );
};