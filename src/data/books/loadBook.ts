import type { BookFile } from '../../books/types';

const LOADERS: Record<string, () => BookFile> = {
  'pt-o-tesouro': () => require('./books/pt-o-tesouro.json') as BookFile,
  'pt-a-aia': () => require('./books/pt-a-aia.json') as BookFile,
  'es-capitan-veneno': () => require('./books/es-capitan-veneno.json') as BookFile,
  'fr-un-coeur-simple': () => require('./books/fr-un-coeur-simple.json') as BookFile,
  'ja-chumon': () => require('./books/ja-chumon.json') as BookFile,
  'ja-gongitsune': () => require('./books/ja-gongitsune.json') as BookFile,
  'it-un-cavallo-nella-luna': () => require('./books/it-un-cavallo-nella-luna.json') as BookFile,
  'it-donna-mimma': () => require('./books/it-donna-mimma.json') as BookFile,
  'de-vier-maerchen': () => require('./books/de-vier-maerchen.json') as BookFile,
  'de-die-verwandlung': () => require('./books/de-die-verwandlung.json') as BookFile,
};

export function loadBook(id: string): BookFile | null {
  const loader = LOADERS[id];
  return loader ? loader() : null;
}
