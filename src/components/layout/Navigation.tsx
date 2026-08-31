import React from 'react';
import {
  Award,
  BookOpen,
  Layers,
  Palette,
  Zap,
  Flame,
} from 'lucide-react';

export type NavigationTab =
  | 'tactics'
  | 'rush'
  | 'openings'
  | 'analysis'
  | 'profile';

interface NavigationProps {
  currentTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  onThemeOpen: () => void;
}

const navigationItems = [
  {
    id: 'tactics' as const,
    label: 'Тактика',
    icon: Zap,
  },
  {
    id: 'rush' as const,
    label: 'Штурм',
    icon: Flame,
  },
  {
    id: 'openings' as const,
    label: 'Дебюты',
    icon: BookOpen,
  },
  {
    id: 'analysis' as const,
    label: 'Анализ',
    icon: Layers,
  },
  {
    id: 'profile' as const,
    label: 'Награды',
    icon: Award,
  },
];

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  onTabChange,
  onThemeOpen,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-chess-border/70 bg-chess-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button
          type="button"
          onClick={() => onTabChange('tactics')}
          className="group flex items-center gap-2.5"
          aria-label="ChessCraft"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-chess-accent/30 bg-chess-accent/10 text-chess-accent transition-all duration-300 group-hover:border-chess-accent/60 group-hover:bg-chess-accent/20 group-hover:shadow-[0_0_24px_rgba(74,222,128,0.12)]">
            <Zap className="h-4 w-4" />
          </span>

          <span className="text-sm font-semibold tracking-[0.12em] text-white">
            CHESSCRAFT
          </span>
        </button>

        {/* Navigation */}
        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Основная навигация"
        >
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={[
                  'relative flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-all duration-300',
                  isActive
                    ? 'bg-white/[0.06] text-white'
                    : 'text-chess-muted hover:bg-white/[0.04] hover:text-white',
                ].join(' ')}
              >
                <Icon
                  className={[
                    'h-4 w-4 transition-colors duration-300',
                    isActive
                      ? 'text-chess-accent'
                      : 'text-chess-muted group-hover:text-white',
                  ].join(' ')}
                />

                <span>{item.label}</span>

                {isActive && (
                  <span className="absolute inset-x-4 -bottom-[1px] h-px bg-gradient-to-r from-transparent via-chess-accent to-transparent" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <button
          type="button"
          onClick={onThemeOpen}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-chess-border text-chess-muted transition-all duration-300 hover:border-chess-accent/40 hover:bg-chess-accent/10 hover:text-chess-accent"
          title="Настройки доски"
          aria-label="Настройки доски"
        >
          <Palette className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};