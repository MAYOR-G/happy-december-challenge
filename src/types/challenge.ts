export type AppMode = 'quiz' | 'practical';
export type AgeGroupId = '9-12' | '13-19';
export type TeenBoardDeck = 'main' | 'tiebreaker';
export type OptionKey = 'A' | 'B' | 'C' | 'D';

export interface QuizQuestion {
  id: number;
  code?: string;
  part: string;
  category: string;
  iconKey: string;
  question: string;
  options: Record<OptionKey, string>;
  correctOption: OptionKey;
  correctAnswerText: string;
  reinforcingFact: string;
  wrongFeedback: string;
}

export interface QuestionResult {
  status: 'correct' | 'incorrect';
  selectedOption: OptionKey;
  answeredAt: number;
}

export type QuizProgressMap = Record<number, QuestionResult>;

export interface PracticalFocusPoint {
  title: string;
  detail: string;
}

export interface PracticalChallengeSpec {
  ageGroup: AgeGroupId;
  ageLabel: string;
  groupName: string;
  trackTitle: string;
  headline: string;
  brief: string;
  goalNote: string;
  focusPoints: PracticalFocusPoint[];
  stageNote: string;
  defaultTimerSeconds: number;
}

export interface PracticalChallengesData {
  challenges: Record<AgeGroupId, PracticalChallengeSpec>;
  timerPresetsSeconds: number[];
}

export interface PersistedChallengeState {
  version: 3;
  mode: AppMode;
  selectedAgeGroup: AgeGroupId | null;
  teenBoardDeck: TeenBoardDeck;
  soundMuted: boolean;
  quizProgress: Record<AgeGroupId, QuizProgressMap>;
  tieBreakerProgress: QuizProgressMap;
  practical: {
    ageGroup: AgeGroupId;
    timerDurationSeconds: number;
  };
}
