import { useEffect, useState } from 'react';

let ctx: AudioContext | null = null;

/** Telefon pozwala na dźwięk dopiero po dotknięciu ekranu. */
export function unlockSound() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== 'running') void ctx.resume().catch(() => {});
  } catch { /* brak dźwięku nie blokuje treningu */ }
}

export function beep(on: boolean, long = false) {
  if (!on) return;
  if (long) navigator.vibrate?.(300);
  if (!ctx || ctx.state !== 'running') return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const len = long ? 0.5 : 0.12;
  osc.frequency.value = long ? 1040 : 700;
  gain.gain.setValueAtTime(0.35, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + len);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + len);
}

export function useNow(): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, []);
  return now;
}

/** Ekran nie gaśnie w trakcie treningu. */
export function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let gone = false;
    const get = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const l = await navigator.wakeLock?.request('screen');
        if (gone) void l?.release(); else lock = l ?? null;
      } catch { /* np. tryb oszczędzania baterii */ }
    };
    void get();
    document.addEventListener('visibilitychange', get);
    return () => {
      gone = true;
      document.removeEventListener('visibilitychange', get);
      void lock?.release();
    };
  }, []);
}
