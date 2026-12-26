import type { Phrase } from './types';

export type ScriptMode = 'romaji' | 'both' | 'kana';

export type ScriptChip = {
  id: string;
  kana: string;
  romaji: string;
};

const DIGRAPHS: Record<string, string> = {
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo',
  しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho',
  にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo',
  みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo',
  ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo',
  びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
  キャ: 'kya', キュ: 'kyu', キョ: 'kyo',
  シャ: 'sha', シュ: 'shu', ショ: 'sho',
  チャ: 'cha', チュ: 'chu', チョ: 'cho',
  ニャ: 'nya', ニュ: 'nyu', ニョ: 'nyo',
  ヒャ: 'hya', ヒュ: 'hyu', ヒョ: 'hyo',
  ミャ: 'mya', ミュ: 'myu', ミョ: 'myo',
  リャ: 'rya', リュ: 'ryu', リョ: 'ryo',
  ギャ: 'gya', ギュ: 'gyu', ギョ: 'gyo',
  ジャ: 'ja', ジュ: 'ju', ジョ: 'jo',
  ビャ: 'bya', ビュ: 'byu', ビョ: 'byo',
  ピャ: 'pya', ピュ: 'pyu', ピョ: 'pyo',
};

const MONO: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'wo', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
  ゃ: 'ya', ゅ: 'yu', ょ: 'yo',
  ア: 'a', イ: 'i', ウ: 'u', エ: 'e', オ: 'o',
  カ: 'ka', キ: 'ki', ク: 'ku', ケ: 'ke', コ: 'ko',
  サ: 'sa', シ: 'shi', ス: 'su', セ: 'se', ソ: 'so',
  タ: 'ta', チ: 'chi', ツ: 'tsu', テ: 'te', ト: 'to',
  ナ: 'na', ニ: 'ni', ヌ: 'nu', ネ: 'ne', ノ: 'no',
  ハ: 'ha', ヒ: 'hi', フ: 'fu', ヘ: 'he', ホ: 'ho',
  マ: 'ma', ミ: 'mi', ム: 'mu', メ: 'me', モ: 'mo',
  ヤ: 'ya', ユ: 'yu', ヨ: 'yo',
  ラ: 'ra', リ: 'ri', ル: 'ru', レ: 're', ロ: 'ro',
  ワ: 'wa', ヲ: 'wo', ン: 'n',
  ガ: 'ga', ギ: 'gi', グ: 'gu', ゲ: 'ge', ゴ: 'go',
  ザ: 'za', ジ: 'ji', ズ: 'zu', ゼ: 'ze', ゾ: 'zo',
  ダ: 'da', ヂ: 'ji', ヅ: 'zu', デ: 'de', ド: 'do',
  バ: 'ba', ビ: 'bi', ブ: 'bu', ベ: 'be', ボ: 'bo',
  パ: 'pa', ピ: 'pi', プ: 'pu', ペ: 'pe', ポ: 'po',
  ヴ: 'vu', ァ: 'a', ィ: 'i', ゥ: 'u', ェ: 'e', ォ: 'o',
  ャ: 'ya', ュ: 'yu', ョ: 'yo', ッ: '', っ: '',
};

export function readingOf(kana: string, romaji?: string): string {
  const reading = romaji?.trim();
  if (reading) return reading;
  return romanizeKana(kana) || kana;
}

export function scriptLabel(kana: string, romaji: string | undefined, mode: ScriptMode): string {
  const reading = readingOf(kana, romaji);
  if (!reading || reading === kana) return kana;
  if (mode === 'romaji') return reading;
  if (mode === 'kana') return kana;
  return `${kana}\n${reading}`;
}

export function chipLabel(chip: ScriptChip, mode: ScriptMode): string {
  return scriptLabel(chip.kana, chip.romaji, mode);
}

function normalizeReading(value: string): string {
  return value.toLowerCase().replace(/[^a-z]/g, '');
}

export function romanizeKana(text: string): string {
  let out = '';
  const chars = [...text];
  for (let i = 0; i < chars.length; i += 1) {
    const pair = `${chars[i]}${chars[i + 1] ?? ''}`;
    if (DIGRAPHS[pair]) {
      out += DIGRAPHS[pair];
      i += 1;
      continue;
    }
    const ch = chars[i];
    if (ch === 'っ' || ch === 'ッ') {
      const nextPair = `${chars[i + 1] ?? ''}${chars[i + 2] ?? ''}`;
      const next = DIGRAPHS[nextPair] || MONO[chars[i + 1] ?? ''] || '';
      out += next[0] ?? '';
      continue;
    }
    if (ch === 'ー') {
      out += out.slice(-1);
      continue;
    }
    if (MONO[ch] != null) {
      out += MONO[ch];
      continue;
    }
    if (/[、。．，・\s]/.test(ch)) continue;
    out += ch;
  }
  return out;
}

