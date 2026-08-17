import type { RankInfo, Achievement } from '../types/chess.types';

export const RANKS_LADDER: RankInfo[] = [
  {
    tier: 'pawn_student',
    title: 'Пешечный Новичок',
    minElo: 0,
    iconName: 'Shield',
    colorClass: 'text-slate-400 border-slate-700 bg-slate-800/40',
  },
  {
    tier: 'tactical_recruit',
    title: 'Тактический Рекрут',
    minElo: 800,
    iconName: 'Swords',
    colorClass: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  },
  {
    tier: 'fork_hunter',
    title: 'Ловец Вилок',
    minElo: 1400,
    iconName: 'Crosshair',
    colorClass: 'text-sky-400 border-sky-500/30 bg-sky-500/10',
  },
  {
    tier: 'pin_master',
    title: 'Мастер Связок',
    minElo: 2000,
    iconName: 'Zap',
    colorClass: 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10',
  },
  {
    tier: 'endgame_strategist',
    title: 'Архитектор Эндшпиля',
    minElo: 2600,
    iconName: 'Crown',
    colorClass: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
  },
  {
    tier: 'grandmaster_of_mates',
    title: 'Гроссмейстер Матов',
    minElo: 3300,
    iconName: 'Flame',
    colorClass: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
  },
  {
    tier: 'immortal_combinator',
    title: 'Бессмертный Комбинатор',
    minElo: 4000,
    iconName: 'Sparkles',
    colorClass: 'text-rose-400 border-rose-500/30 bg-rose-500/10 shadow-lg shadow-rose-500/20 animate-pulse',
  },
];

export const getRankByElo = (elo: number): RankInfo => {
  const sorted = [...RANKS_LADDER].sort((a, b) => b.minElo - a.minElo);
  return sorted.find((r) => elo >= r.minElo) || RANKS_LADDER[0];
};

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_blood',
    title: 'Первая искра',
    description: 'Решите свою первую тактическую задачу',
    icon: 'Zap',
    unlockedAt: null,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'cold_calculation',
    title: 'Холодный расчёт',
    description: 'Решите 5 задач подряд без ошибок',
    icon: 'Crosshair',
    unlockedAt: null,
    progress: 0,
    maxProgress: 5,
  },
  {
    id: 'combo_machine_gun',
    title: 'Комбо-пулемёт',
    description: 'Наберите стрик из 12 задач подряд с множителем x3.0',
    icon: 'Flame',
    unlockedAt: null,
    progress: 0,
    maxProgress: 12,
  },
  {
    id: 'tactical_sniper',
    title: 'Тактический снайпер',
    description: 'Решите 25 любых тактических задач',
    icon: 'Swords',
    unlockedAt: null,
    progress: 0,
    maxProgress: 25,
  },
  {
    id: 'mate_threat',
    title: 'Гроза королей',
    description: 'Поставьте 10 матов в 1-2 хода',
    icon: 'Crown',
    unlockedAt: null,
    progress: 0,
    maxProgress: 10,
  },
  {
    id: 'endgame_king',
    title: 'Король эндшпиля',
    description: 'Решите 10 позиций в пешечных и ладейных окончаниях',
    icon: 'ShieldCheck',
    unlockedAt: null,
    progress: 0,
    maxProgress: 10,
  },
  {
    id: 'theory_master',
    title: 'Магистр теории',
    description: 'Изучите 3 дебюта на максимум (по 3 звезды)',
    icon: 'BookOpen',
    unlockedAt: null,
    progress: 0,
    maxProgress: 3,
  },
  {
    id: 'grandmaster_club',
    title: 'Элитный клуб',
    description: 'Достигните рейтинга 2000+ ELO',
    icon: 'Sparkles',
    unlockedAt: null,
    progress: 0,
    maxProgress: 2000,
  },
];