import React, { useState } from 'react';
import { PlayerProvider } from './context/PlayerContext';
import { ThemeProvider } from './context/ThemeContext';

import { TacticsArena } from './components/tactics/TacticsArena';
import { PuzzleRush } from './components/tactics/PuzzleRush';
import { OpeningMaster } from './components/openings/OpeningMaster';
import { AnalysisBoard } from './components/analysis/AnalysisBoard';
import { ProfileView } from './components/profile/ProfileView';
import { ThemeSettingsModal } from './components/common/ThemeSettingsModal';

import { AppShell } from './components/layout/AppShell';
import {
  Navigation,
  type NavigationTab,
} from './components/layout/Navigation';

type Tab = NavigationTab;

export const AppContent: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<Tab>('tactics');
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isRushRunning, setIsRushRunning] = useState(false);

  const handleTabChange = (newTab: Tab) => {
    if (currentTab === 'rush' && isRushRunning && newTab !== 'rush') {
      const confirmLeave = window.confirm(
        'Штурм в процессе! Вы уверены, что хотите уйти? Прогресс забега будет сброшен.'
      );

      if (!confirmLeave) return;

      setIsRushRunning(false);
    }

    setCurrentTab(newTab);
  };

  return (
    <AppShell
      navigation={
        <Navigation
          currentTab={currentTab}
          onTabChange={handleTabChange}
          onThemeOpen={() => setIsThemeModalOpen(true)}
        />
      }
    >
      {currentTab === 'tactics' && <TacticsArena />}

      {currentTab === 'rush' && (
        <PuzzleRush onRunningStateChange={setIsRushRunning} />
      )}

      {currentTab === 'openings' && <OpeningMaster />}

      {currentTab === 'analysis' && <AnalysisBoard />}

      {currentTab === 'profile' && <ProfileView />}

      <ThemeSettingsModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
      />
    </AppShell>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <PlayerProvider>
        <AppContent />
      </PlayerProvider>
    </ThemeProvider>
  );
};

export default App;