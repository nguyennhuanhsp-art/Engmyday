export type SkillKey = 'listening' | 'speaking' | 'reading' | 'writing';

export interface ListeningExercise {
  id: string;
  prompt: string;
  audioText: string;
  options: string[];
  correct: number;
  hint: string;
}

export interface SpeakingExercise {
  id: string;
  prompt: string;
  question?: string;
  targetSentence: string;
  phonetic: string;
  meaning: string;
  hint: string;
}

export interface ReadingExercise {
  id: string;
  passage: string;
  vocab: { word: string; meaning: string }[];
  prompt: string;
  options: string[];
  correct: number;
  hint: string;
}

export interface WritingExercise {
  id: string;
  mode: 'order' | 'free';
  prompt: string;
  words?: string[];
  answer?: string;
  sampleAnswer?: string;
  hint: string;
}

export interface LevelData {
  id: number;
  title: string;
  cefr: string;
  subtitle: string;
  avatarVariant: 'noob' | 'explorer' | 'knight' | 'builder' | 'dj' | 'master';
  rewardPet: { id: string; name: string };
  listening: ListeningExercise[];
  speaking: SpeakingExercise[];
  reading: ReadingExercise[];
  writing: WritingExercise[];
}
