'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import photos from '@/data/photos.json';
import reservePhotos from '@/data/reserve-photos.json';
import imageFeatures from '@/data/image-features.json';
import { createScatter, type Placement } from '@/lib/scatter';
import { isFiltering, queryKey, resultSeed, type SearchQuery } from '@/lib/search';
import { INITIAL_CANVAS_STATE, MAX_KEPT, composePlacements, fitPlacement, keepPhoto, photoActionPosition, placePhoto, releasePhoto, resetOrdinary, uprightPlacement, type CanvasState } from '@/lib/canvas-state';
import { batchSearchPhotos, createBatch, dedupeCatalogue, planSpill } from '@/lib/photo-batches';
import { createFixtureProvider, type PhotoRequest, type ReadyPhoto } from '@/lib/photo-provider';
import { retrieveTextPhotos } from '@/lib/text-retrieval';
import { SearchRequests } from '@/lib/search-request';
import { createImageMatcher } from '@/lib/image-features';
import { searchDrop, type SearchPoint } from '@/lib/search-drop';
import { createHistory, recordAction, undoAction, type CanvasSession } from '@/lib/canvas-history';
import { preloadPhotos, SpillLoader } from '@/lib/photo-preload';
import { CanvasInteractionContext, PhotoPrint } from './photo-print';
import { PhotoPreview } from './photo-preview';
import { SearchControls } from './search-controls';

const catalogue = dedupeCatalogue([...photos, ...reservePhotos]);
const provider = createFixtureProvider(catalogue, createImageMatcher(imageFeatures));

