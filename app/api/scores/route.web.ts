import { sql, type SQL } from 'drizzle-orm'
import { NextResponse, type NextRequest } from 'next/server'
import { ALL_CHALLENGES } from '@/game/challenges'
import { ALL_LEVELS, LEVELS } from '@/game/levels'
import { minScoreMs, pickupsOf } from '@/lib/antiCheat'
import { POINTS, runPoints } from '@/lib/points'
import { db } from '@/lib/db'
import { DAILY_RULES, dailyAdjust, dailyBossKey, dailyMiniKey, dailyNet, dailyRun, dailyScore, istanbulDay, netTime, packPickups, PICKUP_SECONDS, ruleFits, shiftDay, tournamentIds, tournamentKey, tournamentV2, tournamentWeek, unpackPickups, type Pickups } from '@/lib/extras'
import { dailyTwist, harvestCity, harvestScore, plusKey, plusOfHead, plusOpen, twistScore } from '@/lib/dailyPlus'
import { SEASON_BOARD, cityOfIsoWeek, cityOfWeek, eventKey, eventOfWeek, mondayOf, monthCityKey, monthCityKeys, monthOk, seasonBoardKeys, weekCityKey } from '@/lib/gorevler'
import { kumCheck, kumDecode, kumEncode, kumKey, kumOrder } from '@/lib/kumsaati'
import { nameKey, verifyPlayer } from '@/lib/players'
import { LIMITS, hit, ipKey, playerKey, tooMany } from '@/lib/rateLimit'
import { BODY_MAX, readJson } from '@/lib/readJson'
import { crossSite, crossSiteError } from '@/lib/sameOrigin'
import { challengeScoreKey, currentKeys, dailyQuitKey, dailyScoreKey, ruleScoreKey, rushScoreKey, RUSH_VARIANTS, scoreCity, scoreKey, fullScoreKey, TOUR_KEYS } from '@/lib/scoreKey'

export const dynamic = 'force-dynamic'

// Avrupa Defteri'nin şehirleri de şehir tablosuna yazılır (puan toplamlarına girmez)
const LEVEL_IDS = new Set(ALL_LEVELS.map((l) => l.id))
/** bütün defterlerin şehir rekorlarının anahtarları (`istanbul@s`, `paris@s`): toplu aktarım yalnız bunları yazar */
const CITY_KEYS = new Set(ALL_LEVELS.map((l) => scoreKey(l.id)))
/** mücadele haritaları: `mucadele-<id>` → tabloda `mucadele:<id>` */
const CHALLENGE_IDS = new Set(ALL_CHALLENGES.map((c) => `mucadele-${c.id}`))
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status })
/**
 * Sıralamalar kısa süre uçta önbelleklenir: aynı tabloya art arda bakan herkes veritabanına gitmez, eskiyen yanıt
 * arka planda tazelenir. Kendi skorunu yeni yazan oyuncu tabloyu `r` parametresiyle (ayrı anahtar) taze okur.
 */
const fresh = { 'Cache-Control': 'public, max-age=0, s-maxage=20, stale-while-revalidate=120' }

/** Günlük tabloya yalnız dün, bugün ve yarın (saat dilimi payı) yazılır */
const dayOk = (day: string) => {
  const today = istanbulDay(new Date())
  return DAY_RE.test(day) && [shiftDay(today, -1), today, shiftDay(today, 1)].includes(day)
}

/** Kurallı Koşu tablosu: şehir bilinen, kural tanımlı ve o şehirde açılabilir olmalı (prototip anahtarları sayılmaz) */
const ruleOk = (city: string, rule: string) => {
  const l = LEVELS.find((x) => x.id === city)
  return !!l && Object.prototype.hasOwnProperty.call(DAILY_RULES, rule) && ruleFits(rule as keyof typeof DAILY_RULES, l)
}

/** Turnuvaya bu hafta ve (pazartesi sabahı payı) dünün haftası yazılır */
const weekOk = (week: string) => {
  const today = istanbulDay(new Date())
  return [tournamentWeek(today), tournamentWeek(shiftDay(today, -1))].includes(week)
}

/** Sütun eklenmeden önceki satırlar: en az düşüş ve en çok hatıra, en iyi süreli koşununki sayılır */
const MIN_DEATHS = sql`coalesce(s.min_deaths, s.deaths)`
const MAX_ITEMS = sql`coalesce(s.max_items, s.items)`

/** Bir tabloda en çok bu kadar satır döner (sayfalama: `lim` 100'e dek büyür; arama: eşleşenler) */
const LIST_MAX = 100

/** şehrin altın süresi (sn): puanın süre payı buna göre (lib/points.ts) */
const goldOf = (city: string) => ALL_LEVELS.find((l) => l.id === city)?.medals[0] ?? 0
/** bugünkü şehir anahtarlarının altın süreleri (genel tablo için) */
const GOLDS = sql.join(
  LEVELS.map((l) => sql`(${scoreKey(l.id)}::text, ${l.medals[0]}::numeric)`),
  sql`, `,
)

/**
 * Satırın puanı: kayıtlı en yüksek puan, yoksa (sütun gelmeden yazılmış satır) en iyi süreli koşunun puanı. `gold` bir sayı
 * ya da sütundur; formül lib/points.ts `runPoints` ile birebir aynıdır.
 */
const pointsSql = (gold: SQL) => sql`greatest(coalesce(s.max_points, 0), greatest(0,
  round(${POINTS.time} * least(${POINTS.maxTime}::numeric, greatest(${POINTS.minTime}::numeric, ${gold} * 1000.0 / greatest(s.time_ms, 1))))::int
  + ${POINTS.item} * least(greatest(s.items, 0), 3) - least(${POINTS.maxDeathLoss}, ${POINTS.death} * s.deaths)
  + case when s.deaths = 0 then ${POINTS.clean} else 0 end))`

/**
 * Satır süzgeci: arama (`q`, adın bir parçası) varsa eşleşenler, yoksa ilk `limit` sıra; oyuncunun kendi satırı her zaman gelir.
 * Arama değeri hep parametredir (LIKE değil position: % ve _ özel sayılmaz).
 */
