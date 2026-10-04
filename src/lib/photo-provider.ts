import { dedupeCatalogue } from './photo-batches';
import { filterQueryPhotos, type SearchQuery } from './search';
import type { PhotoMatcher } from './image-features';

export type ReadyPhoto = {
  id: string; title: string; tags: string[]; pool: string; src: string; width: number; height: number;
  creator: string; source: string; license: string; licenseUrl: string; verifiedAt: string; fingerprint: string;
  colours: Partial<Record<string, number>>;
};
export type PhotoRequest = {
  query: SearchQuery; admittedIds: string[]; excludedIds?: string[];
  purpose?: 'eligible' | 'spill'; limit?: number; signal?: AbortSignal;
};
export interface PhotoProvider {
  get(id: string): ReadyPhoto | undefined;
  search(request: PhotoRequest): ReadyPhoto[];
  retrieve(request: PhotoRequest): Promise<ReadyPhoto[]>;
}

export function createFixtureProvider(photos: ReadyPhoto[], matcher: PhotoMatcher = filterQueryPhotos): PhotoProvider {
  const catalogue = dedupeCatalogue(photos);
  const search = (request: PhotoRequest) => {
    request.signal?.throwIfAborted();
    const admitted = new Set(request.admittedIds), excluded = new Set(request.excludedIds);
    // Resolve a source independently of visibility, but a failed source cannot query.
    if (typeof request.query !== 'string' && excluded.has(request.query.imageId)) return [];
    const candidates = catalogue.filter(photo => !excluded.has(photo.id) && (request.purpose === 'spill' || photo.pool === 'initial' || admitted.has(photo.id)));
    const limit = Math.max(0, Math.min(72, Math.floor(request.limit ?? 72)));
    return matcher(candidates, request.query, catalogue).slice(0, Number.isFinite(limit) ? limit : 0);
  };
  return {
    get: id => catalogue.find(photo => photo.id === id), search,
    retrieve: async request => { await Promise.resolve(); return search(request); },
  };
}
