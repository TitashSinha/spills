'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls, useMotionValue, usePresence, useReducedMotion, type TargetAndTransition } from 'motion/react';
import photos from '@/data/photos.json';
import { createScatter, type Placement } from '@/lib/scatter';
import { filterPhotos, resultSeed } from '@/lib/search';
import { createPhotoMotion } from '@/lib/photo-motion';

const ViewportContext = createContext({ width: 0, height: 0 });

function PhotoPrint({ photo, placement, onError, reducedMotion, motionSeed, gatherOnMount }: {
  photo: typeof photos[number]; placement: Placement; onError: () => void; reducedMotion: boolean;
  motionSeed: number; gatherOnMount: boolean;
}) {
  const viewport = useContext(ViewportContext);
  const [present, safeToRemove] = usePresence();
  const removeAfterExit = useRef(safeToRemove);
  const controls = useAnimationControls();
  const firstArrival = useRef(gatherOnMount);
  const choreography = useMemo(() => createPhotoMotion(placement, viewport, motionSeed), [placement, viewport, motionSeed]);
  const origin = gatherOnMount && !reducedMotion ? choreography.enter : placement;
  const x = useMotionValue(origin.x);
  const y = useMotionValue(origin.y);
  const rotate = useMotionValue(origin.rotation);
  const width = useMotionValue(placement.width);
  const height = useMotionValue(placement.height);
  const opacity = useMotionValue(gatherOnMount && reducedMotion ? 0 : 1);

  // Presence may replace its callback on an unrelated query render. Keep the
  // latest callback without restarting an already-running swat.
  useEffect(() => { removeAfterExit.current = safeToRemove; }, [safeToRemove]);

  useEffect(() => {
    let active = true;
    const arriving = firstArrival.current;
    firstArrival.current = false;
    if (present) {
      void controls.start({
        x: placement.x, y: placement.y, rotate: placement.rotation,
        width: placement.width, height: placement.height, opacity: 1,
        transition: {
          duration: reducedMotion ? 0 : arriving ? choreography.enter.duration : choreography.settleDuration,
          delay: reducedMotion || !arriving ? 0 : choreography.enter.delay,
          ease: [0.16, 1, 0.3, 1], opacity: { duration: reducedMotion ? 0.1 : 0.08 },
        },
      });
    } else {
      // Swat from the live print, including an interrupted enlargement or entrance.
      const live = { ...placement, x: x.get(), y: y.get(), rotation: rotate.get(), width: width.get(), height: height.get() };
      const exit = createPhotoMotion(live, viewport, motionSeed).exit;
      const departure: TargetAndTransition = reducedMotion
        ? { opacity: 0, transition: { duration: 0.1 } }
        : {
          x: exit.x, y: exit.y, rotate: exit.rotation,
          opacity: [opacity.get(), opacity.get(), 0],
          transition: { duration: exit.duration, delay: exit.delay, ease: [0.35, 0, 0.75, 0.55], opacity: { times: [0, 0.85, 1] } },
        };
      void controls.start(departure).then(() => {
        // A returning ID invalidates the old completion instead of being removed later.
        if (active) removeAfterExit.current?.();
      });
    }
    return () => { active = false; controls.stop(); };
  }, [present, placement, viewport, motionSeed, choreography, reducedMotion, controls, x, y, rotate, width, height, opacity]);

  return (
    <motion.figure className="photograph" data-photo-id={photo.id} data-present={present}
      aria-hidden={!present} initial={false} animate={controls}
      style={{ left: 0, top: 0, x, y, rotate, width, height, opacity, zIndex: placement.zIndex, pointerEvents: present ? 'auto' : 'none' }}>
      <img src={photo.src} alt={photo.title} width={photo.width} height={photo.height}
        draggable={false} decoding="async" onError={onError} />
    </motion.figure>
  );
}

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
  const motionSeed = filtering ? resultSeed(matchKey.split('|'), seed.current ?? 0) : seed.current ?? 0;
  useEffect(() => { if (layout.length) hasComposition.current = true; }, [layout]);
  const clear = () => { setQuery(''); setAppliedQuery(''); searchInput.current?.focus(); };

  return (
    <main ref={canvas} className="canvas" aria-label="Spills photographic canvas">
      <h1 className="sr-only">Spills</h1>
      <div className="photographs" aria-label="CC0 photograph collection">
        <ViewportContext.Provider value={viewport}>
          <AnimatePresence initial={false}>
            {layout.map(placement => <PhotoPrint key={placement.id} photo={byId.get(placement.id)!} placement={placement}
              motionSeed={motionSeed} gatherOnMount={hasComposition.current}
              reducedMotion={!!reducedMotion} onError={() => setFailed(previous => new Set(previous).add(placement.id))} />)}
          </AnimatePresence>
        </ViewportContext.Provider>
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
