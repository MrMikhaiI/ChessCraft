import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import type { PlayerProfile } from '../../types/chess.types';
import { RANKS_LADDER } from '../../constants/ranksAndAchievements';
import { 
  X, 
  Download, 
  Copy, 
  Check, 
  Zap, 
  Flame, 
  Crown,
  Sparkles,
  Loader2
} from 'lucide-react';

export type RankInfo = typeof RANKS_LADDER[number];

interface ShareCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  currentRank: RankInfo;
}

export const ShareCardModal: React.FC<ShareCardModalProps> = ({
  isOpen,
  onClose,
  profile,
  currentRank,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  if (!isOpen) return null;

  const unlockedCount = profile.achievements.filter((a) => a.unlockedAt !== null).length;
  const totalCount = profile.achievements.length;
  const winRate = profile.solvedPuzzlesCount + profile.failedPuzzlesCount > 0
    ? Math.round((profile.solvedPuzzlesCount / (profile.solvedPuzzlesCount + profile.failedPuzzlesCount)) * 100)
    : 100;

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      setIsDownloading(true);
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = `chesscraft_stats_${profile.elo}elo.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Ошибка экспорта картинки:', err);
      alert('Не удалось сформировать изображение. Попробуйте снова.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopyImage = async () => {
    if (!cardRef.current) return;
    try {
      setIsDownloading(true);
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });

      const response = await fetch(dataUrl);
      const blob = await response.blob();

      if (navigator.clipboard && navigator.clipboard.write) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ]);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2500);
      } else {
        throw new Error('Буфер обмена не поддерживается');
      }
    } catch (err) {
      console.warn('Clipboard write error fallback:', err);
      handleDownload();
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-6 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 rounded-xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Карточка игрока</h3>
              <p className="text-xs text-slate-400">Поделитесь своими шахматными достижениями</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-xl transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ПРЕДПРОСМОТР КАРТОЧКИ */}
        <div className="flex justify-center overflow-x-auto py-1">
          <div
            ref={cardRef}
            className="w-[420px] bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/80 border-2 border-indigo-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden select-none text-left flex-shrink-0"
          >
            <div className="absolute -top-16 -right-16 w-44 h-44 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between relative z-10 border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/40">
                  <Zap className="w-4 h-4 text-white fill-white" />
                </div>
                <span className="font-black text-base tracking-tight text-white">ChessCraft</span>
              </div>
              <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-400/80 bg-indigo-950/60 border border-indigo-800/50 px-2 py-0.5 rounded-md">
                Tactics & Openings
              </span>
            </div>

            <div className="flex items-center gap-4 mt-5 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 p-0.5 shadow-xl shadow-indigo-500/30 flex-shrink-0">
                <div className="w-full h-full bg-slate-950/80 rounded-[14px] flex items-center justify-center">
                  <Crown className="w-8 h-8 text-amber-400" />
                </div>
              </div>
              <div>
                <span className={`text-[10px] px-2 py-0.5 rounded-md border font-extrabold uppercase tracking-wider ${currentRank.colorClass}`}>
                  {currentRank.title}
                </span>
                <div className="text-3xl font-black text-white tracking-tight mt-1 flex items-baseline gap-1.5">
                  <span>{profile.elo}</span>
                  <span className="text-xs text-slate-500 font-normal">ELO</span>
                </div>
                <span className="text-[11px] text-slate-400">Пиковый рейтинг: {profile.highestElo} ELO</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 mt-5 relative z-10">
              <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-3 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Стрик</span>
                <div className="text-xl font-black text-amber-400 mt-0.5 flex items-center justify-center gap-1">
                  <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                  {profile.bestStreak}
                </div>
                <span className="text-[9px] text-slate-500">Рекорд 🔥</span>
              </div>

              <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-3 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Решено</span>
                <div className="text-xl font-black text-emerald-400 mt-0.5">
                  {profile.solvedPuzzlesCount}
                </div>
                <span className="text-[9px] text-slate-500">{winRate}% точность</span>
              </div>

              <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-3 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Награды</span>
                <div className="text-xl font-black text-purple-400 mt-0.5">
                  {unlockedCount}/{totalCount}
                </div>
                <span className="text-[9px] text-slate-500">
                  {Math.round((unlockedCount / totalCount) * 100)}% получено
                </span>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 relative z-10 font-mono">
              <span>chess-craft-six.vercel.app</span>
              <span>⚡ Master your chess</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={handleCopyImage}
            disabled={isDownloading}
            className="flex-1 py-3 px-4 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border border-slate-700 transition shadow-sm"
          >
            {isCopied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" /> Скопировано!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-indigo-400" /> Копировать картинку
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition"
          >
            {isDownloading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Генерация...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" /> Скачать PNG
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};