const pick = (limit: number, find: string, me: string) => (find ? sql`(position(${find}::text in name_key) > 0 or name_key = ${me})` : sql`(rank <= ${limit} or name_key = ${me})`)

/** Satırdaki yolcu (Uktun, Memo…), kayıttan. Dış sorguda durur: yalnız dönen satırların kaydı açılır, tablodaki bütün oyuncularınki değil */
const HERO = sql`(select v.data->>'character' from seksek_saves v where v.player_id = t.pid) as hero`

/** Bir şehrin (ya da günün) sıralaması: ilk `limit` satır + istenen oyuncunun satırı, sırasıyla */
async function board(key: string, order: SQL, me: string, limit: number, scope: SQL = sql`true`, find = '', points: SQL = sql`null`) {
  const r = await db().execute(sql`
    with t as (
      select p.name, p.name_key, s.time_ms as "timeMs", s.deaths, s.items, ${MIN_DEATHS}::int as "minDeaths",
             ${MAX_ITEMS}::int as "maxItems", s.plays, ${points}::int as points,
             s.player_id as pid,
             row_number() over (order by ${order})::int as rank, count(*) over ()::int as total
      from seksek_scores s join seksek_players p on p.id = s.player_id
      where s.level = ${key} and ${scope})
    select name, "timeMs", deaths, items, "minDeaths", "maxItems", plays, points, ${HERO}, rank, total, name_key = ${me} as me
    from t where ${pick(limit, find, me)} order by rank limit ${LIST_MAX}`)
  return r.rows
}

/**
 * GET ?level=<şehir>&sort=time|deaths|items|points → şehrin ilk 10'u (en iyi süre · en az düşüş · en çok hatıra · en yüksek puan)
 * GET ?level=genel&sort=cities|items|deaths|points  → oyuncu başına toplamlar (yalnız şehirlerin bugünkü haritaları; puan: şehir puanlarının toplamı)
 * GET ?level=ozet&kind=sehir|mucadele&me=<ad>        → listelerin özeti: her şehir/mücadele için lider, süresi, yolcu sayısı ve oyuncunun sırası
 * GET ?level=koleksiyon                             → hesaba kayıtlı defterden: hatıra + gizli pul + nazar boncuğu
 * GET ?level=gunluk&day=2026-11-14                  → Günlük Meydan Okuma (düşük skor önde; 17 Aralık 2026'dan net süre, satırda `rawMs`, `keeps`, `stamps`, `charms`)
 * GET ?level=mucadele-<id>                         → mücadele haritası (en iyi süre)
 * GET ?level=turnuva&week=2026-H46                 → Haftalık Turnuva: üç mücadelenin hepsini bitirenler, toplam süre
 *   (Turnuva 2.0 haftalarında üç şehir, toplam net süre, eşitse az düşüş, sonra erken; satırda `rawMs`, `keeps`, `stamps`, `charms`;
 *   &yolda=1: bitirmeyenler, çok aşama önde, satırda `n`)
 * GET ?level=gunluk-y&day=2026-12-21              → Günlük Meydan Okuma'yı yarıda bırakanlar (o gün bitirmeyenler; çok oynayan önde, satırda süre ve düşüş)
 * GET ?level=gunluk-m|gunluk-b&day=2026-11-21     → Günün Mücadelesi / Günün Boss'u (en iyi süre)
 * GET ?level=gunluk-a|gunluk-r|gunluk-x|gunluk-t|gunluk-p1..p3&day=…  → Günün Çeşitleri: Ayna / Boss Üçlüsü / Çeşni / Hasat / Sabah, Öğle, Gece Parkuru (lib/dailyPlus.ts, 21 Aralık 2026'dan)
 * GET ?level=kural&city=<şehir>&rule=<kural>        → Kurallı Koşu ve Sinir Bozucu: şehir + kural başına (düşük skor önde)
 * GET ?level=bossrush&variant=duz|kabus|cifte&n=<boss sayısı> → Boss Rush: aynı sayıda boss'luk koşular (süre)
 * GET ?level=etkinlik&week=2026-H49                → Haftanın Etkinliği: üç şehrin hepsini bitirenler, toplam skor
 * GET ?level=kumsaati&week=2026-H49               → Kum Saati: haftanın koşuları (çok kesit önde, eşitse kısa toplam süre); satırda `n` kesit, `timeMs` toplam
 * GET ?level=sezon&month=2026-12                   → Sezon Sıralaması: ayın doğrulanmış günlük, turnuva ve etkinlik satırlarından puan (lib/gorevler.ts SEASON_BOARD)
 * GET ?level=haftasehir&week=2026-H49             → Haftanın Şehri: o haftanın öne çıkan şehrinde o hafta koşulan en iyi süreler (satırlar şehir koşusundan türer)
 * GET ?level=ayin&month=2026-12                    → Ayın Gezgini: ayda bitirilen farklı şehir sayısı (eşitse puan toplamı, sonra süre)
 * Hepsinde &names=a,b,c: yalnız bu oyuncular (arkadaşlar) ve &me
 * Hepsinde &lim=<n>: ilk n sıra (varsayılandan büyük, en çok 100: "Daha Fazla"), &q=<ad parçası>: yolcu araması; satırlarda `hero` (Uktun / Memo)
 * IP başına saatte 6000 okuma (LIMITS.scoreRead), aşınca 429
 * Hepsinde &me=<ad>: oyuncu ilk sıralarda değilse kendi satırı sonda gelir. Yanıt: { scores, total }
 */
