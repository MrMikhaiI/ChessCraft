import { createContext } from 'react';
import type { PlayerProfile, TacticsCategory, StepType } from '../types/chess.types';
import { RANKS_LADDER } from '../constants/ranksAndAchievements';

export type RankInfo = typeof RANKS_LADDER[number];

export interface PlayerContextType {
  profile: PlayerProfile;
  currentRank: RankInfo;
  recordPuzzleResult: (theme: TacticsCategory, isCorrect: boolean, usedHint: boolean) => { eloDelta: number; newStreak: number };
  updateOpeningStep: (openingId: string, step: StepType) => void;
  resetProgress: () => void;
  importProfile: (importedData: Partial<PlayerProfile>) => boolean;
  recordRushResult?: (score: number) => void;
}

export const PlayerContext = createContext<PlayerContextType | undefined>(undefined);