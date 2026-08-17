import React from 'react';
import { useTheme } from '../../hooks/useTheme';
import { BOARD_THEMES } from '../../types/theme.types';
import type { BoardThemeId } from '../../types/theme.types';
import { X, Palette, Check } from 'lucide-react';

interface ThemeSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ThemeSettingsModal: React.FC<ThemeSettingsModalProps> = ({ isOpen, onClose }) => {
  const { boardTheme, setBoardThemeId } = useTheme();

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Шапка */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 rounded-2xl">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Темы доски</h3>
              <p className="text-xs text-slate-400">Выберите оформление шахматной доски</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-xl transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Сетка тем */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map((id) => {
            const theme = BOARD_THEMES[id];
            const isSelected = boardTheme.id === id;

            return (
              <button
                key={id}
                onClick={() => setBoardThemeId(id)}
                className={`p-3.5 rounded-2xl border transition text-left flex items-center gap-3 relative overflow-hidden group ${
                  isSelected
                    ? 'bg-indigo-950/30 border-indigo-500 ring-2 ring-indigo-500/40'
                    : 'bg-slate-800/50 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600'
                }`}
              >
                {/* 4-клеточный предпросмотр темы */}
                <div className="w-10 h-10 rounded-xl overflow-hidden grid grid-cols-2 border border-slate-700/80 flex-shrink-0 shadow-sm">
                  <div style={{ backgroundColor: theme.lightSquareColor }} />
                  <div style={{ backgroundColor: theme.darkSquareColor }} />
                  <div style={{ backgroundColor: theme.darkSquareColor }} />
                  <div style={{ backgroundColor: theme.lightSquareColor }} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-white truncate">{theme.name}</div>
                </div>

                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md flex-shrink-0">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Футер */}
        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm rounded-xl transition"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
};