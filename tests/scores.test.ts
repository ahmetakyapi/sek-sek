import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { NextRequest } from 'next/server'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { CHALLENGES } from '../game/challenges'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { World } from '../game/sim'
import { BOSS_FLOOR_MS, cityFloorMs, minScoreMs, minTimeMs, pickupsOf } from '../lib/antiCheat'
import { DAILY_PLUS_FROM, TWIST_MULT, dailyTwist, harvestCity, harvestScore, twistScore } from '../lib/dailyPlus'
import { dailyBoss, dailyRun, dailyScore, istanbulDay, netTime, shiftDay, tournamentFor, tournamentIds, tournamentWeek } from '../lib/extras'
import { cityOfWeek, eventFor, mondayOf, monthCityKey, seasonBoardKeys, seasonBoardPoints, weekCityKey, weekMonth } from '../lib/gorevler'
import { KUM_BANK, kumBonusMs, kumCourse, kumKey, kumOrder, kumWeek } from '../lib/kumsaati'
import { runPoints } from '../lib/points'
import { parseShare } from '../lib/share'

/**
 * Skor tablosu gerçek SQL ile (bellekte Postgres: PGlite): göçler sırayla uygulanır, sonra API uçları çağrılır.
 * Aynı oyuncu aynı şehri yeniden bitirince her ölçüt (süre, düşüş, hatıra) ayrı ayrı tazelenir; sıralama filtreleri
 * gerçekten başka sıra verir; eski sürümle yazılmış skorlar haritası değişmeyen şehirde yeni anahtara taşınır.
 */
const pg = new PGlite()
vi.mock('@/lib/db', () => ({ db: () => drizzle(pg) }))

const { GET, POST } = await import('../app/api/scores/route.web')
const ghostApi = await import('../app/api/ghosts/route.web')
const loginApi = await import('../app/api/players/login/route.web')
const playersApi = await import('../app/api/players/route.web')
const meApi = await import('../app/api/players/me/route.web')
const saveApi = await import('../app/api/players/save/route.web')
const profileApi = await import('../app/api/players/profile/route.web')
const reportsApi = await import('../app/api/reports/route.web')
const mapsApi = await import('../app/api/maps/route.web')
const mapApi = await import('../app/api/maps/[id]/route.web')
const { LIMITS, ipKey } = await import('../lib/rateLimit')

const sha = (t: string) => createHash('sha256').update(t).digest('hex')
const P = [
  { id: '00000000-0000-4000-8000-000000000001', name: 'Ayşe', token: 'a'.repeat(40) },
  { id: '00000000-0000-4000-8000-000000000002', name: 'Bora', token: 'b'.repeat(40) },
  { id: '00000000-0000-4000-8000-000000000003', name: 'Cemre', token: 'c'.repeat(40) },
]

const migrations = readdirSync(join(__dirname, '../drizzle'))
  .filter((f) => f.endsWith('.sql'))
  .sort()
async function migrate(files: string[]) {
  for (const f of files) {
    const text = readFileSync(join(__dirname, '../drizzle', f), 'utf8')
    for (const stmt of text.split(';').map((s) => s.trim()).filter(Boolean)) await pg.query(stmt)
  }
}

// her istek ayrı IP'den: hız sınırı (IP başına saatte 60 skor) yalnız kendi testinde sınansın
let ipSeq = 0
const nextIp = () => `10.0.${(++ipSeq >> 8) & 255}.${ipSeq & 255}`
const post = async (body: Record<string, unknown>, ip = nextIp()) => {
  const r = await POST(new NextRequest('http://x/api/scores', { method: 'POST', body: JSON.stringify(body), headers: { 'x-forwarded-for': ip } }))
  return { status: r.status, j: (await r.json()) as Record<string, unknown> }
}
const run = (p: (typeof P)[number], level: string, timeMs: number, deaths: number, items: number, extra = {}) => post({ level, playerId: p.id, token: p.token, timeMs, deaths, items, ...extra })
/** Başlangıçtan çıkışa düz çizgide, fizik hızının altında yürüyen hayalet (n örnek); `edit` örnekleri bozar */
function walk(levelId: string, n: number, edit?: (data: number[]) => void) {
  const w = new World(ALL_LEVELS.find((l) => l.id === levelId)!)
  const a = { x: w.player.x, y: w.player.y }
  const b = { x: w.exit.x, y: w.exit.y + 8 }
  const data = Array.from({ length: n }, (_, k) => [Math.round(a.x + ((b.x - a.x) * k) / (n - 1)), Math.round(a.y + ((b.y - a.y) * k) / (n - 1)), 1]).flat()
  edit?.(data)
  return data
}
const ALL_MINI = (day: string) => minScoreMs(`gunluk-m:${day}`)
const get = async (q: string) => {
  const r = await GET(new NextRequest(`http://x/api/scores?${q}`))
  return (await r.json()) as { scores: Record<string, unknown>[]; total: number }
}

beforeAll(async () => {
  await migrate(migrations.filter((f) => f < '0005'))
  for (const p of P) {
    await pg.query(`insert into seksek_players (id, name, name_key, password_hash) values ($1, $2, $3, 'x')`, [p.id, p.name, p.name.toLocaleLowerCase('tr')])
    await pg.query(`insert into seksek_sessions (player_id, token_hash) values ($1, $2)`, [p.id, sha(p.token)])
  }
  // eski genel sürümle yazılmış satırlar: İzmir'de iki sürümde de koşu, Kayseri'de yalnız 8
  await pg.query(`insert into seksek_scores (level, name, player_id, time_ms, deaths, items) values
    ('izmir@7', 'Ayşe', $1, 90000, 1, 3), ('izmir@8', 'Ayşe', $1, 95000, 0, 2), ('kayseri@8', 'Ayşe', $1, 120000, 4, 1), ('izmir@6', 'Bora', $2, 50000, 0, 3)`, [P[0].id, P[1].id])
  // arada şehrin özet anahtarıyla (0005 sonrası, 0006 öncesi yayında kalan sürüm) yazılmış bir skor da olsun
  await migrate(migrations.filter((f) => f === '0005_seksek_city_versions.sql'))
  await pg.query(`insert into seksek_scores (level, name, player_id, time_ms, deaths, items, min_deaths, max_items, plays) values ('bursa@abc123', 'Bora', $1, 61000, 2, 2, 2, 2, 1)`, [P[1].id])
  await migrate(migrations.filter((f) => f >= '0006'))
  await migrate(migrations.filter((f) => f >= '0005'))
})

/** tarihe bağlı testler kendi gününde koşar: eski düzen 16 Aralık 2026'da, Turnuva 2.0 ve net Günlük 23 Aralık 2026'da */
const pinDay = (iso: string) => {
  beforeAll(() => void vi.useFakeTimers({ toFake: ['Date'], now: new Date(iso) }))
  afterAll(() => void vi.useRealTimers())
}

