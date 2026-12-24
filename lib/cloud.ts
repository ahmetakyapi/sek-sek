'use client'

import { invalidateRanks } from './listRanks'
import type { GhostRun } from '@/game/ghost'
import { loadGhost } from './ghost'
import type { ReportReason } from './communityMaps'
import { cityVersion } from './mapVersion'
import { adoptable, cloudPart, mergeSaves, normalizeSave, type Player, type Save } from '@/lib/storage'

/**
 * Bulut kaydı (istemci): giriş yapan oyuncunun ilerlemesi hesabında da durur.
 *  - restorePlayer: yerel depo silinmişse oturum çerezinden girişi geri alır
 *  - pullMerge: buluttaki kaydı yereldekiyle birleştirir (hiçbir ilerleme kaybolmaz)
 *  - pushSave: birleşmiş kaydı hesaba yazar
 * Bulut yanıt vermezse oyun yerel kayıtla sürer; hiçbir hata oyunu durdurmaz.
 */
const auth = (p: Player) => ({ 'x-seksek-oyuncu': `${p.id}.${p.token}` })

/** Oyun ekranı dışındaki sayfalar (galeri, yolcu çekmecesi) için yerel kayıttaki oturum; uygulamada çerez yok, oturum budur */
export function localPlayer(): Player | null {
  try {
    const p = (JSON.parse(localStorage.getItem('seksek:v1') ?? 'null') as { player?: Player | null } | null)?.player
    return p?.id && p.token ? p : null
  } catch {
    return null
  }
}

/** oturum başlığı (girişsizse boş) */
export const sessionHeader = (p: Player | null): Record<string, string> => (p ? auth(p) : {})

/** Çerezden önceki girişler: yerel depodaki geçerli oturumdan çerezi bir kez kurar; geçersizse false (oturum kapanmış) */
export async function bindCookie(p: Player, signal?: AbortSignal): Promise<boolean> {
  try {
    const r = await fetch('/api/players/me', { method: 'POST', signal, redirect: 'error', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: p.id, token: p.token }) })
    return r.status !== 401
  } catch {
    return true
  }
}

export async function restorePlayer(signal?: AbortSignal): Promise<Player | null> {
  try {
    const r = await fetch('/api/players/me', { cache: 'no-store', signal, redirect: 'error' })
    if (!r.ok) return null
    const j = (await r.json()) as { player?: Player | null }
    return j.player ?? null
  } catch {
    return null
  }
}

/** İstek yalnız ait olduğu hesabın anahtarını kullanır. Başka bir sekmenin çerezi öncelik alamaz. */
async function pullMerge(local: Save, signal: AbortSignal): Promise<Save | null> {
  if (!local.player) return null
  const r = await fetch('/api/players/save', { cache: 'no-store', credentials: 'omit', redirect: 'error', headers: auth(local.player), signal })
  if (!r.ok) return null
  const j = (await r.json()) as { data: Partial<Save> | null }
  if (j.data !== null && (typeof j.data !== 'object' || Array.isArray(j.data))) return null
  const mine = adoptable(local, local.player.id)
  return j.data ? mergeSaves(mine, normalizeSave({ ...j.data, accountVersion: 2 })) : mine
}

async function pushSave(player: Player, body: string, signal: AbortSignal) {
  const r = await fetch('/api/players/save', {
    method: 'PUT',
    credentials: 'omit',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json', ...auth(player) },
    body,
    keepalive: body.length < 60_000,
    signal,
  })
  if (!r.ok) return r.status
  return (await r.json()).ok === true ? r.status : null
}

/**
 * Bir oturumda tek yazma kuyruğu. Yazılırken yeni bir kayıt gelirse sıraya yalnız en günceli alınır.
 * Başarısız kaydı yeni bir istek geçersiz kılar, bekleyen eski bir deneme yeni kombini ezemez.
 */
