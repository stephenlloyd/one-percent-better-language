import type { BookFile } from '../../books/types';

const LOADERS: Record<string, () => BookFile> = {
  'pt-o-tesouro': () => require('./books/pt-o-tesouro.json') as BookFile,
  'pt-a-aia': () => require('./books/pt-a-aia.json') as BookFile,
  'es-capitan-veneno': () => require('./books/es-capitan-veneno.json') as BookFile,
  'fr-un-coeur-simple': () => require('./books/fr-un-coeur-simple.json') as BookFile,
  'ja-chumon': () => require('./books/ja-chumon.json') as BookFile,
  'ja-gongitsune': () => require('./books/ja-gongitsune.json') as BookFile,
};

export function loadBook(id: string): BookFile | null {
  const loader = LOADERS[id];
  return loader ? loader() : null;
}
