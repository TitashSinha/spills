'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react';
import photos from '@/data/photos.json';
import { createScatter, type Placement } from '@/lib/scatter';
import { filterPhotos, resultSeed } from '@/lib/search';

function PhotoPrint({ photo, placement, onError, reducedMotion }: {
  photo: typeof photos[number]; placement: Placement; onError: () => void; reducedMotion: boolean;
}) {
  const present = useIsPresent();
  return (
    <motion.figure className="photograph" data-photo-id={photo.id} data-present={present}
      aria-hidden={!present} style={{ left: 0, top: 0, zIndex: placement.zIndex, pointerEvents: present ? 'auto' : 'none' }}
      initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.92, x: placement.x, y: placement.y, rotate: placement.rotation, width: placement.width, height: placement.height }}
      animate={{ opacity: 1, scale: 1, x: placement.x, y: placement.y, rotate: placement.rotation, width: placement.width, height: placement.height }}
      exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.92, transition: { duration: reducedMotion ? 0.1 : 0.24 } }}
      transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1], opacity: { duration: reducedMotion ? 0.1 : 0.28 } }}>
      <img src={photo.src} alt={photo.title} width={photo.width} height={photo.height}
        draggable={false} decoding="async" onError={onError} />
    </motion.figure>
  );
}

export function PhotoCanvas() {
  const canvas = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const seed = useRef<number | null>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [composing, setComposing] = useState(false);
  const reducedMotion = useReducedMotion();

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
  const layout = useMemo(() => filtering
    ? createScatter(matches, viewport.width, viewport.height, resultSeed(matchKey.split('|'), seed.current ?? 0), { baseWidths })
    : homeLayout.filter(p => !failed.has(p.id)), [filtering, matchKey, viewport, baseWidths, homeLayout, failed]);
  const byId = useMemo(() => new Map(photos.map(photo => [photo.id, photo])), []);
  const clear = () => { setQuery(''); setAppliedQuery(''); searchInput.current?.focus(); };

  return (
    <main ref={canvas} className="canvas" aria-label="Spills photographic canvas">
      <h1 className="sr-only">Spills</h1>
      <div className="photographs" aria-label="CC0 photograph collection">
        <AnimatePresence initial={false}>
          {layout.map(placement => <PhotoPrint key={placement.id} photo={byId.get(placement.id)!} placement={placement}
            reducedMotion={!!reducedMotion} onError={() => setFailed(previous => new Set(previous).add(placement.id))} />)}
        </AnimatePresence>
      </div>
      <div className="search-position">
        <form role="search" className="search-field" onSubmit={event => event.preventDefault()}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
          <label htmlFor="photo-search" className="sr-only">Search photographs</label>
          <input ref={searchInput} id="photo-search" type="search" autoComplete="off" spellCheck={false} placeholder="What do you have in mind?"
            value={query} maxLength={120} onChange={event => { setQuery(event.target.value); if (!composing) setAppliedQuery(event.target.value); }}
            onCompositionStart={() => setComposing(true)} onCompositionEnd={event => { setComposing(false); setAppliedQuery(event.currentTarget.value); }}
            onKeyDown={event => { if (event.key === 'Escape') clear(); }} />
          {query && <button className="clear-search" type="button" aria-label="Clear search" onClick={clear}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17"/></svg>
          </button>}
        </form>
        {filtering && matches.length === 0 && <p className="empty-state">No matching photos</p>}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{filtering ? `${matches.length} matching photographs` : 'All photographs'}</p>
      <noscript><p className="fallback">Enable JavaScript to explore the photo canvas.</p></noscript>
    </main>
  );
}
