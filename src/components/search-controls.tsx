'use client';

import type { RefObject } from 'react';
import type { ReadyPhoto } from '@/lib/photo-provider';

export function SearchControls({ inputRef, formRef, text, source, dropTarget, composing, onText, onComposing, onClear, onImageError }: {
  inputRef: RefObject<HTMLInputElement | null>; formRef: RefObject<HTMLFormElement | null>;
  text: string; source?: ReadyPhoto; dropTarget: boolean; composing: boolean;
  onText: (value: string, apply?: boolean) => void; onComposing: (value: boolean) => void;
  onClear: () => void; onImageError: (id: string) => void;
}) {
  return <form ref={formRef} role="search" className={`search-field${dropTarget ? ' is-drop-target' : ''}${source ? ' has-image-query' : ''}`} data-query-mode={source ? 'image' : 'text'} data-drop-target={dropTarget}
    onSubmit={event => event.preventDefault()}>
    {source ? <img className="query-thumbnail" src={source.src} alt={`Search using ${source.title}`} draggable={false} onError={() => onImageError(source.id)} />
      : <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>}
    <label htmlFor="photo-search" className="sr-only">{source ? 'Type to switch to text search' : 'Search photographs'}</label>
    <input ref={inputRef} id="photo-search" type="search" autoComplete="off" spellCheck={false}
      placeholder={dropTarget ? 'Drop to explore' : source ? 'Find related photos' : 'What do you have in mind?'}
      value={text} maxLength={120} onChange={event => onText(event.target.value, !composing)}
      onCompositionStart={() => onComposing(true)} onCompositionEnd={event => { onComposing(false); onText(event.currentTarget.value); }}
      onKeyDown={event => { if (event.key === 'Escape') onClear(); }} />
    {(text || source) && <button className="clear-search" type="button" aria-label={source ? 'Remove image search' : 'Clear search'} onClick={onClear}>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17"/></svg>
    </button>}
    <span className="sr-only" role="status">{dropTarget ? 'Release to search using this photo' : source ? `Searching using ${source.title}` : ''}</span>
  </form>;
}
