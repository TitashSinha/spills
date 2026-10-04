'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import photos from '@/data/photos.json';
import { createScatter, type Placement } from '@/lib/scatter';
import { filterPhotos, resultSeed } from '@/lib/search';
import { INITIAL_CANVAS_STATE, MAX_KEPT, composePlacements, fitPlacement, keepPhoto, photoActionPosition, placePhoto, releasePhoto, resetOrdinary, uprightPlacement } from '@/lib/canvas-state';
import { CanvasInteractionContext, PhotoPrint } from './photo-print';
import { PhotoPreview } from './photo-preview';

export function PhotoCanvas() {
  const canvas = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const seed = useRef<number | null>(null);
  const hasComposition = useRef(false);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [composing, setComposing] = useState(false);
  const [arrangementState, setArrangementState] = useState(INITIAL_CANVAS_STATE);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [moving, setMoving] = useState(false);
  const [notice, setNotice] = useState('');
  const activeGesture = useRef<(() => void) | null>(null);
  const reducedMotion = useReducedMotion();

  const cancelActive = useCallback(() => { activeGesture.current?.(); activeGesture.current = null; }, []);
  const registerGesture = useCallback((cancel: () => void) => {
    if (activeGesture.current !== cancel) activeGesture.current?.();
    activeGesture.current = cancel;
    setMoving(false);
  }, []);
  useEffect(() => {
    const blur = () => { cancelActive(); setRevision(r => r + 1); };
    window.addEventListener('blur', blur);
    return () => { window.removeEventListener('blur', blur); cancelActive(); };
  }, [cancelActive]);

  useEffect(() => {
    if (!canvas.current) return;
    if (seed.current === null) seed.current = crypto.getRandomValues(new Uint32Array(1))[0];
    const observer = new ResizeObserver(([entry]) => {
      setViewport({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);

  const homeLayout = useMemo(() => createScatter(photos, viewport.width, viewport.height, seed.current ?? 0), [viewport]);
  const matches = useMemo(() => filterPhotos(photos.filter(p => !failed.has(p.id)), appliedQuery), [appliedQuery, failed]);
  const filtering = /[\p{L}\p{N}]/u.test(appliedQuery);
  const matchKey = matches.map(photo => photo.id).sort().join('|');
  const baseWidths = useMemo(() => Object.fromEntries(homeLayout.map(p => [p.id, p.width])), [homeLayout]);
  const ordinaryLayout = useMemo(() => filtering
    ? createScatter(matches, viewport.width, viewport.height, resultSeed(matchKey.split('|'), seed.current ?? 0), { baseWidths })
    : homeLayout.filter(p => !failed.has(p.id)), [filtering, matchKey, viewport, baseWidths, homeLayout, failed]);
  const byId = useMemo(() => new Map(photos.map(photo => [photo.id, photo])), []);
  const layout = useMemo(() => composePlacements(ordinaryLayout, arrangementState, viewport), [ordinaryLayout, arrangementState, viewport]);
  const environment = useMemo(() => ({ viewport, revision }), [viewport, revision]);
  const motionSeed = filtering ? resultSeed(matchKey.split('|'), seed.current ?? 0) : seed.current ?? 0;
  useEffect(() => { if (layout.length) hasComposition.current = true; }, [layout]);
  const changeQuery = (value: string, apply = true) => {
    cancelActive(); setRevision(r => r + 1); setPreviewId(null); setMoving(false); setNotice('');
    setArrangementState(resetOrdinary); setQuery(value); if (apply) setAppliedQuery(value);
  };
  const clear = () => { changeQuery(''); searchInput.current?.focus(); };
  const selectPhoto = useCallback((id: string) => { setArrangementState(state => ({ ...state, selectedId: id })); setMoving(false); setNotice(''); }, []);
  const arrange = useCallback((placement: Placement, free: boolean) => { setArrangementState(state => placePhoto(state, placement, free)); setMoving(false); }, []);
  const openPreview = useCallback((id: string) => { cancelActive(); setPreviewId(id); setMoving(false); }, [cancelActive]);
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
    setArrangementState(state => placePhoto(state, fitPlacement({ ...target, x: target.x + dx, y: target.y + dy }, viewport), false));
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
    setArrangementState(state => keepPhoto(placePhoto(state, target, false), selected.id));
  };
  const failPhoto = (id: string) => {
    cancelActive(); setRevision(r => r + 1); setFailed(previous => new Set(previous).add(id));
    setArrangementState(state => releasePhoto(state, id));
    setPreviewId(previous => previous === id ? null : previous);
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
              onError={() => failPhoto(placement.id)} />)}
          </AnimatePresence>
        </CanvasInteractionContext.Provider>
      </div>
      {selected && <div key={selected.id} className="photo-actions" role="group" aria-label="Selected photograph actions"
        style={photoActionPosition(selected, viewport, moving ? 98 : 50)}>
        <div className="photo-action-row">
          {selectedKept ? <button type="button" onClick={() => { setArrangementState(state => releasePhoto(state, selected.id)); requestAnimationFrame(() => restorePhotoFocus(selected.id)); }}>Release</button>
            : <button type="button" onClick={keepSelected}>Keep</button>}
          <button type="button" onClick={() => openPreview(selected.id)}>View</button>
          <button type="button" aria-expanded={moving} onClick={() => setMoving(value => !value)}>Move</button>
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
        <form role="search" className="search-field" onSubmit={event => event.preventDefault()}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
          <label htmlFor="photo-search" className="sr-only">Search photographs</label>
          <input ref={searchInput} id="photo-search" type="search" autoComplete="off" spellCheck={false} placeholder="What do you have in mind?"
            value={query} maxLength={120} onChange={event => changeQuery(event.target.value, !composing)}
            onCompositionStart={() => setComposing(true)} onCompositionEnd={event => { setComposing(false); changeQuery(event.currentTarget.value); }}
            onKeyDown={event => { if (event.key === 'Escape') clear(); }} />
          {query && <button className="clear-search" type="button" aria-label="Clear search" onClick={clear}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17"/></svg>
          </button>}
        </form>
        {filtering && matches.length === 0 && <p className="empty-state">No matching photos</p>}
        {notice && <p className="empty-state" role="status">{notice}</p>}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{filtering ? `${matches.length} matching photographs` : 'All photographs'}{keptCount ? `, ${keptCount} kept` : ''}</p>
      {previewId && byId.has(previewId) && <PhotoPreview photo={byId.get(previewId)!} onClose={closePreview} />}
      <noscript><p className="fallback">Enable JavaScript to explore the photo canvas.</p></noscript>
    </main>
  );
}
