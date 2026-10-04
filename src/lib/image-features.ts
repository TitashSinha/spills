import { filterQueryPhotos, normalizeQuery, type SearchablePhoto, type SearchQuery } from './search';

export type FeaturePhoto = SearchablePhoto & { fingerprint?: string };
export type PhotoMatcher = <T extends FeaturePhoto>(photos: T[], query: SearchQuery, catalogue: T[]) => T[];
export type ImageFeatures = { dimensions: number; entries: { id: string; fingerprint: string; vector: number[] }[] };
export const IMAGE_SIMILARITY_THRESHOLD = 0.5;

export function createImageMatcher(features: ImageFeatures): PhotoMatcher {
  const entries = new Map(features.entries.filter(entry => {
    const length = Math.hypot(...entry.vector);
    return entry.vector.length === features.dimensions && entry.vector.every(Number.isFinite) && Math.abs(length - 1) < 0.002;
  }).map(entry => [entry.id, entry]));
  return (photos, query, catalogue) => {
    if (typeof query === 'string') return filterQueryPhotos(photos, query, catalogue);
    const source = catalogue.find(photo => photo.id === query.imageId), sourceFeature = entries.get(query.imageId);
    if (!sourceFeature || !source || source.fingerprint !== sourceFeature.fingerprint) return filterQueryPhotos(photos, query, catalogue);
    return photos.flatMap(photo => {
      const feature = entries.get(photo.id);
      if (photo.id === source.id || !feature || photo.fingerprint !== feature.fingerprint) return [];
      const similarity = feature.vector.reduce((sum, value, i) => sum + value * sourceFeature.vector[i], 0);
      const colourOverlap = Object.entries(source.colours ?? {}).reduce((sum, [name, coverage]) => sum + Math.min(coverage ?? 0, photo.colours?.[name] ?? 0), 0);
      const subject = photo.tags.some(tag => source.tags.some(sourceTag => normalizeQuery(tag) === normalizeQuery(sourceTag))) ? 1 : 0;
      const score = 0.6 * similarity + 0.25 * colourOverlap + 0.15 * subject;
      return similarity >= IMAGE_SIMILARITY_THRESHOLD || subject || colourOverlap >= 0.7 ? [{ photo, score }] : [];
    }).sort((a, b) => b.score - a.score || a.photo.id.localeCompare(b.photo.id)).slice(0, 24).map(item => item.photo);
  };
}