describe('skor tablosu', () => {
  pinDay('2026-12-16T09:00:00Z')
  it('eski sürümlerin skorları kalıcı anahtara taşınır, en iyiler birleşir; sıralama güncellemede silinmez', async () => {
    expect((await get('level=bursa')).scores[0]).toMatchObject({ name: 'Bora', timeMs: 61000 })
    const izmir = await get('level=izmir')
    expect(izmir.scores).toHaveLength(1)
    expect(izmir.scores[0]).toMatchObject({ name: 'Ayşe', timeMs: 90000, minDeaths: 0, maxItems: 3, plays: 2 })
    const kayseri = await get('level=kayseri')
    expect(kayseri.scores[0]).toMatchObject({ timeMs: 120000 })
    // sürüm 6'nın skoru taşınmaz (fizik değişti)
    expect(izmir.scores.some((r) => r.name === 'Bora')).toBe(false)
    const rows = await pg.query<{ n: number }>(`select count(*)::int as n from seksek_scores where level = $1`, ['izmir@s'])
    expect(rows.rows[0].n).toBe(1)
  })

  it('aynı şehri yeniden bitirince her ölçüt ayrı ayrı tazelenir', async () => {
    let r = await run(P[1], 'ankara', 80000, 5, 1)
    expect(r.j).toMatchObject({ first: true, improved: true, rank: 1 })
    // daha yavaş ama düşüşsüz ve üç hatıralı koşu: süre kalır, düşüş ve hatıra tazelenir
    r = await run(P[1], 'ankara', 99000, 0, 3)
    expect(r.j).toMatchObject({ first: false, improved: false, better: { time: false, deaths: true, items: true }, bestMs: 80000 })
    // daha hızlı koşu: süre ve o koşunun düşüşü yazılır, en az düşüş 0 kalır
    r = await run(P[1], 'ankara', 70000, 2, 2)
    expect(r.j).toMatchObject({ improved: true, better: { time: true, deaths: false, items: false } })
    const row = (await get('level=ankara')).scores[0]
    expect(row).toMatchObject({ timeMs: 70000, deaths: 2, items: 2, minDeaths: 0, maxItems: 3, plays: 3 })
  })

  it('filtreler gerçekten başka sıra verir; oyuncunun kendi satırı ilk sıralarda değilse de gelir', async () => {
    await run(P[0], 'ankara', 60000, 6, 1)
    await run(P[2], 'ankara', 90000, 1, 3)
    const names = async (sort: string) => (await get(`level=ankara&sort=${sort}`)).scores.map((r) => r.name)
    expect(await names('time')).toEqual(['Ayşe', 'Bora', 'Cemre'])
    expect(await names('deaths')).toEqual(['Bora', 'Cemre', 'Ayşe'])
    expect(await names('items')).toEqual(['Bora', 'Cemre', 'Ayşe'])
    for (let i = 0; i < 12; i++) {
      const id = `00000000-0000-4000-8000-0000000001${String(i).padStart(2, '0')}`
      await pg.query(`insert into seksek_players (id, name, name_key, password_hash) values ($1, $2, $2, 'x')`, [id, `hızlı${i}`])
      await pg.query(`insert into seksek_scores (level, name, player_id, time_ms, deaths, items) values ($1, 'x', $2, $3, 0, 3)`, ['ankara@s', id, 10000 + i])
    }
    const b = await get('level=ankara&me=CEMRE')
    expect(b.scores).toHaveLength(11)
    expect(b.scores.at(-1)).toMatchObject({ name: 'Cemre', rank: 15, me: true })
    expect(b.total).toBe(15)
  })

  it('genel sıralama şehirleri sayar ve sıralamaya göre değişir', async () => {
    await run(P[2], 'izmir', 200000, 9, 3)
    const g = await get('level=genel')
    const ayse = g.scores.find((r) => r.name === 'Ayşe')!
    expect(ayse).toMatchObject({ cities: 3 })
    const byItems = (await get('level=genel&sort=items')).scores.map((r) => r.name)
    expect(byItems[0]).toBe('Cemre')
  })

  it('koleksiyon sıralaması hesaba kayıtlı defterden sayılır', async () => {
    const data = { best: { izmir: { items: [true, true, false] }, nope: { items: [true] } }, stamps: { izmir: true }, charms: { izmir: true, ankara: true }, bosses: { izmir: true } }
    await pg.query(`insert into seksek_saves (player_id, data) values ($1, $2)`, [P[2].id, JSON.stringify(data)])
    const k = await get('level=koleksiyon')
    expect(k.scores[0]).toMatchObject({ name: 'Cemre', keeps: 2, stamps: 1, charms: 2, bosses: 1, found: 5 })
    // bozuk tipli tek bir kayıt sorguyu herkes için düşürmez
    await pg.query(`insert into seksek_saves (player_id, data) values ($1, $2), ($3, $4)`, [P[0].id, JSON.stringify({ best: { izmir: { items: 5 } }, stamps: 'x', charms: null }), P[1].id, JSON.stringify({ best: null, bosses: [1] })])
    expect((await get('level=koleksiyon')).scores[0]).toMatchObject({ name: 'Cemre', found: 5 })
  })

  it('yolcu araması ve sayfalama: ad parçası eşleşenleri getirir, kendi satırı eşleşmese de gelir; lim büyür, 100 aşılmaz; satırda kılık', async () => {
    const f = await get('level=ankara&q=hızlı1')
    expect(f.scores.map((r) => r.name)).toEqual(['hızlı1', 'hızlı10', 'hızlı11'])
    // % ve _ özel karakter değil, düz harf sayılır
    expect((await get('level=ankara&q=%25')).scores).toHaveLength(0)
    const withMe = await get('level=ankara&q=hızlı11&me=CEMRE')
    expect(withMe.scores.map((r) => r.name)).toEqual(['hızlı11', 'Cemre'])
    expect((await get('level=ankara')).scores).toHaveLength(10)
    expect((await get('level=ankara&lim=14')).scores).toHaveLength(14)
    expect((await get('level=ankara&lim=100000')).scores.length).toBeLessThanOrEqual(100)
    expect((await get('level=ankara&lim=abc')).scores).toHaveLength(10)
    // koleksiyon kaydı olan oyuncunun satırında yolcu (portre) bilgisi gelir
    await pg.query(`update seksek_saves set data = data || '{"character":"memo"}'::jsonb where player_id = $1`, [P[2].id])
    expect((await get('level=ankara&q=cemre')).scores[0]).toMatchObject({ name: 'Cemre', hero: 'memo' })
    expect((await get('level=genel&q=cemre')).scores[0]).toMatchObject({ name: 'Cemre', hero: 'memo' })
    expect((await get('level=koleksiyon&q=cemre')).scores[0]).toMatchObject({ hero: 'memo' })
  })

  it('günlük tabloya yalnız açık günler yazılır, cezalı skor önde düşük olan', async () => {
    const today = istanbulDay(new Date())
    expect((await run(P[0], 'gunluk', 90000, 0, 3, { day: shiftDay(today, -5) })).status).toBe(400)
    expect((await run(P[0], 'gunluk', 90000, 0, 3, { day: today })).status).toBe(200)
    expect((await run(P[1], 'gunluk', 80000, 0, 3, { day: today })).status).toBe(200)
    const d = await get(`level=gunluk&day=${today}`)
    expect(d.scores.map((r) => r.name)).toEqual(['Bora', 'Ayşe'])
  })

  it('günlüğü yarıda bırakanlar: süre ve düşüşle ayrı listede, bitirenler görünmez, çok oynayan önde', async () => {
    const today = istanbulDay(new Date())
    // Ayşe ve Bora bugün bitirdi (yukarıdaki test); Cemre 42 sn oynayıp 3 kez düşerek çıktı
    expect((await run(P[2], 'gunluk-y', 500, 0, 0, { day: today })).status).toBe(400)
    expect((await run(P[2], 'gunluk-y', 42000, -1, 0, { day: today })).status).toBe(400)
    expect((await run(P[2], 'gunluk-y', 42000, 3, 0, { day: shiftDay(today, -5) })).status).toBe(400)
    expect((await run(P[2], 'gunluk-y', 42000, 3, 0, { day: today })).status).toBe(200)
    expect((await run(P[0], 'gunluk-y', 61000, 1, 0, { day: today })).status).toBe(200)
    const q = await get(`level=gunluk-y&day=${today}`)
    expect(q.scores.map((r) => [r.name, r.timeMs, r.deaths])).toEqual([['Cemre', 42000, 3]])
    // yarıda bırakmak günlük sıralamaya girmez
    expect((await get(`level=gunluk&day=${today}`)).scores.some((r) => r.name === 'Cemre')).toBe(false)
  })

  it('Günün Mücadelesi ve Günün Boss\'u: yalnız açık günler, düşük süre önde, günlük ve genel tabloya karışmaz', async () => {
    const today = istanbulDay(new Date())
    const mini = ALL_MINI(today)
    expect((await run(P[0], 'gunluk-m', 30000, 0, 0, { day: shiftDay(today, -5) })).status).toBe(400)
    expect((await run(P[0], 'gunluk-m', mini + 5000, 0, 0, { day: today })).status).toBe(200)
    expect((await run(P[1], 'gunluk-m', mini + 4000, 1, 0, { day: today })).status).toBe(200)
    expect((await get(`level=gunluk-m&day=${today}`)).scores.map((r) => r.name)).toEqual(['Bora', 'Ayşe'])
    // boss: altında fiziksel alt sınır, üstünde kabul
    expect((await run(P[2], 'gunluk-b', BOSS_FLOOR_MS - 1, 0, 0, { day: today })).status).toBe(422)
    expect((await run(P[2], 'gunluk-b', 40000, 2, 0, { day: today })).status).toBe(200)
    expect((await get(`level=gunluk-b&day=${today}`)).scores).toHaveLength(1)
    expect((await get(`level=gunluk&day=${today}`)).scores.some((r) => r.name === 'Cemre')).toBe(false)
    expect((await get('level=gunluk-b&day=2026-13-99')).total).toBe(0)
    expect(dailyBoss(today, LEVELS)).toBeGreaterThanOrEqual(0)
  })

  it('kural tablosu: şehir + kural başına, bilinmeyen kural ve prototip anahtarı reddedilir', async () => {
    const floor = minTimeMs(LEVELS.find((l) => l.id === 'istanbul')!)
    expect((await run(P[0], 'kural', floor + 9000, 1, 3, { city: 'istanbul', rule: 'tekcan' })).status).toBe(200)
    expect((await run(P[1], 'kural', floor + 4000, 0, 3, { city: 'istanbul', rule: 'tekcan' })).status).toBe(200)
    expect((await run(P[1], 'kural', floor + 4000, 0, 3, { city: 'istanbul', rule: 'zaman' })).status).toBe(200)
    expect((await get('level=kural&city=istanbul&rule=tekcan')).scores.map((r) => r.name)).toEqual(['Bora', 'Ayşe'])
    expect((await get('level=kural&city=istanbul&rule=zaman')).scores).toHaveLength(1)
    for (const rule of ['yok', '__proto__', 'constructor', 'toString']) {
      expect((await run(P[0], 'kural', floor + 9000, 0, 3, { city: 'istanbul', rule })).status).toBe(400)
      expect((await GET(new NextRequest(`http://x/api/scores?level=kural&city=istanbul&rule=${rule}`))).status).toBe(400)
    }
    expect((await run(P[0], 'kural', floor - 1, 0, 3, { city: 'istanbul', rule: 'tekcan' })).status).toBe(422)
    expect((await run(P[0], 'kural', 90000, 0, 3, { city: 'yok', rule: 'tekcan' })).status).toBe(400)
  })

  it('Boss Rush: çeşit ve boss sayısı başına ayrı tablo; boss başına alt sınır', async () => {
    expect((await run(P[0], 'bossrush', 100000, 3, 0, { variant: 'duz', bosses: 5 })).status).toBe(200)
    expect((await run(P[1], 'bossrush', 90000, 1, 0, { variant: 'duz', bosses: 5 })).status).toBe(200)
    expect((await run(P[1], 'bossrush', 50000, 1, 0, { variant: 'duz', bosses: 3 })).status).toBe(200)
    expect((await get('level=bossrush&variant=duz&n=5')).scores.map((r) => r.name)).toEqual(['Bora', 'Ayşe'])
    expect((await get('level=bossrush&variant=duz&n=3')).scores).toHaveLength(1)
    expect((await get('level=bossrush&variant=kabus&n=5')).scores).toHaveLength(0)
    expect((await run(P[0], 'bossrush', BOSS_FLOOR_MS * 5 - 1, 0, 0, { variant: 'duz', bosses: 5 })).status).toBe(422)
    for (const [variant, bosses] of [['yok', 5], ['duz', 0], ['duz', 999], ['duz', 1.5], ['__proto__', 2]] as const) expect((await run(P[0], 'bossrush', 100000, 0, 0, { variant, bosses })).status).toBe(400)
    // toplu aktarım yeni tabloları yazmaz
    const b = await post({ playerId: P[2].id, token: P[2].token, batch: [{ level: 'bossrush', variant: 'duz', bosses: 2, timeMs: 100000, deaths: 0, items: 0 }, { level: 'gunluk-b', day: istanbulDay(new Date()), timeMs: 40000, deaths: 0, items: 0 }] })
    expect(b.j).toMatchObject({ synced: 0 })
  })

  it('cihazdaki rekorlar girişte tabloya aktarılır, oynama sayısı artmaz', async () => {
    const r = await post({ playerId: P[2].id, token: P[2].token, batch: [{ level: 'konya', timeMs: 77000, deaths: 1, items: 2 }, { level: 'yok', timeMs: 1 }] })
    expect(r.j).toMatchObject({ synced: 1 })
    await post({ playerId: P[2].id, token: P[2].token, batch: [{ level: 'konya', timeMs: 75000, deaths: 3, items: 3 }] })
    expect((await get('level=konya')).scores[0]).toMatchObject({ timeMs: 75000, minDeaths: 1, maxItems: 3, plays: 1 })
    expect((await post({ playerId: P[2].id, token: 'yanlış', batch: [] })).status).toBe(401)
  })

  it('hayalet: yalnız tablodaki en iyi süreyle yüklenir, daha kötüsü üstüne yazmaz, adla indirilir', async () => {
    const send = (timeMs: number, n = Math.round((timeMs / 1000) * 15), edit?: (data: number[]) => void) =>
      ghostApi.POST(new NextRequest('http://x/api/ghosts', { method: 'POST', body: JSON.stringify({ level: 'konya', timeMs, hero: 'memo', data: walk('konya', n, edit), playerId: P[2].id, token: P[2].token }) }))
    // Cemre'nin konya rekoru 75000 (önceki test)
    expect((await send(80000)).status).toBe(409)
    expect((await send(75000, 10)).status).toBe(400)
    // fiziğe sığmayan hayalet: yolun ortasında doğuş yeri olmayan bir yere ışınlanma, ya da çıkışta bitmeyen koşu
    const teleport = await send(75000, undefined, (d) => { d[600 * 3] += 400 })
    expect(teleport.status).toBe(422)
    expect(((await teleport.json()) as { error: string }).error).toMatch(/fizikten hızlı/)
    const stop = (d: number[]) => {
      const at = d.length - 300 * 3
      for (let i = at; i < d.length; i += 3) [d[i], d[i + 1]] = [d[at - 3], d[at - 2]]
    }
    expect((await send(75000, undefined, stop)).status).toBe(422)
    expect((await send(75000)).status).toBe(200)
    const r = await ghostApi.GET(new NextRequest('http://x/api/ghosts?level=konya&name=cemre'))
    const j = (await r.json()) as { name: string; hero: string; timeMs: number; data: number[] }
    expect(j).toMatchObject({ name: 'Cemre', hero: 'memo', timeMs: 75000 })
    expect(j.data.length).toBe(75 * 15 * 3)
    expect((await ghostApi.GET(new NextRequest('http://x/api/ghosts?level=izmir&name=cemre'))).status).toBe(404)
  })

  it('mücadele haritası kendi tablosunda; genel sıralamaya ve toplu aktarıma girmez', async () => {
    expect((await run(P[0], 'mucadele-corum-leblebi-2', 9000, 1, 0)).status).toBe(200)
    expect((await run(P[1], 'mucadele-corum-leblebi-2', 8000, 0, 0)).status).toBe(200)
    expect((await run(P[1], 'mucadele-yok', 8000, 0, 0)).status).toBe(400)
    expect((await get('level=mucadele-corum-leblebi-2')).scores.map((r) => r.name)).toEqual(['Bora', 'Ayşe'])
    const r = await post({ playerId: P[0].id, token: P[0].token, batch: [{ level: 'mucadele-corum-leblebi-2', timeMs: 4000, deaths: 0, items: 0 }] })
    expect(r.j).toMatchObject({ synced: 0 })
    expect((await get('level=genel')).scores.find((x) => x.name === 'Bora')).toMatchObject({ cities: 2 })
  })

  it('speedrun: %100 şehir koşusu ve tam turlar kendi tablolarında; genel sıralamaya ve toplu aktarıma girmez', async () => {
    const genel = async () => (await get('level=genel')).scores.find((x) => x.name === 'Bora')
    const before = await genel()
    expect((await run(P[0], 'yuzde', 140000, 2, 3, { city: 'izmir' })).status).toBe(200)
    expect((await run(P[1], 'yuzde', 120000, 0, 3, { city: 'izmir' })).status).toBe(200)
    expect((await run(P[1], 'yuzde', 120000, 0, 3, { city: 'yok' })).status).toBe(400)
    // fiziksel en kısa yoldan hızlı %100 koşusu reddedilir
    expect((await run(P[1], 'yuzde', 6000, 0, 3, { city: 'izmir' })).status).toBe(422)
    expect((await get('level=yuzde&city=izmir')).scores.map((r) => r.name)).toEqual(['Bora', 'Ayşe'])
    // tam tur: otuz şehir, 3 saati aşabilir; otuz şehrin en kısa toplamından hızlısı reddedilir
    expect((await run(P[0], 'tur', 4 * 3_600_000, 12, 0)).status).toBe(200)
    expect((await run(P[1], 'tur', 30000, 0, 0)).status).toBe(422)
    expect((await run(P[1], 'aynatur', 13 * 3_600_000, 0, 0)).status).toBe(400)
    expect((await get('level=tur')).scores.map((r) => r.name)).toEqual(['Ayşe'])
    const r = await post({ playerId: P[0].id, token: P[0].token, batch: [{ level: 'tur', timeMs: 4 * 3_600_000, deaths: 0, items: 0 }] })
    expect(r.j).toMatchObject({ synced: 0 })
    expect(await genel()).toEqual(before)
  })

  it('turnuva: yalnız bu haftanın üç mücadelesi yazılır, üçünü bitirenler toplamla sıralanır', async () => {
    const week = tournamentWeek(istanbulDay(new Date()))
    const ids = tournamentFor(week)
    const go = (p: (typeof P)[number], id: string, timeMs: number, w = week) => post({ level: 'turnuva', week: w, challenge: id, playerId: p.id, token: p.token, timeMs, deaths: 0, items: 0 })
    expect((await go(P[0], ids[0], 9000, '2020-H01')).status).toBe(400)
    const other = CHALLENGES.find((c) => !ids.includes(c.id))!.id
    expect((await go(P[0], other, 9000)).status).toBe(400)
    for (const [i, id] of ids.entries()) await go(P[0], id, 30000 + i)
    await go(P[1], ids[0], 25000)
    await go(P[1], ids[1], 25000)
    const last = await go(P[1], ids[2], 25000)
    expect(last.j).toMatchObject({ week: { total: 75000, rank: 1 } })
    await go(P[2], ids[0], 20000) // tek mücadele: sıralamaya girmez
    const b = await get(`level=turnuva&week=${week}`)
    expect(b.scores.map((r) => r.name)).toEqual(['Bora', 'Ayşe'])
    expect(b.scores[1]).toMatchObject({ timeMs: 90003 })
    // arkadaş süzgeci: yalnız verilen adlar ve oyuncunun kendisi
    expect((await get(`level=turnuva&week=${week}&names=ayşe&me=Cemre`)).scores.map((r) => r.name)).toEqual(['Ayşe'])
    expect((await get('level=ankara&names=bora,cemre')).scores.map((r) => r.name)).toEqual(['Bora', 'Cemre'])
  })

  it('Haftanın Etkinliği: yalnız bu haftanın kuralı ve üç şehri; alt sınır şehrin yolu; üçünü bitirenler toplamla sıralanır', async () => {
    const ev = eventFor(mondayOf(istanbulDay(new Date())))
    const go = (p: (typeof P)[number], city: string, timeMs: number, w = ev.week) => post({ level: 'etkinlik', week: w, city, playerId: p.id, token: p.token, timeMs, deaths: 1, items: 0 })
    const floor = (c: string) => minScoreMs(`etkinlik:${ev.week}:${c}`)
    expect(floor(ev.cities[0])).toBe(minTimeMs(LEVELS.find((l) => l.id === ev.cities[0])!))
    expect((await go(P[0], ev.cities[0], floor(ev.cities[0]) + 60000, '2020-H01')).status).toBe(400)
    const other = LEVELS.find((l) => !ev.cities.includes(l.id))!.id
    expect((await go(P[0], other, 200000)).status).toBe(400)
    expect((await go(P[0], ev.cities[0], floor(ev.cities[0]) - 1)).status).toBe(422)
    for (const [i, c] of ev.cities.entries()) await go(P[0], c, floor(c) + 90000 + i)
    for (const c of ev.cities.slice(0, 2)) await go(P[1], c, floor(c) + 60000)
    const last = await go(P[1], ev.cities[2], floor(ev.cities[2]) + 60000)
    expect(last.j).toMatchObject({ week: { rank: 1 } })
    await go(P[2], ev.cities[0], floor(ev.cities[0]) + 1000) // tek şehir: sıralamaya girmez
    const b = await get(`level=etkinlik&week=${ev.week}`)
    expect(b.scores.map((r) => r.name)).toEqual(['Bora', 'Ayşe'])
    expect((await get('level=etkinlik&week=2026-H99')).total ?? 0).toBe(0)
    // etkinlik satırları turnuva tablosuna karışmaz
    expect((await get(`level=turnuva&week=${ev.week}`)).scores.every((r) => r.timeMs !== b.scores[0].timeMs)).toBe(true)
  })

  it('Kum Saati: kesit sayısı ve süre sunucuda doğrulanır; çok kesit önde, eşitse kısa süre; tek sayıdan geri okunur', async () => {
    const week = kumWeek(istanbulDay(new Date()))
    const ids = kumOrder(week)
    const go = (p: (typeof P)[number], n: unknown, ms: unknown, w = week) => post({ level: 'kumsaati', week: w, n, ms, playerId: p.id, token: p.token, deaths: 2 })
    const floor = (n: number) => Array.from({ length: n }, (_, i) => minScoreMs(`mucadele:${kumCourse(ids, i)!.id}`)).reduce((a, b) => a + b, 0)
    const cap = (n: number) => KUM_BANK + Array.from({ length: n - 1 }, (_, i) => kumBonusMs(ids, i)).reduce((a, b) => a + b, 0)
    // kapanmış hafta, uydurma sayı, fizikten hızlı ve kum saatine sığmayan koşu reddedilir
    expect((await go(P[0], 2, floor(2) + 5000, '2020-H01')).status).toBe(400)
    expect((await go(P[0], 0, 10000)).status).toBe(400)
    expect((await go(P[0], 999, 10000)).status).toBe(400)
    expect((await go(P[0], 'iki', 10000)).status).toBe(400)
    expect((await go(P[0], 3, floor(3) - 1)).status).toBe(400)
    expect((await go(P[0], 3, cap(3))).status).toBe(400)
    // geçerli koşular: Ayşe 3 kesit, Bora 4 kesit (daha uzun sürse de önde), Cemre 3 kesit Ayşe'den kısa
    expect((await go(P[0], 3, floor(3) + 9000)).status).toBe(200)
    expect((await go(P[1], 4, cap(4) - 1)).status).toBe(200)
    const c = await go(P[2], 3, floor(3) + 4000)
    expect(c.status).toBe(200)
    expect(c.j).toMatchObject({ rank: 2 })
    // kötü bir koşu en iyisini bozmaz
    expect((await go(P[1], 1, floor(1) + 1000)).status).toBe(200)
    const b = await get(`level=kumsaati&week=${week}`)
    expect(b.scores.map((r) => r.name)).toEqual(['Bora', 'Cemre', 'Ayşe'])
    expect(b.scores[0]).toMatchObject({ n: 4, timeMs: cap(4) - 1, deaths: 2 })
    expect(b.scores[2]).toMatchObject({ n: 3, timeMs: floor(3) + 9000 })
    expect((await get('level=kumsaati&week=2026-H99')).total ?? 0).toBe(0)
    // kum saati satırları genel ve şehir sıralamasına girmez
    expect(kumKey(week).includes('@')).toBe(false)
  })

  it('Haftanın Şehri ve Ayın Gezgini: satırlar doğrulanmış şehir koşusundan türer; istemci doğrudan yazamaz', async () => {
    const today = istanbulDay(new Date())
    const week = tournamentWeek(today)
    const city = cityOfWeek(mondayOf(today))
    const floor = cityFloorMs(LEVELS.find((l) => l.id === city)!)
    expect(minScoreMs(weekCityKey(week, city))).toBe(floor)
    expect(minScoreMs(monthCityKey(today.slice(0, 7), city))).toBe(floor)
    // istemci dönem tablolarına doğrudan yazamaz (bilinmeyen tablo 400)
    expect((await post({ level: 'haftasehir', week, city, playerId: P[0].id, token: P[0].token, timeMs: floor + 1000, deaths: 0, items: 0 })).status).toBe(400)
    expect((await post({ level: 'ayin', month: today.slice(0, 7), city, playerId: P[0].id, token: P[0].token, timeMs: floor + 1000, deaths: 0, items: 0 })).status).toBe(400)
    // fizikten hızlı şehir koşusu reddedilir, dönem satırı da yazılmaz
    expect((await run(P[2], city, floor - 1, 0, 0)).status).toBe(422)
    await run(P[0], city, floor + 50000, 2, 1)
    await run(P[1], city, floor + 40000, 0, 3)
    await run(P[0], city, floor + 70000, 0, 0) // kötü koşu en iyisini bozmaz
    const b = await get(`level=haftasehir&week=${week}`)
    expect(b.scores.map((r) => r.name)).toEqual(['Bora', 'Ayşe'])
    expect(b.scores[1]).toMatchObject({ timeMs: floor + 50000, plays: 2 })
    expect(typeof b.scores[0].points).toBe('number')
    // haftanın şehri olmayan şehir koşusu Haftanın Şehri'ne yazılmaz ama Ayın Gezgini'ne sayılır
    const other = LEVELS.slice(0, 61).find((l) => l.id !== city)!
    await run(P[2], other.id, cityFloorMs(other) + 30000, 0, 0)
    expect((await get(`level=haftasehir&week=${week}`)).scores.some((r) => r.name === 'Cemre')).toBe(false)
    expect((await get('level=haftasehir&week=2026-H99')).total ?? 0).toBe(0)
    // Ayın Gezgini: oyuncu başına ayın farklı şehirleri; sayılar tablodaki satırlarla aynı, çok şehir önde
    const month = today.slice(0, 7)
    const rows = await pg.query<{ name: string; n: number }>(`select name, count(*)::int as n from seksek_scores where level like $1 group by name`, [`ayin:${month}:%`])
    const a = await get(`level=ayin&month=${month}`)
    expect(a.scores.length).toBe(rows.rows.length)
    for (const r of a.scores) expect(r.cities).toBe(rows.rows.find((x) => x.name === r.name)!.n)
    const cities = a.scores.map((r) => Number(r.cities))
    expect([...cities].sort((x, y) => y - x)).toEqual(cities)
    expect(a.scores.every((r) => typeof r.points === 'number')).toBe(true)
    expect((await get('level=ayin&month=2026-13')).total ?? 0).toBe(0)
    // dönem satırları genel sıralamaya girmez (anahtarları şehir anahtarı değil)
    expect(weekCityKey(week, city).includes('@') || monthCityKey(month, city).includes('@')).toBe(false)
  })

  it('Sezon Sıralaması: puan sunucuda doğrulanmış satırlardan hesaplanır; istemcinin bildirdiği puan ve başka tablolar sayılmaz', async () => {
    // turnuva ve etkinlik haftası perşembesinin ayına sayılır: bu haftanın satırlarının ayına bakılır
    const month = weekMonth(mondayOf(istanbulDay(new Date())))
    // istemci puan uyduramaz: gövdedeki "points" yok sayılır, bilinmeyen tablo reddedilir
    expect((await post({ level: 'sezon', month, points: 99999, playerId: P[2].id, token: P[2].token, timeMs: 60000, deaths: 0, items: 0 })).status).toBe(400)
    const keys = seasonBoardKeys(month)
    const rows = await pg.query<{ name: string; level: string }>(`select name, level from seksek_scores where level = any($1)`, [keys])
    const expected = new Map<string, number>()
    for (const p of P) expected.set(p.name, seasonBoardPoints(rows.rows.filter((r) => r.name === p.name).map((r) => r.level)))
    const s = await get(`level=sezon&month=${month}`)
    expect(s.scores.length).toBeGreaterThan(0)
    for (const r of s.scores) expect(r.points).toBe(expected.get(String(r.name)))
    // sıralama puana göre azalır
    const pts = s.scores.map((r) => Number(r.points))
    expect([...pts].sort((a, b) => b - a)).toEqual(pts)
    // Bora bu haftanın etkinliğini ve turnuvasını tamamladı: iki tam hafta bonusu
    const bora = rows.rows.filter((r) => r.name === 'Bora').map((r) => r.level)
    expect(seasonBoardPoints(bora)).toBeGreaterThanOrEqual(2 * (3 * 20 + 30))
    // şehir ve kural satırları sezon puanına girmez
    expect(keys.some((k) => k.endsWith('@s') || k.startsWith('kural:'))).toBe(false)
    expect((await get('level=sezon&month=2026-13')).total ?? 0).toBe(0)
  })
})