export async function GET(req: NextRequest) {
  const wait = await hit(LIMITS.scoreRead, ipKey(req))
  if (wait) return tooMany(wait, 'Sıralama çok sık okundu, biraz sonra tekrar dene')
  const q = req.nextUrl.searchParams
  const level = q.get('level') ?? ''
  const sort = q.get('sort') ?? ''
  const me = nameKey((q.get('me') ?? '').slice(0, 32))
  // arkadaş süzgeci: verilen adlar ve oyuncunun kendisi (adlar zaten herkese açık; yanıt önbelleklenebilir)
  const names = (q.get('names') ?? '').split(',').map((n) => nameKey(n.trim().slice(0, 32))).filter(Boolean).slice(0, 50)
  // sayfalama (`lim`: ilk kaç sıra, 100'e dek) ve yolcu araması (`q`: adın bir parçası, en çok 16 harf)
  const asked = Number(q.get('lim'))
  const lim = (def: number) => (Number.isInteger(asked) && asked > def ? Math.min(LIST_MAX, asked) : def)
  const find = nameKey((q.get('q') ?? '').trim().slice(0, 16))
  const scope = names.length ? sql`p.name_key in ${[...names, me || names[0]]}` : sql`true`
  const out = (rows: Record<string, unknown>[]) => NextResponse.json({ scores: rows, total: Number(rows[0]?.total ?? 0) }, { headers: fresh })
  try {
    if (level === 'genel') {
      const order =
        sort === 'points'
          ? sql`points desc, cities desc, "timeMs" asc`
          : sort === 'items'
          ? sql`items desc, cities desc, "timeMs" asc`
          : sort === 'deaths'
            ? sql`cities desc, deaths asc, "timeMs" asc`
            : sql`cities desc, "timeMs" asc`
      const r = await db().execute(sql`
        with agg as (
          select p.name, p.name_key, count(*)::int as cities, sum(s.time_ms)::int as "timeMs",
                 sum(${MIN_DEATHS})::int as deaths, sum(${MAX_ITEMS})::int as items, sum(s.plays)::int as plays,
                 sum(${pointsSql(sql`g.gold`)})::int as points,
                 p.id as pid
          from seksek_scores s join seksek_players p on p.id = s.player_id join (values ${GOLDS}) as g(level, gold) on g.level = s.level
          where s.level in ${currentKeys()} and ${scope}
          group by p.id, p.name, p.name_key),
        t as (select *, row_number() over (order by ${order})::int as rank, count(*) over ()::int as total from agg)
        select name, cities, "timeMs", deaths, items, plays, points, ${HERO}, rank, total, name_key = ${me} as me
        from t where ${pick(lim(20), find, me)} order by rank limit ${LIST_MAX}`)
      return out(r.rows)
    }
    // listelerin özeti (şehirler ya da mücadeleler): her tablonun lideri, yolcu sayısı ve oyuncunun sırası, tek sorguda
    if (level === 'ozet') {
      const kind = q.get('kind') === 'mucadele' ? 'mucadele' : 'sehir'
      const keys = kind === 'mucadele' ? ALL_CHALLENGES.map((c) => challengeScoreKey(`mucadele-${c.id}`)) : currentKeys()
      const r = await db().execute(sql`
        with t as (
          select s.level, p.name, p.name_key, s.time_ms,
                 row_number() over (partition by s.level order by s.time_ms asc, s.deaths asc, s.created_at asc)::int as rank,
                 count(*) over (partition by s.level)::int as total
          from seksek_scores s join seksek_players p on p.id = s.player_id
          where s.level in ${keys})
        select level, max(total)::int as total,
               max(case when rank = 1 then name end) as "leader", max(case when rank = 1 then time_ms end)::int as "leaderMs",
               max(case when name_key = ${me} then rank end)::int as "myRank", max(case when name_key = ${me} then time_ms end)::int as "myMs"
        from t group by level`)
      const id = (key: string) => (kind === 'mucadele' ? key.slice('mucadele:'.length) : key.split('@')[0])
      return NextResponse.json({ rows: r.rows.map((x) => ({ ...x, id: id(String((x as { level: string }).level)) })) }, { headers: fresh })
    }
    if (level === 'koleksiyon') {
      const ids = [...LEVEL_IDS]
      // bozuk tipli bir kayıt (nesne yerine metin, null) sorguyu herkes için düşürmesin
      const obj = (k: string) => sql`case when jsonb_typeof(v.data->${k}) = 'object' then v.data->${k} else '{}'::jsonb end`
      const r = await db().execute(sql`
        with c as (
          select p.name, p.name_key, v.data->>'character' as hero,
            (select count(*) from jsonb_each(${obj('best')}) b,
                    jsonb_array_elements(case when jsonb_typeof(b.value->'items') = 'array' then b.value->'items' else '[]'::jsonb end) i
              where b.key in ${ids} and i = 'true'::jsonb)::int as keeps,
            (select count(*) from jsonb_each(${obj('stamps')}) x where x.key in ${ids} and x.value = 'true'::jsonb)::int as stamps,
            (select count(*) from jsonb_each(${obj('charms')}) x where x.key in ${ids} and x.value = 'true'::jsonb)::int as charms,
            (select count(*) from jsonb_each(${obj('bosses')}) x where x.key in ${ids} and x.value = 'true'::jsonb)::int as bosses
          from seksek_saves v join seksek_players p on p.id = v.player_id),
        t as (select *, keeps + stamps + charms as total_found,
                row_number() over (order by keeps + stamps + charms desc, bosses desc, name_key asc)::int as rank, count(*) over ()::int as total
              from c where keeps + stamps + charms + bosses > 0)
        select name, keeps, stamps, charms, bosses, total_found as found, hero, rank, total, name_key = ${me} as me
        from t where ${pick(lim(20), find, me)} order by rank limit ${LIST_MAX}`)
      return out(r.rows)
    }
    if (level === 'gunluk') {
      const day = q.get('day') ?? istanbulDay(new Date())
      if (!DAY_RE.test(day)) return bad('Geçersiz gün')
      const rows = await board(dailyScoreKey(day), sql`s.time_ms asc, s.deaths asc, s.created_at asc`, me, lim(20), scope, find)
      if (!dailyNet(day)) return out(rows)
      // net süre günü: satırda net skor; toplananlar `items` sütunundan çözülür, ham süre skordan geri hesaplanır
      const rule = dailyRun(day, ALL_LEVELS).rule
      return out(
        rows.map((r) => {
          const p = unpackPickups(Number(r.items))
          return { ...r, items: p.items, keeps: p.items, stamps: Number(p.stamp), charms: Number(p.charm), rawMs: Number(r.timeMs) - dailyAdjust(rule, Number(r.deaths), p.items, day, p) }
        }),
      )
    }
    // günlüğü yarıda bırakanlar: o gün bitirmemiş olanlar, çok oynayan önde (eşitse az düşüş); satırda oynanan süre ve düşüş
    if (level === 'gunluk-y') {
      const day = q.get('day') ?? istanbulDay(new Date())
      if (!DAY_RE.test(day)) return bad('Geçersiz gün')
      const quit = sql`${scope} and not exists (select 1 from seksek_scores f where f.level = ${dailyScoreKey(day)} and f.player_id = s.player_id)`
      return out(await board(dailyQuitKey(day), sql`s.time_ms desc, s.deaths asc, s.created_at asc`, me, lim(20), quit, find))
    }
    if (level === 'gunluk-m' || level === 'gunluk-b') {
      const day = q.get('day') ?? istanbulDay(new Date())
      if (!DAY_RE.test(day)) return bad('Geçersiz gün')
      return out(await board(level === 'gunluk-m' ? dailyMiniKey(day) : dailyBossKey(day), sql`s.time_ms asc, s.deaths asc, s.created_at asc`, me, lim(20), scope, find))
    }
    const plus = plusOfHead(level)
    if (plus) {
      const day = q.get('day') ?? istanbulDay(new Date())
      if (!DAY_RE.test(day)) return bad('Geçersiz gün')
      const rows = await board(plusKey(plus, day), sql`s.time_ms asc, s.deaths asc, s.created_at asc`, me, lim(20), scope, find)
      if (plus !== 'cesni' && plus !== 'hasat') return out(rows)
      // Çeşni ve Hasat: toplananlar `items` sütunundan çözülür (günlükteki gibi)
      return out(
        rows.map((r) => {
          const p = unpackPickups(Number(r.items))
          return { ...r, items: p.items, keeps: p.items, stamps: Number(p.stamp), charms: Number(p.charm) }
        }),
      )
    }
    if (level === 'kural') {
      const city = q.get('city') ?? ''
      const rule = q.get('rule') ?? ''
      if (!ruleOk(city, rule)) return bad('Geçersiz kural')
      return out(await board(ruleScoreKey(city, rule), sql`s.time_ms asc, s.deaths asc, s.created_at asc`, me, lim(10), scope, find))
    }
    if (level === 'bossrush') {
      const variant = q.get('variant') ?? ''
      const n = Number(q.get('n'))
      if (!(RUSH_VARIANTS as readonly string[]).includes(variant) || !Number.isInteger(n) || n < 1 || n > LEVELS.length) return bad('Geçersiz Boss Rush')
      return out(await board(rushScoreKey(variant, n), sql`s.time_ms asc, s.deaths asc, s.created_at asc`, me, lim(10), scope, find))
    }
    // Kum Saati: kesit sayısı ve süre tabloda tek sayıdır (lib/kumsaati.ts kumEncode); yanıtta ikisine ayrılır
    if (level === 'kumsaati') {
      const week = q.get('week') ?? tournamentWeek(istanbulDay(new Date()))
      if (!/^\d{4}-H\d{2}$/.test(week) || !kumOrder(week).length) return bad('Geçersiz hafta')
      const rows = await board(kumKey(week), sql`s.time_ms asc, s.deaths asc, s.created_at asc`, me, lim(20), scope, find)
      return out(
        rows.map((r) => {
          const k = kumDecode(Number(r.timeMs))
          return { ...r, n: k.n, timeMs: k.ms }
        }),
      )
    }
    // Sezon Sıralaması: puan yalnız tabloda zaten doğrulanmış satırlardan; istemcinin bildirdiği hiçbir toplam okunmaz
    if (level === 'sezon') {
      const month = q.get('month') ?? istanbulDay(new Date()).slice(0, 7)
      if (!monthOk(month)) return bad('Geçersiz ay')
      const B = SEASON_BOARD
      const r = await db().execute(sql`
        with r as (
          select s.player_id, split_part(s.level, ':', 1) as kind, split_part(s.level, ':', 2) as per
          from seksek_scores s where s.level in ${seasonBoardKeys(month)}),
        w as (
          select player_id, count(*)::int as weeks from (
            select player_id from r where kind in ('turnuva', 'etkinlik') group by player_id, kind, per having count(*) >= 3) x
          group by player_id),
        agg as (
          select p.name, p.name_key,
                 (sum(case r.kind when 'gunluk' then ${B.gunluk}::int when 'gunluk-m' then ${B.mini}::int when 'gunluk-b' then ${B.boss}::int else ${B.week}::int end)
                   + coalesce(max(w.weeks), 0) * ${B.full}::int)::int as points,
                 count(*)::int as plays,
                 p.id as pid
          from r join seksek_players p on p.id = r.player_id left join w on w.player_id = r.player_id
          where ${scope}
          group by p.id, p.name, p.name_key),
        t as (select *, row_number() over (order by points desc, plays desc, name_key asc)::int as rank, count(*) over ()::int as total from agg)
        select name, points, plays, ${HERO}, rank, total, name_key = ${me} as me
        from t where ${pick(lim(20), find, me)} order by rank limit ${LIST_MAX}`)
      return out(r.rows)
    }
    // Haftanın Şehri: o haftanın şehrinde yalnız o hafta koşulan, sunucuda doğrulanmış şehir koşuları (POST'ta türer)
    if (level === 'haftasehir') {
      const week = q.get('week') ?? tournamentWeek(istanbulDay(new Date()))
      const city = /^\d{4}-H\d{2}$/.test(week) ? cityOfIsoWeek(week) : null
      if (!city) return bad('Geçersiz hafta')
      const points = pointsSql(sql`${goldOf(city)}::numeric`)
      return out(await board(weekCityKey(week, city), sql`s.time_ms asc, s.deaths asc, s.created_at asc`, me, lim(20), scope, find, points))
    }
    // Ayın Gezgini: ayın `ayin:` satırları (oyuncu + şehir başına bir) sayılır; puan şehir puanlarının toplamı
    if (level === 'ayin') {
      const month = q.get('month') ?? istanbulDay(new Date()).slice(0, 7)
      if (!monthOk(month)) return bad('Geçersiz ay')
      const golds = sql.join(
        LEVELS.map((l) => sql`(${monthCityKey(month, l.id)}::text, ${l.medals[0]}::numeric)`),
        sql`, `,
      )
      const r = await db().execute(sql`
        with agg as (
          select p.name, p.name_key, count(*)::int as cities, sum(s.time_ms)::int as "timeMs", sum(s.plays)::int as plays,
                 sum(${pointsSql(sql`g.gold`)})::int as points,
                 p.id as pid
          from seksek_scores s join seksek_players p on p.id = s.player_id join (values ${golds}) as g(level, gold) on g.level = s.level
          where s.level in ${monthCityKeys(month)} and ${scope}
          group by p.id, p.name, p.name_key),
        t as (select *, row_number() over (order by cities desc, points desc, "timeMs" asc, name_key asc)::int as rank, count(*) over ()::int as total from agg)
        select name, cities, "timeMs", plays, points, ${HERO}, rank, total, name_key = ${me} as me
        from t where ${pick(lim(20), find, me)} order by rank limit ${LIST_MAX}`)
      return out(r.rows)
    }
    // Turnuva 2.0: üçünü bitirenler toplam net süreyle (eşitse az düşüş, sonra erken bitiren); `yolda=1` bitirmeyenler (kaç aşama)
    if (level === 'turnuva' && tournamentV2(q.get('week') ?? '')) {
      const week = q.get('week')!
      const keys = tournamentIds(week).map((id) => tournamentKey(week, id))
      const road = q.get('yolda') === '1'
      const r = await db().execute(sql`
        with agg as (
          select p.name, p.name_key, sum(s.time_ms)::int as "timeMs", sum(s.deaths)::int as deaths, count(*)::int as n,
                 sum(s.items & 3)::int as keeps, sum((s.items >> 2) & 1)::int as stamps, sum((s.items >> 3) & 1)::int as charms,
                 max(s.created_at) as last,
                 p.id as pid
          from seksek_scores s join seksek_players p on p.id = s.player_id
          where s.level in ${keys} and ${scope}
          group by p.id, p.name, p.name_key),
        t as (select *, row_number() over (order by ${road ? sql`n desc, "timeMs" asc` : sql`"timeMs" asc, deaths asc`}, last asc, name_key asc)::int as rank, count(*) over ()::int as total
              from agg where ${road ? sql`n < ${keys.length}` : sql`n = ${keys.length}`})
        select name, "timeMs", deaths, n, keeps, stamps, charms, ${HERO}, rank, total, name_key = ${me} as me
        from t where ${pick(lim(20), find, me)} order by rank limit ${LIST_MAX}`)
      // ham süre: net toplam + toplananların düşürdüğü süre
      return out(r.rows.map((x) => ({ ...x, rawMs: Number(x.timeMs) + (Number(x.keeps) * PICKUP_SECONDS.item + Number(x.stamps) * PICKUP_SECONDS.stamp + Number(x.charms) * PICKUP_SECONDS.charm) * 1000 })))
    }
    if (level === 'turnuva' || level === 'etkinlik') {
      const week = q.get('week') ?? tournamentWeek(istanbulDay(new Date()))
      if (!/^\d{4}-H\d{2}$/.test(week)) return bad('Geçersiz hafta')
      const ev = level === 'etkinlik' ? eventOfWeek(week) : null
      if (level === 'etkinlik' && !ev) return bad('Geçersiz hafta')
      const keys = ev ? ev.cities.map((c) => eventKey(week, c)) : tournamentIds(week).map((id) => tournamentKey(week, id))
      const r = await db().execute(sql`
        with agg as (
          select p.name, p.name_key, sum(s.time_ms)::int as "timeMs", sum(s.deaths)::int as deaths, count(*)::int as n,
                 p.id as pid
          from seksek_scores s join seksek_players p on p.id = s.player_id
          where s.level in ${keys} and ${scope}
          group by p.id, p.name, p.name_key),
        t as (select *, row_number() over (order by "timeMs" asc, deaths asc, name_key asc)::int as rank, count(*) over ()::int as total
              from agg where n = ${keys.length})
        select name, "timeMs", deaths, ${HERO}, rank, total, name_key = ${me} as me
        from t where ${pick(lim(20), find, me)} order by rank limit ${LIST_MAX}`)
      return out(r.rows)
    }
    // speedrun: %100 şehir koşusu (city=) ve tam turlar
    if (level === 'yuzde') {
      const city = q.get('city') ?? ''
      if (!LEVEL_IDS.has(city)) return bad('Geçersiz bölüm')
      return out(await board(fullScoreKey(city), sql`s.time_ms asc, s.deaths asc, s.created_at asc`, me, lim(10), scope, find))
    }
    if ((TOUR_KEYS as readonly string[]).includes(level)) return out(await board(level, sql`s.time_ms asc, s.deaths asc, s.created_at asc`, me, lim(20), scope, find))
    if (CHALLENGE_IDS.has(level)) return out(await board(challengeScoreKey(level), sql`s.time_ms asc, s.deaths asc, s.created_at asc`, me, lim(10), scope, find))
    if (!LEVEL_IDS.has(level)) return bad('Geçersiz bölüm')
    const points = pointsSql(sql`${goldOf(level)}::numeric`)
    const order =
      sort === 'points'
        ? sql`${points} desc, s.time_ms asc, s.created_at asc`
        : sort === 'deaths'
        ? sql`${MIN_DEATHS} asc, s.time_ms asc, s.created_at asc`
        : sort === 'items'
          ? sql`${MAX_ITEMS} desc, s.time_ms asc, s.created_at asc`
          : sql`s.time_ms asc, s.deaths asc, s.created_at asc`
    return out(await board(scoreKey(level), order, me, lim(10), scope, find, points))
  } catch {
    return bad('Skorlar şu an alınamıyor', 503)
  }
}

