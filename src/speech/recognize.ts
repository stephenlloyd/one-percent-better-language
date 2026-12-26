type RecognitionResult = {
  transcript: string;
};

type RecognitionHandle = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function recognitionCtor(): (new () => RecognitionHandle) | null {
  if (typeof window === 'undefined') return null;
  const host = window as typeof window & {
    SpeechRecognition?: new () => RecognitionHandle;
    webkitSpeechRecognition?: new () => RecognitionHandle;
  };
  return host.SpeechRecognition ?? host.webkitSpeechRecognition ?? null;
}

export function speechRecognitionAvailable(): boolean {
  return recognitionCtor() != null;
}

export function listenOnce(lang: string, timeoutMs = 8000): Promise<RecognitionResult> {
  const Ctor = recognitionCtor();
  if (!Ctor) return Promise.reject(new Error('Speech recognition unavailable'));
  return new Promise((resolve, reject) => {
    const recognition = new Ctor();
    let settled = false;
    const finish = (error?: Error, transcript?: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        recognition.stop();
      } catch {
        // Recognition may already have ended.
      }
      if (error) reject(error);
      else resolve({ transcript: transcript ?? '' });
    };
    const timer = setTimeout(() => finish(new Error('Listening timed out')), timeoutMs);
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      finish(undefined, transcript);
    };
    recognition.onerror = (event) => finish(new Error(event.error || 'Speech recognition failed'));
    recognition.onend = () => {
      if (!settled) finish(new Error('No speech heard'));
    };
    try {
      recognition.start();
    } catch (error) {
      finish(error instanceof Error ? error : new Error('Speech recognition failed'));
    }
  });
}
