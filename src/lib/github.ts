/** Plik z danymi w prywatnym repo użytkownika (GitHub Contents API). */
export interface SyncConfig { repo: string; token: string }

export class ConflictError extends Error {}

const FILE = 'treningi.json';

export const cleanRepo = (s: string) =>
  s.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/, '').replace(/\/+$/, '');

function encode(s: string): string {
  let bin = '';
  for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b);
  return btoa(bin);
}
const decode = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

async function call(c: SyncConfig, path: string, init: RequestInit = {}, accept = 'application/vnd.github+json') {
  return fetch(`https://api.github.com/repos/${c.repo}${path}`, {
    ...init, cache: 'no-store', signal: AbortSignal.timeout(20000),
    headers: { Authorization: `Bearer ${c.token}`, Accept: accept, 'X-GitHub-Api-Version': '2022-11-28' },
  });
}

function explain(status: number): Error {
  if (status === 401) return new Error('GitHub nie przyjął tokenu. Mógł wygasnąć albo jest niepełny.');
  if (status === 403) return new Error('Brak uprawnień albo chwilowy limit GitHuba. Token potrzebuje „Contents: Read and write”.');
  if (status === 404) return new Error('Token działa, ale nie widzi tego repozytorium. Na GitHubie otwórz ten token, kliknij Edit i w Repository access wybierz to repo. Sprawdź też nazwę.');
  return new Error(`GitHub odpowiedział błędem ${status}. Spróbuję ponownie.`);
}

/** Nie pozwala zapisywać historii w publicznym repo. */
export async function checkRepo(c: SyncConfig) {
  const res = await call(c, '');
  if (!res.ok) throw explain(res.status);
  if (!((await res.json()) as { private?: boolean }).private) {
    throw new Error('To repozytorium jest publiczne. Wybierz prywatne, żeby nikt nie widział twoich treningów.');
  }
}

export async function readFile(c: SyncConfig): Promise<{ text: string; sha: string } | null> {
  const res = await call(c, `/contents/${FILE}`);
  if (res.status === 404) return null;
  if (!res.ok) throw explain(res.status);
  const j = (await res.json()) as { content?: string; sha: string };
  if (j.content) return { text: decode(j.content), sha: j.sha };
  // Pliki ponad 1 MB przychodzą bez treści.
  const raw = await call(c, `/git/blobs/${j.sha}`, {}, 'application/vnd.github.raw+json');
  if (!raw.ok) throw explain(raw.status);
  return { text: await raw.text(), sha: j.sha };
}

export async function writeFile(c: SyncConfig, text: string, sha?: string) {
  const res = await call(c, `/contents/${FILE}`, {
    method: 'PUT', body: JSON.stringify({ message: 'Treningi: aktualizacja', content: encode(text), ...(sha && { sha }) }),
  });
  if (res.status === 409 || res.status === 422) throw new ConflictError('Drugie urządzenie zapisało dane w tej samej chwili.');
  if (!res.ok) throw explain(res.status);
}