/** satır haftalık bir üçlünün (turnuva ya da etkinlik) parçasıysa o haftanın üç anahtarı */
function weekKeys(key: string): string[] | null {
  const [head, week] = key.split(':')
  if (head === 'turnuva') return tournamentIds(week).map((id) => tournamentKey(week, id))
  if (head === 'etkinlik') return eventOfWeek(week)?.cities.map((c) => eventKey(week, c)) ?? null
  return null
}

/** turnuvada ya da etkinlikte oyuncunun toplamı, sırası ve üçünü bitiren yolcu sayısı (lig için; üçü de bitmediyse null) */
async function weekRank(keys: string[], playerId: string) {
  const r = await db().execute(sql`
    with agg as (select player_id, sum(time_ms)::int as total, sum(deaths)::int as deaths, max(created_at) as last, count(*)::int as n from seksek_scores where level in ${keys} group by player_id),
    t as (select player_id, total, row_number() over (order by total asc, deaths asc, last asc)::int as rank, count(*) over ()::int as players from agg where n = ${keys.length})
    select total, rank, players from t where player_id = ${playerId}`)
  return (r.rows[0] as { total: number; rank: number; players: number } | undefined) ?? null
}

interface Run {
  key: string
  timeMs: number
  deaths: number
  items: number
  /** şehir koşusunun puanı (lib/points.ts; sunucu hesaplar), öteki tablolarda null */
  points: number | null
  /** net süreli tablolarda ham süre (hile önleme buna bakar; `timeMs` sıralanan net süredir) */
  rawMs?: number
}

