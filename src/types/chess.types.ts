export type PieceColor = 'w' | 'b';

export type RankTier = 
  | 'pawn_student'
  | 'tactical_recruit'
  | 'fork_hunter'
  | 'pin_master'
  | 'endgame_strategist'
  | 'grandmaster_of_mates'
  | 'immortal_combinator';

export interface RankInfo {
  tier: RankTier;
  title: string;
  minElo: number;
  iconName: string;
  colorClass: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
  progress: number;
  maxProgress: number;
}

// --- Тактика ---
export type TacticsCategory = 'mate_in_1_2' | 'endgame' | 'motifs';

export interface TacticalPuzzle {
  id: string;
  fen: string;
  solution: string[];
  rating: number;
  theme: TacticsCategory;
  description: string;   // Задание
  explanation?: string;   // Пояснение мотива (после победы)
}

// --- Дебюты ---
export type OpeningCategory = 
  | 'open'
  | 'semi_open'
  | 'closed'
  | 'semi_closed'
  | 'flank_and_rare';

export type StepType = 'watch' | 'guided' | 'drill';

export interface MoveExplanation {
  moveSan: string;
  from: string;
  to: string;
  explanation: string;
  arrows?: [string, string, string?][];
  highlightSquares?: string[];
}

export interface BlunderTrap {
  triggerMoveSan: string;
  fenBefore: string;
  blunderFeedback: string;
  refutationMoves: string[];
}

export interface OpeningData {
  id: string;
  name: string;
  eco: string;
  category: OpeningCategory;
  playerColor: 'white' | 'black';
  initialFen: string;
  moves: MoveExplanation[];
  strategicIdeas: string[];
  blunderTraps: BlunderTrap[];
}

export interface OpeningProgress {
  openingId?: string;
  stars: number;
  completedSteps: {
    watch: boolean;
    guided: boolean;
    drill: boolean;
  };
}

// --- Профиль игрока ---
export interface PlayerProfile {
  elo: number;
  highestElo: number;
  currentStreak: number;
  bestStreak: number;
  solvedPuzzlesCount: number;
  failedPuzzlesCount: number;
  themeStats: Partial<Record<TacticsCategory, { solved: number; failed: number }>>;
  openingProgress: Record<string, OpeningProgress>;
  achievements: Achievement[];
}