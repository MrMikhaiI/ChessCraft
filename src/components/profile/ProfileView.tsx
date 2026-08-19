import React, { useState, useRef } from 'react';
import { usePlayer } from '../../hooks/usePlayer';
import { RANKS_LADDER } from '../../constants/ranksAndAchievements';
import { ShareCardModal } from './ShareCardModal';
import { 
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
  Lock,
  RotateCcw,
  Timer,
  Upload,
  Download,
  Share2
} from 'lucide-react';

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
  Timer,
};

export const ProfileView: React.FC = () => {
  const { profile, currentRank, resetProgress, importProfile } = usePlayer();
  const [activeTab, setActiveTab] = useState<'achievements' | 'ranks'>('achievements');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleReset = () => {
    if (window.confirm('Вы уверены, что хотите сбросить весь прогресс, рейтинг ELO и достижения?')) {
      resetProgress();
    }
  };

  const handleExportProfile = () => {
    try {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(profile, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `chesscraft_profile_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e) {
      alert('Ошибка при экспорте: ' + (e as Error).message);
    }
  };

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        const success = importProfile(parsed);
        if (success) {
          alert('Профиль успешно импортирован!');
        } else {
          alert('Ошибка: файл не является корректным профилем ChessCraft.');
        }
      } catch (err) {
        alert('Не удалось прочитать JSON файл: ' + (err as Error).message);
      }
    };
    reader.readAsText(file);
  };

  const unlockedCount = profile.achievements.filter((a) => a.unlockedAt !== null).length;
  const totalCount = profile.achievements.length;

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".json" 
        className="hidden" 
      />

      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-md relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 flex-shrink-0">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-lg border font-bold uppercase tracking-wider ${currentRank.colorClass}`}>
                  {currentRank.title}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Зал Славы и Достижения
              </h2>
            </div>
          </div>

          {/* Панель экспорта, импорта, шеринга и сброса */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition"
              title="Создать карточку достижений"
            >
              <Share2 className="w-3.5 h-3.5" /> Поделиться
            </button>

            <button
              onClick={handleExportProfile}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-xl text-xs font-semibold transition shadow-sm"
              title="Экспортировать профиль в JSON"
            >
              <Upload className="w-3.5 h-3.5 text-indigo-400" /> Экспорт
            </button>

            <button
              onClick={handleImportClick}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-xl text-xs font-semibold transition shadow-sm"
              title="Импортировать профиль из JSON"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" /> Импорт
            </button>

            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-500/30 rounded-xl text-xs font-semibold transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Сбросить
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 border-t border-slate-800/80 pt-6">
          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold uppercase">Рейтинг ELO</span>
            <div className="text-2xl sm:text-3xl font-black text-white mt-0.5">{profile.elo}</div>
            <span className="text-[11px] text-slate-500">Пик: {profile.highestElo} ELO</span>
          </div>

          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold uppercase">Стрик побед</span>
            <div className="text-2xl sm:text-3xl font-black text-amber-400 mt-0.5 flex items-center gap-1.5">
              <Flame className="w-6 h-6 fill-amber-500 text-amber-500" />
              {profile.currentStreak}
            </div>
            <span className="text-[11px] text-slate-500">Рекорд: {profile.bestStreak} 🔥</span>
          </div>

          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold uppercase">Решено задач</span>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-0.5">{profile.solvedPuzzlesCount}</div>
            <span className="text-[11px] text-slate-500">Ошибок: {profile.failedPuzzlesCount}</span>
          </div>

          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold uppercase">Достижения</span>
            <div className="text-2xl sm:text-3xl font-black text-purple-400 mt-0.5">
              {unlockedCount} / {totalCount}
            </div>
            <span className="text-[11px] text-slate-500">
              {Math.round((unlockedCount / totalCount) * 100)}% получено
            </span>
          </div>
        </div>
      </div>

      <div className="flex bg-slate-900 border border-slate-800 rounded-2xl p-1.5 gap-1.5">
        <button
          onClick={() => setActiveTab('achievements')}
          className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition ${
            activeTab === 'achievements'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Award className="w-4 h-4" /> Достижения ({unlockedCount}/{totalCount})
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

      {activeTab === 'achievements' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {profile.achievements.map((ach) => {
            const IconComponent = ICON_MAP[ach.icon] || Trophy;
            const isUnlocked = ach.unlockedAt !== null;
            const progressPercent = Math.min(100, Math.round((ach.progress / ach.maxProgress) * 100));

            return (
              <div
                key={ach.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isUnlocked
                    ? 'bg-slate-900/90 border-amber-500/30 shadow-md shadow-amber-500/5'
                    : 'bg-slate-900/50 border-slate-800/80 opacity-75'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isUnlocked
                        ? 'bg-gradient-to-tr from-amber-400 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'
                        : 'bg-slate-800 text-slate-600'
                    }`}
                  >
                    {isUnlocked ? <IconComponent className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`font-bold text-sm truncate ${isUnlocked ? 'text-white' : 'text-slate-400'}`}>
                        {ach.title}
                      </h4>
                      {isUnlocked && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
                    </div>

                    <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                      {ach.description}
                    </p>

                    <div className="mt-3">
                      <div className="flex justify-between text-[10px] text-slate-500 font-mono mb-1">
                        <span>Прогресс</span>
                        <span>{ach.progress} / {ach.maxProgress}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 rounded-full ${
                            isUnlocked ? 'bg-amber-400' : 'bg-indigo-600'
                          }`}
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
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

      {/* Модальное окно создания карточки шеринга */}
      <ShareCardModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        profile={profile}
        currentRank={currentRank}
      />
    </div>
  );
};