/** net süreli satırda istemcinin bildirdiği toplananlar: şehirde olandan fazlası kabul edilmez */
function claimedPickups(b: Record<string, unknown>, city: string): Pickups | string {
  const items = Number(b.items)
  if (!Number.isInteger(items) || items < 0 || items > 3) return 'Geçersiz hatıra sayısı'
  const l = ALL_LEVELS.find((x) => x.id === city)
  if (!l) return 'Geçersiz bölüm'
  const has = pickupsOf(l)
  const p = { items, stamp: b.stamp === true, charm: b.charm === true }
  if (items > has.items || (p.stamp && !has.stamp) || (p.charm && !has.charm)) return 'Bu şehirde bu kadar toplanacak şey yok'
  return p
}

/** ham süre: tam sayı, 5 sn ile 3 saat arası */
const rawOk = (ms: number) => Number.isInteger(ms) && ms >= 5000 && ms <= 3 * 3_600_000

/** Koşu satırını doğrular; günlük tabloda süre yerine cezalı skor gelir */
function parseRun(b: Record<string, unknown>): Run | string {
  const level = typeof b.level === 'string' ? b.level : ''
  const timeMs = Number(b.timeMs)
  const deaths = Number(b.deaths)
  const items = Number(b.items)
  let key: string
  // Kum Saati: istemci kesit sayısını (`n`) ve toplam süreyi (`ms`) bildirir; ikisi haftanın sırasına, kesitlerin alt
  // sınırına ve kum saatinin bankasına göre doğrulanır (kumCheck), tabloya tek sayı olarak yazılır (kumEncode)
  if (level === 'kumsaati') {
    const week = typeof b.week === 'string' ? b.week : ''
    if (!weekOk(week)) return 'Bu haftanın kum saati kapandı'
    const n = Number(b.n)
    const ms = Number(b.ms)
    const why = kumCheck(week, n, ms, (c) => minScoreMs(`mucadele:${c.id}`))
    if (why) return why
    if (!Number.isInteger(deaths) || deaths < 0 || deaths > 9999) return 'Geçersiz düşüş sayısı'
    return { key: kumKey(week), timeMs: kumEncode(n, ms), deaths, items: 0, points: null }
  }
  if (level === 'gunluk') {
    const day = typeof b.day === 'string' ? b.day : ''
    if (!dayOk(day)) return 'Bu günün meydan okuması kapandı'
    key = dailyScoreKey(day)
    // net süre günü (17 Aralık 2026'dan): istemci ham süreyi (`rawMs`) ve toplananları bildirir, skoru sunucu hesaplar.
    // `rawMs` göndermeyen eski istemcinin skoru olduğu gibi (toplananlar düşülmeden) yazılır: kendi aleyhine, hile yolu değil
    if (dailyNet(day) && b.rawMs !== undefined) {
      const raw = Number(b.rawMs)
      if (!rawOk(raw)) return 'Geçersiz süre'
      if (!Number.isInteger(deaths) || deaths < 0 || deaths > 9999) return 'Geçersiz düşüş sayısı'
      const run = dailyRun(day, ALL_LEVELS)
      const p = claimedPickups(b, run.levelId)
      if (typeof p === 'string') return p
      return { key, timeMs: dailyScore(run.rule, raw, deaths, p.items, day, p), deaths, items: packPickups(p), points: null, rawMs: raw }
    }
  } else if (level === 'gunluk-y') {
    // Günlük Meydan Okuma'yı yarıda bırakan: çıkana dek oynadığı süre (1 sn - 3 saat) ve düşüş; puan, hatıra ve hile önleme alt sınırı yok
    const day = typeof b.day === 'string' ? b.day : ''
    if (!dayOk(day)) return 'Bu günün meydan okuması kapandı'
    if (!Number.isInteger(timeMs) || timeMs < 1000 || timeMs > 3 * 3_600_000) return 'Geçersiz süre'
    if (!Number.isInteger(deaths) || deaths < 0 || deaths > 9999) return 'Geçersiz düşüş sayısı'
    return { key: dailyQuitKey(day), timeMs, deaths, items: 0, points: null }
  } else if (level === 'gunluk-m' || level === 'gunluk-b') {
    const day = typeof b.day === 'string' ? b.day : ''
    if (!dayOk(day)) return 'Bu günün görevi kapandı'
    key = level === 'gunluk-m' ? dailyMiniKey(day) : dailyBossKey(day)
  } else if (plusOfHead(level)) {
    // Günün Çeşitleri (lib/dailyPlus.ts): 21 Aralık 2026'dan, serbest tekrar. Ayna, Boss Üçlüsü ve parkurlar düz süre; Çeşni ve Hasat ham süre +
    // toplananlar gelir, skoru sunucu hesaplar (Çeşni: günlük net skor × çarpan, Hasat: iki kat indirim)
    const mode = plusOfHead(level)!
    const day = typeof b.day === 'string' ? b.day : ''
    if (!dayOk(day) || !plusOpen(day)) return 'Bu günün çeşidi kapalı'
    key = plusKey(mode, day)
    if (mode === 'cesni' || mode === 'hasat') {
      const raw = Number(b.rawMs)
      if (!rawOk(raw)) return 'Geçersiz süre'
      if (!Number.isInteger(deaths) || deaths < 0 || deaths > 9999) return 'Geçersiz düşüş sayısı'
      const city = mode === 'cesni' ? dailyRun(day, ALL_LEVELS).levelId : harvestCity(day, ALL_LEVELS)
      const p = claimedPickups(b, city)
      if (typeof p === 'string') return p
      const score = mode === 'cesni' ? twistScore(dailyScore(dailyTwist(day, ALL_LEVELS), raw, deaths, p.items, day, p)) : harvestScore(raw, deaths, p)
      return { key, timeMs: score, deaths, items: packPickups(p), points: null, rawMs: raw }
    }
  } else if (level === 'kural') {
    const city = typeof b.city === 'string' ? b.city : ''
    const rule = typeof b.rule === 'string' ? b.rule : ''
    if (!ruleOk(city, rule)) return 'Geçersiz kural'
    key = ruleScoreKey(city, rule)
  } else if (level === 'bossrush') {
    const variant = typeof b.variant === 'string' ? b.variant : ''
    const n = Number(b.bosses)
    if (!(RUSH_VARIANTS as readonly string[]).includes(variant) || !Number.isInteger(n) || n < 1 || n > LEVELS.length) return 'Geçersiz Boss Rush'
    key = rushScoreKey(variant, n)
  } else if (level === 'turnuva' && tournamentV2(typeof b.week === 'string' ? b.week : '')) {
    // Turnuva 2.0: bu haftanın üç şehrinden biri; `timeMs` ham süre, satıra net süre yazılır (toplananlar düşer)
    const week = b.week as string
    const city = typeof b.city === 'string' ? b.city : ''
    if (!weekOk(week)) return 'Bu haftanın turnuvası kapandı'
    if (!tournamentIds(week).includes(city)) return 'Bu şehir bu haftanın turnuvasında yok'
    if (!rawOk(timeMs)) return 'Geçersiz süre'
    if (!Number.isInteger(deaths) || deaths < 0 || deaths > 9999) return 'Geçersiz düşüş sayısı'
    const p = claimedPickups(b, city)
    if (typeof p === 'string') return p
    return { key: tournamentKey(week, city), timeMs: netTime(timeMs, p), deaths, items: packPickups(p), points: null, rawMs: timeMs }
  } else if (level === 'turnuva') {
    const week = typeof b.week === 'string' ? b.week : ''
    const id = typeof b.challenge === 'string' ? b.challenge : ''
    if (!weekOk(week)) return 'Bu haftanın turnuvası kapandı'
    if (!tournamentIds(week).includes(id)) return 'Bu mücadele bu haftanın turnuvasında yok'
    key = tournamentKey(week, id)
  } else if (level === 'etkinlik') {
    // Haftanın Etkinliği: bu haftanın (pazartesi sabahı payıyla dünkü haftanın) kuralı ve üç şehri; skor süre + kuralın cezaları
    const week = typeof b.week === 'string' ? b.week : ''
    const city = typeof b.city === 'string' ? b.city : ''
    if (!weekOk(week)) return 'Bu haftanın etkinliği kapandı'
    if (!eventOfWeek(week)?.cities.includes(city)) return 'Bu şehir bu haftanın etkinliğinde yok'
    key = eventKey(week, city)
  } else if (level === 'yuzde') {
    const city = typeof b.city === 'string' ? b.city : ''
    if (!LEVEL_IDS.has(city)) return 'Geçersiz bölüm'
    key = fullScoreKey(city)
  } else if ((TOUR_KEYS as readonly string[]).includes(level)) key = level
  else if (LEVEL_IDS.has(level)) key = scoreKey(level)
  else if (CHALLENGE_IDS.has(level)) key = challengeScoreKey(level)
  else return 'Geçersiz bölüm'
  // tam tur otuz şehir sürer: üst sınır 12 saat
  const maxMs = (TOUR_KEYS as readonly string[]).includes(key) ? 12 * 3_600_000 : 3 * 3_600_000
  if (!Number.isInteger(timeMs) || timeMs < (key.startsWith('mucadele:') || key.startsWith('turnuva:') || key.startsWith('gunluk-m:') ? 3000 : 5000) || timeMs > maxMs) return 'Geçersiz süre'
  if (!Number.isInteger(deaths) || deaths < 0 || deaths > 9999) return 'Geçersiz düşüş sayısı'
  if (!Number.isInteger(items) || items < 0 || items > 3) return 'Geçersiz hatıra sayısı'
  const points = LEVEL_IDS.has(level) ? runPoints(goldOf(level), timeMs, deaths, items).total : null
  return { key, timeMs, deaths, items, points }
}

