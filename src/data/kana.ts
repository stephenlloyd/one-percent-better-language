import { kanaDetail } from './kanaDetails';

export type KanaCard = {
  id: string;
  script: 'hiragana' | 'katakana';
  kana: string;
  romaji: string;
  hook: string;
  shape: string;
  example: string;
  exampleRomaji: string;
  exampleGloss: string;
};

export type KanaSet = {
  id: string;
  script: 'hiragana' | 'katakana';
  title: string;
  cards: KanaCard[];
};

const HIRA: [string, string, string][] = [
  ['あ', 'a', 'An apple with a stem that looks like this open shape.'],
  ['い', 'i', 'Two eel strokes standing side by side.'],
  ['う', 'u', 'A side view of a face saying “oo”.'],
  ['え', 'e', 'An exotic bird with a long neck.'],
  ['お', 'o', 'An olive on a toothpick, with a loop.'],
  ['か', 'ka', 'A kite with a tail cutting across the sky.'],
  ['き', 'ki', 'A key with two teeth and a loop.'],
  ['く', 'ku', 'A cuckoo beak opening to the left.'],
  ['け', 'ke', 'A keg with a tap on the side.'],
  ['こ', 'ko', 'Two short lines, like a pair of coins.'],
  ['さ', 'sa', 'A fishing hook that caught a sardine.'],
  ['し', 'shi', 'A fishing hook, or a smile seen from the side.'],
  ['す', 'su', 'A swirl of soup with a loop in the bowl.'],
  ['せ', 'se', 'A mouth saying “seh”, with teeth showing.'],
  ['そ', 'so', 'A zigzag stitch sewn down a seam.'],
  ['た', 'ta', 'A handwritten t and a, sitting together.'],
  ['ち', 'chi', 'A cheerleader kicking one leg high.'],
  ['つ', 'tsu', 'A tsunami wave curling over.'],
  ['て', 'te', 'A ten-pin, or a hand reaching out.'],
  ['と', 'to', 'A toe with a splinter sticking out.'],
  ['な', 'na', 'A knot tied beside a cross.'],
  ['に', 'ni', 'A needle beside a knee.'],
  ['ぬ', 'nu', 'Noodles twisted into one loop.'],
  ['ね', 'ne', 'A curled tail, like a cat saying “neh”.'],
  ['の', 'no', 'A “no” sign: one swirl inside a circle.'],
  ['は', 'ha', 'A person laughing “ha ha”, with a post beside them.'],
  ['ひ', 'hi', 'A smiling mouth saying “hee”.'],
  ['ふ', 'fu', 'Mount Fuji, with a peak and two clouds.'],
  ['へ', 'he', 'A hill, the simplest slope.'],
  ['ほ', 'ho', 'A person laughing, plus one extra line on the post.'],
  ['ま', 'ma', 'A mast with two yards and a loop of rope.'],
  ['み', 'mi', 'The number 21, or a path that turns twice.'],
  ['む', 'mu', 'A cow’s face saying “moo”, with a loop.'],
  ['め', 'me', 'A swirl that looks like an eye, “me”.'],
  ['も', 'mo', 'A fish hook with two extra catches. More, “mo”.'],
  ['や', 'ya', 'A yak with horns swept to the side.'],
  ['ゆ', 'yu', 'A unique fish swimming through a hook.'],
  ['よ', 'yo', 'A yo-yo hanging from a finger.'],
  ['ら', 'ra', 'A rabbit ear flopping to one side.'],
  ['り', 'ri', 'Two reeds standing in a river.'],
  ['る', 'ru', 'A loop at the bottom, like a ruby ring.'],
  ['れ', 're', 'A person kneeling, ready to rest.'],
  ['ろ', 'ro', 'The same path as る, without the loop.'],
  ['わ', 'wa', 'A wasp with a round body and a stinger.'],
  ['を', 'wo', 'A person throwing a ball, saying “woh”.'],
  ['ん', 'n', 'One stroke like a cursive n, the only kana that ends a beat alone.'],
];

