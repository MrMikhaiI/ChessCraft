import React, { useEffect } from 'react';
import type { Achievement } from '../../types/chess.types';
import { 
  Trophy, 
  X, 
  Sparkles, 
  Zap, 
  Crosshair, 
  ShieldCheck, 
  Swords, 
  Crown, 
  BookOpen, 
  Flame 
} from 'lucide-react';

const ICON_MAP: Record<string, React.ElementType> = {
  Sparkles,
  Zap,
  Crosshair,
  ShieldCheck,
  Swords,
  Crown,
  Flame,
  BookOpen,
};

interface AchievementToastProps {
  achievement: Achievement | null;
  onClose: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({ achievement, onClose }) => {
  useEffect(() => {
    if (achievement) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [achievement, onClose]);

  if (!achievement) return null;

  const IconComponent = ICON_MAP[achievement.icon] || Trophy;

  return (
    <div className="fixed top-5 right-5 z-50 animate-in slide-in-from-top-4 fade-in duration-300 max-w-sm w-full">
      <div className="bg-slate-900/95 border-2 border-amber-500/70 rounded-2xl p-4 shadow-2xl shadow-amber-500/20 backdrop-blur-md flex items-start gap-3.5 relative overflow-hidden">
        {/* Декоративная подсветка */}
        <div className="absolute -top-10 -right-10 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />

        <div className="p-3 bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 rounded-xl flex-shrink-0 shadow-md">
          <IconComponent className="w-6 h-6 animate-bounce" />
        </div>

        <div className="flex-1 min-w-0 pr-6">
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Достижение разблокировано!
          </span>
          <h4 className="font-extrabold text-white text-base truncate mt-0.5">
            {achievement.title}
          </h4>
          <p className="text-xs text-slate-300 mt-0.5 leading-snug">
            {achievement.description}
          </p>
        </div>

        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-slate-400 hover:text-white transition p-1"
          aria-label="Закрыть"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};