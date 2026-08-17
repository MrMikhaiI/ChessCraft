import React, { useState } from 'react';
import { usePlayer } from '../../hooks/usePlayer';
import { RANKS_LADDER } from '../../constants/ranksAndAchievements';
import { 
  X, 
  Award, 
  Trophy, 
  Flame, 
  Sparkles, 
  Zap, 
  Crosshair, 
  ShieldCheck, 
  Swords, 
  Crown, 
  BookOpen, 
  Shield, 
  CheckCircle2, 
  Lock 
} from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Маппинг иконок для рангов и ачивок
const ICON_MAP: Record<string, React.ElementType> = {
  Sparkles,
  Zap,
  Crosshair,
  ShieldCheck,
  Swords,
  Crown,
  Flame,
  Shield,
  BookOpen,
  Trophy,
};

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { profile, currentRank } = usePlayer();
  const [activeTab, setActiveTab] = useState<'achievements' | 'ranks'>('achievements');

  if (!isOpen) return null;

  const unlockedCount = profile.achievements.filter((a) => a.unlockedAt !== null).length;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Шапка модального окна */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 rounded-2xl">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Зал Славы и Прогресс</h2>
              <p className="text-xs text-slate-400">Ваш путь гроссмейстера и боевые награды</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Переключатель вкладок */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 p-2 gap-2">
          <button
            onClick={() => setActiveTab('achievements')}
            className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition ${
              activeTab === 'achievements'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Award className="w-4 h-4" /> Достижения ({unlockedCount}/{profile.achievements.length})
          </button>
          <button
            onClick={() => setActiveTab('ranks')}
            className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition ${
              activeTab === 'ranks'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Crown className="w-4 h-4" /> Таблица Рангов
          </button>
        </div>

        {/* Контент модалки */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'achievements' && (
            <div className="grid grid-cols-1 gap-3.5">
              {profile.achievements.map((ach) => {
                const IconComponent = ICON_MAP[ach.icon] || Trophy;
                const isUnlocked = ach.unlockedAt !== null;
                const progressPercent = Math.min(100, Math.round((ach.progress / ach.maxProgress) * 100));

                return (
                  <div
                    key={ach.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isUnlocked
                        ? 'bg-indigo-950/20 border-indigo-500/30 shadow-lg shadow-indigo-950/20'
                        : 'bg-slate-950/40 border-slate-800/60 opacity-80'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`p-3 rounded-xl border flex-shrink-0 ${
                          isUnlocked
                            ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-400'
                            : 'bg-slate-800 border-slate-700 text-slate-500'
                        }`}
                      >
                        {isUnlocked ? <IconComponent className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-bold text-white text-sm sm:text-base truncate flex items-center gap-2">
                            {ach.title}
                            {isUnlocked && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
                          </h4>
                          <span className="text-xs font-mono font-bold text-slate-400">
                            {ach.progress} / {ach.maxProgress}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{ach.description}</p>

                        {/* Прогресс-бар */}
                        <div className="mt-3 w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              isUnlocked ? 'bg-gradient-to-r from-indigo-500 to-emerald-400' : 'bg-indigo-600'
                            }`}
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'ranks' && (
            <div className="space-y-3">
              {RANKS_LADDER.map((rank) => {
                const IconComponent = ICON_MAP[rank.iconName] || Crown;
                const isCurrentRank = currentRank.tier === rank.tier;
                const isAchieved = profile.elo >= rank.minElo;

                return (
                  <div
                    key={rank.tier}
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                      isCurrentRank
                        ? 'bg-indigo-950/40 border-indigo-500 ring-2 ring-indigo-500/30'
                        : isAchieved
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-slate-950/40 border-slate-900 opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className={`p-2.5 rounded-xl border ${rank.colorClass}`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-white text-sm sm:text-base">{rank.title}</h4>
                          {isCurrentRank && (
                            <span className="text-[10px] uppercase font-extrabold tracking-wider bg-indigo-600 text-white px-2 py-0.5 rounded-md">
                              Текущий
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">Требуемый рейтинг: {rank.minElo}+ ELO</p>
                      </div>
                    </div>

                    <div className="text-right">
                      {isAchieved ? (
                        <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                          Достигнут
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5" /> Закрыт
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Футер */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold rounded-xl transition"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};