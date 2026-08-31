import React from 'react';

interface AppShellProps {
  navigation: React.ReactNode;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  navigation,
  children,
}) => {
  return (
    <div className="min-h-screen bg-chess-bg text-chess-text antialiased selection:bg-chess-accent/30 selection:text-white">
      {navigation}

      <main className="min-h-[calc(100vh-4rem)]">
        {children}
      </main>
    </div>
  );
};