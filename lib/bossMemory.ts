/**
 * Boss hafızası (5 Aralık 2026, kullanıcı: boss'lar oyuncuyu hatırlasın). Her boss için kayıtta küçük bir iz tutulur:
 * kaç dövüşe girildi, bu boss'ta kaç kez düşüldü, kaç kez yenildi, son ve en iyi yenişin süresi. Boss uyanınca ve ilk
 * yorulduğunda lafı buna göre seçilir (`game/bossLines.ts` `memoryLine`), adının altında kısa bir etiket çıkar
 * ("İlk Karşılaşma", "3. Deneme", "Rövanş · 2 Galibiyet"). Kural ve süreler değişmez: yalnız söz.
 *
 * Kayıt alanı `bossLog` (şehir kimliği → BossMark). Bulutla birleşir, hiçbir şey kaybolmaz: sayaçların büyüğü, en iyi
 * sürenin küçüğü, son süre çok yenen taraftan (`mergeBossLog`). Eski kayıt alansız açılır.
 */

/** bir boss'un izi: f dövüş (uyandırılan ayrı karşılaşma), d düşüş, w yenme, l son yenişin süresi (ms), b en iyisi (ms) */
export interface BossMark {
  f: number
  d: number
  w: number
  l?: number
  b?: number
}

export type BossLog = Record<string, BossMark>

/** boss'un lafını seçen bilgi: önceki karşılaşmalar (bu dövüş hariç), toplam düşüş, yenme, son süre, bu dövüşteki düşüş */
export interface BossMemo {
  meets: number
  falls: number
  wins: number
  lastMs?: number
  /** bu dövüşte (boss uyandıktan sonra) kaç kez düşüldü */
  now: number
}

const empty = (): BossMark => ({ f: 0, d: 0, w: 0 })

/** yeni bir dövüş başladı (boss bu koşuda ilk kez uyandı) */
export function markMeet(log: BossLog | undefined, id: string): BossLog {
  const m = log?.[id] ?? empty()
  return { ...log, [id]: { ...m, f: m.f + 1 } }
}

/** dövüşte düşüldü */
export function markFall(log: BossLog | undefined, id: string): BossLog {
  const m = log?.[id] ?? empty()
  return { ...log, [id]: { ...m, d: m.d + 1 } }
}

/** boss yenildi; `ms` uyanıştan yenilişe dek geçen süre */
export function markWin(log: BossLog | undefined, id: string, ms: number): BossLog {
  const m = log?.[id] ?? empty()
  const t = Math.max(1, Math.round(ms))
  return { ...log, [id]: { ...m, w: m.w + 1, l: t, b: m.b === undefined ? t : Math.min(m.b, t) } }
}

/** dövüş başlamadan önceki hafıza (bu dövüşte henüz düşülmedi) */
export function memoOf(log: BossLog | undefined, id: string): BossMemo {
  const m = log?.[id] ?? empty()
  return { meets: m.f, falls: m.d, wins: m.w, lastMs: m.l, now: 0 }
}

/** iki cihazın izi birleşir: sayaçların büyüğü, en iyi sürenin küçüğü, son süre çok yenen taraftan (eşitse bu cihaz) */
export function mergeBossLog(local: BossLog | undefined, cloud: BossLog | undefined): BossLog | undefined {
  if (!local && !cloud) return undefined
  const out: BossLog = {}
  for (const id of new Set([...Object.keys(cloud ?? {}), ...Object.keys(local ?? {})])) {
    const a = local?.[id]
    const c = cloud?.[id]
    if (!a || !c) {
      out[id] = (a ?? c)!
      continue
    }
    const best = a.b === undefined ? c.b : c.b === undefined ? a.b : Math.min(a.b, c.b)
    const last = a.w >= c.w ? (a.l ?? c.l) : (c.l ?? a.l)
    out[id] = { f: Math.max(a.f, c.f), d: Math.max(a.d, c.d), w: Math.max(a.w, c.w), ...(last !== undefined ? { l: last } : {}), ...(best !== undefined ? { b: best } : {}) }
  }
  return out
}

const count = (x: unknown) => (Number.isInteger(x) && (x as number) >= 0 && (x as number) <= 1e6 ? (x as number) : 0)
const ms = (x: unknown) => (Number.isInteger(x) && (x as number) >= 1 && (x as number) <= 36e5 ? (x as number) : undefined)

/** bulut gövdesindeki iz: kısa kimlik, sınırlı tamsayılar; bozuk tip düşer */
export function cleanBossLog(x: unknown): BossLog | undefined {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return undefined
  const out: BossLog = {}
  for (const [id, v] of Object.entries(x as Record<string, unknown>)) {
    if (!/^[a-z]{2,20}$/.test(id) || typeof v !== 'object' || v === null || Array.isArray(v)) continue
    const o = v as Record<string, unknown>
    const l = ms(o.l)
    const b = ms(o.b)
    out[id] = { f: count(o.f), d: count(o.d), w: count(o.w), ...(l !== undefined ? { l } : {}), ...(b !== undefined ? { b } : {}) }
  }
  return Object.keys(out).length ? out : undefined
}