describe('Turnuva 2.0, net süre ve genel sıralama (23 Aralık 2026)', () => {
  pinDay('2026-12-23T09:00:00Z')
  const Q = ['Deniz', 'Ece', 'Fırat', 'Gül'].map((name, i) => ({ id: `00000000-0000-4000-8000-0000000002${String(i).padStart(2, '0')}`, name, token: `t2-${i}-`.padEnd(40, 'q') }))
  beforeAll(async () => {
    for (const p of Q) {
      await pg.query(`insert into seksek_players (id, name, name_key, password_hash) values ($1, $2, $3, 'x')`, [p.id, p.name, p.name.toLocaleLowerCase('tr')])
      await pg.query(`insert into seksek_sessions (player_id, token_hash) values ($1, $2)`, [p.id, sha(p.token)])
    }
  })
  const week = '2026-H52'
  const lv = (id: string) => ALL_LEVELS.find((l) => l.id === id)!

  it('aşama şehirdir: ham süre sınırı geçer, net süre yazılır; sıra toplam net, eşitse az düşüş; bitirmeyen Yolda', async () => {
    expect(tournamentWeek(istanbulDay(new Date()))).toBe(week)
    const ids = tournamentIds(week)
    const floor = (c: string) => minScoreMs(`turnuva:${week}:${c}`)
    const all = (c: string) => ({ items: pickupsOf(lv(c)).items, stamp: pickupsOf(lv(c)).stamp, charm: pickupsOf(lv(c)).charm })
    const go = (p: (typeof Q)[number], city: string, raw: number, extra: Record<string, unknown> = {}) =>
      post({ level: 'turnuva', week, city, playerId: p.id, token: p.token, timeMs: raw, deaths: 0, items: 0, ...extra })
    // eski biçim (mücadele kimliği), haftada olmayan şehir, fizikten hızlı ham süre, şehirde olmayan toplanan reddedilir
    expect((await post({ level: 'turnuva', week, challenge: CHALLENGES[0].id, playerId: Q[0].id, token: Q[0].token, timeMs: 90000, deaths: 0, items: 0 })).status).toBe(400)
    expect((await go(Q[0], LEVELS.find((l) => !ids.includes(l.id))!.id, 200000)).status).toBe(400)
    expect((await go(Q[0], ids[0], floor(ids[0]) - 1)).status).toBe(422)
    expect((await go(Q[0], ids[0], floor(ids[0]) + 1000, { items: 4 })).status).toBe(400)
    // net süre ham süreden kısa olsa da hile önleme ham süreye bakar: sınırın hemen üstündeki ham koşu kabul edilir
    expect((await go(Q[3], ids[0], floor(ids[0]) + 1000, all(ids[0]))).status).toBe(200)
    // Deniz her şeyi toplar ama Ece'den 1 sn yavaş koşar: net süresiyle önde; Fırat Ece'yle aynı net süre, daha çok düşüş
    for (const c of ids) {
      await go(Q[0], c, floor(c) + 41000, all(c))
      await go(Q[1], c, floor(c) + 40000)
    }
    for (const [i, c] of ids.entries()) {
      const r = await go(Q[2], c, floor(c) + 40000, { deaths: 2 })
      if (i === 2) expect(r.j).toMatchObject({ week: { rank: 3, players: 3 } })
    }
    // kötü bir koşu en iyisini ve dökümünü bozmaz
    await go(Q[0], ids[0], floor(ids[0]) + 90000)
    const b = await get(`level=turnuva&week=${week}`)
    expect(b.scores.map((r) => r.name)).toEqual(['Deniz', 'Ece', 'Fırat'])
    const raw = ids.reduce((a, c) => a + floor(c) + 41000, 0)
    const net = ids.reduce((a, c) => a + netTime(floor(c) + 41000, all(c)), 0)
    expect(b.scores[0]).toMatchObject({ timeMs: net, rawMs: raw, keeps: ids.reduce((a, c) => a + all(c).items, 0) })
    expect(b.scores[1]).toMatchObject({ timeMs: ids.reduce((a, c) => a + floor(c) + 40000, 0), keeps: 0, deaths: 0 })
    expect(b.scores[2]).toMatchObject({ deaths: 6 })
    // Gül tek aşama bitirdi: Yolda listesinde
    const road = await get(`level=turnuva&week=${week}&yolda=1`)
    expect(road.scores.map((r) => r.name)).toEqual(['Gül'])
    expect(road.scores[0]).toMatchObject({ n: 1 })
    // eski haftalar eski düzende okunur
    expect((await get('level=turnuva&week=2026-H50')).scores.some((r) => r.name === 'Deniz')).toBe(false)
  })

  it('Günlük net süre: sunucu ham süreden skoru hesaplar, toplanan her şey süreyi düşürür; eski istemci olduğu gibi yazılır', async () => {
    const day = istanbulDay(new Date())
    const run = dailyRun(day, ALL_LEVELS)
    const has = pickupsOf(lv(run.levelId))
    const floor = minScoreMs(`gunluk:${day}`)
    const raw = floor + 60000
    const go = (p: (typeof Q)[number], extra: Record<string, unknown>) => post({ level: 'gunluk', day, playerId: p.id, token: p.token, timeMs: raw, deaths: 0, items: 0, ...extra })
    expect((await go(Q[0], { rawMs: floor - 1 })).status).toBe(422)
    expect((await go(Q[0], { rawMs: raw, items: has.items + 1 })).status).toBe(400)
    const p = { items: has.items, stamp: has.stamp, charm: has.charm }
    expect((await go(Q[0], { rawMs: raw, ...p })).status).toBe(200)
    expect((await go(Q[1], { rawMs: raw })).status).toBe(200)
    expect((await go(Q[2], {})).status).toBe(200) // rawMs yok: eski istemci
    const d = await get(`level=gunluk&day=${day}`)
    const deniz = d.scores.find((r) => r.name === 'Deniz')!
    expect(deniz).toMatchObject({ timeMs: dailyScore(run.rule, raw, 0, p.items, day, p), keeps: p.items, stamps: Number(p.stamp), charms: Number(p.charm) })
    expect(deniz.rawMs).toBe(raw)
    expect(d.scores.find((r) => r.name === 'Ece')).toMatchObject({ timeMs: dailyScore(run.rule, raw, 0, 0, day), rawMs: raw })
    expect(d.scores.find((r) => r.name === 'Fırat')).toMatchObject({ timeMs: raw })
    const order = d.scores.map((r) => r.name)
    expect(order.indexOf('Deniz')).toBeLessThan(order.indexOf('Ece'))
  })

  it('genel sıralama: eşit şehir sayısında toplam süresi kısa olan önde; satır şehir sayısını ve toplam süreyi taşır', async () => {
    await pg.query(`insert into seksek_scores (level, name, player_id, time_ms, deaths, items) values
      ('izmir@s', 'Ece', $1, 300000, 0, 3), ('ankara@s', 'Ece', $1, 200000, 0, 3),
      ('izmir@s', 'Fırat', $2, 100000, 0, 3), ('ankara@s', 'Fırat', $2, 150000, 0, 3),
      ('izmir@s', 'Gül', $3, 900000, 0, 3)`, [Q[1].id, Q[2].id, Q[3].id])
    const g = await get('level=genel&names=ece,fırat,gül')
    expect(g.scores.map((r) => r.name)).toEqual(['Fırat', 'Ece', 'Gül'])
    expect(g.scores[0]).toMatchObject({ cities: 2, timeMs: 250000 })
    expect(g.scores[1]).toMatchObject({ cities: 2, timeMs: 500000 })
  })
})

