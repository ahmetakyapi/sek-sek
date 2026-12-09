/**
 * Tabela balonunun açılma kapısı (9 Aralık 2026, kullanıcı: arenanın solundaki boss tabelası her geçişte ve her doğuşta
 * ekranı kaplıyor, göz yoruyordu). Saf işlev: `render.ts` `drawDialog` her kare çağırır, `tests/signGate.test.ts` sınar.
 * - Koşarak geçene hiç açılmaz: yanında yavaş (`walk` px/sn altı) geçen süre `first` saniyeyi bulunca açılır.
 * - Okunmuş tabela yalnız yanında yerde durup (`still` px/sn altı) `again` saniye bekleyene yeniden açılır.
 * - Boss uyanıkken susar (arenadaki dövüşün ortasında kutu açılmaz).
 * - Acele edilince bekleme iki kat hızla geri sayar (titreyen joystick kapıyı kendiliğinden açmasın).
 */
export const SIGN_GATE = { first: 0.5, again: 1.3, walk: 60, still: 5 }

export interface SignCalm {
  /** bu tabela bu oturumda okundu mu */
  seen: boolean
  grounded: boolean
  vx: number
  bossAwake: boolean
}

/** yeni bekleme süresi ve balonun açılıp açılmayacağı */
export function signGate(wait: number, dt: number, s: SignCalm): { wait: number; open: boolean } {
  if (s.bossAwake) return { wait: 0, open: false }
  const calm = s.seen ? s.grounded && Math.abs(s.vx) < SIGN_GATE.still : Math.abs(s.vx) < SIGN_GATE.walk
  const next = calm ? wait + dt : Math.max(0, wait - dt * 2)
  return { wait: next, open: next >= (s.seen ? SIGN_GATE.again : SIGN_GATE.first) }
}
