import { filterQueryPhotos, isFiltering, queryKey, resultSeed, type SearchQuery } from './search';
import type { PhotoMatcher } from './image-features';

export type BatchState = {
  seed: number;
  baselineIds: string[];
  admittedIds: string[];
  recentIds: string[];
  queryBatch: { query: string; ids: string[] } | null;
};
type Identity = { id: string; pool: string; source?: string; fingerprint?: string };
type Candidate = Identity & { title: string; tags: string[]; colours?: Partial<Record<string, number>> };
export type SpillPlan = { ids: string[]; batch: BatchState; status: 'new' | 'exhausted' };

const seededIds = (ids: string[], seed: number) => [...new Set(ids)].sort((a, b) => resultSeed([a], seed) - resultSeed([b], seed) || a.localeCompare(b));

export function dedupeCatalogue<T extends Identity>(photos: T[]): T[] {
  const ids = new Set<string>(), sources = new Set<string>(), hashes = new Set<string>();
  return photos.filter(photo => {
    if (ids.has(photo.id) || (photo.source && sources.has(photo.source)) || (photo.fingerprint && hashes.has(photo.fingerprint))) return false;
    ids.add(photo.id); if (photo.source) sources.add(photo.source); if (photo.fingerprint) hashes.add(photo.fingerprint);
    return true;
  });
}

export function eligiblePhotos<T extends Identity>(photos: T[], admitted: string[]): T[] {
  const ids = new Set(admitted);
  return dedupeCatalogue(photos).filter(photo => photo.pool === 'initial' || ids.has(photo.id));
}

export function createBatch(initial: Identity[], seed: number): BatchState {
  const baselineIds = seededIds(initial.filter(p => p.pool === 'initial').map(p => p.id), seed).slice(0, 48);
  return { seed, baselineIds, admittedIds: [], recentIds: baselineIds, queryBatch: null };
}

export function batchSearchPhotos<T extends Identity>(matches: T[], batch: BatchState, query: SearchQuery, catalogue: T[], excludedIds: string[]): T[] {
  if (batch.queryBatch?.query !== queryKey(query)) return matches;
  const excluded = new Set(excludedIds);
  if (typeof query !== 'string') excluded.add(query.imageId);
  const byId = new Map(eligiblePhotos(catalogue, batch.admittedIds).filter(p => !excluded.has(p.id)).map(p => [p.id, p]));
  return [...new Set(batch.queryBatch.ids)].flatMap(id => { const photo = byId.get(id); return photo ? [photo] : []; });
}

export function planSpill<T extends Candidate>(catalogue: T[], batch: BatchState, query: SearchQuery, keptIds: string[], currentIds: string[], limit: number, matcher: PhotoMatcher = filterQueryPhotos): SpillPlan | null {
  if (limit <= 0) return null;
  const kept = new Set(keptIds), current = new Set(currentIds), recent = new Set(batch.recentIds), admitted = new Set(batch.admittedIds);
  const unique = dedupeCatalogue(catalogue);
  const candidates = matcher(unique.filter(p => !kept.has(p.id)), query, unique);
  if (!candidates.length) return null;
  const seed = (batch.seed + 0x9e3779b9) >>> 0;
  const rank = (id: string) => current.has(id) ? 3 : recent.has(id) ? 2 : admitted.has(id) ? 1 : 0;
  const ids = seededIds(candidates.map(p => p.id), seed).sort((a, b) => rank(a) - rank(b)).slice(0, Math.min(72, limit));
  const selected = new Set(ids);
  const admittedIds = [...new Set([...batch.admittedIds, ...candidates.filter(p => p.pool === 'reserve' && selected.has(p.id)).map(p => p.id)])];
  const filtering = isFiltering(query);
  const baselineIds = filtering
    ? seededIds(eligiblePhotos(catalogue, admittedIds).filter(p => !kept.has(p.id)).map(p => p.id), seed).slice(0, 48)
    : ids;
  return {
    ids, status: ids.some(id => !current.has(id)) ? 'new' : 'exhausted',
    batch: { seed, baselineIds, admittedIds, recentIds: [...ids, ...batch.recentIds.filter(id => !selected.has(id))].slice(0, 144), queryBatch: filtering ? { query: queryKey(query), ids } : null },
  };
}