/** Biçimi doğru ama fiziğe sığmayan koşu (haritanın en kısa süresinden hızlı): 422 ile reddedilir (lib/antiCheat.ts) */
const tooFast = (r: Run) => (r.rawMs ?? r.timeMs) < minScoreMs(r.key)

/**
 * Oyuncunun o tablodaki satırı: en iyi süre (ve o koşunun düşüş, hatırası), bütün koşulardaki en az düşüş ve en çok
 * hatıra ayrı ayrı tutulur; her bitiriş oynama sayısını artırır. Tek sorguda, yarışsız (ON CONFLICT).
 */
async function upsert(playerId: string, name: string, r: Run, played: number) {
  await db().execute(sql`
    insert into seksek_scores as s (level, name, player_id, time_ms, deaths, items, min_deaths, max_items, max_points, plays)
    values (${r.key}, ${name}, ${playerId}, ${r.timeMs}, ${r.deaths}, ${r.items}, ${r.deaths}, ${r.items}, ${r.points}::int, 1)
    on conflict (level, player_id) do update set
      deaths = case when excluded.time_ms < s.time_ms then excluded.deaths else s.deaths end,
      items = case when excluded.time_ms < s.time_ms then excluded.items else s.items end,
      created_at = case when excluded.time_ms < s.time_ms then now() else s.created_at end,
      time_ms = least(s.time_ms, excluded.time_ms),
      min_deaths = least(${MIN_DEATHS}, excluded.deaths),
      max_items = greatest(${MAX_ITEMS}, excluded.items),
      max_points = greatest(s.max_points, excluded.max_points),
      plays = s.plays + ${played},
      name = excluded.name`)
}

