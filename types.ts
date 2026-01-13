export interface Word {
  id: string;
  term: string;       // The English word (e.g., "Apple")
  definition: string; // The Chinese definition (e.g., "苹果")
  mastered: boolean;
  
  // Manual Review List (Notebook)
  inReviewList: boolean; // true if the user manually marked it as "hard/needs review"
}

export enum GameMode {
  INPUT = 'INPUT',
  MEMORY = 'MEMORY',
  SPELLING = 'SPELLING',
  FLASHCARDS = 'FLASHCARDS',
  QUIZ = 'QUIZ',
  REVIEW = 'REVIEW' // "Weak Words" Notebook
}

export enum MemoryCardType {
  TERM = 'TERM',
  DEFINITION = 'DEFINITION'
}

export interface MemoryCard {
  id: string;
  wordId: string;
  content: string;
  type: MemoryCardType;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface GeminiConfig {
  apiKey: string;
}