import { createContext } from 'react';
import type { PlayerProfile, TacticsCategory, RankInfo } from '../types/chess.types';

export interface PlayerContextType {
  profile: PlayerProfile;
  currentRank: RankInfo;
  recordPuzzleResult: (theme: TacticsCategory, isCorrect: boolean, usedHint: boolean) => { eloDelta: number; newStreak: number };
  updateOpeningStep: (openingId: string, step: 'watch' | 'guided' | 'drill') => void;
  resetProgress: () => void;
}

export const PlayerContext = createContext<PlayerContextType | null>(null);