describe('Günün Çeşitleri: Ayna, Boss Üçlüsü, Çeşni, Hasat (21 Aralık 2026)', () => {
  pinDay('2026-12-23T09:00:00Z')
  const R = ['Hakan', 'İpek'].map((name, i) => ({ id: `00000000-0000-4000-8000-0000000003${String(i).padStart(2, '0')}`, name, token: `t3-${i}-`.padEnd(40, 'r') }))
  beforeAll(async () => {
    for (const p of R) {
      await pg.query(`insert into seksek_players (id, name, name_key, password_hash) values ($1, $2, $3, 'x')`, [p.id, p.name, p.name.toLocaleLowerCase('tr')])
      await pg.query(`insert into seksek_sessions (player_id, token_hash) values ($1, $2)`, [p.id, sha(p.token)])
    }
  })
  const day = '2026-12-23'
  const go = (p: (typeof R)[number], level: string, timeMs: number, extra: Record<string, unknown> = {}) =>
    post({ level, day, playerId: p.id, token: p.token, timeMs, deaths: 0, items: 0, ...extra })

  it('Ayna ve Boss Üçlüsü: alt sınırın altı 422, üstü kabul; düşük süre önde; öteki tablolara karışmaz', async () => {
    const aFloor = minScoreMs(`gunluk-a:${day}`)
    expect((await go(R[0], 'gunluk-a', aFloor - 1)).status).toBe(422)
    expect((await go(R[0], 'gunluk-a', aFloor + 30000)).status).toBe(200)
    expect((await go(R[1], 'gunluk-a', aFloor + 20000, { deaths: 2 })).status).toBe(200)
    expect((await get(`level=gunluk-a&day=${day}`)).scores.map((r) => r.name)).toEqual(['İpek', 'Hakan'])
    const rFloor = minScoreMs(`gunluk-r:${day}`)
    expect(rFloor).toBe(BOSS_FLOOR_MS * 3)
    expect((await go(R[0], 'gunluk-r', rFloor - 1)).status).toBe(422)
    expect((await go(R[0], 'gunluk-r', rFloor + 40000)).status).toBe(200)
    expect((await get(`level=gunluk-r&day=${day}`)).scores).toHaveLength(1)
    expect((await get(`level=gunluk-b&day=${day}`)).scores.some((r) => r.name === 'Hakan')).toBe(false)
    expect((await get(`level=gunluk&day=${day}`)).scores.some((r) => r.name === 'İpek')).toBe(false)
  })

  it('Günün Parkurları: üç tablo ayrı, alt sınırın altı reddedilir, bilinmeyen parkur reddedilir', async () => {
    for (const p of ['p1', 'p2', 'p3']) {
      const floor = minScoreMs(`gunluk-${p}:${day}`)
      expect(floor).toBeGreaterThan(1000)
      expect((await go(R[0], `gunluk-${p}`, floor - 1)).status).toBe(floor - 1 < 5000 ? 400 : 422)
    }
    expect((await go(R[0], 'gunluk-p2', minScoreMs(`gunluk-p2:${day}`) + 30000)).status).toBe(200)
    expect((await get(`level=gunluk-p2&day=${day}`)).scores.map((r) => r.name)).toEqual(['Hakan'])
    expect((await get(`level=gunluk-p1&day=${day}`)).scores).toHaveLength(0)
    expect((await go(R[0], 'gunluk-p4', 60000)).status).toBe(400)
  })

  it('Çeşni: sunucu skoru hesaplar (günlük net skor × çarpan); ham süre sınırı, fazla toplanan ve eksik rawMs reddedilir', async () => {
    const city = dailyRun(day, ALL_LEVELS).levelId
    const rule = dailyTwist(day, ALL_LEVELS)
    const has = pickupsOf(ALL_LEVELS.find((l) => l.id === city)!)
    const floor = minScoreMs(`gunluk-x:${day}`)
    const raw = floor + 60000
    // rawMs yok ya da sınırın altında
    expect((await go(R[0], 'gunluk-x', raw)).status).toBe(400)
    expect((await go(R[0], 'gunluk-x', raw, { rawMs: floor - 1 })).status).toBe(422)
    // şehirde olmayandan fazla toplanan
    expect((await go(R[0], 'gunluk-x', raw, { rawMs: raw, items: 4 })).status).toBe(400)
    const p = { items: has.items, stamp: has.stamp, charm: has.charm }
    // istemci uydurma skor gönderse de sunucunun hesabı yazılır
    expect((await go(R[0], 'gunluk-x', 1, { rawMs: raw, deaths: 2, ...p })).status).toBe(200)
    const row = (await get(`level=gunluk-x&day=${day}`)).scores[0]
    expect(row).toMatchObject({ name: 'Hakan', timeMs: twistScore(dailyScore(rule, raw, 2, p.items, day, p)), deaths: 2, keeps: p.items })
    expect(TWIST_MULT).toBeLessThan(1)
    expect(row.timeMs as number).toBeLessThan(dailyScore(rule, raw, 2, p.items, day, p))
  })

  it('Hasat: skor iki kat toplanan indirimiyle, düşüş 5 sn; fazla toplanan reddedilir', async () => {
    const city = harvestCity(day, ALL_LEVELS)
    const has = pickupsOf(ALL_LEVELS.find((l) => l.id === city)!)
    const floor = minScoreMs(`gunluk-t:${day}`)
    const raw = floor + 90000
    const p = { items: has.items, stamp: has.stamp, charm: has.charm }
    expect((await go(R[1], 'gunluk-t', raw, { rawMs: raw, items: 4 })).status).toBe(400)
    expect((await go(R[1], 'gunluk-t', raw, { rawMs: raw, deaths: 1, ...p })).status).toBe(200)
    expect((await go(R[0], 'gunluk-t', raw, { rawMs: raw })).status).toBe(200)
    const rows = (await get(`level=gunluk-t&day=${day}`)).scores
    expect(rows.map((r) => r.name)).toEqual(['İpek', 'Hakan'])
    expect(rows[0]).toMatchObject({ timeMs: harvestScore(raw, 1, p), keeps: p.items })
    expect(rows[1]).toMatchObject({ timeMs: raw })
  })

  it('geçersiz gün (ezberlenmiş eski gün) ve bozuk gün reddedilir', async () => {
    expect((await go(R[0], 'gunluk-a', 90000, { day: shiftDay(day, -5) })).status).toBe(400)
    expect((await get('level=gunluk-a&day=2026-13-99')).total).toBe(0)
  })
})

