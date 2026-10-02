'use client';

import { useEffect, useRef } from 'react';
import type photos from '@/data/photos.json';

export function PhotoPreview({ photo, onClose }: { photo: typeof photos[number]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const backdropDown = useRef(false);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    close.current?.focus();
    return () => { if (element.open) element.close(); };
  }, []);

  return <dialog ref={dialog} className="preview-dialog" aria-labelledby="preview-title"
    onKeyDown={event => {
      if (event.key !== 'Tab') return;
      const targets = [...event.currentTarget.querySelectorAll<HTMLElement>('button, a[href]')];
      const first = targets[0]; const last = targets.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onPointerDown={event => { backdropDown.current = event.target === event.currentTarget; }}
    onClick={event => { if (event.target === event.currentTarget && backdropDown.current) onClose(); }}>
    <div className="preview-panel">
      <button ref={close} type="button" className="preview-close" aria-label="Close preview" onClick={onClose}>×</button>
      <div className="preview-image"><img src={photo.src} alt={photo.title} width={photo.width} height={photo.height} draggable={false} /></div>
      <h2 id="preview-title">{photo.title}</h2>
      <p className="preview-credit">{photo.creator.replace(/^Unknown authorUnknown author$/, 'Unknown author')} · <a href={photo.source} target="_blank" rel="noreferrer">Source</a> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a></p>
    </div>
  </dialog>;
}
