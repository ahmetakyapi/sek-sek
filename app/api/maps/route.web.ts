import { sql, type SQL } from 'drizzle-orm'
import { NextResponse, type NextRequest } from 'next/server'
import { DAILY_LIMIT, MAP_HIDE_REPORTS, PAGE_SIZE, QUERY_MAX, likePattern, parseSort, type CommunityMap, type MapSort } from '@/lib/communityMaps'
import { db } from '@/lib/db'
import { LIMITS, hit, ipKey, tooMany } from '@/lib/rateLimit'
import { crossSite, crossSiteError } from '@/lib/sameOrigin'
import { bad, readMapBody } from './body'
import { hasSession, mapViewer } from './who'

export const dynamic = 'force-dynamic'

const MAX_PAGE = 50

const ORDER: Record<MapSort, SQL> = {
  yeni: sql`m.created_at desc, m.id desc`,
  begeni: sql`m.likes desc, m.created_at desc, m.id desc`,
  oynanan: sql`m.plays desc, m.created_at desc, m.id desc`,
}

/**
 * GET ?sort=yeni|begeni|oynanan&page=0[&q=başlık ya da yazar][&mine=1] → { maps, page, hasMore }. Giriş yapan oyuncu için her kartta `liked`.
 * Girişli istemci `&kisi=1` ekler: adres ayrılmazsa uçtaki önbellek ona anonim yanıtı (beğenisiz, sahipsiz) verirdi. `kisi` yanıtı hiç önbelleğe girmez.
 * `MAP_HIDE_REPORTS` ayrı şikâyet alan harita listede yalnız sahibine görünür.
 * Tablo yoksa (göç henüz uygulanmamış) ya da veritabanı yanıt vermezse boş liste döner: galeri sessizce boş görünür.
 */
export async function GET(req: NextRequest) {
  const sort = parseSort(req.nextUrl.searchParams.get('sort'))
  const page = Math.max(0, Math.min(MAX_PAGE, Math.floor(Number(req.nextUrl.searchParams.get('page')) || 0)))
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim().replace(/\s+/g, ' ').slice(0, QUERY_MAX)
  const mineOnly = req.nextUrl.searchParams.get('mine') === '1'
  const personal = hasSession(req) || req.nextUrl.searchParams.get('kisi') === '1'
  const headers = { 'Cache-Control': personal ? 'private, no-store' : 'public, max-age=0, s-maxage=20, stale-while-revalidate=120' }
  try {
    const me = personal ? await mapViewer(req) : null
    // "Haritalarım" oturum ister; oturumsuz boş liste (galeri giriş ister)
    if (mineOnly && !me) return NextResponse.json({ maps: [], page, hasMore: false }, { headers })
    const liked = me ? sql`exists (select 1 from seksek_map_likes l where l.map_id = m.id and l.player_id = ${me.id})` : sql`false`
    const r = await db().execute(sql`
      select m.id, m.code, m.title, coalesce(p.name, m.author) as author, m.city, m.plays, m.likes,
             m.created_at as "createdAt", m.updated_at as "updatedAt", ${liked} as liked,
             ${me ? sql`m.player_id = ${me.id}` : sql`false`} as mine
      from seksek_maps m left join seksek_players p on p.id = m.player_id
      where ${mineOnly && me ? sql`m.player_id = ${me.id}` : sql`true`}
        and (m.reports < ${MAP_HIDE_REPORTS}${me ? sql` or m.player_id = ${me.id}` : sql``})
        and ${q ? sql`(m.title ilike ${likePattern(q)} or coalesce(p.name, m.author) ilike ${likePattern(q)})` : sql`true`}
      order by ${ORDER[sort]} limit ${PAGE_SIZE + 1} offset ${page * PAGE_SIZE}`)
    const rows = r.rows as unknown as CommunityMap[]
    const maps = rows.slice(0, PAGE_SIZE).map((m) => ({ ...m, createdAt: new Date(m.createdAt).toISOString(), updatedAt: m.updatedAt ? new Date(m.updatedAt).toISOString() : null }))
    return NextResponse.json({ maps, page, hasMore: rows.length > PAGE_SIZE }, { headers })
  } catch {
    return NextResponse.json({ maps: [], page, hasMore: false }, { headers: { 'Cache-Control': 'no-store' } })
  }
}

/**
 * POST { code, title, solved: true } → { id, code }. Yalnız giriş yapmış oyuncu yayınlar.
 * Düzenleyici haritayı çözücüyle bitirince `solved` yollar; sunucu kodu çözüp doğrular, yeniden kodlayarak tek biçime
 * getirir (aynı harita iki kez yayınlanmaz: 409). Başlık 3–40 karakter ve kaba söz süzgecinden geçer; oyuncu başına
 * son 24 saatte en çok DAILY_LIMIT harita. Tablo yoksa 503.
 */
export async function POST(req: NextRequest) {
  if (crossSite(req)) return crossSiteError()
  const body = await readMapBody(req)
  if ('res' in body) return body.res
  const { code, title, city } = body
  try {
    const me = await mapViewer(req)
    if (!me) return bad('Yayınlamak için giriş yap.', 401)
    const wait = await hit(LIMITS.mapPublishIp, ipKey(req))
    if (wait) return tooMany(wait, 'Bu bağlantıdan çok fazla harita yayınlandı, biraz sonra tekrar dene')
    const d = db()
    const recent = (await d.execute(sql`select count(*)::int as n from seksek_maps where player_id = ${me.id} and created_at > now() - interval '1 day'`)).rows[0] as { n: number }
    if (recent.n >= DAILY_LIMIT) return bad('Bugünlük yayın sınırına geldin (günde 10 harita). Yarın yeniden dene.', 429)
    const ins = (await d.execute(sql`
      insert into seksek_maps (code, title, player_id, author, city) values (${code}, ${title}, ${me.id}, ${me.name}, ${city})
      on conflict (code) do nothing returning id`)).rows[0] as { id: number } | undefined
    if (!ins) {
      const old = (await d.execute(sql`select id from seksek_maps where code = ${code} limit 1`)).rows[0] as { id: number } | undefined
      return bad('Bu harita zaten yayında.', 409, { id: old?.id ?? null })
    }
    return NextResponse.json({ id: ins.id, code })
  } catch {
    return bad('Topluluk haritaları şu an kapalı.', 503)
  }
}
