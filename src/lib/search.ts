import { COLOUR_NAMES } from './colours';

type SearchablePhoto = { id: string; title: string; tags: string[]; colours?: Partial<Record<string, number>> };
export const normalizeQuery = (query: string) => query.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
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