describe('Günün Çeşitleri kapısı (20 Aralık 2026: henüz kapalı)', () => {
  pinDay('2026-12-20T09:00:00Z')
  it('çeşit açılmadan önceki günlerde skor kabul edilmez (yarın 21 Aralık olsa da)', async () => {
    const today = istanbulDay(new Date())
    expect(today).toBe('2026-12-20')
    for (const day of [today, shiftDay(today, 1)].filter((d) => d < DAILY_PLUS_FROM)) {
      for (const level of ['gunluk-a', 'gunluk-r']) expect((await run(P[0], level, 600000, 0, 0, { day })).status).toBe(400)
      for (const level of ['gunluk-x', 'gunluk-t']) expect((await run(P[0], level, 600000, 0, 0, { day, rawMs: 600000 })).status).toBe(400)
    }
    // 21 Aralık yarındır: dayOk izin verir, kapı değil çeşidin kendi açılışı karar verir
    expect((await run(P[0], 'gunluk-a', 600000, 0, 0, { day: DAILY_PLUS_FROM })).status).toBe(200)
  })
})

describe('hile önleme ve hız sınırı', () => {
  it('haritanın fiziksel en kısa süresinden hızlı koşu 422 ile reddedilir; toplu aktarımda sessizce atlanır', async () => {
    const floor = cityFloorMs(LEVELS.find((l) => l.id === 'sivas')!)
    expect(floor).toBeGreaterThan(5000)
    const r = await run(P[0], 'sivas', floor - 1, 0, 3)
    expect(r.status).toBe(422)
    expect(r.j.error).toMatch(/hızlı/)
    expect((await run(P[0], 'sivas', floor + 1, 0, 3)).status).toBe(200)
    const b = await post({ playerId: P[1].id, token: P[1].token, batch: [{ level: 'sivas', timeMs: floor - 1, deaths: 0, items: 3 }, { level: 'van', timeMs: 200000, deaths: 0, items: 3 }] })
    expect(b.j).toMatchObject({ synced: 1 })
    // günlük: o günün şehrinin sınırı (skor süre + ceza, süreden kısa olamaz)
    const today = istanbulDay(new Date())
    const dayFloor = minTimeMs(LEVELS.find((l) => l.id === dailyRun(today, LEVELS).levelId)!)
    expect((await run(P[2], 'gunluk', dayFloor - 1, 0, 3, { day: today })).status).toBe(dayFloor - 1 < 5000 ? 400 : 422)
  })

  it('skor: girişsiz istek IP başına saatte 120, sonra 429 ve Retry-After', async () => {
    for (let i = 0; i < 120; i++) expect((await post({ level: 'yok' }, '9.9.9.9')).status).toBe(400)
    const r = await POST(new NextRequest('http://x/api/scores', { method: 'POST', body: '{}', headers: { 'x-forwarded-for': '9.9.9.9, 10.0.0.1' } }))
    expect(r.status).toBe(429)
    expect(Number(r.headers.get('retry-after'))).toBeGreaterThan(0)
    expect(Number(r.headers.get('retry-after'))).toBeLessThanOrEqual(3600)
    // başka IP etkilenmez; düz IP tabloda saklanmaz
    expect((await post({ level: 'yok' }, '9.9.9.8')).status).toBe(400)
    const keys = (await pg.query<{ key: string }>('select key from seksek_rate')).rows.map((x) => x.key)
    expect(keys.some((k) => k.includes('9.9.9'))).toBe(false)
  })

  it('skor: aynı evden (aynı IP) oynayan iki yolcu birbirinin hakkını yemez; sınır doğrulanmış kimliğe sayılır', async () => {
    const H = [
      { id: '00000000-0000-4000-8000-000000000091', name: 'Ev Bir', token: '1'.repeat(40) },
      { id: '00000000-0000-4000-8000-000000000092', name: 'Ev İki', token: '2'.repeat(40) },
    ]
    for (const p of H) {
      await pg.query(`insert into seksek_players (id, name, name_key, password_hash) values ($1, $2, $3, 'x')`, [p.id, p.name, p.name.toLocaleLowerCase('tr')])
      await pg.query(`insert into seksek_sessions (player_id, token_hash) values ($1, $2)`, [p.id, sha(p.token)])
    }
    const as = (p: (typeof H)[number], ip: string) => post({ level: 'yok', playerId: p.id, token: p.token }, ip)
    // birinci yolcu kendi hakkını bitirir
    for (let i = 0; i < 120; i++) expect((await as(H[0], '5.5.5.5')).status).toBe(400)
    expect((await as(H[0], '5.5.5.5')).status).toBe(429)
    // aynı IP'deki ikinci yolcu gönderebilir
    expect((await as(H[1], '5.5.5.5')).status).toBe(400)
    // başkasının kimliğini (oturumsuz) yazmak onun hakkını tüketmez: istek gönderenin IP'sine sayılır
    for (let i = 0; i < 120; i++) await post({ level: 'yok', playerId: H[1].id, token: 'yanlış' }, '5.5.6.6')
    expect((await post({ level: 'yok', playerId: H[1].id }, '5.5.6.6')).status).toBe(429)
    expect((await as(H[1], '5.5.7.7')).status).toBe(400)
    // kimlik değiştirerek de sınır aşılamaz
    expect((await post({ level: 'yok', playerId: '00000000-0000-4000-8000-0000000000ff' }, '5.5.6.6')).status).toBe(429)
  })

  it('giriş: 15 dakikada IP başına 10, ad başına 30 deneme', async () => {
    const login = (name: string, ip: string) => loginApi.POST(new NextRequest('http://x/api/players/login', { method: 'POST', body: JSON.stringify({ name, password: 'yanlış-şifre' }), headers: { 'x-forwarded-for': ip } }))
    for (let i = 0; i < 10; i++) expect((await login(`kimse${i}`, '7.7.7.7')).status).toBe(401)
    expect((await login('kimse-son', '7.7.7.7')).status).toBe(429)
    // aynı ada farklı IP'lerden deneme de sayılır
    for (let i = 0; i < 30; i++) expect((await login('Hedef', `8.8.8.${i}`)).status).toBe(401)
    const r = await login('HEDEF', '8.8.9.9')
    expect(r.status).toBe(429)
    expect(r.headers.get('retry-after')).toBeTruthy()
  })

  it('kayıt: IP başına saatte 5 hesap', async () => {
    const signup = (name: string) => playersApi.POST(new NextRequest('http://x/api/players', { method: 'POST', body: JSON.stringify({ name, password: 'gizli123' }), headers: { 'x-forwarded-for': '6.6.6.6' } }))
    for (let i = 0; i < 5; i++) expect((await signup(`yeni${i}`)).status).toBe(200)
    expect((await signup('yeni5')).status).toBe(429)
  })

  it('sayaç tablosu yoksa (göç uygulanmamış) istek sessizce geçer', async () => {
    await pg.query('alter table seksek_rate rename to seksek_rate_x')
    try {
      for (let i = 0; i < 3; i++) expect((await post({ level: 'yok' }, '9.9.9.9')).status).toBe(400)
    } finally {
      await pg.query('alter table seksek_rate_x rename to seksek_rate')
    }
  })
})

