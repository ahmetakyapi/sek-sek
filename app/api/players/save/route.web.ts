import { and, eq, sql } from 'drizzle-orm'
import { NextResponse, type NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { cookieSession, verifyPlayer } from '@/lib/players'
import { LIMITS, hit, playerKey, tooMany } from '@/lib/rateLimit'
import { crossSite, crossSiteError } from '@/lib/sameOrigin'
import { saves } from '@/lib/schema'
import { cleanIncoming, cloudPart, mergeSaves, normalizeSave, type Save } from '@/lib/storage'

export const dynamic = 'force-dynamic'

/** bulut kaydı en çok bu kadar (bayt): 25 şehrin süreleri, pul, nazar ve rozetleri birkaç KB tutar */
// dolu bir kayıt (40 şehir × 25 kural rekoru, istatistik, başarım) ~35 KB; sınır geniş tutulur ki kayıt reddedilmesin
const MAX = 256_000
/** eşzamanlı yazımda en çok bu kadar kez yeniden birleştirilir */
const TRIES = 3

/** Oturum: çerezden, yoksa başlıktan (x-seksek-oyuncu: <id>.<anahtar>) */
async function who(req: NextRequest) {
  const c = cookieSession(req) ?? (() => {
    const [id, token] = (req.headers.get('x-seksek-oyuncu') ?? '').split('.')
    return id && token ? { id, token } : null
  })()
  return c ? verifyPlayer(c.id, c.token) : null
}

/** GET → { data, updatedAt } ya da { data: null } */
export async function GET(req: NextRequest) {
  try {
    const me = await who(req)
    if (!me) return NextResponse.json({ error: 'Oturum yok' }, { status: 401 })
    const row = (await db().select().from(saves).where(eq(saves.playerId, me.id)).limit(1))[0]
    return NextResponse.json({ data: row?.data ?? null, updatedAt: row?.updatedAt ?? null }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ error: 'Kayıt okunamadı' }, { status: 503 })
  }
}

/** PUT { data } → hesabın ilerlemesini yazar (istemci önce birleştirir, sonra gönderir) */
export async function PUT(req: NextRequest) {
  if (crossSite(req)) return crossSiteError()
  // başlık bayt sayar, sınır karakter: Türkçe harf iki bayt tutar, pay bırakılır
  if (Number(req.headers.get('content-length') ?? 0) > MAX * 3) return NextResponse.json({ error: 'Kayıt çok büyük' }, { status: 413 })
  const text = await req.text()
  if (text.length > MAX) return NextResponse.json({ error: 'Kayıt çok büyük' }, { status: 413 })
  const body = (() => {
    try {
      // "__proto__" gibi anahtarlar düşer: birleştirme (mergeSaves) şehir kimliğini nesne anahtarı yapar, kirlenmesin
      return JSON.parse(text, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v)) as { data?: unknown }
    } catch {
      return null
    }
  })()
  if (!body || typeof body.data !== 'object' || body.data === null || Array.isArray(body.data)) return NextResponse.json({ error: 'Geçersiz kayıt' }, { status: 400 })
  try {
    const me = await who(req)
    if (!me) return NextResponse.json({ error: 'Oturum yok' }, { status: 401 })
    const wait = await hit(LIMITS.save, playerKey(me.id))
    if (wait) return tooMany(wait, 'Kayıt çok sık gönderildi, biraz sonra yeniden denenecek')
    // sunucu da birleştirir: eski kaydı taşıyan bir cihaz (açık kalmış sekme, başka telefon) buluttaki ilerlemeyi geri alamaz
    const incoming = normalizeSave({ ...cleanIncoming(body.data as Record<string, unknown>), accountVersion: 2 })
    // iyimser kilit: satır okunduğundan beri değişmişse yazılmaz, yeniden okunup birleştirilir (iki cihaz aynı anda yazınca biri kaybolmasın).
    // Sürüm `xmin`dir (satırı yazan işlem): `updated_at` mikrosaniye tutar, Date milisaniyeye yuvarlar ve iki yazım aynı ana düşebilir
    for (let k = 0; k < TRIES; k++) {
      const row = (await db().select({ data: saves.data, version: sql<string>`${saves}.xmin::text` }).from(saves).where(eq(saves.playerId, me.id)).limit(1))[0]
      const data = row ? cloudPart(mergeSaves(incoming, normalizeSave({ ...(row.data as Partial<Save>), accountVersion: 2 }))) : cloudPart(incoming)
      const updatedAt = new Date()
      const done = row
        ? await db().update(saves).set({ data, updatedAt }).where(and(eq(saves.playerId, me.id), sql`${saves}.xmin::text = ${row.version}`)).returning({ id: saves.playerId })
        : await db().insert(saves).values({ playerId: me.id, data, updatedAt }).onConflictDoNothing().returning({ id: saves.playerId })
      if (done.length) return NextResponse.json({ ok: true })
    }
    // istemci (lib/cloud.ts) 503'te bekleyip yeniden dener
    return NextResponse.json({ error: 'Kayıt yazılamadı' }, { status: 503 })
  } catch {
    return NextResponse.json({ error: 'Kayıt yazılamadı' }, { status: 503 })
  }
}