export function PhotoCanvas() {
  const canvas = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const searchForm = useRef<HTMLFormElement>(null);
  const spillButton = useRef<HTMLButtonElement>(null);
  const hasComposition = useRef(false);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [imageId, setImageId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState(false);
  const activeQuery: SearchQuery = useMemo(() => imageId ? { imageId } : appliedQuery, [imageId, appliedQuery]);
  const [remoteMatches, setRemoteMatches] = useState<{ key: string; photos: ReadyPhoto[] } | null>(null);
  const searchRequests = useRef(new SearchRequests<ReadyPhoto[], PhotoRequest>((request, signal) => retrieveTextPhotos(provider, { ...request, signal })));
  const [composing, setComposing] = useState(false);
  const [history, setHistory] = useState(() => createHistory({ canvas: INITIAL_CANVAS_STATE, batch: createBatch(photos, 0) }));
  const { canvas: arrangementState, batch } = history.present;
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [moving, setMoving] = useState(false);
  const [notice, setNotice] = useState('');
  const [spilling, setSpilling] = useState(false);
  const spillLoader = useRef(new SpillLoader());
  const spillRevision = useRef(0);
  const currentQuery = useRef(activeQuery);
  useLayoutEffect(() => { currentQuery.current = activeQuery; }, [activeQuery]);
  const setArrangementState = useCallback((update: (state: CanvasState) => CanvasState) => {
    setHistory(h => ({ ...h, present: { ...h.present, canvas: update(h.present.canvas) } }));
  }, []);
  const cancelSpill = useCallback(() => { spillRevision.current++; spillLoader.current.cancel(); setSpilling(false); }, []);
  const commitCanvas = useCallback((update: (state: CanvasState) => CanvasState) => {
    cancelSpill();
    setHistory(h => {
      const canvas = update(h.present.canvas);
      return canvas === h.present.canvas ? h : recordAction(h, { ...h.present, canvas }, currentQuery.current);
    });
  }, [cancelSpill]);
  const activeGesture = useRef<(() => void) | null>(null);
  const reducedMotion = useReducedMotion();

  const cancelActive = useCallback(() => { activeGesture.current?.(); activeGesture.current = null; setDropTarget(false); }, []);
  const registerGesture = useCallback((cancel: () => void) => {
    cancelSpill();
    if (activeGesture.current !== cancel) activeGesture.current?.();
    activeGesture.current = cancel;
    setMoving(false);
  }, [cancelSpill]);
  useEffect(() => {
    const blur = () => { cancelSpill(); cancelActive(); setRevision(r => r + 1); };
    window.addEventListener('blur', blur);
    return () => { window.removeEventListener('blur', blur); cancelActive(); spillLoader.current.cancel(); searchRequests.current.cancel(); };
  }, [cancelActive, cancelSpill]);

  useEffect(() => {
    if (!canvas.current) return;
    setHistory(createHistory({ canvas: INITIAL_CANVAS_STATE, batch: createBatch(photos, crypto.getRandomValues(new Uint32Array(1))[0]) }));
    const observer = new ResizeObserver(([entry]) => {
      setViewport({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => { cancelSpill(); }, [viewport, cancelSpill]);

  const byId = useMemo(() => new Map(catalogue.map(photo => [photo.id, photo])), []);
  const homeLayout = useMemo(() => createScatter(batch.baselineIds.flatMap(id => { const p = byId.get(id); return p && !failed.has(id) ? [p] : []; }), viewport.width, viewport.height, batch.seed), [batch.baselineIds, batch.seed, viewport, byId, failed]);
  const matchKey = JSON.stringify([queryKey(activeQuery), [...batch.admittedIds].sort(), [...failed].sort()]);
  useEffect(() => {
    const requests = searchRequests.current;
    if (!composing && typeof activeQuery === 'string' && (activeQuery.match(/[\p{L}\p{N}]+/gu) ?? []).length >= 2) {
      requests.schedule({ query: activeQuery, admittedIds: batch.admittedIds, excludedIds: [...failed] }, photos => {
        cancelActive(); setRevision(r => r + 1); setRemoteMatches({ key: matchKey, photos });
      });
    }
    return () => requests.cancel();
  }, [matchKey, composing, activeQuery, batch.admittedIds, failed, cancelActive]);
  const matches = useMemo(() => remoteMatches?.key === matchKey ? remoteMatches.photos
    : provider.search({ query: activeQuery, admittedIds: batch.admittedIds, excludedIds: [...failed] }), [batch.admittedIds, failed, activeQuery, matchKey, remoteMatches]);
  const filtering = isFiltering(activeQuery);
  const baseWidths = useMemo(() => Object.fromEntries(homeLayout.map(p => [p.id, p.width])), [homeLayout]);
  const batchMatches = useMemo(() => batchSearchPhotos(matches, batch, activeQuery, catalogue, [...failed]), [batch, activeQuery, matches, failed]);
  const ordinaryLayout = useMemo(() => filtering
    ? createScatter(batchMatches, viewport.width, viewport.height, resultSeed(batchMatches.map(p => p.id), batch.seed), { baseWidths })
    : homeLayout, [filtering, batchMatches, batch.seed, viewport, baseWidths, homeLayout]);
  const layout = useMemo(() => composePlacements(ordinaryLayout, arrangementState, viewport), [ordinaryLayout, arrangementState, viewport]);
  const environment = useMemo(() => ({ viewport, revision }), [viewport, revision]);
  const motionSeed = filtering ? resultSeed(batchMatches.map(p => p.id), batch.seed) : batch.seed;
  useEffect(() => { if (layout.length) hasComposition.current = true; }, [layout]);
  const changeQuery = (value: string, apply = true) => {
    searchRequests.current.cancel(); setRemoteMatches(null);
    cancelSpill();
    cancelActive(); setRevision(r => r + 1); setPreviewId(null); setMoving(false); setNotice('');
    setHistory(h => ({ ...h, present: { canvas: resetOrdinary(h.present.canvas), batch: { ...h.present.batch, queryBatch: null } } }));
    setImageId(null); setQuery(value); if (apply) setAppliedQuery(value);
  };
  const searchImage = (id: string) => {
    if (!byId.has(id) || failed.has(id)) return;
    searchRequests.current.cancel(); setRemoteMatches(null);
    cancelSpill(); cancelActive(); setRevision(r => r + 1); setPreviewId(null); setMoving(false); setNotice(''); setComposing(false);
    setHistory(h => ({ ...h, present: { canvas: { ...resetOrdinary(h.present.canvas), selectedId: null }, batch: { ...h.present.batch, queryBatch: null } } }));
    setQuery(''); setAppliedQuery(''); setImageId(id);
    requestAnimationFrame(() => searchInput.current?.focus({ preventScroll: true }));
  };
  const dragTravel = (point: SearchPoint, blocked: boolean) => setDropTarget(searchDrop(point, searchForm.current?.getBoundingClientRect() ?? null, blocked));
  const dropSearch = (id: string, point: SearchPoint, blocked: boolean) => {
    if (!searchDrop(point, searchForm.current?.getBoundingClientRect() ?? null, blocked) || failed.has(id)) return false;
    searchImage(id); return true;
  };
  const clear = () => { changeQuery(''); searchInput.current?.focus(); };
  const selectPhoto = useCallback((id: string) => { setArrangementState(state => ({ ...state, selectedId: id })); setMoving(false); setNotice(''); }, []);
  const arrange = useCallback((placement: Placement, free: boolean) => { commitCanvas(state => placePhoto(state, placement, free)); setMoving(false); }, [commitCanvas]);
  const openPreview = useCallback((id: string) => { cancelSpill(); cancelActive(); setPreviewId(id); setMoving(false); }, [cancelActive, cancelSpill]);
  const restorePhotoFocus = (id: string) => {
    const trigger = canvas.current?.querySelector<HTMLElement>(`[data-photo-id="${id}"][data-present="true"]`);
    if (trigger) trigger.focus({ preventScroll: true }); else searchInput.current?.focus();
  };
  const closePreview = () => {
    const id = previewId; setPreviewId(null);
    if (id) requestAnimationFrame(() => restorePhotoFocus(id));
  };
  const nudge = (id: string, dx: number, dy: number) => {
    cancelActive();
    const placement = layout.find(p => p.id === id);
    const source = byId.get(id);
    if (!placement || !source) return;
    const target = arrangementState.arrangements[id]?.kept ? placement : uprightPlacement(source, placement, viewport);
    commitCanvas(state => placePhoto(state, fitPlacement({ ...target, x: target.x + dx, y: target.y + dy }, viewport), false));
  };
  const selected = layout.find(p => p.id === arrangementState.selectedId);
  const selectedKept = !!selected && !!arrangementState.arrangements[selected.id]?.kept;
  const keptCount = Object.values(arrangementState.arrangements).filter(p => p.kept).length;
  const keepSelected = () => {
    if (!selected) return;
    if (keptCount >= MAX_KEPT) { setNotice('You can keep up to 28 photos. Release one to make room.'); return; }
    const source = byId.get(selected.id)!;
    // A dropped normal print already has its fixed viewing size; a selected
    // scattered print must first be straightened before it can be kept.
    const arranged = arrangementState.arrangements[selected.id];
    const target = arranged && !arranged.free ? selected : uprightPlacement(source, selected, viewport);
    commitCanvas(state => keepPhoto(placePhoto(state, target, false), selected.id));
  };
  const failPhoto = (id: string) => {
    cancelSpill();
    cancelActive(); setRevision(r => r + 1); setFailed(previous => new Set(previous).add(id));
    setArrangementState(state => releasePhoto(state, id));
    setPreviewId(previous => previous === id ? null : previous);
    if (imageId === id) setNotice('This search photo is unavailable. Remove it or type a new search.');
  };

  const spill = async () => {
    cancelActive(); setRevision(r => r + 1); setPreviewId(null); setMoving(false); setNotice('');
    const keptIds = Object.values(arrangementState.arrangements).filter(p => p.kept).map(p => p.id);
    const capacity = (viewport.width < 640 ? 28 : 48) - keptIds.length;
    if (capacity <= 0) { setNotice('Release a kept photo to make room.'); return; }
    const operation = ++spillRevision.current;
    const restoreSpillFocus = document.activeElement === spillButton.current;
    const queryAtStart = activeQuery;
    setSpilling(true);
    try {
      const ready = await spillLoader.current.prepare(async signal => {
        const request: PhotoRequest = { query: queryAtStart, admittedIds: batch.admittedIds, purpose: 'spill', excludedIds: [...failed], signal };
        const retrieved = await retrieveTextPhotos(provider, request);
        const retrievedIds = new Set(retrieved.map(p => p.id));
        const plan = planSpill(catalogue.filter(p => !failed.has(p.id)), batch, queryAtStart, keptIds, layout.filter(p => !keptIds.includes(p.id)).map(p => p.id), capacity,
          candidates => candidates.filter(photo => retrievedIds.has(photo.id)));
        if (!plan) return { session: null, status: null };
        const required = [...new Set([...plan.ids, ...plan.batch.baselineIds])].map(id => byId.get(id)!);
        await preloadPhotos(required, signal);
        const session: CanvasSession = { canvas: { ...resetOrdinary(arrangementState), selectedId: null }, batch: plan.batch };
        return { session, status: plan.status };
      });
      if (!ready || operation !== spillRevision.current) return;
      if (!ready.session) { setNotice('No more matching photos for this search.'); return; }
      setHistory(h => recordAction(h, ready.session!, queryAtStart));
      if (ready.status === 'exhausted') setNotice('You’ve seen all matching photos. Spilled them again.');
    } catch { if (operation === spillRevision.current) setNotice('Couldn’t load those photos. Try Spill Again.'); }
    finally {
      if (operation === spillRevision.current) {
        setSpilling(false);
        if (restoreSpillFocus) requestAnimationFrame(() => {
          if (operation === spillRevision.current && document.activeElement === document.body) spillButton.current?.focus({ preventScroll: true });
        });
      }
    }
  };
  const undo = () => {
    cancelSpill(); cancelActive(); setRevision(r => r + 1); setPreviewId(null); setMoving(false); setNotice('');
    setHistory(h => undoAction(h, activeQuery)); searchInput.current?.focus();
  };

  return (
    <main ref={canvas} className="canvas" aria-label="Spills photographic canvas"
      onKeyDown={event => { if (event.key === 'Escape' && event.target !== searchInput.current && !previewId) { cancelActive(); setArrangementState(state => ({ ...state, selectedId: null })); } }}>
      <h1 className="sr-only">Spills</h1>
      <div className="photographs" aria-label="CC0 photograph collection">
        <CanvasInteractionContext.Provider value={environment}>
          <AnimatePresence initial={false}>
            {layout.map(placement => <PhotoPrint key={placement.id} photo={byId.get(placement.id)!} placement={placement}
              motionSeed={motionSeed} gatherOnMount={hasComposition.current}
              reducedMotion={!!reducedMotion} kept={!!arrangementState.arrangements[placement.id]?.kept}
              onSelect={selectPhoto} onPreview={openPreview} onPlace={arrange} onNudge={nudge} onGestureStart={registerGesture}
              onDragTravel={dragTravel} onSearchDrop={dropSearch} onDragEnd={() => setDropTarget(false)}
              onError={() => failPhoto(placement.id)} />)}
          </AnimatePresence>
        </CanvasInteractionContext.Provider>
      </div>
      {selected && <div key={selected.id} className="photo-actions" role="group" aria-label="Selected photograph actions"
        style={photoActionPosition(selected, viewport, moving ? 98 : 50)}>
        <div className="photo-action-row">
          {selectedKept ? <button type="button" onClick={() => { commitCanvas(state => releasePhoto(state, selected.id)); requestAnimationFrame(() => restorePhotoFocus(selected.id)); }}>Release</button>
            : <button type="button" onClick={keepSelected}>Keep</button>}
          <button type="button" onClick={() => openPreview(selected.id)}>View</button>
          <button type="button" aria-expanded={moving} onClick={() => setMoving(value => !value)}>Move</button>
          <button type="button" className="photo-search-action" onClick={() => searchImage(selected.id)}>Search</button>
          <button type="button" className="dismiss-actions" aria-label="Dismiss photo actions" onClick={() => setArrangementState(state => ({ ...state, selectedId: null }))}>×</button>
        </div>
        {moving && <div className="photo-move-row">
          <button type="button" aria-label="Move photo left" onClick={() => nudge(selected.id, -20, 0)}>←</button>
          <button type="button" aria-label="Move photo up" onClick={() => nudge(selected.id, 0, -20)}>↑</button>
          <button type="button" aria-label="Move photo down" onClick={() => nudge(selected.id, 0, 20)}>↓</button>
          <button type="button" aria-label="Move photo right" onClick={() => nudge(selected.id, 20, 0)}>→</button>
        </div>}
      </div>}
      <div className="search-position">
        <SearchControls inputRef={searchInput} formRef={searchForm} text={query} source={imageId ? byId.get(imageId) : undefined} dropTarget={dropTarget} composing={composing}
          onText={changeQuery} onComposing={setComposing} onClear={clear} onImageError={failPhoto} />
        <div className="canvas-controls" role="group" aria-label="Canvas controls">
          <button ref={spillButton} type="button" className="spill-again" disabled={spilling || composing || !viewport.width} aria-busy={spilling} onClick={() => void spill()}>{spilling && <span className="spill-spinner" aria-hidden="true" />}Spill Again</button>
          <button type="button" disabled={!history.past.length} onClick={undo}>Undo</button>
        </div>
        {(notice || spilling || (filtering && batchMatches.length === 0)) && <p className="empty-state" role="status">{spilling ? 'Getting photos ready…' : notice || 'No matching photos'}</p>}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{filtering ? `${batchMatches.length} matching photographs` : 'All photographs'}{keptCount ? `, ${keptCount} kept` : ''}</p>
      {previewId && byId.has(previewId) && <PhotoPreview photo={byId.get(previewId)!} onClose={closePreview} />}
      <noscript><p className="fallback">Enable JavaScript to explore the photo canvas.</p></noscript>
    </main>
  );
}
