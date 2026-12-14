export type Bookmark = { url: string; slug: string };

export function normalizeUrl(input: string): string | null {
  const value = input.trim();
  if (!value || /[\u0000-\u001f\\]/.test(value)) return null;

  let address = value;
  if (!/^https?:\/\//i.test(value)) {
    // A bare hostname can include a port, including localhost:4321.
    const hostWithPort = /^[\w.-]+:\d+(?:[/?#]|$)/.test(value);
    if (/^[a-z][a-z\d+.-]*:/i.test(value) && !hostWithPort) return null;
    if (/^[/?#]/.test(value) && !/^\/\/[^/]/.test(value)) return null;
    address = value.startsWith('//') ? 'https:' + value : 'https://' + value;
  }

  try {
    const parsed = new URL(address);
    // Some browsers serialize spaces in HTTP hostnames as %20.
    if (/[\s%]/.test(parsed.hostname)) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

function readBookmark(entry: unknown): Bookmark | null {
  if (!entry || typeof entry !== 'object' || !('url' in entry) || !('slug' in entry)) return null;
  if (typeof entry.url !== 'string' || !/^https?:\/\//i.test(entry.url)) return null;
  if (typeof entry.slug !== 'string' || !/^mona-[A-Za-z0-9]+$/.test(entry.slug)) return null;
  const url = normalizeUrl(entry.url);
  return url ? { url, slug: entry.slug } : null;
}

export function loadBookmarks(raw: string | null): Bookmark[] {
  if (!raw) return [];
  let entries: unknown;
  try {
    entries = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(entries)) return [];

  const bookmarks: Bookmark[] = [];
  const seen = new Set<string>();
  for (const entry of entries) {
    const bookmark = readBookmark(entry);
    if (!bookmark || seen.has(bookmark.slug)) continue;
    seen.add(bookmark.slug);
    bookmarks.push(bookmark);
  }
  return bookmarks;
}

export function mergeBackup(raw: string, saved: Bookmark[]): Bookmark[] {
  let entries: unknown;
  try {
    entries = JSON.parse(raw);
  } catch {
    throw new Error('Choose a valid JSON backup file.');
  }
  if (!Array.isArray(entries)) throw new Error('The backup must contain a list of bookmarks.');

  const bySlug = new Map(saved.map(bookmark => [bookmark.slug, bookmark]));
  for (const [index, entry] of entries.entries()) {
    const bookmark = readBookmark(entry);
    if (!bookmark) throw new Error('Bookmark ' + (index + 1) + ' needs an HTTP or HTTPS URL and a valid mona- slug.');
    const existing = bySlug.get(bookmark.slug);
    if (existing && existing.url !== bookmark.url) {
      throw new Error('Slug ' + bookmark.slug + ' refers to two different URLs.');
    }
    bySlug.set(bookmark.slug, bookmark);
  }
  return Array.from(bySlug.values());
}

const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

export function nextSlug(bookmarks: Bookmark[], random = Math.random): string {
  const used = new Set(bookmarks.map(({ slug }) => slug));
  let slug: string;
  do {
    slug = 'mona-';
    for (let i = 0; i < 4; i++) slug += alphabet[Math.floor(random() * alphabet.length)];
  } while (used.has(slug));
  return slug;
}

// The renderer puts the URL in a link and the slug in a badge.
export function bookmarkParts({ url, slug }: Bookmark) {
  return [url, ' :: ', slug] as const;
}
