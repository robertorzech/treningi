import { useCallback, useEffect, useRef, useState } from 'react';
import type { Data } from '../types.ts';
import type { SyncConfig } from './github.ts';
import { ConflictError, checkRepo, readFile, writeFile } from './github.ts';
import { merge, parseData, sharedText } from './logic.ts';

/** Osobny klucz, żeby token nigdy nie trafił do kopii ani do pliku na GitHubie. */
const KEY = 'treningi-sync';

function loadConfig(): SyncConfig | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null') as SyncConfig | null;
    return c?.repo && c.token ? c : null;
  } catch {
    return null;
  }
}

export interface SyncStatus { state: 'off' | 'busy' | 'ok' | 'offline' | 'error'; at?: number; msg?: string }
export interface Sync {
  config: SyncConfig | null;
  status: SyncStatus;
  connect: (c: SyncConfig) => Promise<void>;
  disconnect: () => void;
  now: () => void;
}

export function useSync(data: Data, update: (fn: (d: Data) => Data) => void): Sync {
  const [config, setConfig] = useState(loadConfig);
  const [status, setStatus] = useState<SyncStatus>({ state: config ? 'busy' : 'off' });
  const latest = useRef(data);
  latest.current = data;
  const conf = useRef(config);
  const job = useRef({ busy: false, again: false });

  const now = useCallback(async () => {
    const c = conf.current;
    if (!c) return;
    if (job.current.busy) { job.current.again = true; return; }
    job.current.busy = true;
    setStatus((s) => ({ ...s, state: 'busy' }));
    let next: SyncStatus;
    try {
      for (let i = 0; ; i++) {
        const file = await readFile(c);
        if (conf.current !== c) return;
        let remote: Data | null = null;
        if (file) {
          try { remote = parseData(file.text); } catch { throw new Error('Plik treningi.json na GitHubie jest uszkodzony. Nic nie nadpisałem.'); }
        }
        const r = remote;
        const text = sharedText(r ? merge(latest.current, r) : latest.current);
        if (r && text !== sharedText(latest.current)) update((d) => merge(d, r));
        if (r && text === sharedText(r)) break;
        try {
          await writeFile(c, text, file?.sha);
          break;
        } catch (e) {
          if (!(e instanceof ConflictError) || i >= 4) throw e;
        }
      }
      next = { state: 'ok', at: Date.now() };
    } catch (e) {
      const offline = !navigator.onLine || e instanceof TypeError || (e as Error).name === 'TimeoutError';
      next = offline ? { state: 'offline' } : { state: 'error', msg: (e as Error).message };
    } finally {
      job.current.busy = false;
      if (job.current.again) { job.current.again = false; setTimeout(() => void now(), 300); }
    }
    if (conf.current === c) setStatus((s) => ({ at: s.at, ...next }));
  }, [update]);

  // Po każdej zmianie wspólnych danych; trwający trening zostaje lokalny.
  const { sessions, runs, settings, deleted } = data;
  useEffect(() => {
    if (!config) return;
    const t = setTimeout(() => void now(), 1500);
    return () => clearTimeout(t);
  }, [sessions, runs, settings, deleted, config, now]);

  useEffect(() => {
    if (!config) return;
    const go = () => { if (document.visibilityState === 'visible') void now(); };
    const t = setInterval(go, 60000);
    document.addEventListener('visibilitychange', go);
    window.addEventListener('online', go);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', go);
      window.removeEventListener('online', go);
    };
  }, [config, now]);

  const set = (c: SyncConfig | null) => {
    if (c) localStorage.setItem(KEY, JSON.stringify(c)); else localStorage.removeItem(KEY);
    conf.current = c;
    setConfig(c);
    setStatus({ state: c ? 'busy' : 'off' });
  };
  return {
    config, status, now: () => void now(),
    connect: async (c) => { await checkRepo(c); set(c); },
    disconnect: () => set(null),
  };
}