const PUNCT = /[¿?¡!.,;:…、。．，・「」『』（）()？！]/g;

function tokensOf(value: string): string[] {
  return value
    .replace(PUNCT, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

export function japaneseChips(item: Phrase): ScriptChip[] {
  const romajiWords = tokensOf(item.romaji || readingOf(item.target));
  const kanaWords = tokensOf(item.target);
  const stamp = (chips: ScriptChip[]) => chips.map((chip, index) => ({ ...chip, id: `${item.id}:${index}` }));
  if (romajiWords.length >= 2 && kanaWords.length === romajiWords.length) {
    return stamp(
      romajiWords.map((romaji, index) => ({
        id: `${index}`,
        kana: kanaWords[index],
        romaji,
      })),
    );
  }
  if (romajiWords.length >= 2) {
    const aligned = alignWords(item.target, romajiWords);
    if (aligned) return stamp(aligned);
  }
  const units = kanaUnits(item.target);
  if (units.length >= 2) {
    return stamp(
      units.map((kana, index) => ({
        id: `${index}`,
        kana,
        romaji: romanizeKana(kana) || kana,
      })),
    );
  }
  const romaji = readingOf(item.target, item.romaji);
  return [{ id: `${item.id}:0`, kana: item.target, romaji }];
}

function kanaUnits(text: string): string[] {
  const chars = [...text.replace(PUNCT, '').replace(/\s+/g, '')];
  const units: string[] = [];
  for (let i = 0; i < chars.length; i += 1) {
    const pair = `${chars[i]}${chars[i + 1] ?? ''}`;
    if (DIGRAPHS[pair]) {
      units.push(pair);
      i += 1;
      continue;
    }
    if (chars[i] === 'っ' || chars[i] === 'ッ') {
      const nextPair = `${chars[i + 1] ?? ''}${chars[i + 2] ?? ''}`;
      if (DIGRAPHS[nextPair]) {
        units.push(`${chars[i]}${nextPair}`);
        i += 2;
      } else if (chars[i + 1]) {
        units.push(`${chars[i]}${chars[i + 1]}`);
        i += 1;
      }
      continue;
    }
    if (chars[i] === 'ー' && units.length > 0) {
      units[units.length - 1] += 'ー';
      continue;
    }
    if (MONO[chars[i]] || chars[i] === 'ー') units.push(chars[i]);
  }
  return units;
}

function readingVariants(kana: string): string[] {
  const base = normalizeReading(romanizeKana(kana));
  const variants = new Set<string>([base]);
  const chars = [...kana];
  const last = chars[chars.length - 1];
  const head = romanizeKana(chars.slice(0, -1).join(''));
  if (last === 'は' || last === 'ハ') {
    variants.add(normalizeReading(`${head}wa`));
    variants.add(normalizeReading(`${head}ha`));
  }
  if (last === 'へ' || last === 'ヘ') {
    variants.add(normalizeReading(`${head}e`));
    variants.add(normalizeReading(`${head}he`));
  }
  if (last === 'を' || last === 'ヲ') {
    variants.add(normalizeReading(`${head}o`));
    variants.add(normalizeReading(`${head}wo`));
  }
  const swaps: [RegExp, string][] = [
    [/shi/g, 'si'],
    [/chi/g, 'ti'],
    [/tsu/g, 'tu'],
    [/fu/g, 'hu'],
    [/ji/g, 'zi'],
    [/sha/g, 'sya'],
    [/shu/g, 'syu'],
    [/sho/g, 'syo'],
    [/cha/g, 'tya'],
    [/chu/g, 'tyu'],
    [/cho/g, 'tyo'],
    [/ja/g, 'zya'],
    [/ju/g, 'zyu'],
    [/jo/g, 'zyo'],
  ];
  for (const value of [...variants]) {
    for (const [pattern, replacement] of swaps) {
      variants.add(value.replace(pattern, replacement));
    }
  }
  return [...variants];
}

function alignWords(target: string, words: string[]): ScriptChip[] | null {
  let rest = [...target.replace(PUNCT, '').replace(/\s+/g, '')].join('');
  const chips: ScriptChip[] = [];
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index];
    const want = normalizeReading(word);
    let take = '';
    while (rest && !readingVariants(take).includes(want)) {
      take += rest[0];
      rest = rest.slice(1);
      if (take.length > 18) return null;
    }
    if (!readingVariants(take).includes(want)) return null;
    chips.push({ id: `${index}`, kana: take, romaji: word });
  }
  return rest.length === 0 ? chips : null;
}

export function findPhrase(pool: Phrase[], value: string): Phrase | undefined {
  return pool.find((item) => item.target === value || item.romaji === value || item.en === value);
}
