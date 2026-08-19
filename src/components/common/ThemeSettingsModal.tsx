import React, { useState } from 'react';
import { useTheme } from '../../hooks/useTheme';
import { 
  BOARD_THEMES, 
  PIECE_SETS, 
  SOUND_PACKS, 
  type BoardThemeId, 
  type PieceSetId, 
  type SoundPackId,
  getPieceImageUrl
} from '../../types/theme.types';
import { X, Palette, Check, Sparkles, Volume2, Play } from 'lucide-react';

interface ThemeSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'boards' | 'pieces' | 'sounds';

export const ThemeSettingsModal: React.FC<ThemeSettingsModalProps> = ({ isOpen, onClose }) => {
  const { 
    boardTheme, 
    pieceSet, 
    soundPack, 
    setBoardThemeId, 
    setPieceSetId, 
    setSoundPackId, 
    playSound 
  } = useTheme();

  const [activeTab, setActiveTab] = useState<TabType>('boards');

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 rounded-2xl">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Кастомизация</h3>
              <p className="text-xs text-slate-400">Настройте доску, фигуры и звуковые эффекты</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-xl transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Переключатель вкладок */}
        <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800 gap-1">
          <button
            onClick={() => setActiveTab('boards')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'boards' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Palette className="w-3.5 h-3.5" /> Доска
          </button>
          <button
            onClick={() => setActiveTab('pieces')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'pieces' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Фигуры
          </button>
          <button
            onClick={() => setActiveTab('sounds')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'sounds' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" /> Звуки
          </button>
        </div>

        {/* Вкладка: Темы доски */}
        {activeTab === 'boards' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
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
        )}

        {/* Вкладка: Наборы фигур */}
        {activeTab === 'pieces' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
            {(Object.keys(PIECE_SETS) as PieceSetId[]).map((id) => {
              const set = PIECE_SETS[id];
              const isSelected = pieceSet.id === id;

              return (
                <button
                  key={id}
                  onClick={() => setPieceSetId(id)}
                  className={`p-3.5 rounded-2xl border transition text-left flex items-center gap-3 relative overflow-hidden group ${
                    isSelected
                      ? 'bg-indigo-950/30 border-indigo-500 ring-2 ring-indigo-500/40'
                      : 'bg-slate-800/50 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-950/60 border border-slate-700/80 flex items-center justify-center flex-shrink-0 p-1">
                    <img 
                      src={getPieceImageUrl('wn', id)} 
                      alt={set.name} 
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-white truncate">{set.name}</div>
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
        )}

        {/* Вкладка: Звуки */}
{activeTab === 'sounds' && (
  <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
    {(Object.keys(SOUND_PACKS) as SoundPackId[]).map((id) => {
      const pack = SOUND_PACKS[id];
      const isSelected = soundPack.id === id;

      const handleSelectSound = () => {
        setSoundPackId(id);
        playSound('move', id);
      };

      return (
        <div
          key={id}
          onClick={handleSelectSound}
          className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
            isSelected
              ? 'bg-indigo-950/30 border-indigo-500 ring-2 ring-indigo-500/40'
              : 'bg-slate-800/50 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectSound();
              }}
              className="p-2.5 bg-slate-900 hover:bg-indigo-600 text-slate-300 hover:text-white rounded-xl transition border border-slate-700 shadow-sm"
              title="Прослушать звук хода"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
            </button>
            <div>
              <h4 className="font-bold text-sm text-white">{pack.name}</h4>
              <p className="text-xs text-slate-400">{pack.description}</p>
            </div>
          </div>

          {isSelected && (
            <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md flex-shrink-0">
              <Check className="w-3 h-3 stroke-[3]" />
            </div>
          )}
        </div>
      );
    })}
  </div>
)}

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