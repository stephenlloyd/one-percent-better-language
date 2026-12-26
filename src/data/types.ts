export type LanguageId = 'pt-PT' | 'es-ES' | 'ja-JP' | 'fr-FR';
export type VoiceId = 'female' | 'male';
export type MasteryGate = 85 | 90 | 100;

export type Phrase = {
  target: string;
  en: string;
  romaji?: string;
};

export type ListenPick = {
  type: 'listen-pick';
  prompt: string;
  phraseId: string;
  choices: string[];
  answer: string;
};

export type BuildStep = {
  type: 'build';
  prompt: string;
  phraseId: string;
  tokens: string[];
  extras: string[];
};

export type ClozeStep = {
  type: 'cloze';
  phraseId: string;
  before: string;
  after: string;
  answer: string;
  choices: string[];
};

export type MatchStep = {
  type: 'match';
  pairs: { left: string; right: string; phraseId: string }[];
};

export type RecallStep = {
  type: 'recall';
  phraseId: string;
  choices: string[];
  answer: string;
};

export type Drill = ListenPick | BuildStep | ClozeStep | MatchStep | RecallStep;

export type LanguageMeta = {
  id: LanguageId;
  label: string;
  short: string;
  badge: string;
};
