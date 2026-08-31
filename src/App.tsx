import React from 'react';
import { PlayerProvider } from './context/PlayerContext';
import { ThemeProvider } from './context/ThemeContext';
import { DesignSystemPreview } from './components/ui/DesignSystemPreview';

export const AppContent: React.FC = () => {
  return <DesignSystemPreview />;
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