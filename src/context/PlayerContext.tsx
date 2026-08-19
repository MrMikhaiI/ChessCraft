import React, { useState, useEffect, useCallback } from 'react';
import type { PlayerProfile, TacticsCategory, StepType, Achievement } from '../types/chess.types';
import { getRankByElo, INITIAL_ACHIEVEMENTS } from '../constants/ranksAndAchievements';
import { AchievementToast } from '../components/common/AchievementToast';
import { PlayerContext } from './playerContextDef';
import confetti from 'canvas-confetti';

export const STORAGE_KEY = 'chesscraft_player_profile_v2';

const defaultProfile: PlayerProfile = {
  elo: 1200,
  highestElo: 1200,
  currentStreak: 0,
  bestStreak: 0,
  solvedPuzzlesCount: 0,
  failedPuzzlesCount: 0,
  themeStats: {},
  openingProgress: {},
  achievements: INITIAL_ACHIEVEMENTS,
};

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<PlayerProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const mergedAchievements = INITIAL_ACHIEVEMENTS.map((initialAch) => {
          const found = parsed.achievements?.find((a: Achievement) => a.id === initialAch.id);
          return found ? { ...initialAch, ...found } : initialAch;
        });
        return { ...defaultProfile, ...parsed, achievements: mergedAchievements };
      }
    } catch (e) {
      console.error(e);
    }
    return defaultProfile;
  });

  const [toastAchievement, setToastAchievement] = useState<Achievement | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  const currentRank = getRankByElo(profile.elo);

  const triggerAchievementUnlock = (ach: Achievement) => {
    setToastAchievement(ach);
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.2, x: 0.85 } });
  };

  const recordPuzzleResult = (theme: TacticsCategory, isCorrect: boolean, usedHint: boolean) => {
    let newStreak = profile.currentStreak;
    let eloDelta: number;

    if (isCorrect) {
      newStreak += 1;
      let multiplier = 1.0;
      if (newStreak >= 12) multiplier = 3.0;
      else if (newStreak >= 8) multiplier = 2.5;
      else if (newStreak >= 5) multiplier = 2.0;
      else if (newStreak >= 3) multiplier = 1.5;

      const basePoints = 6;
      eloDelta = usedHint ? 0 : Math.round(basePoints * multiplier);
    } else {
      newStreak = 0;
      if (profile.elo >= 3000) eloDelta = -25;
      else if (profile.elo >= 2000) eloDelta = -20;
      else eloDelta = -15;
    }

    const newElo = Math.max(100, profile.elo + eloDelta);
    const newSolvedCount = profile.solvedPuzzlesCount + (isCorrect ? 1 : 0);

    setProfile((prev) => {
      const prevStats = prev.themeStats[theme] || { solved: 0, failed: 0 };
      const updatedThemeStats = {
        ...prev.themeStats,
        [theme]: {
          solved: prevStats.solved + (isCorrect ? 1 : 0),
          failed: prevStats.failed + (isCorrect ? 0 : 1),
        },
      };

      const updatedAchievements = prev.achievements.map((ach) => {
        let currentProg = ach.progress;

        if (ach.id === 'first_blood' && isCorrect) currentProg = 1;
        if (ach.id === 'cold_calculation') currentProg = isCorrect ? Math.min(ach.maxProgress, newStreak) : 0;
        if (ach.id === 'combo_machine_gun') currentProg = Math.max(ach.progress, Math.min(ach.maxProgress, newStreak));
        if (ach.id === 'tactical_sniper' && isCorrect) currentProg = Math.min(ach.maxProgress, newSolvedCount);
        if (ach.id === 'mate_threat' && theme === 'mate_in_1_2' && isCorrect) currentProg = Math.min(ach.maxProgress, currentProg + 1);
        if (ach.id === 'endgame_king' && theme === 'endgame' && isCorrect) currentProg = Math.min(ach.maxProgress, currentProg + 1);
        if (ach.id === 'grandmaster_club') currentProg = Math.min(ach.maxProgress, newElo);

        const isNewlyUnlocked = currentProg >= ach.maxProgress && !ach.unlockedAt;

        if (isNewlyUnlocked) {
          triggerAchievementUnlock({ ...ach, progress: currentProg });
        }

        return {
          ...ach,
          progress: currentProg,
          unlockedAt: isNewlyUnlocked ? new Date().toISOString() : ach.unlockedAt,
        };
      });

      return {
        ...prev,
        elo: newElo,
        highestElo: Math.max(prev.highestElo, newElo),
        currentStreak: newStreak,
        bestStreak: Math.max(prev.bestStreak, newStreak),
        solvedPuzzlesCount: newSolvedCount,
        failedPuzzlesCount: prev.failedPuzzlesCount + (isCorrect ? 0 : 1),
        themeStats: updatedThemeStats,
        achievements: updatedAchievements,
      };
    });

    return { eloDelta, newStreak };
  };

  const updateOpeningStep = (openingId: string, step: StepType) => {
    setProfile((prev) => {
      const currentOp = prev.openingProgress[openingId] || {
        stars: 0,
        completedSteps: { watch: false, guided: false, drill: false },
      };

      const updatedCompleted = { ...currentOp.completedSteps, [step]: true };
      const starCount = [updatedCompleted.watch, updatedCompleted.guided, updatedCompleted.drill].filter(Boolean).length;

      const newOpeningProgress = {
        ...prev.openingProgress,
        [openingId]: {
          stars: starCount,
          completedSteps: updatedCompleted,
        },
      };

      const maxedOpeningsCount = Object.values(newOpeningProgress).filter((o) => o.stars === 3).length;

      const updatedAchievements = prev.achievements.map((ach) => {
        let currentProg = ach.progress;
        if (ach.id === 'theory_master') currentProg = Math.min(ach.maxProgress, maxedOpeningsCount);

        const isNewlyUnlocked = currentProg >= ach.maxProgress && !ach.unlockedAt;
        if (isNewlyUnlocked) {
          triggerAchievementUnlock({ ...ach, progress: currentProg });
        }

        return {
          ...ach,
          progress: currentProg,
          unlockedAt: isNewlyUnlocked ? new Date().toISOString() : ach.unlockedAt,
        };
      });

      return {
        ...prev,
        openingProgress: newOpeningProgress,
        achievements: updatedAchievements,
      };
    });
  };

  const recordRushResult = (score: number) => {
    setProfile((prev) => {
      const updatedAchievements = prev.achievements.map((ach) => {
        let currentProg = ach.progress;
        if (ach.id === 'rush_champion') currentProg = Math.max(currentProg, score);

        const isNewlyUnlocked = currentProg >= ach.maxProgress && !ach.unlockedAt;
        if (isNewlyUnlocked) {
          triggerAchievementUnlock({ ...ach, progress: currentProg });
        }

        return {
          ...ach,
          progress: currentProg,
          unlockedAt: isNewlyUnlocked ? new Date().toISOString() : ach.unlockedAt,
        };
      });

      return {
        ...prev,
        achievements: updatedAchievements,
      };
    });
  };

  const importProfile = useCallback((importedData: Partial<PlayerProfile>): boolean => {
    if (!importedData || typeof importedData.elo !== 'number') {
      return false;
    }

    const mergedAchievements = INITIAL_ACHIEVEMENTS.map((initialAch) => {
      const found = importedData.achievements?.find((a: Achievement) => a.id === initialAch.id);
      return found ? { ...initialAch, ...found } : initialAch;
    });

    const fullProfile: PlayerProfile = {
      ...defaultProfile,
      ...importedData,
      achievements: mergedAchievements,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(fullProfile));
    setProfile(fullProfile);
    return true;
  }, []);

  const resetProgress = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(defaultProfile);
  };

  return (
    <PlayerContext.Provider
      value={{
        profile,
        currentRank,
        recordPuzzleResult,
        updateOpeningStep,
        recordRushResult,
        resetProgress,
        importProfile,
      }}
    >
      {children}
      <AchievementToast 
        achievement={toastAchievement} 
        onClose={() => setToastAchievement(null)} 
      />
    </PlayerContext.Provider>
  );
};