const KATA: [string, string, string][] = [
  ['ア', 'a', 'An antenna with a sharp angle.'],
  ['イ', 'i', 'An eagle beak pointing down.'],
  ['ウ', 'u', 'A roof with a spike, like an umbrella tip.'],
  ['エ', 'e', 'An elevator door frame, top and bottom bars.'],
  ['オ', 'o', 'An opera singer with arms flung wide.'],
  ['カ', 'ka', 'The same kite as か, drawn with straighter cuts.'],
  ['キ', 'ki', 'A key with a straight stem and two bars.'],
  ['ク', 'ku', 'A cook’s hat, or a beak in katakana.'],
  ['ケ', 'ke', 'A keg tap drawn with a sharp corner.'],
  ['コ', 'ko', 'Two corners of a box, like a coin slot.'],
  ['サ', 'sa', 'Three strokes, like a sardine skeleton.'],
  ['シ', 'shi', 'Three marks smiling upward. Dots sit low.'],
  ['ス', 'su', 'A swing seat hanging from a bar.'],
  ['セ', 'se', 'A mouth and a line, saying “seh”.'],
  ['ソ', 'so', 'Two marks diving down. Dots sit high.'],
  ['タ', 'ta', 'A sharp ta, like a kite with a crossbar.'],
  ['チ', 'chi', 'A cheer, with a bar and a kicking stroke.'],
  ['ツ', 'tsu', 'Three marks like tsunami spray. Dots sit high.'],
  ['テ', 'te', 'A telephone pole with two bars.'],
  ['ト', 'to', 'A toe with a thorn, two strokes only.'],
  ['ナ', 'na', 'A knife crossing a board.'],
  ['ニ', 'ni', 'Two straight lines, like needles.'],
  ['ヌ', 'nu', 'Noodles crossed, with no soft loop.'],
  ['ネ', 'ne', 'A nest of sharp strokes.'],
  ['ノ', 'no', 'One slash, the “no” stroke.'],
  ['ハ', 'ha', 'Two strokes laughing apart, “ha”.'],
  ['ヒ', 'hi', 'A heel and a smile, “hee”.'],
  ['フ', 'fu', 'One sharp stroke, like a flag snapping.'],
  ['ヘ', 'he', 'The same hill as へ.'],
  ['ホ', 'ho', 'A tree with two extra branches.'],
  ['マ', 'ma', 'A sharp mast with one angled arm.'],
  ['ミ', 'mi', 'Three short strokes, like missile trails.'],
  ['ム', 'mu', 'A cow horn and a cheek, “moo”.'],
  ['メ', 'me', 'An X, like crossed eyes, “me”.'],
  ['モ', 'mo', 'A hook with two bars, asking for more.'],
  ['ヤ', 'ya', 'A yak horn drawn with sharp cuts.'],
  ['ユ', 'yu', 'A U-turn, unique and open.'],
  ['ヨ', 'yo', 'Three bars, like a yo-yo shelf.'],
  ['ラ', 'ra', 'A ramp with a flat top.'],
  ['リ', 'ri', 'Two straight reeds.'],
  ['ル', 'ru', 'Two legs, one stepping out.'],
  ['レ', 're', 'One stroke resting on a corner.'],
  ['ロ', 'ro', 'A square mouth, saying “roh”.'],
  ['ワ', 'wa', 'A wide cup, “wah”.'],
  ['ヲ', 'wo', 'A sharp “woh”, three strokes.'],
  ['ン', 'n', 'Two marks rising, unlike ソ which dives.'],
];

function pack(script: KanaCard['script'], rows: [string, string, string][]): KanaCard[] {
  return rows.map(([kana, romaji, hook]) => {
    const detail = kanaDetail(script, romaji);
    return {
      id: `${script}-${romaji}-${kana}`,
      script,
      kana,
      romaji,
      hook,
      shape: detail.shape,
      example: detail.example,
      exampleRomaji: detail.exampleRomaji,
      exampleGloss: detail.exampleGloss,
    };
  });
}

export const KANA_DECK: KanaCard[] = [...pack('hiragana', HIRA), ...pack('katakana', KATA)];

const SET_PLAN: { key: string; title: string; romaji: string[] }[] = [
  { key: 'vowels', title: 'Vowels', romaji: ['a', 'i', 'u', 'e', 'o'] },
  { key: 'k', title: 'K-row', romaji: ['ka', 'ki', 'ku', 'ke', 'ko'] },
  { key: 's', title: 'S-row', romaji: ['sa', 'shi', 'su', 'se', 'so'] },
  { key: 't', title: 'T-row', romaji: ['ta', 'chi', 'tsu', 'te', 'to'] },
  { key: 'n', title: 'N-row', romaji: ['na', 'ni', 'nu', 'ne', 'no'] },
  { key: 'h', title: 'H-row', romaji: ['ha', 'hi', 'fu', 'he', 'ho'] },
  { key: 'm', title: 'M-row', romaji: ['ma', 'mi', 'mu', 'me', 'mo'] },
  { key: 'y', title: 'Y-row', romaji: ['ya', 'yu', 'yo'] },
  { key: 'r', title: 'R-row', romaji: ['ra', 'ri', 'ru', 're', 'ro'] },
  { key: 'w', title: 'W/N-row', romaji: ['wa', 'wo', 'n'] },
];

export const KANA_SETS: KanaSet[] = (['hiragana', 'katakana'] as const).flatMap((script) =>
  SET_PLAN.map((plan) => ({
    id: `${script}-${plan.key}`,
    script,
    title: `${script === 'hiragana' ? 'Hiragana' : 'Katakana'} ${plan.title}`,
    cards: plan.romaji.map((romaji) => KANA_DECK.find((card) => card.script === script && card.romaji === romaji)!),
  })),
);
