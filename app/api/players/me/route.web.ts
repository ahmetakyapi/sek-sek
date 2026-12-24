import { sql } from 'drizzle-orm'
import { NextResponse, type NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { clearSessionCookie, cookieSession, setSessionCookie, verifyPlayer } from '@/lib/players'
import { LIMITS, hit, ipKey, tooMany } from '@/lib/rateLimit'
import { BODY_MAX, readJson } from '@/lib/readJson'
import { crossSite, crossSiteError } from '@/lib/sameOrigin'

export const dynamic = 'force-dynamic'

/**
 * GET → çerezdeki oturumun sahibi: { id, name, token } ya da { player: null }.
 * Yerel deposu silinmiş tarayıcı bununla girişini geri alır; çerez her çağrıda bir yıl daha uzar.
 */
export async function GET(req: NextRequest) {
  const c = cookieSession(req)
  if (!c) return NextResponse.json({ player: null }, { headers: { 'Cache-Control': 'no-store' } })
  try {
    const me = await verifyPlayer(c.id, c.token)
    if (!me) return NextResponse.json({ player: null }, { headers: { 'Cache-Control': 'no-store' } })
    const res = NextResponse.json({ player: { id: me.id, name: me.name, token: c.token } }, { headers: { 'Cache-Control': 'no-store' } })
    return setSessionCookie(res, me.id, c.token)
  } catch {
    return NextResponse.json({ error: 'Şu an doğrulanamıyor' }, { status: 503 })
  }
}

/**
 * POST { id, token } → yerel depoda oturumu olan (çerezden önceki) tarayıcıya çerezi kurar.
 * Anahtar doğrulanmadan çerez konmaz.
 */
export async function POST(req: NextRequest) {
  // başka sitenin kurduramayacağı çerez: saldırgan kendi oturumunu kurbanın tarayıcısına yerleştiremesin
  if (crossSite(req)) return crossSiteError()
  const { res, body } = await readJson(req, BODY_MAX.small)
  if (res) return res
  try {
    const me = await verifyPlayer(body?.id, body?.token)
    if (!me) return NextResponse.json({ player: null }, { status: 401 })
    return setSessionCookie(NextResponse.json({ player: { id: me.id, name: me.name } }), me.id, body!.token as string)
  } catch {
    return NextResponse.json({ error: 'Şu an doğrulanamıyor' }, { status: 503 })
  }
}

/**
 * DELETE { id, token } → hesabı kalıcı olarak siler (App Store kuralı 5.1.1(v): uygulamanın içinden silinebilmeli).
 * Oyuncu satırı silinince oturumlar, bulut kaydı, skorlar, hayaletler, yayınladığı haritalar, beğenileri ve şikâyetleri
 * zincirle gider (ON DELETE CASCADE). Beğendiği başkasının haritalarının beğeni sayısı tek ifadede bir azalır.
 */
export async function DELETE(req: NextRequest) {
  if (crossSite(req)) return crossSiteError()
  const { res, body } = await readJson(req, BODY_MAX.small)
  if (res) return res
  const wait = await hit(LIMITS.deleteAccount, ipKey(req))
  if (wait) return tooMany(wait)
  try {
    const me = await verifyPlayer(body?.id, body?.token)
    if (!me) return NextResponse.json({ error: 'Oturum doğrulanamadı, yeniden giriş yap' }, { status: 401 })
    await db().execute(sql`
      with gone as (delete from seksek_map_likes where player_id = ${me.id} returning map_id),
      fix as (update seksek_maps set likes = greatest(0, likes - 1) where id in (select map_id from gone) and player_id <> ${me.id})
      delete from seksek_players where id = ${me.id}`)
    return clearSessionCookie(NextResponse.json({ ok: true }))
  } catch {
    return NextResponse.json({ error: 'Hesap şu an silinemedi, birazdan tekrar dene' }, { status: 503 })
  }
}
