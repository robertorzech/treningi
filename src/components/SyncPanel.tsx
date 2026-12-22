import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Sync } from '../lib/sync.ts';
import { cleanRepo } from '../lib/github.ts';

export function SyncPanel({ sync }: { sync: Sync }) {
  const [repo, setRepo] = useState('');
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const { config, status } = sync;

  const connect = async (e: FormEvent) => {
    e.preventDefault();
    const c = { repo: cleanRepo(repo), token: token.trim() };
    if (!/^[\w.-]+\/[\w.-]+$/.test(c.repo) || !c.token) return setErr('Podaj repozytorium w formie nazwa/repo oraz token.');
    setBusy(true); setErr('');
    try {
      await sync.connect(c);
      setToken('');
    } catch (x) {
      setErr(x instanceof TypeError ? 'Brak połączenia z GitHubem. Sprawdź internet i token.' : (x as Error).message);
    }
    setBusy(false);
  };

  if (config) {
    const time = status.at && new Date(status.at).toLocaleTimeString('pl', { hour: '2-digit', minute: '2-digit' });
    return (
      <section>
        <h2>Synchronizacja</h2>
        <p>Połączono z <b>{config.repo}</b>.</p>
        <p role="status" className={status.state === 'error' ? 'late' : status.state === 'ok' ? 'ok' : 'muted'}>
          {status.state === 'busy' && 'Synchronizuję…'}
          {status.state === 'ok' && `Wszystko zapisane, ${time}.`}
          {status.state === 'offline' && 'Brak internetu. Wyślę dane, gdy wróci.'}
          {status.state === 'error' && status.msg}
        </p>
        <div className="buttons">
          <button className="secondary" onClick={sync.now}>Synchronizuj teraz</button>
          <button className="ghost" onClick={() => { if (confirm('Rozłączyć to urządzenie? Treningi na nim zostaną.')) sync.disconnect(); }}>Rozłącz</button>
        </div>
      </section>
    );
  }
  return (
    <section>
      <h2>Synchronizacja</h2>
      <p className="muted">Te same treningi na telefonie i tablecie. Wpisz te same dane na każdym urządzeniu.</p>
      <form className="fields sync" onSubmit={connect}>
        <label>Prywatne repozytorium
          <input value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="nazwa/repo" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        </label>
        <label>Token GitHub
          <input type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" />
        </label>
        <button className="secondary" disabled={busy}>{busy ? 'Łączę…' : 'Połącz'}</button>
      </form>
      {err && <p className="late" role="alert">{err}</p>}
    </section>
  );
}
