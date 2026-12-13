import assert from 'node:assert/strict';
import test from 'node:test';
import { bookmarkParts, loadBookmarks, nextSlug, normalizeUrl } from '../src/components/bookmarks.ts';

const bookmark = { url: 'https://example.com/page', slug: 'mona-7fk2' };

test('normalizes bare and explicit URLs to the same destination', () => {
  assert.equal(normalizeUrl(' Example.com/page '), bookmark.url);
  assert.equal(normalizeUrl(bookmark.url), bookmark.url);
  assert.equal(normalizeUrl('http://example.com:8080/?a=1#part'), 'http://example.com:8080/?a=1#part');
  assert.equal(normalizeUrl('localhost:4321'), 'https://localhost:4321/');
});

test('rejects invalid addresses and unsupported protocols', () => {
  for (const input of ['', 'bad host', '/path', 'https://', 'javascript:alert(1)', 'ftp://example.com']) {
    assert.equal(normalizeUrl(input), null, input);
  }
});

test('recovers from empty, corrupt, non-array and legacy storage', () => {
  for (const raw of [null, '', '{', 'null', 'true', '{}', '["https://example.com"]']) {
    assert.deepEqual(loadBookmarks(raw), []);
  }
});

test('restores valid records and drops unsafe, malformed and duplicate entries', () => {
  const entries = [null, {}, { ...bookmark, url: 'javascript:alert(1)' },
    { ...bookmark, slug: 'old!' }, bookmark, bookmark];
  assert.deepEqual(loadBookmarks(JSON.stringify(entries)), [bookmark]);
});

test('retries a slug collision and uses the base62 alphabet', () => {
  const values = [0, 0, 0, 0, 0, 10 / 62, 36 / 62, 0.999];
  assert.equal(nextSlug([{ ...bookmark, slug: 'mona-0000' }], () => values.shift()), 'mona-0Aaz');
});

test('formats the URL and slug with exactly one space around the separator', () => {
  assert.equal(bookmarkParts(bookmark).join(''), 'https://example.com/page :: mona-7fk2');
});
