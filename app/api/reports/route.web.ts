import { sql } from 'drizzle-orm'
import { NextResponse, type NextRequest } from 'next/server'
import { MAP_HIDE_REPORTS, REPORT_REASONS, type ReportReason } from '@/lib/communityMaps'
import { db } from '@/lib/db'
import { cleanName, findByName, validName } from '@/lib/players'
import { LIMITS, hit, playerKey, tooMany } from '@/lib/rateLimit'
import { BODY_MAX, readJson } from '@/lib/readJson'
import { crossSite, crossSiteError } from '@/lib/sameOrigin'
import { mapViewer } from '../maps/who'

export const dynamic = 'force-dynamic'

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status })

/**
 * POST { kind: 'map', target: <harita numarası> | kind: 'player', target: <yolcu adı>, reason } → { ok, hidden }
 * Kullanıcı içeriğini şikâyet etmek (App Store kuralı 1.2). Yalnız giriş yapmış oyuncu; oturum başlıkta ya da çerezde.
 * Aynı oyuncunun aynı hedefe ikinci şikâyeti sayılmaz. Harita `MAP_HIDE_REPORTS` ayrı şikâyette galeriden kalkar
 * (sahibi görmeyi sürdürür); yolcu şikâyetleri `seksek_reports`ta elle incelenir. Oyuncu başına saatte 30.
 */
export async function POST(req: NextRequest) {
  if (crossSite(req)) return crossSiteError()
  const { res, body } = await readJson(req, BODY_MAX.small)
  if (res) return res
  const reason = REPORT_REASONS.includes(body?.reason as ReportReason) ? (body!.reason as ReportReason) : null
  if (!reason || (body?.kind !== 'map' && body?.kind !== 'player')) return bad('Şikâyet anlaşılamadı')
  try {
    const me = await mapViewer(req)
    if (!me) return bad('Şikâyet için giriş yap.', 401)
    const wait = await hit(LIMITS.report, playerKey(me.id))
    if (wait) return tooMany(wait, 'Çok fazla şikâyet gönderdin, biraz sonra tekrar dene')
    const d = db()
    if (body.kind === 'map') {
      const id = Number(body.target)
      // harita numarası int4: sınırın üstündeki sayı sorguyu düşürüp 503 vermesin
      if (!Number.isInteger(id) || id <= 0 || id > 2 ** 31 - 1) return bad('Harita bulunamadı', 404)
      const row = (
        await d.execute(sql`
          with m as (select id, player_id from seksek_maps where id = ${id}),
          ins as (
            insert into seksek_reports (kind, target, reporter_id, reason)
            select 'map', ${String(id)}, ${me.id}, ${reason} from m where m.player_id <> ${me.id}
            on conflict do nothing returning 1)
          update seksek_maps set reports = reports + (select count(*)::int from ins)
          where id in (select id from m) returning reports`)
      ).rows[0] as { reports: number } | undefined
      if (!row) return bad('Harita bulunamadı', 404)
      return NextResponse.json({ ok: true, hidden: row.reports >= MAP_HIDE_REPORTS })
    }
    const name = cleanName(body.target)
    const who = validName(name) ? await findByName(name) : null
    if (!who) return bad('Yolcu bulunamadı', 404)
    if (who.id !== me.id) {
      await d.execute(sql`
        insert into seksek_reports (kind, target, reporter_id, reason) values ('player', ${who.id}, ${me.id}, ${reason})
        on conflict do nothing`)
    }
    return NextResponse.json({ ok: true, hidden: false })
  } catch {
    return bad('Şikâyet şu an gönderilemedi', 503)
  }
}