/**
 * POST {level, playerId, token, timeMs, deaths, items, day?} → bir bitiriş yazılır; yanıt hangi rekorların
 *   tazelendiğini ve süre sıralamasını söyler.
 * POST {playerId, token, batch: [{level, timeMs, deaths, items}]} → cihazdaki rekorlar tabloya aktarılır (girişte bir
 *   kez; tabloda olmayan ya da daha iyi olanlar yazılır, oynama sayısı artmaz). Yanıttaki `written` işlenen şehirlerdir: istemci yalnız onları gönderildi sayar.
 * Haritanın fiziksel en kısa süresinden hızlı koşu 422 (lib/antiCheat.ts); oyuncu başına saatte 120, IP başına 600 istek; aşınca 429.
 */
export async function POST(req: NextRequest) {
  if (crossSite(req)) return crossSiteError()
  const { res, body } = await readJson(req, BODY_MAX.score)
  if (res) return res
  const b = body ?? {}
  const ip = ipKey(req)
  const ipWait = await hit(LIMITS.scoreIp, ip)
  if (ipWait) return tooMany(ipWait, 'Çok sık skor gönderildi, biraz sonra tekrar dene')
  try {
    // sınır oyuncu başına (aynı evdeki yolcular ortak IP'yi paylaşır, birinin koşuları ötekinin skorunu düşürmesin);
    // anahtar doğrulanmış kimlikten: istemcinin yazdığı playerId ile başkasının hakkı tüketilemez, kimlik değiştirerek
    // sınır da aşılamaz (oturumsuz istek IP'ye sayılır)
    const me = await verifyPlayer(b.playerId, b.token)
    const wait = await hit(LIMITS.score, me ? playerKey(me.id) : ip)
    if (wait) return tooMany(wait, 'Çok sık skor gönderildi, biraz sonra tekrar dene')
    if (Array.isArray(b.batch)) {
      const runs = b.batch.slice(0, ALL_LEVELS.length).map((x) => (x && typeof x === 'object' ? parseRun(x as Record<string, unknown>) : 'x'))
      // toplu aktarımda fiziğe sığmayan rekor sessizce atlanır: öteki şehirler yine yazılsın
      // toplu aktarım yalnız şehir rekorlarını taşır (beyaz liste: yeni bir tablo türü eklenince kendiliğinden dışarıda kalır)
      const ok = runs.filter((r): r is Run => typeof r !== 'string' && CITY_KEYS.has(r.key) && !tooFast(r))
      if (!me) return bad('Oturum doğrulanamadı, yeniden giriş yap', 401)
      for (const r of ok) await upsert(me.id, me.name, r, 0)
      return NextResponse.json({ ok: true, synced: ok.length, written: ok.map((r) => scoreCity(r.key)) })
    }
    const run = parseRun(b)
    if (typeof run === 'string') return bad(run)
    if (tooFast(run)) return bad('Bu süre haritanın en kısa yolundan bile hızlı', 422)
    if (!me) return bad('Oturum doğrulanamadı, yeniden giriş yap', 401)
    const d = db()
    const prev = (
      await d.execute(sql`select time_ms as "timeMs", coalesce(min_deaths, deaths) as "minDeaths", coalesce(max_items, items) as "maxItems", max_points as "maxPoints"
                          from seksek_scores where level = ${run.key} and player_id = ${me.id} limit 1`)
    ).rows[0] as { timeMs: number; minDeaths: number; maxItems: number; maxPoints: number | null } | undefined
    await upsert(me.id, me.name, run, 1)
    // şehir koşusu dönem tablolarına da yazılır: Ayın Gezgini (ay + şehir) ve o haftanın şehriyse Haftanın Şehri. Satırlar
    // yukarıda doğrulanmış aynı koşudur (istemci ayrı skor göndermez); yazılamazsa asıl skor yine kaydedilmiştir
    if (LEVEL_IDS.has(String(b.level))) {
      const today = istanbulDay(new Date())
      const city = String(b.level)
      const extra = [monthCityKey(today.slice(0, 7), city), ...(cityOfWeek(mondayOf(today)) === city ? [weekCityKey(tournamentWeek(today), city)] : [])]
      for (const key of extra) await upsert(me.id, me.name, { ...run, key }, 1).catch(() => {})
    }
    const better = {
      time: !prev || run.timeMs < prev.timeMs,
      deaths: !prev || run.deaths < prev.minDeaths,
      items: !prev || run.items > prev.maxItems,
      points: run.points !== null && (!prev || run.points > (prev.maxPoints ?? 0)),
    }
    const best = better.time ? run.timeMs : prev!.timeMs
    const rank = await d.execute(sql`select count(*)::int + 1 as rank, (select count(*)::int from seksek_scores where level = ${run.key}) as total
                                     from seksek_scores where level = ${run.key} and time_ms < ${best}`)
    const row = rank.rows[0] as { rank: number; total: number }
    return NextResponse.json({ ok: true, first: !prev, improved: better.time, better, bestMs: best, rank: row.rank, total: row.total, ...(weekKeys(run.key) ? { week: await weekRank(weekKeys(run.key)!, me.id) } : {}) })
  } catch {
    return bad('Skor kaydedilemedi', 503)
  }
}