describe('güvenlik', () => {
  const H = { id: '00000000-0000-4000-8000-0000000000a1', name: 'Irmak', token: '9'.repeat(40) }
  beforeAll(async () => {
    await pg.query(`insert into seksek_players (id, name, name_key, password_hash) values ($1, $2, $3, 'x')`, [H.id, H.name, H.name.toLocaleLowerCase('tr')])
    await pg.query(`insert into seksek_sessions (player_id, token_hash) values ($1, $2)`, [H.id, sha(H.token)])
  })
  const evil = { origin: 'https://kotu.example', 'sec-fetch-site': 'cross-site' }

  it('başka siteden gelen yazma isteği 403: giriş, çerez kurma, skor, hayalet, kayıt, ad, çıkış', async () => {
    const req = (url: string, method: string, body: unknown, headers: Record<string, string> = evil) =>
      new NextRequest(`http://x${url}`, { method, body: JSON.stringify(body), headers: { 'x-forwarded-for': nextIp(), ...headers } })
    const auth = { id: H.id, token: H.token }
    const calls = [
      () => loginApi.POST(req('/api/players/login', 'POST', { name: 'Irmak', password: 'gizli123' })),
      () => meApi.POST(req('/api/players/me', 'POST', auth)),
      () => playersApi.POST(req('/api/players', 'POST', { name: 'Yeni Biri', password: 'gizli123' })),
      () => playersApi.PATCH(req('/api/players', 'PATCH', { ...auth, name: 'Irmak Su' })),
      () => playersApi.DELETE(req('/api/players', 'DELETE', auth)),
      () => POST(req('/api/scores', 'POST', { level: 'konya', playerId: H.id, token: H.token, timeMs: 200000, deaths: 0, items: 0 })),
      () => ghostApi.POST(req('/api/ghosts', 'POST', { level: 'konya', timeMs: 200000, data: [] })),
      () => saveApi.PUT(req('/api/players/save', 'PUT', { data: {} }, { ...evil, cookie: `seksek_oturum=${H.id}.${H.token}` })),
    ]
    for (const c of calls) expect((await c()).status).toBe(403)
    // yalnız Origin (Sec-Fetch-Site'sız eski tarayıcı) ya da "null" köken de reddedilir
    expect((await meApi.POST(req('/api/players/me', 'POST', auth, { origin: 'https://kotu.example' }))).status).toBe(403)
    expect((await meApi.POST(req('/api/players/me', 'POST', auth, { origin: 'null' }))).status).toBe(403)
    // kendi kökeninden gelen istek geçer
    const ok = await meApi.POST(req('/api/players/me', 'POST', auth, { origin: 'http://x', host: 'x', 'sec-fetch-site': 'same-origin' }))
    expect(ok.status).toBe(200)
    // oturum hâlâ açık (başka siteden çıkış yaptırılamadı)
    expect((await meApi.GET(new NextRequest('http://x/api/players/me', { headers: { cookie: `seksek_oturum=${H.id}.${H.token}` } }))).status).toBe(200)
  })

  it('ad taklidi: başka alfabeden benzer harf, tam genişlik ve I/ı farkıyla aynı ad alınamaz', async () => {
    const signup = (name: string) => playersApi.POST(new NextRequest('http://x/api/players', { method: 'POST', body: JSON.stringify({ name, password: 'gizli123' }), headers: { 'x-forwarded-for': nextIp() } }))
    const avail = async (name: string) => ((await (await playersApi.GET(new NextRequest(`http://x/api/players?name=${encodeURIComponent(name)}`))).json()) as { available: boolean }).available
    // Kiril А, Yunan Α, tam genişlikli Ａ, sıfır genişlikli boşluk: hepsi 400
    for (const n of ['Аyşe', 'Αyşe', 'Ａyşe', 'Ay\u200bşe', '...']) {
      expect((await signup(n)).status, n).toBe(400)
      expect(await avail(n), n).toBe(false)
    }
    // "Irmak" (anahtarı "ırmak") varken "irmak", "İRMAK" de alınmış sayılır
    for (const n of ['irmak', 'IRMAK', 'İrmak']) {
      expect(await avail(n), n).toBe(false)
      expect((await signup(n)).status, n).toBe(409)
    }
    // ayrık yazılmış Türkçe harf bileşik biçime çevrilir; Türkçe harfli ad geçer
    const r = await signup('Ays\u0327e Gu\u0308l')
    expect(r.status).toBe(200)
    expect(((await r.json()) as { name: string }).name).toBe('Ayşe Gül')
    // kendi adının büyük/küçük harfini değiştirmek serbest
    const me = await playersApi.PATCH(new NextRequest('http://x/api/players', { method: 'PATCH', body: JSON.stringify({ id: H.id, token: H.token, name: 'IRMAK' }) }))
    expect(me.status).toBe(200)
  })

  it('kaba kullanıcı adı alınamaz: üyelik, ad değiştirme ve uygunluk sorusu', async () => {
    const signup = (name: string) => playersApi.POST(new NextRequest('http://x/api/players', { method: 'POST', body: JSON.stringify({ name, password: 'gizli123' }), headers: { 'x-forwarded-for': nextIp() } }))
    const avail = (await (await playersApi.GET(new NextRequest(`http://x/api/players?name=${encodeURIComponent('Siktir Git')}`))).json()) as { available: boolean; reason: string }
    expect(avail).toMatchObject({ available: false, reason: expect.stringMatching(/kullanılamaz/) })
    expect((await signup('o r o s p u')).status).toBe(400)
    const re = await playersApi.PATCH(new NextRequest('http://x/api/players', { method: 'PATCH', body: JSON.stringify({ id: H.id, token: H.token, name: 'amk' }) }))
    expect(re.status).toBe(400)
    // masum ad geçer
    expect((await signup('Sikke Avcısı')).status).toBe(200)
  })

  it('ad değiştirme oyuncu başına saatte 10', async () => {
    const rename = (name: string) => playersApi.PATCH(new NextRequest('http://x/api/players', { method: 'PATCH', body: JSON.stringify({ id: H.id, token: H.token, name }) }))
    let last = 200
    for (let i = 0; i < 11; i++) last = (await rename(`Irmak ${i}`)).status
    expect(last).toBe(429)
  })

  it('oturumu açık oyuncu şifresini yeniler: yenisiyle girilir, eskisiyle ve başkasının anahtarıyla girilmez', async () => {
    const r = await playersApi.POST(new NextRequest('http://x/api/players', { method: 'POST', body: JSON.stringify({ name: 'Kiraz Dalı', password: 'eski-sifre-1' }), headers: { 'x-forwarded-for': nextIp() } }))
    const me = (await r.json()) as { id: string; token: string }
    const set = async (token: string, password: unknown) => (await playersApi.PATCH(new NextRequest('http://x/api/players', { method: 'PATCH', body: JSON.stringify({ id: me.id, token, password }) }))).status
    const enter = async (password: string) => (await loginApi.POST(new NextRequest('http://x/api/players/login', { method: 'POST', body: JSON.stringify({ name: 'Kiraz Dalı', password }), headers: { 'x-forwarded-for': nextIp() } }))).status
    expect(await set('0'.repeat(40), 'yeni-sifre-2')).toBe(401)
    expect(await set(me.token, 'x')).toBe(400)
    expect(await set(me.token, { a: 1 })).toBe(400)
    expect(await enter('eski-sifre-1')).toBe(200)
    expect(await set(me.token, 'yeni-sifre-2')).toBe(200)
    expect(await enter('eski-sifre-1')).toBe(401)
    expect(await enter('yeni-sifre-2')).toBe(200)
  })

  it('giriş: olmayan ad ile yanlış şifre aynı yanıtı verir', async () => {
    const login = (name: string) => loginApi.POST(new NextRequest('http://x/api/players/login', { method: 'POST', body: JSON.stringify({ name, password: 'yanlış-şifre' }), headers: { 'x-forwarded-for': nextIp() } }))
    const a = await login('hiç-olmayan-ad')
    const b = await login('Ayşe')
    expect(a.status).toBe(401)
    expect(b.status).toBe(401)
    expect(await a.json()).toEqual(await b.json())
  })

  it('skor kartı bağlantısı: ad süzülür, kaba söz karta çıkmaz', () => {
    const q = { s: 'konya', t: '90000', d: '1', i: '2', c: 'memo' }
    expect(parseShare({ ...q, n: 'Ayşe<script>' })!.name).toBe('Ayşescript')
    expect(parseShare({ ...q, n: 'siktir' })!.name).toBe('')
    expect(parseShare({ ...q, n: 'Defne' })!.name).toBe('Defne')
  })

  it('bulut kaydı: __proto__ anahtarı nesne zincirini kirletemez', async () => {
    const body = `{"data":{"best":{"__proto__":{"polluted":1}},"__proto__":{"polluted":1},"stamps":{"__proto__":{"polluted":1}}}}`
    const r = await saveApi.PUT(new NextRequest('http://x/api/players/save', { method: 'PUT', body, headers: { cookie: `seksek_oturum=${H.id}.${H.token}` } }))
    expect(r.status).toBe(200)
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
    const g = (await (await saveApi.GET(new NextRequest('http://x/api/players/save', { headers: { cookie: `seksek_oturum=${H.id}.${H.token}` } }))).json()) as { data: Record<string, unknown> }
    expect(JSON.stringify(g.data)).not.toContain('polluted')
  })

  it('yolcu profili: salt okunur GET, ad büyük/küçük harf duyarsız; olmayan ad 404, boş ya da uzun ad 400; IP başına saatte 600', async () => {
    const prof = (name: string, ip = nextIp()) => profileApi.GET(new NextRequest(`http://x/api/players/profile?name=${encodeURIComponent(name)}`, { headers: { 'x-forwarded-for': ip } }))
    const r = await prof('cemre')
    expect(r.status).toBe(200)
    const { profile } = (await r.json()) as { profile: { name: string; cities: Record<string, { timeMs: number; rank: number }>; totals: { charms: number } } }
    expect(profile.name).toBe('Cemre')
    expect(profile.cities.konya).toMatchObject({ timeMs: 75000, rank: 1 })
    // hesaba kayıtlı defterden (koleksiyon testi): iki nazar
    expect(profile.totals.charms).toBe(2)
    // şifre özeti, oturum ya da kimlik sızmaz
    const text = JSON.stringify(profile)
    expect(text).not.toContain(P[2].id)
    expect(text).not.toMatch(/password|token/i)
    expect((await prof('kimseyok')).status).toBe(404)
    expect((await prof('')).status).toBe(400)
    expect((await prof('x'.repeat(33))).status).toBe(400)
    const ip = nextIp()
    for (let i = 0; i < 600; i++) await prof('kimseyok', ip)
    const lim = await prof('cemre', ip)
    expect(lim.status).toBe(429)
    expect(lim.headers.get('Retry-After')).toBeTruthy()
  })
})

