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
export async function bindCookie(p: Player): Promise<boolean> {
  try {
    const r = await fetch('/api/players/me', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: p.id, token: p.token }) })
    return r.status !== 401
  } catch {
    return true
  }
}

export async function restorePlayer(): Promise<Player | null> {
  try {
    const r = await fetch('/api/players/me', { cache: 'no-store' })
    if (!r.ok) return null
    const j = (await r.json()) as { player?: Player | null }
    return j.player ?? null
  } catch {
    return null
  }
}

/** Birleşmiş kaydı döndürür; bulut okunamazsa null (o durumda yerel kayıt buluta yazılmaz ki eski ilerleme ezilmesin). */
export async function pullMerge(local: Save): Promise<Save | null> {
  if (!local.player) return null
  try {
    const r = await fetch('/api/players/save', { cache: 'no-store', headers: auth(local.player) })
    if (!r.ok) return setSync('offline'), null
    const j = (await r.json()) as { data: Partial<Save> | null }
    setSync('ok')
    // asıl kayıt veritabanı: yereldeki başka bir hesabın ilerlemesi karışmaz (misafirinki hesaba aktarılır)
    const mine = adoptable(local, local.player.id)
    return j.data ? mergeSaves(mine, normalizeSave({ ...j.data, accountVersion: 2 })) : mine
  } catch {
    return setSync('offline'), null
  }
}

/**
 * Hesaba yazar; başarısızsa (ağ, sunucu) 3, 10, 30 sn sonra yeniden dener. Sunucu birleştirdiği için yeniden
 * göndermek güvenlidir. Başarıyı döner. keepalive yalnız küçük gövdede (tarayıcı sınırı 64 KB).
 */
export async function pushSave(s: Save, tries = 0): Promise<boolean> {
  if (!s.player) return false
  setSync('pending')
  const body = JSON.stringify({ data: cloudPart(s) })
  try {
    const r = await fetch('/api/players/save', { method: 'PUT', headers: { 'Content-Type': 'application/json', ...auth(s.player) }, body, keepalive: body.length < 60_000 })
    if (r.ok) return setSync('ok'), true
    // oturum kapanmış ya da kayıt geçersiz: yeniden denemek düzeltmez
    if (r.status === 401 || r.status === 400 || r.status === 413) return setSync('offline'), false
  } catch {
    /* ağ yok: yeniden denenir */
  }
  if (tries >= 3 || typeof window === 'undefined') return setSync('offline'), false
  await new Promise((res) => setTimeout(res, [3000, 10000, 30000][tries]))
  return pushSave(s, tries + 1)
}

/**
 * Cihazdaki rekorları skor tablosuna aktarır (açılışta bir kez): tabloya yazılmadan önce bitirilmiş şehirler, eski
 * sürümde yazılmış ama haritası değişmemiş şehirler ya da giriş yapmadan oynanan koşular tabloda görünsün. Sunucu
 * yalnız daha iyiyi yazar, oynama sayısını artırmaz. Rahat Mod kapalıyken koşulmuş bütün rekorlar gider (harita yenilense de rekor ve sıralama durur).
 */
export async function syncBests(s: Save) {
  if (!s.player) return
  const batch = Object.entries(s.best)
    .filter(([, b]) => !b.stale && !b.relaxed)
    .map(([level, b]) => ({ level, timeMs: b.timeMs, deaths: b.deaths, items: b.items.filter(Boolean).length }))
  if (!batch.length) return
  // aynı rekorlar bu cihazdan bir kez gider: her açılışta 28 satır yeniden yazılmasın (rekor değişince imza da değişir)
  const mark = `seksek:tablo:${s.player.id}`
  const sign = JSON.stringify(batch.map((b) => [b.level, cityVersion(b.level), b.timeMs, b.deaths, b.items]))
  try {
    if (localStorage.getItem(mark) === sign) return
  } catch {
    /* depo yoksa her açılışta gönderilir */
  }
  try {
    const r = await fetch('/api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: s.player.id, token: s.player.token, batch }) })
    if (r.ok) invalidateRanks()
    if (r.ok) {
      localStorage.setItem(mark, sign)
      // cihazdaki rekor hayaletleri de (rekorla birlikte kaydedilmişti): skor tablosundan onlarla yarışılabilsin
      for (const b of batch) {
        const g = loadGhost(b.level)
        if (g && (g.step ?? 1) === 1) await uploadGhost(s.player, b.level, b.timeMs, g)
      }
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
