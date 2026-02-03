export type Category = 'array' | 'dp' | 'graph' | 'tree' | 'misc';
export type PracticeMode = 'visible' | 'blind';
export type ErrorCategory = 'spacing' | 'brace' | 'keyword' | 'operator' | 'indentation' | 'typo';

export interface Algorithm {
  id: string;
  name: string;
  category: Category;
  code: string;
  createdAt: number;
}

export interface CharacterMistake {
  char: string;
  count: number;
}

export interface KeywordMistake {
  keyword: string;
  count: number;
}

export interface LineMistake {
  lineNumber: number;
  errorCount: number;
  lineContent: string;
}

export interface MistakeAnalysis {
  characterMistakes: CharacterMistake[];
  keywordMistakes: KeywordMistake[];
  lineMistakes: LineMistake[];
  indentationErrors: number;
  bracketErrors: number;
}

export interface BlindModeAnalysis {
  lineRecallRate: number;
  forgottenLines: number[];
  invertedConditionLines: number[];
  lineMismatchScore: number;
}

// Event-level tracking for raw/recovered/final mistake detection
export interface TypingEvent {
  time: number;
  expectedChar: string;
  typedChar: string;
  isCorrectInitial: boolean;
  corrected: boolean;
  correctedAt?: number;
  correctionTimeMs?: number;
  errorCategory: ErrorCategory | null;
}

export interface CategoryStats {
  raw: number;
  recovered: number;
  final: number;
}

export interface LineEventStats {
  rawMistakes: number;
  recoveredMistakes: number;
  finalMistakes: number;
  backspaces: number;
  pauses: number[];
}

export interface EventSummary {
  rawMistakesTotal: number;
  recoveredMistakesTotal: number;
  finalMistakesTotal: number;
  recoveryRate: number;
  totalBackspaces: number;
  longestPauseMs: number;
  categories: Record<ErrorCategory, CategoryStats>;
  lineStats: Record<number, LineEventStats>;
  habitStrengths: Record<ErrorCategory, number>;
}

export interface FormattingScore {
  spacing: number;
  indentation: number;
  bracesStyle: number;
  capitalization: number;
  namingConventions: number;
  overall: number;
}

export interface PausePoint {
  position: number;
  durationMs: number;
  lineNumber?: number;
}

export interface SessionMistakeHistory {
  date: number;
  wrongCharacters: Record<string, number>;
  wrongKeywords: Record<string, number>;
  lineMistakes: Record<number, string>;
  pausePoints: Record<number, number>;
  formattingScore: FormattingScore;
  suggestions: string[];
}

export interface TypingSession {
  id: string;
  algorithmId: string;
  algorithmName: string;
  mode: PracticeMode;
  rawWpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
  timeMs: number;
  totalChars: number;
  correctChars: number;
  mistakes: MistakeAnalysis;
  blindAnalysis?: BlindModeAnalysis;
  formattingScore?: FormattingScore;
  pausePositions: number[];
  pauseInfos?: PausePoint[];
  longestPauseMs: number;
  mistakeHistory?: SessionMistakeHistory;
  eventSummary?: EventSummary;
  completedAt: number;
}

export interface ModeStats {
  lastWpm: number;
  bestWpm: number;
  avgWpm: number;
  lastAccuracy: number;
  bestAccuracy: number;
  avgAccuracy: number;
  attempts: number;
}

export interface AlgorithmStats {
  totalAttempts: number;
  averageAccuracy: number;
  averageWpm: number;
  bestWpm: number;
  visibleStats: ModeStats;
  blindStats: ModeStats;
  lastPracticed: number | null;
  nextRecommendedPractice: number | null;
  recommendationReason: string;
  mistakeHeatmap: { char: string; count: number }[];
  sessions: TypingSession[];
}