describe('bozuk gövde ve bozuk bulut kaydı', () => {
  const V = { id: '00000000-0000-4000-8000-0000000000a2', name: 'Vitrin', token: '8'.repeat(40) }
  beforeAll(async () => {
    await pg.query(`insert into seksek_players (id, name, name_key, password_hash) values ($1, $2, $3, 'x')`, [V.id, V.name, V.name.toLocaleLowerCase('tr')])
    await pg.query(`insert into seksek_sessions (player_id, token_hash) values ($1, $2)`, [V.id, sha(V.token)])
  })

  it('hayalet: null, sayı ya da dizi gövde 500 değil 400', async () => {
    for (const body of ['null', '5', '[]', '"x"']) {
      const r = await ghostApi.POST(new NextRequest('http://x/api/ghosts', { method: 'POST', body, headers: { cookie: `seksek_oturum=${V.id}.${V.token}` } }))
      expect(r.status, body).toBe(400)
    }
  })

  it('herkese açık profil: kayıttaki bozuk sayaç, vitrin ve atkı başka yolcuya çıkmaz (çizimde çökertmez)', async () => {
    const data = { meydan: { day: istanbulDay(new Date()), streak: { x: 1 } }, stats: { runs: { a: 1 }, playMs: 'x' }, trio: { days: { y: 2 } }, pins: 'abc', scarf: { x: 1 } }
    const put = await saveApi.PUT(new NextRequest('http://x/api/players/save', { method: 'PUT', body: JSON.stringify({ data }), headers: { cookie: `seksek_oturum=${V.id}.${V.token}` } }))
    expect(put.status).toBe(200)
    const r = await profileApi.GET(new NextRequest('http://x/api/players/profile?name=vitrin', { headers: { 'x-forwarded-for': nextIp() } }))
    expect(r.status).toBe(200)
    const { profile } = (await r.json()) as { profile: Record<string, unknown> }
    for (const k of ['streak', 'trioDays', 'runs', 'playMs']) expect(profile[k], k).toBe(0)
    // vitrin dizi değilse sabitlenmemiş sayılır: kazanılmış başarımlardan seçilir (her biri kimlik metni)
    expect(Array.isArray(profile.pins) && (profile.pins as unknown[]).every((p) => typeof p === 'string')).toBe(true)
    expect(profile.scarf).toBe('al')
  })
})

