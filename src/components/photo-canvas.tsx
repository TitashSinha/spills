'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import photos from '@/data/photos.json';
import { createScatter } from '@/lib/scatter';

export function PhotoCanvas() {
  const canvas = useRef<HTMLElement>(null);
  const seed = useRef<number | null>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!canvas.current) return;
    if (seed.current === null) seed.current = crypto.getRandomValues(new Uint32Array(1))[0];
    const observer = new ResizeObserver(([entry]) => {
      setViewport({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);

  const layout = useMemo(() => createScatter(photos, viewport.width, viewport.height, seed.current ?? 0), [viewport]);
  const byId = useMemo(() => new Map(photos.map(photo => [photo.id, photo])), []);

  return (
    <main ref={canvas} className="canvas" aria-label="Spills photographic canvas">
      <h1 className="sr-only">Spills</h1>
      <div className="photographs" aria-label="CC0 photograph collection">
        {layout.filter(p => !failed.has(p.id)).map(placement => {
          const photo = byId.get(placement.id)!;
          return (
            <figure key={photo.id} className="photograph" data-photo-id={photo.id} style={{
              width: placement.width, height: placement.height,
              left: placement.x, top: placement.y, zIndex: placement.zIndex,
              transform: `rotate(${placement.rotation}deg)`,
            }}>
              <img src={photo.src} alt={photo.title} width={photo.width} height={photo.height}
                draggable={false} decoding="async" onError={() => setFailed(previous => new Set(previous).add(photo.id))} />
            </figure>
          );
        })}
      </div>
      <div className="search-position">
        <form role="search" className="search-field" onSubmit={event => event.preventDefault()}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
          <label htmlFor="photo-search" className="sr-only">Search photographs</label>
          <input id="photo-search" type="search" autoComplete="off" spellCheck={false} placeholder="What do you have in mind?"
            value={query} maxLength={120} onChange={event => setQuery(event.target.value)} aria-describedby="checkpoint-note" />
        </form>
      </div>
      <p id="checkpoint-note" className="sr-only">Visual prototype. Search filtering and photo previews are being added in the next checkpoints.</p>
      <noscript><p className="fallback">Enable JavaScript to explore the photo canvas.</p></noscript>
    </main>
  );
}
