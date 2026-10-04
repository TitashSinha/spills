import { expect, it } from 'vitest';
import { acceptSearchOrigin } from './search-origin';
it('checks the browser-facing Host when Next uses an internal localhost URL', () => {
  expect(acceptSearchOrigin(new Request('http://localhost:3001/api/search', { headers: { Host: '127.0.0.1:3001', Origin: 'http://127.0.0.1:3001' } }))).toBe(true);
  expect(acceptSearchOrigin(new Request('http://localhost:3001/api/search', { headers: { Host: '127.0.0.1:3001', Origin: 'https://evil.example' } }))).toBe(false);
  expect(acceptSearchOrigin(new Request('http://localhost:3001/api/search', { headers: { Host: '127.0.0.1:3001', Origin: 'null' } }))).toBe(false);
  expect(acceptSearchOrigin(new Request('http://localhost:3001/api/search'))).toBe(true);
});