export function createSaveSync(player: Player) {
  let closed = false
  let ready = false
  let reading = false
  let lastSaved = ''
  let lastProgress = ''
  let pending = ''
  let writing: Promise<boolean> | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let attempt = 0
  const requests = new Set<AbortController>()
  const delays = [3000, 10000, 30000]
  setSync('pending')

  async function request<T>(send: (signal: AbortSignal) => Promise<T>) {
    const ctl = new AbortController()
    requests.add(ctl)
    const limit = setTimeout(() => ctl.abort(), 6000)
    try {
      return await send(ctl.signal)
    } catch {
      return null
    } finally {
      requests.delete(ctl)
      clearTimeout(limit)
    }
  }

  async function read(local: Save) {
    if (closed || reading || local.player?.token !== player.token) return null
    reading = true
    const previous = lastSaved
    if (!ready) setSync('pending')
    const merged = await request((signal) => pullMerge(local, signal))
    reading = false
    if (closed) return null
    if (!merged) {
      if (!pending && lastSaved === previous) setSync('offline')
      return null
    }
    if (lastSaved && !pending) setSync('ok')
    // Denemeler tükendiyse ilk başarılı okumada bekleyen kayda bir şans daha ver.
    if (pending && !writing && attempt >= delays.length) {
      clearTimeout(timer)
      timer = setTimeout(flush, 1500)
    }
    ready = true
    return merged
  }

  async function drain() {
    while (pending && !closed) {
      const body = pending
      setSync('pending')
      const status = await request((signal) => pushSave(player, body, signal))
      if (closed) return false
      // Önceki yanıt yalnız gönderildiği sürümü onaylar.
      if (body !== pending) continue
      if (status === null || status < 200 || status >= 300) {
        setSync('offline')
        if (status !== 401 && status !== 400 && status !== 413 && attempt < delays.length) {
          timer = setTimeout(flush, delays[attempt++])
        }
        return false
      }
      lastSaved = body
      pending = ''
      attempt = 0
      setSync('ok')
    }
    return !closed
  }

  function flush(): Promise<boolean> {
    clearTimeout(timer)
    if (closed || !ready) return Promise.resolve(false)
    if (writing) return writing
    if (!pending) return Promise.resolve(!!lastSaved)
    writing = drain().then((saved) => {
      writing = null
      return saved && pending ? flush() : saved
    })
    return writing
  }

  function queue(save: Save) {
    if (closed || !ready || save.player?.token !== player.token || save.owner !== player.id) return
    const body = JSON.stringify({ data: cloudPart(save) })
    if (pending === body || (!pending && lastSaved === body)) return
    const progress = JSON.stringify([save.unlocked, save.best, save.stamps, save.charms, save.bosses, save.rush])
    const immediate = progress !== lastProgress
    lastProgress = progress
    clearTimeout(timer)
    attempt = 0
    pending = body
    setSync('pending')
    if (writing) return
    if (immediate) void flush()
    else timer = setTimeout(flush, 1500)
  }

  function close() {
    closed = true
    clearTimeout(timer)
    for (const ctl of requests) ctl.abort()
    setSync('idle')
  }

  return { read, queue, flush, close }
}

