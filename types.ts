// FIX: Implemented the application's type definitions to resolve widespread module and type-checking errors across the codebase.
export type ClassLevel = string;

export type View = 'dashboard' | 'activities' | 'students';

export interface Option {
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  question: string;
  options: Option[];
}

export interface SubQuestion {
    text: string;
}

export interface Exercise {
  id: string;
  title: string;
  statement: string;
  sub_questions: SubQuestion[];
}

export interface ActivityChapter {
  level: ClassLevel;
  chapter: string;
  quiz: Question[];
  exercises: Exercise[];
}

export interface QuizResult {
  score: number;
  answers: Record<string, number>; // questionId: optionIndex
}

export interface Progression {
  chapterId: string;
  chapter: string;
  timestamp: number;
  results: {
    quiz: QuizResult;
    exercisesFeedback: Record<string, string>; // exerciseId: feedback
    durationSeconds?: number;
  };
}

export interface Student {
  name: string;
  progressions: Progression[];
}

export interface ClassData {
  activities: Record<string, ActivityChapter>; // chapterId: data
  students: Record<string, Student>; // studentId: data
}

export type Database = Record<ClassLevel, ClassData>;

export interface AppState {
  db: Database;
  currentClassId: ClassLevel;
  currentView: View;
}

// FIX: Added ChapterStats and related types. They were defined in analysisService.ts but used in App.tsx, causing an import error.
export interface QuizQuestionStat {
    questionId: string;
    questionText: string;
    attempts: number;
    correct: number;
    successRate: number;
}

export interface ExerciseFeedbackStat {
    exerciseId: string;
    exerciseTitle: string;
    feedbackCounts: {
        Facile: number;
        Moyen: number;
        Difficile: number;
    };
    totalFeedback: number;
}

export interface ChapterStats {
    totalAttempts: number;
    averageScore: number;
    averageDuration: number; // in seconds
    quizStats: QuizQuestionStat[];
    exerciseStats: ExerciseFeedbackStat[];
    easiestQuestion: QuizQuestionStat | null;
    hardestQuestion: QuizQuestionStat | null;
    mostDifficultExercise: ExerciseFeedbackStat | null;
}