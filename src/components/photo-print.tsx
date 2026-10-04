'use client';

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, useAnimationControls, useMotionValue, usePresence, type TargetAndTransition } from 'motion/react';
import type photos from '@/data/photos.json';
import type { Placement } from '@/lib/scatter';
import { createPhotoMotion } from '@/lib/photo-motion';
import { fitPlacement, uprightPlacement } from '@/lib/canvas-state';
import { PhotoGesture } from '@/lib/photo-gestures';
import type { SearchPoint } from '@/lib/search-drop';

export const CanvasInteractionContext = createContext({ viewport: { width: 0, height: 0 }, revision: 0 });

export function PhotoPrint({ photo, placement, onError, reducedMotion, motionSeed, gatherOnMount, kept, onSelect, onPreview, onPlace, onNudge, onGestureStart, onDragTravel, onSearchDrop, onDragEnd }: {
  photo: typeof photos[number]; placement: Placement; onError: () => void; reducedMotion: boolean;
  motionSeed: number; gatherOnMount: boolean;
  kept: boolean; onSelect: (id: string) => void; onPreview: (id: string) => void;
  onPlace: (placement: Placement, free: boolean) => void; onNudge: (id: string, dx: number, dy: number) => void;
  onGestureStart: (cancel: () => void) => void;
  onDragTravel: (point: SearchPoint, blocked: boolean) => void;
  onSearchDrop: (id: string, point: SearchPoint, blocked: boolean) => boolean;
  onDragEnd: () => void;
}) {
  const { viewport, revision } = useContext(CanvasInteractionContext);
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
  const figure = useRef<HTMLElement>(null);
  const pointerId = useRef<number | null>(null);
  const pointerBlocked = useRef(false);
  const dragOrigin = useRef<{ point: { x: number; y: number }; placement: Placement } | null>(null);
  const [dragging, setDragging] = useState<'normal' | 'free' | null>(null);
  const current = useRef({ photo, placement, viewport, kept, onSelect, onPreview, onPlace, onGestureStart, onDragTravel, onSearchDrop, onDragEnd });
  useLayoutEffect(() => { current.current = { photo, placement, viewport, kept, onSelect, onPreview, onPlace, onGestureStart, onDragTravel, onSearchDrop, onDragEnd }; });
  const livePlacement = useCallback(() => ({ ...current.current.placement, x: x.get(), y: y.get(), rotation: rotate.get(), width: width.get(), height: height.get() }), [x, y, rotate, width, height]);
  const gesture = useMemo(() => new PhotoGesture({
    onPreview: () => current.current.onPreview(photo.id),
    onTap: () => current.current.onSelect(photo.id),
    onDragStart: (point, free) => {
      controls.stop();
      opacity.set(1);
      const live = livePlacement();
      const target = free ? live : current.current.kept
        ? fitPlacement(current.current.placement, current.current.viewport)
        : uprightPlacement(current.current.photo, live, current.current.viewport);
      const anchorX = Math.max(0, Math.min(1, (point.x - live.x) / live.width));
      const anchorY = Math.max(0, Math.min(1, (point.y - live.y) / live.height));
      const picked = free ? target : { ...target, x: point.x - target.width * anchorX, y: point.y - target.height * anchorY };
      dragOrigin.current = { point, placement: picked };
      x.set(picked.x); y.set(picked.y); rotate.set(picked.rotation); width.set(picked.width); height.set(picked.height);
      setDragging(free ? 'free' : 'normal');
    },
    onDragMove: (point, free) => {
      const origin = dragOrigin.current;
      if (!origin) return;
      x.set(origin.placement.x + point.x - origin.point.x);
      y.set(origin.placement.y + point.y - origin.point.y);
      current.current.onDragTravel(point, free || pointerBlocked.current);
    },
    onDrop: (free, point) => {
      const origin = dragOrigin.current;
      if (point && origin) {
        x.set(origin.placement.x + point.x - origin.point.x);
        y.set(origin.placement.y + point.y - origin.point.y);
      }
      const live = livePlacement();
      const searched = !!point && current.current.onSearchDrop(photo.id, point, free || pointerBlocked.current);
      if (!searched) current.current.onPlace(free ? live : fitPlacement(live, current.current.viewport), free);
      current.current.onDragEnd();
      dragOrigin.current = null;
      setDragging(null);
    },
    onCancel: () => { dragOrigin.current = null; setDragging(null); current.current.onDragEnd(); },
  }), [photo.id, controls, livePlacement, x, y, rotate, width, height, opacity]);

  const cancelGesture = useCallback(() => {
    gesture.cancel();
    if (pointerId.current !== null && figure.current?.hasPointerCapture(pointerId.current)) figure.current.releasePointerCapture(pointerId.current);
    pointerId.current = null;
  }, [gesture]);
  useEffect(() => { cancelGesture(); }, [revision, viewport, present, cancelGesture]);
  useEffect(() => () => { gesture.cancel(); }, [gesture]);

  // Presence may replace its callback on an unrelated query render. Keep the
  // latest callback without restarting an already-running swat.
  useEffect(() => { removeAfterExit.current = safeToRemove; }, [safeToRemove]);

  useEffect(() => {
    if (dragging) { controls.stop(); return; }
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
  }, [present, placement, viewport, motionSeed, choreography, reducedMotion, controls, x, y, rotate, width, height, opacity, dragging]);

  return (
    <motion.figure ref={figure} className={`photograph${dragging ? ' is-dragging' : ''}`} data-photo-id={photo.id} data-present={present} data-kept={kept} data-dragging={dragging ?? ''}
      role="button" tabIndex={present ? 0 : -1} aria-label={`${photo.title}${kept ? ', kept photograph' : ', photograph'}`} aria-haspopup="dialog"
      aria-hidden={!present} initial={false} animate={controls}
      style={{ left: 0, top: 0, x, y, rotate, width, height, opacity, zIndex: dragging ? kept ? 2000 : 900 : placement.zIndex, pointerEvents: present ? 'auto' : 'none' }}
      onFocus={() => { if (pointerId.current === null && present) onSelect(photo.id); }}
      onContextMenu={event => event.preventDefault()}
      onClick={event => { if (present && event.detail === 0) onPreview(photo.id); }}
      onPointerDown={event => {
        if (!present || !gesture.start({ pointerId: event.pointerId, x: event.clientX, y: event.clientY, ctrlKey: event.ctrlKey, kept, isPrimary: event.isPrimary, button: event.button })) return;
        event.preventDefault();
        current.current.onGestureStart(cancelGesture);
        pointerId.current = event.pointerId;
        pointerBlocked.current = event.ctrlKey;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.focus({ preventScroll: true });
      }}
      onPointerMove={event => {
        if (event.pointerId === pointerId.current) pointerBlocked.current ||= event.ctrlKey;
        gesture.move({ pointerId: event.pointerId, x: event.clientX, y: event.clientY });
      }}
      onPointerUp={event => {
        if (event.pointerId !== pointerId.current) return;
        pointerBlocked.current ||= event.ctrlKey;
        gesture.end(event.pointerId, { x: event.clientX, y: event.clientY });
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        pointerId.current = null;
      }}
      onPointerCancel={event => { if (event.pointerId === pointerId.current) cancelGesture(); }}
      onLostPointerCapture={event => { if (event.pointerId === pointerId.current) cancelGesture(); }}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); cancelGesture(); onPreview(photo.id); }
        const moves: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        if (moves[event.key]) { event.preventDefault(); cancelGesture(); const [dx, dy] = moves[event.key]; onNudge(photo.id, dx * (event.shiftKey ? 32 : 10), dy * (event.shiftKey ? 32 : 10)); }
      }}>
      <img src={photo.src} alt={photo.title} width={photo.width} height={photo.height}
        draggable={false} decoding="async" onError={onError} />
      {kept && <span className="kept-indicator" aria-hidden="true">Kept</span>}
    </motion.figure>
  );
}