/** Oturumu kapatırken bağlantı kesilirse kullanıcı bekleyen düğmede kalmaz. */
export async function signOutPlayer(player: Player) {
  const ctl = new AbortController()
  const timeout = setTimeout(() => ctl.abort(), 5000)
  try {
    const res = await fetch('/api/players', {
      method: 'DELETE',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: player.id, token: player.token }),
      signal: ctl.signal,
    })
    return res.ok && (await res.json()).ok === true
  } catch {
    return false
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Cihazdaki rekorları skor tablosuna aktarır (açılışta bir kez): tabloya yazılmadan önce bitirilmiş şehirler, eski
 * sürümde yazılmış ama haritası değişmemiş şehirler ya da giriş yapmadan oynanan koşular tabloda görünsün. Sunucu
 * yalnız daha iyiyi yazar, oynama sayısını artırmaz. Rahat Mod kapalıyken koşulmuş bütün rekorlar gider (harita yenilense de rekor ve sıralama durur).
 */
export async function syncBests(s: Save) {
  if (!s.player) return
  const { player } = s
  // şehir başına iz: aynı rekor bu cihazdan bir kez gider. Sunucunun yazmadığı satır (`written`da yok) izlenmez, sonraki açılışta yeniden
  // denenir. Eski `seksek:tablo:` izi bütün listeyi gönderildi sayıyordu ama sunucu yurt dışı şehirlerini atıyordu: ad bu yüzden değişti
  const mark = `seksek:tablo2:${player.id}`
  let sent: Record<string, string> = {}
  try {
    localStorage.removeItem(`seksek:tablo:${player.id}`)
    sent = (JSON.parse(localStorage.getItem(mark) ?? 'null') as Record<string, string> | null) ?? {}
  } catch {
    /* depo yoksa ya da iz bozuksa her açılışta gönderilir */
  }
  const sign = (b: { level: string; timeMs: number; deaths: number; items: number }) => [cityVersion(b.level), b.timeMs, b.deaths, b.items].join('|')
  const batch = Object.entries(s.best)
    .filter(([, b]) => !b.stale && !b.relaxed)
    .map(([level, b]) => ({ level, timeMs: b.timeMs, deaths: b.deaths, items: b.items.filter(Boolean).length }))
    .filter((b) => sent[b.level] !== sign(b))
  if (!batch.length) return
  try {
    const r = await fetch('/api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: player.id, token: player.token, batch }) })
    if (!r.ok) return
    invalidateRanks()
    const written = new Set(((await r.json()) as { written?: string[] }).written)
    const done = batch.filter((b) => written.has(b.level))
    localStorage.setItem(mark, JSON.stringify({ ...sent, ...Object.fromEntries(done.map((b) => [b.level, sign(b)])) }))
    // cihazdaki rekor hayaletleri de (rekorla birlikte kaydedilmişti): skor tablosundan onlarla yarışılabilsin
    for (const b of done) {
      const g = loadGhost(b.level)
      if (g && (g.step ?? 1) === 1) await uploadGhost(player, b.level, b.timeMs, g)
    }
  } catch {
    /* bir sonraki açılışta yeniden denenir */
  }
}

/** Yeni rekorun hayaleti sunucuya: skor tablosundaki öteki yolcular "Hayaletiyle Yarış" ile indirir */
export async function uploadGhost(p: Player, level: string, timeMs: number, g: GhostRun) {
  try {
    await fetch('/api/ghosts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ level, timeMs, hero: g.hero, data: g.data, playerId: p.id, token: p.token }) })
  } catch {
    /* bir sonraki rekorda yeniden denenir */
  }
}

/**
 * Hesabı kalıcı olarak siler (skorlar, bulut kaydı, hayaletler, haritalar dahil). Başarıda null, yoksa arayüzde gösterilecek
 * Türkçe hata (t() ile çevrilir).
 */
export async function deleteAccount(p: Player): Promise<string | null> {
  try {
    const r = await fetch('/api/players/me', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: p.id, token: p.token }) })
    if (r.ok) return null
    if (r.status === 401) return 'Oturum doğrulanamadı, yeniden giriş yap'
    if (r.status === 429) return 'Çok fazla deneme, biraz sonra tekrar dene'
  } catch {
    /* ağ yok */
  }
  return 'Hesap şu an silinemedi, birazdan tekrar dene'
}

/**
 * Bir haritayı ya da yolcuyu şikâyet eder. Oturum başlıkta (uygulama çerez taşımaz). Başarıda null, yoksa Türkçe hata.
 */
export async function sendReport(p: Player, kind: 'map' | 'player', target: number | string, reason: ReportReason): Promise<string | null> {
  try {
    const r = await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json', ...auth(p) }, body: JSON.stringify({ kind, target, reason }) })
    if (r.ok) return null
    if (r.status === 401) return 'Şikâyet için giriş yap.'
    if (r.status === 429) return 'Çok fazla şikâyet gönderdin, biraz sonra tekrar dene'
  } catch {
    /* ağ yok */
  }
  return 'Şikâyet şu an gönderilemedi'
}

/** Bulut eşitleme durumu (ana menüdeki küçük gösterge): bekliyor → eşitlendi, ağ yoksa ya da gönderim bittiyse çevrimdışı */
export type SyncState = 'idle' | 'pending' | 'ok' | 'offline'
let syncState: SyncState = 'idle'
const syncListeners = new Set<() => void>()
function setSync(s: SyncState) {
  if (s === syncState) return
  syncState = s
  syncListeners.forEach((f) => f())
}
export const subscribeSync = (f: () => void) => (syncListeners.add(f), () => void syncListeners.delete(f))
export const getSync = () => syncState