describe('puan (en sonda: öteki testlerin şehir sayılarına dokunmaz)', () => {
  it('puan: sunucu hesaplar, en yüksek puan kalır; hatıra ve temiz koşu puanı yükseltir', async () => {
    const gold = LEVELS.find((l) => l.id === 'mardin')!.medals[0]
    const fast = runPoints(gold, 70000, 3, 0).total
    const full = runPoints(gold, 90000, 0, 3).total
    expect(full).toBeGreaterThan(fast)
    let r = await run(P[0], 'mardin', 70000, 3, 0)
    expect(r.j).toMatchObject({ better: { points: true } })
    r = await run(P[1], 'mardin', 90000, 0, 3)
    // daha yavaş koşu süre sırasında arkada, puan sırasında önde
    const names = async (sort: string) => (await get(`level=mardin&sort=${sort}`)).scores.map((x) => [x.name, x.points])
    expect(await names('time')).toEqual([['Ayşe', fast], ['Bora', full]])
    expect(await names('points')).toEqual([['Bora', full], ['Ayşe', fast]])
    // Ayşe hızlı ama hatırasız yeniden koşar: puanı düşük koşu kaydı ezmez
    r = await run(P[0], 'mardin', 65000, 9, 0)
    expect(r.j).toMatchObject({ better: { time: true, points: false } })
    expect((await get('level=mardin&sort=points')).scores.find((x) => x.name === 'Ayşe')!.points).toBe(Math.max(fast, runPoints(gold, 65000, 9, 0).total))
    // sütun gelmeden yazılmış satır: en iyi koşudan SQL'de hesaplanır, JS ile aynı
    const eski = (await get('level=kayseri&sort=points')).scores[0]
    expect(eski.points).toBe(runPoints(LEVELS.find((l) => l.id === 'kayseri')!.medals[0], 120000, 4, 1).total)
    // genel: şehir puanlarının toplamı
    const genel = (await get('level=genel&sort=points')).scores
    expect(genel.every((x) => typeof x.points === 'number')).toBe(true)
    expect(genel.map((x) => x.points)).toEqual([...genel.map((x) => x.points as number)].sort((a, b) => b - a))
  })

  it('liste özeti: her şehrin lideri, yolcu sayısı ve oyuncunun sırası tek istekte', async () => {
    const r = await GET(new NextRequest('http://x/api/scores?level=ozet&kind=sehir&me=Bora'))
    const rows = ((await r.json()) as { rows: Record<string, unknown>[] }).rows
    const mardin = rows.find((x) => x.id === 'mardin')!
    expect(mardin).toMatchObject({ total: 2, leader: 'Ayşe', leaderMs: 65000, myRank: 2, myMs: 90000 })
    const m = await GET(new NextRequest('http://x/api/scores?level=ozet&kind=mucadele'))
    expect(((await m.json()) as { rows: unknown[] }).rows.every((x) => !String((x as { id: string }).id).includes(':'))).toBe(true)
  })
})

describe('sunucu dayanıklılığı (24 Aralık 2026)', () => {
  const D = { id: '00000000-0000-4000-8000-0000000000b1', name: 'Dünya', token: '7'.repeat(40) }
  const req = (url: string, method: string, body: unknown, headers: Record<string, string> = {}) =>
    new NextRequest(`http://x${url}`, { method, body: typeof body === 'string' ? body : JSON.stringify(body), headers: { 'x-forwarded-for': nextIp(), ...headers } })
  beforeAll(async () => {
    await pg.query(`insert into seksek_players (id, name, name_key, password_hash) values ($1, $2, $3, 'x')`, [D.id, D.name, D.name.toLocaleLowerCase('tr')])
    await pg.query(`insert into seksek_sessions (player_id, token_hash) values ($1, $2)`, [D.id, sha(D.token)])
  })

  it('toplu aktarım bütün defterlerin şehirlerini yazar; yanıt yazılanları söyler, genel sıralama yalnız Türkiye illerini sayar', async () => {
    const batch = ALL_LEVELS.map((l) => ({ level: l.id, timeMs: 900000, deaths: 1, items: 1 }))
    const last = ALL_LEVELS.at(-1)!.id
    batch[batch.length - 1].timeMs = 5001 // fiziğe sığmayan son şehir atlanır
    const r = await post({ playerId: D.id, token: D.token, batch })
    expect(r.status).toBe(200)
    expect(r.j.written).toEqual(ALL_LEVELS.slice(0, -1).map((l) => l.id))
    expect((await get('level=paris&me=Dünya')).scores.find((x) => x.name === 'Dünya')).toMatchObject({ timeMs: 900000 })
    expect((await get(`level=${last}`)).scores.some((x) => x.name === 'Dünya')).toBe(false)
    expect((await get('level=genel&me=Dünya')).scores.find((x) => x.name === 'Dünya')).toMatchObject({ cities: LEVELS.length })
  })

  it('yolcu profili yurt dışı şehirlerini ayrı taşır; Türkiye toplamlarına karışmaz', async () => {
    const r = await profileApi.GET(new NextRequest(`http://x/api/players/profile?name=${encodeURIComponent('Dünya')}`, { headers: { 'x-forwarded-for': '4.4.5.1' } }))
    const { profile } = (await r.json()) as { profile: { cities: Record<string, unknown>; world: Record<string, { rank: number; timeMs: number }> } }
    expect(profile.world.paris).toMatchObject({ rank: 1 })
    expect(Object.keys(profile.cities)).toHaveLength(LEVELS.length)
    expect(profile.cities).not.toHaveProperty('paris')
  })

  it('hayalet yurt dışı şehrinde de yüklenir ve adla indirilir', async () => {
    const body = { level: 'paris', timeMs: 900000, hero: 'memo', data: walk('paris', 900 * 15) }
    expect((await ghostApi.POST(req('/api/ghosts', 'POST', body, { cookie: `seksek_oturum=${D.id}.${D.token}` }))).status).toBe(200)
    const g = await ghostApi.GET(new NextRequest(`http://x/api/ghosts?level=paris&name=${encodeURIComponent('Dünya')}`))
    expect(await g.json()).toMatchObject({ name: 'Dünya', hero: 'memo', timeMs: 900000 })
    expect((await ghostApi.GET(new NextRequest('http://x/api/ghosts?level=yok&name=Bora'))).status).toBe(400)
  })

  it('giriş: IP hakkı dolmuş istek ad sayacına yazılmaz, tek bağlantı bir hesabı sahibine kilitleyemez', async () => {
    const login = (name: string, ip: string) => loginApi.POST(req('/api/players/login', 'POST', { name, password: 'yanlış-şifre' }, { 'x-forwarded-for': ip }))
    for (let i = 0; i < 40; i++) expect((await login('Kurban', '4.4.4.4')).status).toBe(i < 10 ? 401 : 429)
    expect((await login('Kurban', '4.4.4.5')).status).toBe(401)
  })

  it('bulut kaydı: aynı anda yazan cihazların ilerlemesi birleşir, hiçbiri kaybolmaz', async () => {
    const cookie = { cookie: `seksek_oturum=${D.id}.${D.token}` }
    const put = (data: object) => saveApi.PUT(req('/api/players/save', 'PUT', { data }, cookie))
    const stamps = async () => ((await (await saveApi.GET(new NextRequest('http://x/api/players/save', { headers: cookie }))).json()) as { data: { stamps: object } }).data.stamps
    // satır henüz yokken (ikisi de eklemeye çalışır) ve varken
    for (const [a, b] of [['istanbul', 'izmir'], ['ankara', 'konya']]) {
      const r = await Promise.all([put({ stamps: { [a]: true } }), put({ stamps: { [b]: true } })])
      expect(r.map((x) => x.status)).toEqual([200, 200])
      expect(await stamps()).toMatchObject({ [a]: true, [b]: true })
    }
  })

  it('büyük gövde 413: skor 64 KB, öteki uçlar 4 KB; sınırın altı geçer', async () => {
    const small = JSON.stringify({ x: 'ş'.repeat(2100) }) // 4096 karakterin altında, baytta üstünde
    const id = { params: Promise.resolve({ id: '1' }) }
    const calls = [
      () => playersApi.POST(req('/api/players', 'POST', small)),
      () => playersApi.PATCH(req('/api/players', 'PATCH', small)),
      () => playersApi.DELETE(req('/api/players', 'DELETE', small)),
      () => loginApi.POST(req('/api/players/login', 'POST', small)),
      () => meApi.POST(req('/api/players/me', 'POST', small)),
      () => meApi.DELETE(req('/api/players/me', 'DELETE', small)),
      () => reportsApi.POST(req('/api/reports', 'POST', small)),
      () => mapApi.POST(req('/api/maps/1', 'POST', small), id),
      () => POST(req('/api/scores', 'POST', { x: 'a'.repeat(65536) })),
      () => meApi.POST(req('/api/players/me', 'POST', '{}', { 'content-length': '5000' })),
    ]
    for (const [k, c] of calls.entries()) expect((await c()).status, String(k)).toBe(413)
    expect((await POST(req('/api/scores', 'POST', { x: 'a'.repeat(60000) }))).status).toBe(400)
  })

  it('skor okuma: IP başına saatte 6000, sonra 429; başka IP etkilenmez', async () => {
    const read = (ip: string) => GET(new NextRequest('http://x/api/scores?level=konya', { headers: { 'x-forwarded-for': ip } }))
    expect((await read('3.3.3.3')).status).toBe(200)
    const key = ipKey({ headers: new Headers({ 'x-forwarded-for': '3.3.3.3' }) })
    await pg.query(`update seksek_rate set count = $1 where key like $2`, [LIMITS.scoreRead.max, `skor-oku:${key}:%`])
    const r = await read('3.3.3.3')
    expect(r.status).toBe(429)
    expect(r.headers.get('retry-after')).toBeTruthy()
    expect((await read('3.3.3.4')).status).toBe(200)
  })

  it('harita galerisi: `kisi=1` yanıtı önbelleğe girmez, anonim liste girer', async () => {
    const cc = async (q: string) => (await mapsApi.GET(new NextRequest(`http://x/api/maps?${q}`))).headers.get('cache-control')
    expect(await cc('sort=yeni')).toMatch(/s-maxage/)
    expect(await cc('sort=yeni&kisi=1')).toBe('private, no-store')
  })
})
