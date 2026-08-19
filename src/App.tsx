import React, { useState } from 'react';
import { PlayerProvider } from './context/PlayerContext';
import { ThemeProvider } from './context/ThemeContext';
import { TacticsArena } from './components/tactics/TacticsArena';
import { PuzzleRush } from './components/tactics/PuzzleRush';
import { OpeningMaster } from './components/openings/OpeningMaster';
import { AnalysisBoard } from './components/analysis/AnalysisBoard';
import { ProfileView } from './components/profile/ProfileView';
import { ThemeSettingsModal } from './components/common/ThemeSettingsModal';
import { Zap, BookOpen, Award, Flame, Palette, Layers } from 'lucide-react';

type Tab = 'tactics' | 'rush' | 'openings' | 'analysis' | 'profile';

export const AppContent: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<Tab>('tactics');
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isRushRunning, setIsRushRunning] = useState(false);

  const handleTabChange = (newTab: Tab) => {
    if (currentTab === 'rush' && isRushRunning && newTab !== 'rush') {
      const confirmLeave = window.confirm('Штурм в процессе! Вы уверены, что хотите уйти? Прогресс забега будет сброшен.');
      if (!confirmLeave) return;
      setIsRushRunning(false);
    }
    setCurrentTab(newTab);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2.5 cursor-pointer" 
            onClick={() => handleTabChange('tactics')}
          >
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="font-black text-lg tracking-tight text-white">ChessCraft</span>
          </div>

          <div className="flex items-center gap-2">
            <nav className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => handleTabChange('tactics')}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all duration-200 ${
                  currentTab === 'tactics'
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-indigo-400/50'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Zap className={`w-4 h-4 ${currentTab === 'tactics' ? 'text-white' : 'text-slate-400'}`} />
                <span>Тактика</span>
              </button>

              <button
                onClick={() => handleTabChange('rush')}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all duration-200 ${
                  currentTab === 'rush'
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/30 ring-1 ring-amber-300'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Flame className={`w-4 h-4 ${currentTab === 'rush' ? 'fill-slate-950 text-slate-950' : 'text-slate-400'}`} />
                <span>Штурм</span>
              </button>

              <button
                onClick={() => handleTabChange('openings')}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all duration-200 ${
                  currentTab === 'openings'
                    ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30 ring-1 ring-sky-400/50'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <BookOpen className={`w-4 h-4 ${currentTab === 'openings' ? 'text-white' : 'text-slate-400'}`} />
                <span>Дебюты</span>
              </button>

              <button
                onClick={() => handleTabChange('analysis')}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all duration-200 ${
                  currentTab === 'analysis'
                    ? 'bg-teal-600 text-white shadow-lg shadow-teal-600/30 ring-1 ring-teal-400/50'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Layers className={`w-4 h-4 ${currentTab === 'analysis' ? 'text-white' : 'text-slate-400'}`} />
                <span>Анализ</span>
              </button>

              <button
                onClick={() => handleTabChange('profile')}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all duration-200 ${
                  currentTab === 'profile'
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30 ring-1 ring-purple-400/50'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Award className={`w-4 h-4 ${currentTab === 'profile' ? 'text-white' : 'text-slate-400'}`} />
                <span>Награды</span>
              </button>
            </nav>

            <div className="h-6 w-px bg-slate-800 mx-1" />

            <button
              onClick={() => setIsThemeModalOpen(true)}
              className="p-2 text-slate-400 hover:text-amber-400 hover:bg-slate-800/80 rounded-xl transition border border-transparent hover:border-slate-700"
              title="Настройки темы доски"
            >
              <Palette className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-6">
        {currentTab === 'tactics' && <TacticsArena />}
        {currentTab === 'rush' && <PuzzleRush onRunningStateChange={setIsRushRunning} />}
        {currentTab === 'openings' && <OpeningMaster />}
        {currentTab === 'analysis' && <AnalysisBoard />}
        {currentTab === 'profile' && <ProfileView />}
      </main>

      <ThemeSettingsModal 
        isOpen={isThemeModalOpen} 
        onClose={() => setIsThemeModalOpen(false)} 
      />
    </div>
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