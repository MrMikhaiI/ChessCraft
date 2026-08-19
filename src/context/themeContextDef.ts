import { createContext } from 'react';
import type { 
  BoardTheme, 
  BoardThemeId, 
  PieceSet, 
  PieceSetId, 
  SoundPack, 
  SoundPackId 
} from '../types/theme.types';

export type SoundEffectType = 
  | 'move' 
  | 'capture' 
  | 'check' 
  | 'success' 
  | 'blunder' 
  | 'correct' 
  | 'wrong' 
  | 'victory';

export interface ThemeContextType {
  boardTheme: BoardTheme;
  pieceSet: PieceSet;
  soundPack: SoundPack;
  setBoardThemeId: (id: BoardThemeId) => void;
  setPieceSetId: (id: PieceSetId) => void;
  setSoundPackId: (id: SoundPackId) => void;
  playSound: (type: SoundEffectType, packOverride?: SoundPackId) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);