export type LanguageId = 'pt-PT' | 'es-ES' | 'ja-JP' | 'fr-FR' | 'it-IT' | 'de-DE';
export type VoiceId = 'female' | 'male';
export type MasteryGate = 85 | 90 | 100;
export type ScriptMode = 'romaji' | 'both' | 'kana';
export type LessonKind = 'full' | 'reading' | 'soon';

export type Phrase = {
  id: string;
  target: string;
  en: string;
  romaji?: string;
};

export type LessonRecord = {
  n: number;
  kind: LessonKind;
  focus: string;
  items: Phrase[];
  reading: Phrase[];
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
  joiner: string;
  chips?: { id: string; kana: string; romaji: string }[];
};

export type ClozeStep = {
  type: 'cloze';
  phraseId: string;
  before: string;
  after: string;
  answer: string;
  choices: string[];
  chips?: { id: string; kana: string; romaji: string }[];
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

export type ReadStep = {
  type: 'read';
  phraseId: string;
  choices: string[];
  answer: string;
};

export type SpeakStep = {
  type: 'speak';
  phraseId: string;
};

export type Drill = ListenPick | BuildStep | ClozeStep | MatchStep | RecallStep | ReadStep | SpeakStep;

export type LanguageMeta = {
  id: LanguageId;
  label: string;
  short: string;
  badge: string;
  levels: number[];
};
