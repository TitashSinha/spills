import { COLOUR_NAMES } from './colours';

export type SearchablePhoto = { id: string; title: string; tags: string[]; colours?: Partial<Record<string, number>> };
export type SearchQuery = string | { imageId: string };
export const normalizeQuery = (query: string) => query.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const queryKey = (query: SearchQuery) => JSON.stringify(typeof query === 'string' ? { text: normalizeQuery(query) } : { imageId: query.imageId });
export const isFiltering = (query: SearchQuery) => typeof query !== 'string' || /[\p{L}\p{N}]/u.test(query);
const aliases: Record<string, string> = { gray: 'grey', turquoise: 'cyan', teal: 'cyan', violet: 'purple' };

export function filterPhotos<T extends SearchablePhoto>(photos: T[], query: string): T[] {
  const tokens = normalizeQuery(query).match(/[\p{L}\p{N}]+/gu) ?? [];
  if (!tokens.length) return photos;
  return photos.filter(photo => {
    const words = normalizeQuery([photo.title, ...photo.tags].join(' ')).match(/[\p{L}\p{N}]+/gu) ?? [];
    const presentColours = Object.entries(photo.colours ?? {}).filter(([, coverage]) => (coverage ?? 0) >= 0.05).map(([name]) => name);
    return tokens.every(token => {
      const colour = aliases[token] ?? token;
      if ((COLOUR_NAMES as readonly string[]).includes(colour)) return presentColours.includes(colour);
      return [...words, ...presentColours].some(word => word.startsWith(token));
    });
  });
}

export function resultSeed(ids: string[], sessionSeed: number): number {
  let hash = sessionSeed >>> 0;
  for (const char of [...ids].sort().join('|')) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return hash;
}

const genericWords = new Set(['photo', 'photos', 'photograph', 'image', 'images', 'file', 'jpeg', 'jpg', 'png', 'webp', 'thumbnail', 'with', 'from', 'this', 'that', 'view']);
const subjects = (photo: SearchablePhoto) => new Set([
  ...photo.tags.flatMap(tag => normalizeQuery(tag).match(/[\p{L}]+/gu) ?? []),
  ...(normalizeQuery(photo.title).match(/[\p{L}]+/gu) ?? []).filter(word => word.length >= 4),
].filter(word => !genericWords.has(word)));

export function filterQueryPhotos<T extends SearchablePhoto>(photos: T[], query: SearchQuery, catalogue: T[]): T[] {
  if (typeof query === 'string') return filterPhotos(photos, query);
  const source = catalogue.find(photo => photo.id === query.imageId);
  if (!source) return [];
  const sourceSubjects = subjects(source);
  return photos.filter(photo => {
    if (photo.id === source.id) return false;
    const sharesSubject = [...subjects(photo)].some(word => sourceSubjects.has(word));
    const colourOverlap = COLOUR_NAMES.reduce((sum, colour) => sum + Math.min(source.colours?.[colour] ?? 0, photo.colours?.[colour] ?? 0), 0);
    return sharesSubject || colourOverlap >= 0.7;
  });
}
