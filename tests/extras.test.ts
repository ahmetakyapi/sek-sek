import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS } from '../game/levels'
import { World } from '../game/sim'
import { SCARVES, markTournament, mergeTournament, tournamentFor, tournamentTotal, completes, dailyChallenge, dailyRun, ruleFits, ruleLimit, dailyScore, dayKey, duelFirst, duelResult, duelScoreWith, rushPlan, istanbulDay, liveStreak, markDaily, meets, mergeDaily, shiftDay, weekKey, weeklyChallenge, type DuelRounds, swapPhase, SWAP, RAGE_RULES, ruleLevel, SLIPPERY_OK, CRUMBLE_OK, MOON_OK, STORM_OK, HEAVY_OK, SHORT_DASH_OK, NO_MERCY_OK, GEZGIN_SIZES, gezginFor, gezginKey, gezginSeed, gezginTotal, dailyTaken, dailyTryKey, ruleText, dailyBoss, dailyMini, cleanTrio, markTrio, mergeTrio, settleTrio, trioCount, trioParts, RULES, POWER_RULES, FREE_RULES, POWER_RULES_FROM, DAILY_RULES, dailyRules, hash, WING_ALWAYS_OK, FAST_RUN_OK, GLIDE_OK } from '../lib/extras'
import { bossLevel } from '../game/levels'
import { SOLVER_TIME } from '../game/medals'
import { FRESH_RULES, FRESH_RULES_FROM, livesLeft, DAILY_HARD_FROM, LEAGUES, NET_DAILY_FROM, PICKUP_SECONDS, TOURNAMENT2_FROM, dailyAdjust, dailyNet, leagueOf, missingFor, netTime, packPickups, pickupBonusMs, tournamentCities, tournamentIds, tournamentV2, unpackPickups } from '../lib/extras'
import { mirrorLevel } from '../game/mirror'
import { liveTournamentRun, prevWeek, settleTournamentRun } from '../lib/extras'
import { DAILY_PLUS_FROM, GAUNTLET_SIZE, MIRROR_PROVEN, PLUS_HEAD, PLUS_MODES, TWIST_MULT, TWIST_RULES, dailyGauntlet, dailyTwist, harvestCity, harvestScore, mirrorDaily, plusKey, plusOfHead, plusOpen, twistScore } from '../lib/dailyPlus'
import { ACCESSORIES, HEROES, NO_KIT, closetPrice, earned, forHero, kitFor, poolOf, kitKey, walletOf } from '../game/accessories'
import { AXES, HAIR_COLORS, HAIR_STYLES, LOOK_AXES, OUTFIT_COLORS, SKIN_TONES, STANCES, hasLook, lookKey, normalizeLook, optionsFor } from '../game/looks'
import { drawHero, gaitInto, newPose, resolveSkin, LOOKS } from '../game/heroDraw'
import { idlePose } from '../game/stance'
import { CHALLENGES, challengeLevel } from '../game/challenges'
import { ACHIEVEMENTS, freshAchievements, isEarned } from '../lib/achievements'
import { defaultSave, mergeSaves, nextUnplayed, resumeFor, roamCity } from '../lib/storage'
import { ustaDone, ustaTask } from '../lib/ustalar'
import { FAMILY, MODES, NAME, TILES, TILE_ORDER, matchesQuery, neighbor, recommend, tileById, tileForDigit, tileMatches, tileOf, type ModeId } from '../lib/modeHints'

describe('günün şehri ve haftanın görevi', () => {
  it('aynı gün aynı görev, açılmamış şehir çıkmaz', () => {
    for (let i = 0; i < 400; i++) {
      const d = new Date(2026, 0, 1 + i)
      const unlocked = i % LEVELS.length
      const a = dailyChallenge(d, LEVELS, unlocked)
      expect(a).toEqual(dailyChallenge(new Date(d.getTime() + 3600_000), LEVELS, unlocked))
      expect(LEVELS.findIndex((l) => l.id === a.levelId)).toBeLessThanOrEqual(unlocked)
      const w = weeklyChallenge(d, LEVELS, unlocked)
      expect(LEVELS.findIndex((l) => l.id === w.levelId)).toBeLessThanOrEqual(unlocked)
      expect(w.kinds).toHaveLength(2)
    }
  })

  it('dash atmadan bitir yalnız Kolay şehirde, sıfır düşüş yalnız Zor olmayan şehirde istenir', () => {
    for (let i = 0; i < 800; i++) {
      const ch = dailyChallenge(new Date(2026, 0, 1 + i), LEVELS, LEVELS.length - 1)
      const l = LEVELS.find((x) => x.id === ch.levelId)!
      if (ch.kinds.includes('noDash')) expect(l.difficulty).toBe('Kolay')
      if (ch.kinds.includes('noFall')) expect(['Kolay', 'Orta']).toContain(l.difficulty)
    }
  })

  it('hafta pazartesi başlar, yıl sonunda bölünmez', () => {
    expect(weekKey(new Date(2026, 10, 9))).toBe(weekKey(new Date(2026, 10, 15)))
    expect(weekKey(new Date(2026, 10, 15))).not.toBe(weekKey(new Date(2026, 10, 16)))
    expect(weekKey(new Date(2026, 11, 31))).toBe(weekKey(new Date(2027, 0, 1)))
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('görev koşulları ve Rahat Mod', () => {
    const l = LEVELS[0]
    const run = { timeMs: l.medals[0] * 1000, deaths: 0, dashes: 0, items: [true, true, true], relaxed: false }
    for (const k of ['noFall', 'fewFalls', 'noDash', 'silver', 'gold', 'collector'] as const) expect(meets(k, l, run)).toBe(true)
    expect(meets('gold', l, { ...run, timeMs: run.timeMs + 1 })).toBe(false)
    expect(meets('collector', l, { ...run, items: [true, false, true] })).toBe(false)
    const ch = { key: 'x', levelId: l.id, kinds: ['noFall' as const] }
    expect(completes(ch, l, run)).toBe(true)
    expect(completes(ch, l, { ...run, relaxed: true })).toBe(false)
    expect(completes(ch, LEVELS[1], run)).toBe(false)
  })

  it('atkılar: ilki açık, sonuncusu bütün nazarları ister', () => {
    expect(SCARVES[0].need).toBe(0)
    expect(SCARVES[SCARVES.length - 1].need).toBe(LEVELS.length)
    expect(new Set(SCARVES.map((s) => s.id)).size).toBe(SCARVES.length)
  })
})

describe('boss koşusu', () => {
  it('her şehrin arena bölümü: başlangıç, bayrak, boss, kapı ve çıkış var; tabela yok', () => {
    for (const l of LEVELS) {
      const b = bossLevel(l)
      const w = new World(b)
      expect(w.boss, l.id).toBeTruthy()
      expect(w.checkpoints.length, l.id).toBe(1)
      expect(b.map.join('').includes('?'), l.id).toBe(false)
      expect(w.exit.x, l.id).toBeGreaterThan(w.boss!.x)
    }
  })
})

describe('oynanmamış şehre yönlendirme', () => {
  const done = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { timeMs: 1000, deaths: 0, items: [true, true, true] }]))
  const all = LEVELS.map((l) => l.id)
  it('sona varmış ama araya giren şehirleri oynamamış oyuncu ilk oynanmamışa gider', () => {
    const s = { ...defaultSave(), unlocked: LEVELS.length - 1, best: done(all.filter((id) => !['eskisehir', 'kayseri', 'hatay'].includes(id))) }
    expect(LEVELS[resumeFor(s)].id).toBe('eskisehir')
    // son şehirden sonra sıradaki de oynanmamış ilk şehir
    expect(LEVELS[nextUnplayed(s, LEVELS.length - 1)!].id).toBe('eskisehir')
  })
  it('Türkiye bitince defterde kaldığı şehir, her şey bitince güne göre rastgele şehir', () => {
    const s = { ...defaultSave(), unlocked: LEVELS.length - 1, best: done(all) }
    expect(nextUnplayed(s, LEVELS.length - 1)).toBeNull()
    // yurt dışında hiç oynamamış: ilk defterin ilk şehri
    expect(resumeFor(s)).toBe(LEVELS.length)
    // Avrupa'nın ilk iki şehri bitti: üçüncüsü
    const eu = WORLD_BOOKS[0].levels
    expect(ALL_LEVELS[resumeFor({ ...s, best: { ...s.best, ...done([eu[0].id, eu[1].id]) } })].id).toBe(eu[2].id)
    // her şey bitti: gün boyu aynı, geçerli bir şehir; günler arasında değişir
    const fin = { ...s, best: done(ALL_LEVELS.map((l) => l.id)) }
    const days = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']
    for (const d of days) {
      expect(resumeFor(fin, d)).toBe(roamCity(d))
      expect(ALL_LEVELS[resumeFor(fin, d)]).toBeDefined()
    }
    expect(new Set(days.map(roamCity)).size).toBeGreaterThan(1)
  })
  it('yolun ortasındaki oyuncu kaldığı şehirden devam eder', () => {
    const s = { ...defaultSave(), unlocked: 3, best: done(all.slice(0, 3)) }
    expect(resumeFor(s)).toBe(3)
  })
})

describe('Günlük Meydan Okuma', () => {
  it('herkes için aynı gün aynı şehir ve kural; art arda iki gün aynı şehir gelmez', () => {
    let prev = ''
    for (let i = 0; i < 120; i++) {
      const day = shiftDay('2026-11-01', i)
      const a = dailyRun(day, LEVELS)
      expect(dailyRun(day, LEVELS)).toEqual(a)
      expect(a.levelId).not.toBe(prev)
      prev = a.levelId
    }
  })
  it('skor süreye cezaları ekler', () => {
    expect(dailyScore('ceza', 60000, 2, 0, '2026-11-20')).toBe(60000 + 16000)
    expect(dailyScore('hatira', 60000, 1, 1, '2026-11-20')).toBe(60000 + 3000 + 40000)
    expect(dailyScore('hiz', 60000, 0, 3, '2026-11-20')).toBe(60000)
    // 24 Kasım'dan sonra eksik her hatıra her kuralda sayılır; Hatıra Avı kendi cezasıyla kalır
    expect(dailyScore('ceza', 60000, 2, 0, '2026-11-24')).toBe(60000 + 16000 + 15000)
    expect(dailyScore('hiz', 60000, 0, 3, '2026-11-25')).toBe(60000)
    expect(dailyScore('tekcan', 50000, 0, 1, '2026-11-25')).toBe(50000 + 10000)
    expect(dailyScore('hatira', 60000, 1, 1, '2026-11-25')).toBe(60000 + 3000 + 40000)
  })
  it('seri dün oynandıysa artar, gün atlanınca sıfırdan başlar', () => {
    let m = markDaily(null, '2026-11-10', 90000)
    m = markDaily(m, '2026-11-10', 80000)
    expect(m).toEqual({ day: '2026-11-10', bestMs: 80000, streak: 1 })
    m = markDaily(m, '2026-11-11', 99000)
    expect(m.streak).toBe(2)
    expect(liveStreak(m, '2026-11-12')).toBe(2)
    expect(liveStreak(m, '2026-11-13')).toBe(0)
    expect(markDaily(m, '2026-11-13', 1).streak).toBe(1)
    expect(mergeDaily(m, { day: '2026-11-11', bestMs: 50000, streak: 1 })).toEqual({ day: '2026-11-11', bestMs: 50000, streak: 2 })
    // buluttan çekmeden oynanan gün seriyi sıfırlamaz
    expect(mergeDaily({ day: '2026-11-12', bestMs: 1, streak: 1 }, { day: '2026-11-11', bestMs: 2, streak: 6 })?.streak).toBe(7)
  })
  it('hak geri verilen günde eski deneme sayılmaz, yeni deneme sayılır; bulut birleşmesinde yeni deneme kazanır', () => {
    expect(dailyTryKey('2026-11-25')).toBe('2026-11-25')
    expect(dailyTaken('2026-11-25', '2026-11-25', undefined)).toBe(true)
    expect(dailyTaken('2026-11-25', undefined, '2026-11-25')).toBe(true)
    // 24 Kasım: hak geri verildi
    expect(dailyTaken('2026-11-24', '2026-11-24', '2026-11-24')).toBe(false)
    expect(dailyTaken('2026-11-24', dailyTryKey('2026-11-24'), undefined)).toBe(true)
    const a = { ...defaultSave(), dailyTry: '2026-11-24' }
    const b = { ...defaultSave(), dailyTry: dailyTryKey('2026-11-24') }
    expect(mergeSaves(a, b).dailyTry).toBe(dailyTryKey('2026-11-24'))
    expect(mergeSaves(b, a).dailyTry).toBe(dailyTryKey('2026-11-24'))
  })
  it('Tek Can günlükte başa dönüşü ve sürenin sürdüğünü söyler', () => {
    expect(ruleText('tekcan', true)).toMatch(/şehrin başına/)
    expect(ruleText('tekcan', true)).not.toBe(ruleText('tekcan', false))
    expect(ruleText('ceza', true)).toBe(ruleText('ceza', false))
  })
  it('İstanbul saatiyle gün döner', () => {
    expect(istanbulDay(new Date('2026-11-14T21:30:00Z'))).toBe('2026-11-15')
  })
})

describe('Düello', () => {
  const r = (score: number) => ({ timeMs: score, deaths: 0, score })
  it('tek turda düşük skor kazanır', () => {
    expect(duelResult([[r(5), r(6)]], 1)).toEqual({ over: true, winner: 0 })
    expect(duelResult([[r(5), null]], 1).over).toBe(false)
  })
  it('üç turluda iki tur alan kazanır, beraberlik fazladan tur açar', () => {
    expect(duelResult([[r(9), r(6)], [r(5), r(6)]], 3).over).toBe(false)
    expect(duelResult([[r(9), r(6)], [r(5), r(6)], [r(9), r(8)]], 3)).toEqual({ over: true, winner: 1 })
    const ties: DuelRounds = [[r(5), r(5)], [r(5), r(5)], [r(5), r(5)], [r(5), r(5)], [r(4), r(5)]]
    expect(duelResult(ties, 3)).toEqual({ over: true, winner: 0 })
    expect(duelResult(ties.slice(0, 4).concat([[r(5), r(5)]]), 3)).toEqual({ over: true, winner: -1 })
    // beş turda üç alan kazanır
    expect(duelResult([[r(5), r(6)], [r(5), r(6)]], 5).over).toBe(false)
    expect(duelResult([[r(5), r(6)], [r(5), r(6)], [r(5), r(6)]], 5)).toEqual({ over: true, winner: 0 })
    expect(duelFirst(0)).toBe(0)
    expect(duelFirst(1)).toBe(1)
  })
})

describe('kurallar', () => {
  it('Dash’siz yalnız kanıtlı şehirlerde çıkar; günün kuralı şehre uyar', () => {
    for (let i = 0; i < 200; i++) {
      const r = dailyRun(shiftDay('2026-11-01', i), LEVELS)
      expect(ruleFits(r.rule, LEVELS.find((l) => l.id === r.levelId)!)).toBe(true)
    }
    expect(ruleFits('dashsiz', LEVELS.find((l) => l.id === 'istanbul')!)).toBe(false)
    expect(ruleFits('dashsiz', LEVELS.find((l) => l.id === 'edirne')!)).toBe(true)
  })
  it('güç kuralları: geçmiş günlerin kuralı değişmez, kapıdan sonra günlüğe katılır', () => {
    // kapıdan önceki her gün eski havuzdan (RULES) eski formülle seçer: skor anahtarı gunluk:<gün> aynı kuralı gösterir
    for (let d = '2026-11-01'; d < POWER_RULES_FROM; d = shiftDay(d, 1)) {
      const r = dailyRun(d, LEVELS)
      const lv = LEVELS.find((l) => l.id === r.levelId)!
      const old = RULES.filter((x) => ruleFits(x, lv))
      expect(r.rule).toBe(old[(hash(`kural:${d}`) >>> 4) % old.length])
      expect(dailyRules(d)).toBe(RULES)
    }
    // kapıdan sonraki iki ayda üç güç kuralı da en az bir kez günün kuralı olur
    const seen = new Set<string>()
    for (let i = 0; i < 60; i++) seen.add(dailyRun(shiftDay(POWER_RULES_FROM, i), LEVELS).rule)
    for (const r of POWER_RULES) expect(seen.has(r)).toBe(true)
    // Kurallı Koşu listesi: eski kurallar önce, güç kuralları sonda; hepsinin düşüş cezası var (3 sn, Hızlı Dünya gibi)
    expect(FREE_RULES.slice(0, RULES.length)).toEqual(RULES)
    for (const r of POWER_RULES) {
      expect(DAILY_RULES[r].perDeath).toBe(3)
      expect(DAILY_RULES[r].speed).toBe(1)
      expect(RAGE_RULES).not.toContain(r)
    }
  })
  it('saat ve can kuralları: 25 Aralık’tan önceki günler kaymaz, sonra Tek Can günlükten çıkar, yeniler her şehre uyar', () => {
    const old = [...RULES, ...POWER_RULES]
    for (let d = POWER_RULES_FROM; d < FRESH_RULES_FROM; d = shiftDay(d, 1)) expect(dailyRules(d)).toEqual(old)
    const pool = dailyRules(FRESH_RULES_FROM)
    expect(pool).toContain('bayraksiz')
    expect(pool).not.toContain('tekcan')
    for (const r of FRESH_RULES) for (const l of ALL_LEVELS) expect(ruleFits(r, l)).toBe(true)
    const seen = new Set<string>()
    for (let i = 0; i < 120; i++) seen.add(dailyRun(shiftDay(FRESH_RULES_FROM, i), ALL_LEVELS).rule)
    for (const r of FRESH_RULES) expect(seen.has(r)).toBe(true)
  })
  it('artan ceza, gizli av ve üç can', () => {
    const both = { stamp: true, charm: true }
    // 2 + 4 + 6; beşinciden sonra her düşüş 10 sn
    expect(dailyScore('artan', 60000, 3, 3, '')).toBe(60000 + 12000)
    expect(dailyScore('artan', 60000, 7, 3, '')).toBe(60000 + 30000 + 20000)
    expect(dailyScore('gizliav', 60000, 0, 3, '', both)).toBe(60000)
    expect(dailyScore('gizliav', 60000, 1, 3, '', { stamp: true })).toBe(60000 + 3000 + 25000)
    // net süre gününde ceza ve toplanan indirimi birlikte işler
    expect(dailyAdjust('gizliav', 0, 3, FRESH_RULES_FROM, both)).toBe(-35000)
    expect(dailyAdjust('gizliav', 0, 3, FRESH_RULES_FROM)).toBe(50000 - 15000)
    expect([0, 1, 2, 3, 4].map((d) => livesLeft('uccan', d))).toEqual([3, 2, 1, 3, 2])
    expect(livesLeft('bayraksiz', 2)).toBeNull()
  })
  it('güç kuralları bölüme yazılır ve yalnız kanıtlı şehirlerde açılır', () => {
    const lv = LEVELS[0]
    expect(ruleLevel('kanatli', lv).wingAlways).toBe(true)
    expect(ruleLevel('hizlikosu', lv).fastRun).toBe(true)
    expect(ruleLevel('suzulus', lv).glide).toBe(true)
    expect(ruleLevel('kanatli', lv).map).toBe(lv.map)
    for (const l of LEVELS) {
      expect(ruleFits('kanatli', l)).toBe(WING_ALWAYS_OK.includes(l.id))
      expect(ruleFits('hizlikosu', l)).toBe(FAST_RUN_OK.includes(l.id))
      expect(ruleFits('suzulus', l)).toBe(GLIDE_OK.includes(l.id))
    }
    for (const id of [...WING_ALWAYS_OK, ...FAST_RUN_OK, ...GLIDE_OK]) expect(LEVELS.some((l) => l.id === id)).toBe(true)
  })
  it('Zamana Karşı sınırı bronz süredir; Tek Can ve Bayraksız skora ceza eklemez', () => {
    const l = LEVELS[0]
    expect(ruleLimit('zaman', l)).toBe(l.medals[2])
    expect(ruleLimit('ceza', l)).toBeNull()
    expect(dailyScore('tekcan', 50000, 0, 0, '2026-11-20')).toBe(50000)
    expect(dailyScore('bayraksiz', 50000, 4, 1, '2026-11-20')).toBe(50000)
  })
})

describe('başarımlar', () => {
  it('kimlikler tekil, yeni oyuncu hiçbirini kazanmamış', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length)
    expect(ACHIEVEMENTS.filter((a) => isEarned(a, defaultSave()))).toEqual([])
  })
  it('kayıttan hesaplanır; bildirilmiş olan bir daha çıkmaz', () => {
    const best = Object.fromEntries(LEVELS.map((l) => [l.id, { timeMs: l.medals[0] * 1000, deaths: 0, items: [true, true, true] }]))
    const all = Object.fromEntries(LEVELS.map((l) => [l.id, true]))
    const s = { ...defaultSave(), unlocked: LEVELS.length - 1, best, stamps: all, charms: all, bosses: all, feats: { cleanBoss: true } }
    const ids = freshAchievements(s).map((a) => a.id)
    for (const id of ['firstCity', 'allCities', 'keepsAll', 'stampsAll', 'charmsAll', 'bossesAll', 'goldAll', 'goldHard', 'cleanBoss']) expect(ids).toContain(id)
    expect(ids).not.toContain('flawlessHard')
    expect(freshAchievements({ ...s, ach: Object.fromEntries(ids.map((i) => [i, true])) })).toEqual([])
  })
})

describe('mücadele haritaları', () => {
  it('her kesit bir başlangıç ve bir çıkış taşır, toplanan ve bayrak taşımaz, şehrin rüzgârı kalır', () => {
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(CHALLENGES.length)
    for (const c of CHALLENGES) {
      const l = challengeLevel(c)
      const src = LEVELS.find((x) => x.id === c.level)!
      expect(['Zor', 'Çok Zor']).toContain(src.difficulty)
      const text = l.map.join('\n')
      expect(text.match(/P/g)?.length, c.id).toBe(1)
      expect(text.match(/E/g)?.length, c.id).toBe(1)
      expect(text, c.id).not.toMatch(/[FC$!n?@&QGK]/)
      expect(l.map).toHaveLength(src.map.length)
      expect(l.wind).toBe(src.wind)
      const w = new World(l)
      expect(w.exit.x, c.id).toBeGreaterThan(w.start.x)
      expect(l.medals[0]).toBeLessThan(l.medals[1])
    }
  })
  it('bitirilen mücadeleler başarım sayılır', () => {
    const one = Object.fromEntries(CHALLENGES.slice(0, 3).map((c) => [c.id, 20000]))
    expect(freshAchievements({ ...defaultSave(), challenges: one }).map((a) => a.id)).toContain('challenge3')
    const all = Object.fromEntries(CHALLENGES.map((c) => [c.id, 20000]))
    expect(freshAchievements({ ...defaultSave(), challenges: all }).map((a) => a.id)).toContain('challengeAll')
  })
})

describe('haftalık turnuva', () => {
  it('her hafta üç farklı şehirden üç mücadele, aynı hafta hep aynı', () => {
    for (const w of ['2026-H46', '2026-H47', '2027-H01']) {
      const ids = tournamentFor(w)
      expect(ids).toEqual(tournamentFor(w))
      expect(new Set(ids.map((id) => CHALLENGES.find((c) => c.id === id)!.level)).size).toBe(3)
    }
    expect(tournamentFor('2026-H46')).not.toEqual(tournamentFor('2026-H47'))
  })
  it('kayıt: hafta dönünce sıfırlanır, aynı haftada en iyisi kalır, iki cihaz birleşir', () => {
    const [a, b, c] = tournamentFor('2026-H46')
    let m = markTournament(null, '2026-H46', a, 9000).mark
    expect(markTournament(m, '2026-H46', a, 9500).best).toBe(false)
    m = markTournament(m, '2026-H46', b, 8000).mark
    expect(tournamentTotal(m, '2026-H46')).toBeNull()
    m = markTournament(m, '2026-H46', c, 7000).mark
    expect(tournamentTotal(m, '2026-H46')).toBe(24000)
    expect(markTournament(m, '2026-H47', a, 9000).mark.best).toEqual({ [a]: 9000 })
    expect(mergeTournament({ week: '2026-H46', best: { [a]: 5000 } }, m)?.best[a]).toBe(5000)
    expect(mergeTournament({ week: '2026-H47', best: {} }, m)?.week).toBe('2026-H47')
  })
})

describe('net süre (toplananlar süreyi düşürür)', () => {
  it('hatıra 5, pul 10, nazar 10 sn; sıfırın altına inmez; tek sabitten', () => {
    expect(PICKUP_SECONDS).toEqual({ item: 5, stamp: 10, charm: 10 })
    expect(pickupBonusMs({ items: 3, stamp: true, charm: true })).toBe(35000)
    expect(netTime(100000, { items: 2, stamp: false, charm: true })).toBe(80000)
    expect(netTime(100000, { items: 9, stamp: false, charm: false })).toBe(85000)
    expect(netTime(4000, { items: 3, stamp: true, charm: true })).toBe(0)
    expect(netTime(100000, { items: 0, stamp: false, charm: false })).toBe(100000)
  })
  it('toplananlar tek sayıya paketlenir, eski 0-3 hatıra satırları aynı okunur', () => {
    for (const items of [0, 1, 2, 3]) for (const stamp of [false, true]) for (const charm of [false, true]) {
      const v = packPickups({ items, stamp, charm })
      expect(v).toBeLessThanOrEqual(15)
      expect(unpackPickups(v)).toEqual({ items, stamp, charm })
    }
    expect(unpackPickups(2)).toEqual({ items: 2, stamp: false, charm: false })
  })
  it('Günlük: 17 Aralıktan önceki günler eski formülle aynı, sonrasında hatıra toplayan öne geçer', () => {
    expect(NET_DAILY_FROM).toBe('2026-12-17')
    expect(dailyNet('2026-12-16')).toBe(false)
    expect(dailyNet('2026-12-17')).toBe(true)
    // eski gün: eksik hatıra cezası, toplanana indirim yok
    expect(dailyScore('hiz', 60000, 0, 1, '2026-12-16')).toBe(60000 + 2 * missingFor('hiz', '2026-12-16') * 1000)
    expect(dailyScore('hiz', 60000, 0, 3, '2026-12-16', { stamp: true, charm: true })).toBe(60000)
    // net gün: eksik cezası yok, her toplanan düşer
    expect(missingFor('hiz', '2026-12-17')).toBe(0)
    expect(dailyScore('hiz', 60000, 0, 0, '2026-12-17')).toBe(60000)
    expect(dailyScore('hiz', 60000, 0, 3, '2026-12-17', { stamp: true, charm: true })).toBe(25000)
    expect(dailyAdjust('hiz', 0, 2, '2026-12-17')).toBe(-10000)
    expect(dailyScore('ceza', 60000, 2, 3, '2026-12-17')).toBe(60000 + dailyAdjust('ceza', 2, 0, '2026-12-17') - 15000)
  })
})

describe('Turnuva 2.0', () => {
  const mondays = Array.from({ length: 30 }, (_, i) => shiftDay(TOURNAMENT2_FROM, i * 7))
  it('21 Aralık haftasından önce eski düzen aynen kalır', () => {
    expect(tournamentV2('2026-H51')).toBe(false)
    expect(tournamentV2('2026-H52')).toBe(true)
    for (const w of ['2026-H46', '2026-H50', '2026-H51']) expect(tournamentIds(w)).toEqual(tournamentFor(w))
  })
  it('üç farklı Çok Zor şehir, kısadan uzuna, art arda iki hafta ortak şehir yok, hep aynı sonuç', () => {
    let prev: string[] = []
    for (const m of mondays) {
      const ids = tournamentCities(m)
      expect(new Set(ids).size).toBe(3)
      const lv = ids.map((id) => ALL_LEVELS.find((l) => l.id === id)!)
      expect(lv.every(Boolean)).toBe(true)
      expect(lv.map((l) => l.difficulty)).toEqual(['Çok Zor', 'Çok Zor', 'Çok Zor'])
      expect(lv.map((l) => SOLVER_TIME[l.id] ?? 0)).toEqual([...lv.map((l) => SOLVER_TIME[l.id] ?? 0)].sort((a, b) => a - b))
      expect(ids.some((id) => prev.includes(id))).toBe(false)
      expect(tournamentIds(weekKey(new Date(`${m}T12:00:00`)))).toEqual(ids)
      prev = ids
    }
    expect(new Set(mondays.map((m) => tournamentCities(m)[2])).size).toBeGreaterThan(5)
  })
  it('günlük meydan okuma 19 Aralık günü ve sonrası hep Çok Zor şehirdir, öncesi aynen kalır', () => {
    for (let i = 0; i < 120; i++) {
      const d = shiftDay(DAILY_HARD_FROM, i)
      const r = dailyRun(d, ALL_LEVELS)
      expect(ALL_LEVELS.find((l) => l.id === r.levelId)!.difficulty, d).toBe('Çok Zor')
      expect(dailyRun(shiftDay(d, 1), ALL_LEVELS).levelId, d).not.toBe(r.levelId)
    }
    // geçmiş günün şehri kaymaz
    expect(dailyRun('2026-12-10', ALL_LEVELS).levelId).toBe(dailyRun('2026-12-10', LEVELS).levelId)
  })
  it('lig eşikleri: Elmas %5, Altın %20, Gümüş %50, gerisi Bronz; lider hep Elmas', () => {
    expect(LEAGUES.map((l) => l.id)).toEqual(['elmas', 'altin', 'gumus', 'bronz'])
    expect([1, 5, 6, 20, 21, 50, 51, 100].map((r) => leagueOf(r, 100))).toEqual(['elmas', 'elmas', 'altin', 'altin', 'gumus', 'gumus', 'bronz', 'bronz'])
    expect(leagueOf(1, 1)).toBe('elmas')
    expect(leagueOf(2, 3)).toBe('gumus')
    expect(leagueOf(0, 10)).toBeNull()
    expect(leagueOf(11, 10)).toBeNull()
  })
  it('kayıt: en iyi net süre dökümüyle saklanır, toplam üç şehirden, iki cihaz birleşir', () => {
    const w = '2026-H52'
    const [a, b, c] = tournamentIds(w)
    const run = (raw: number, items: number) => ({ raw, deaths: 0, items, stamp: false, charm: false })
    let m = markTournament(null, w, a, 50000, run(60000, 2)).mark
    expect(m.detail?.[a]?.raw).toBe(60000)
    expect(markTournament(m, w, a, 55000, run(55000, 0)).best).toBe(false)
    m = markTournament(m, w, b, 40000, run(40000, 0)).mark
    expect(tournamentTotal(m, w)).toBeNull()
    m = markTournament(m, w, c, 30000, run(45000, 3)).mark
    expect(tournamentTotal(m, w)).toBe(120000)
    const other = markTournament(null, w, a, 45000, run(50000, 1)).mark
    const merged = mergeTournament(m, other)!
    expect(merged.best[a]).toBe(45000)
    expect(merged.detail?.[a]?.raw).toBe(50000)
    expect(merged.detail?.[c]?.items).toBe(3)
  })
})

describe('Ayna Yolu', () => {
  it('harita sağdan sola döner, oklar ters bakar, rüzgâr ters eser; toplanan ve konuşan çıkar', () => {
    for (const l of LEVELS) {
      const m = mirrorLevel(l)
      const w = Math.max(...l.map.map((r) => r.length))
      expect(m.map.every((r) => r.length === w), l.id).toBe(true)
      expect(m.map.join(''), l.id).not.toMatch(/[C$!n?]/)
      const count = (map: string[], c: string) => map.join('').split(c).length - 1
      expect(count(m.map, '<')).toBe(count(l.map, '>'))
      expect(count(m.map, 'P')).toBe(1)
      expect(m.wind ?? 0).toBe(l.wind ? -l.wind : 0)
      const a = new World(l)
      const b = new World(m)
      // başlangıç tam ayna yerinde
      expect(b.start.x).toBeCloseTo(a.cols * 16 - a.start.x - 12)
    }
  })
})

describe('Mağaza', () => {
  it('cüzdan kazanılan parçadan o karakterin aldıklarının fiyatı düşülerek hesaplanır, eksiye inmez', () => {
    expect(walletOf(40, {}, 'uktun')).toBe(40)
    // yolcuya özgü alım yalnız o yolcunun cüzdanını azaltır
    const price = (id: string) => ACCESSORIES.find((a) => a.id === id)!.price
    expect(walletOf(40, { 'uktun:papatya': true, 'uktun:gozluk': true }, 'uktun')).toBe(40 - price('papatya') - price('gozluk'))
    expect(walletOf(40, { 'uktun:papatya': true, 'uktun:gozluk': true }, 'memo')).toBe(40)
    // karakter ayrımından önce alınan (düz kimlik) iki yolcuya da açıktır ve ikisinin cüzdanından düşer
    expect(walletOf(40, { gozluk: true }, 'uktun')).toBe(40 - price('gozluk'))
    expect(walletOf(40, { gozluk: true }, 'memo')).toBe(40 - price('gozluk'))
    // başka yolcunun parçası dolapta yoktur: fiyatı düşülmez
    expect(walletOf(40, { papatya: true }, 'memo')).toBe(40)
    expect(walletOf(10, { 'memo:fes': true }, 'memo')).toBe(0)
    expect(new Set(ACCESSORIES.map((a) => a.id)).size).toBe(ACCESSORIES.length)
  })
  it('parça: hatıra, pul, nazar 1 · boss 2 · Usta Mührü 3; oyunun tamamı her karakterin dolabını alır', () => {
    expect(earned(10, 2, 1)).toBe(17)
    const all = earned(LEVELS.length * 5, LEVELS.length, LEVELS.length)
    for (const h of HEROES) {
      // dolabın tamamı: aksesuarlar ve ücretli görünüm seçenekleri (saç, renk, desen, ifade, duruş, koşu tarzı)
      const prices = closetPrice(h)
      expect(all).toBeGreaterThanOrEqual(prices)
      // hepsi alınca yolun parçasının büyük kısmı harcanmış olur (seçim anlamlı kalsın). Şehir eklendikçe yol büyür ve fiyat sabit kalır
      // (alınmış parçanın fiyatını artırmak cüzdanı eksiye düşürürdü); görev, sezon ve takvim ödülleri de parça getirir: oran 0,7 (4 Aralık 2026, 61 şehir)
      expect(prices).toBeGreaterThan(all * 0.7)
    }
  })
  it('görünüm seçenekleri: her yolcu için saç stili ≥ 5, saç rengi ≥ 8, ten 6, kıyafet rengi ≥ 8, desen ≥ 4, göz rengi ≥ 4, ifade ≥ 4, duruş ve koşu tarzı; temel renkler ücretsiz', () => {
    for (const h of HEROES) {
      const n = (a: 'hs' | 'hc' | 'sk' | 'oc' | 'op' | 'ey' | 'ex' | 'st' | 'rs') => optionsFor(h, a).length
      expect(n('hs')).toBeGreaterThanOrEqual(5)
      expect(n('hc')).toBeGreaterThanOrEqual(8)
      expect(Object.keys(SKIN_TONES)).toHaveLength(6)
      expect(n('oc')).toBeGreaterThanOrEqual(8)
      expect(n('op')).toBeGreaterThanOrEqual(4)
      expect(n('ey')).toBeGreaterThanOrEqual(4)
      expect(n('ex')).toBeGreaterThanOrEqual(4)
      expect(n('st')).toBeGreaterThanOrEqual(4)
      expect(n('rs')).toBeGreaterThanOrEqual(4)
      // her eksenin kendi değeri ücretsiz; her eksende en az bir ücretsiz seçenek daha ya da ücretsiz taban
      for (const ax of LOOK_AXES) expect(optionsFor(h, ax.id).find((o) => o.id === ax.base)!.price).toBe(0)
      // temel kıyafet renkleri ücretsiz; 5 Aralık 2026'da gelen altı renk birer parça
      for (const o of optionsFor(h, 'oc')) expect(o.price).toBe(o.since ? 1 : 0)
      for (const o of optionsFor(h, 'sk')) expect(o.price).toBe(0)
    }
    // tanımlı her saç stili ve renk kimliği bir seçenektir, her seçeneğin verisi (stil, renk, ton, desen, duruş) vardır
    for (const o of optionsFor('uktun', 'hs')) expect(HAIR_STYLES[o.id]).toBeDefined()
    for (const o of optionsFor('memo', 'hc').filter((x) => x.id !== 'ozgun')) expect(HAIR_COLORS[o.id]).toBeDefined()
    for (const o of optionsFor('memo', 'oc').filter((x) => x.id !== 'ozgun')) expect(OUTFIT_COLORS[o.id]).toBeDefined()
    for (const o of optionsFor('memo', 'st')) expect(STANCES[o.id]).toBeDefined()
    expect(AXES).toHaveLength(LOOK_AXES.length)
  })
  it('görünüm: bilinmeyen ya da yolcuya uymayan seçim düşer; sahiplik yolcuya özgüdür; boş görünüm varsayılandır', () => {
    expect(normalizeLook('uktun', undefined)).toBeUndefined()
    expect(normalizeLook('uktun', { hs: 'yok-boyle', hc: 'pembe', x: 'y' })).toEqual({ hc: 'pembe' })
    // Uktun'a özgü örgü Memo'da yok; Memo'ya özgü omuz saçı Uktun'da yok (onun kendi saçı); kazıma 5 Aralık'tan beri ikisinde
    expect(normalizeLook('memo', { hs: 'orgu' })).toBeUndefined()
    expect(normalizeLook('uktun', { hs: 'uzun' })).toBeUndefined()
    expect(normalizeLook('uktun', { hs: 'kazima' })).toEqual({ hs: 'kazima' })
    // aynı içerik aynı nesne (çizim önbelleği)
    expect(normalizeLook('uktun', { hs: 'at', hc: 'sari' })).toBe(normalizeLook('uktun', { hc: 'sari', hs: 'at' }))
    // boş seçim ile yolcunun kendi değeri aynı sayılır: kombin anahtarı değişmez
    expect(kitKey({ ...NO_KIT, look: normalizeLook('uktun', { hs: 'ozgun', st: 'rahat' }) })).toBe(kitKey(NO_KIT))
    expect(kitKey({ ...NO_KIT, look: normalizeLook('uktun', { hs: 'at' }) })).not.toBe(kitKey(NO_KIT))
    // varsayılan görünüm bozulmaz: seçimsiz çizim kılığın kendisi
    expect(resolveSkin('uktun')).toBe(LOOKS.uktun)
    expect(resolveSkin('memo', normalizeLook('memo', { hs: 'ozgun' }))).toMatchObject({ hair: LOOKS.memo.hair, coat: LOOKS.memo.coat, skin: LOOKS.memo.skin, front: 'quiff', back: 'none' })
    expect(resolveSkin('uktun', normalizeLook('uktun', { hs: 'ozgun' }))).toMatchObject({ front: 'fringe', back: 'long' })
    // sahiplik
    const o = optionsFor('uktun', 'hs').find((x) => x.id === 'topuz')!
    expect(hasLook({}, 'uktun', 'hs', o)).toBe(false)
    expect(hasLook({ [lookKey('uktun', 'hs', 'topuz')]: true }, 'uktun', 'hs', o)).toBe(true)
    expect(hasLook({ [lookKey('uktun', 'hs', 'topuz')]: true }, 'memo', 'hs', o)).toBe(false)
    // alınan ücretli seçenek yalnız o yolcunun cüzdanından düşer
    expect(walletOf(40, { [lookKey('uktun', 'hs', 'topuz')]: true }, 'uktun')).toBe(40 - o.price)
    expect(walletOf(40, { [lookKey('uktun', 'hs', 'topuz')]: true }, 'memo')).toBe(40)
  })
  it('kombin görünümü taşır: kitFor görünümü doğrular, çizim her kombinle hatasız çalışır ve poz tamponları sabit kalır', () => {
    const k = kitFor('memo', { head: 'melon', face: 'vizor', back: 'jet' }, undefined, { hs: 'topuz', hc: 'mavi', sk: 'esmer', oc: 'mor', op: 'yildiz', ey: 'altin', ex: 'kurnaz', st: 'bagli', rs: 'sportif' })
    expect(k.look).toMatchObject({ hs: 'topuz', st: 'bagli', rs: 'sportif' })
    expect(kitFor('uktun', undefined, undefined, { hs: 'uzun' }).look).toBeUndefined()
    // kaydın boş görünümü: kit yalnız slotlardan ibaret
    expect(kitFor('uktun', { head: 'fes' }).look).toBeUndefined()
    // pozlar: tamponlar yeniden kullanılır, değerler sonlu
    const out = newPose()
    const legs = out.legs
    for (const rs of ['normal', 'sportif', 'tirisa', 'omuz', undefined]) {
      for (let i = 0; i < 16; i++) {
        gaitInto(out, i / 16, 1, rs)
        for (const v of [...out.legs.flat(), ...out.arms.flat()]) expect(Number.isFinite(v)).toBe(true)
      }
    }
    for (const st of Object.keys(STANCES)) for (const it of [0, 1, 3.5, 5, 7, 10, 13.2, 15, 20, 33]) {
      idlePose(out, st, it, it * 0.37)
      for (const v of [...out.legs.flat(), ...out.arms.flat(), out.head ?? 0, out.gaze ?? 0]) expect(Number.isFinite(v)).toBe(true)
    }
    expect(out.legs).toBe(legs)
    // gait(1) = gait(0) her koşu tarzında (döngü kapanır)
    for (const rs of ['normal', 'sportif', 'tirisa', 'omuz']) expect(gaitInto(newPose(), 1, 1, rs).legs[0][0]).toBeCloseTo(gaitInto(newPose(), 0, 1, rs).legs[0][0], 6)
    // tuvalsiz ortam için: yalnız çizici tanımlı
    expect(typeof drawHero).toBe('function')
  })
  it('her karakterin her yuvada en az üç özel parçası var; ortak parçalar iki dolapta da', () => {
    for (const h of HEROES)
      for (const slot of ['head', 'face', 'back'] as const) expect(ACCESSORIES.filter((a) => a.for === poolOf(h) && a.slot === slot).length).toBeGreaterThanOrEqual(3)
    const common = ACCESSORIES.filter((a) => !a.for)
    expect(common.length).toBeGreaterThan(0)
    for (const a of common) for (const h of HEROES) expect(forHero(h)).toContain(a)
    // özel parça öbür havuzun dolabında yok; Lina Uktun'un, Teo Memo'nun havuzunu paylaşır
    for (const a of ACCESSORIES.filter((x) => x.for)) for (const h of HEROES) (poolOf(h) === a.for ? expect(forHero(h)).toContain(a) : expect(forHero(h)).not.toContain(a))
    expect(forHero('lina')).toEqual(forHero('uktun'))
    expect(forHero('teo')).toEqual(forHero('memo'))
  })
  it('kombin: yuva başına bir parça; eski tek aksesuar kendi yuvasına geçer, bilinmeyen, yanlış yuva ya da başka karakterin parçası boş sayılır', () => {
    expect(kitFor('uktun', undefined, undefined)).toEqual(NO_KIT)
    expect(kitFor('uktun', undefined, 'heybe')).toEqual({ ...NO_KIT, back: 'heybe' })
    expect(kitFor('uktun', undefined, 'yok-boyle')).toEqual(NO_KIT)
    expect(kitFor('uktun', { head: 'fes', face: 'gunes', back: 'pelerin' })).toEqual({ head: 'fes', face: 'gunes', back: 'pelerin' })
    expect(kitFor('uktun', { head: 'gozluk', face: 'fes' })).toEqual(NO_KIT)
    // yeni kayıt eskisinin önüne geçer
    expect(kitFor('uktun', { face: 'kayak' }, 'fes')).toEqual({ ...NO_KIT, face: 'kayak' })
    // karakterlere özgü
    expect(kitFor('uktun', { head: 'fiyonk', face: 'bant' })).toEqual({ ...NO_KIT, head: 'fiyonk' })
    expect(kitFor('memo', { head: 'fiyonk', face: 'bant', back: 'okluk' })).toEqual({ head: 'yok', face: 'bant', back: 'okluk' })
    expect(kitFor('memo', undefined, 'papatya')).toEqual(NO_KIT)
  })
})

describe('şehir ustaları', () => {
  const lv = LEVELS[0]
  const base = { timeMs: 999999, deaths: 2, items: [true, false, true], stamp: false, charm: true, cleanBoss: false, relaxed: false }
  it('görev türleri şehirden şehre döner, art arda aynı görev yok', () => {
    for (let i = 1; i < LEVELS.length; i++) expect(ustaTask(i)).not.toBe(ustaTask(i - 1))
    expect(new Set(LEVELS.map((_, i) => ustaTask(i))).size).toBe(5)
  })
  it('görev koşunun sonucundan doğrulanır; Rahat Mod sayılmaz', () => {
    expect(ustaDone('items', lv, base)).toBe(false)
    expect(ustaDone('items', lv, { ...base, items: [true, true, true] })).toBe(true)
    expect(ustaDone('nodeath', lv, { ...base, deaths: 0 })).toBe(true)
    expect(ustaDone('secrets', lv, { ...base, stamp: true })).toBe(true)
    expect(ustaDone('cleanBoss', lv, { ...base, cleanBoss: true })).toBe(true)
    expect(ustaDone('gold', lv, { ...base, timeMs: lv.medals[0] * 1000 - 1 })).toBe(true)
    expect(ustaDone('gold', lv, base)).toBe(false)
    expect(ustaDone('nodeath', lv, { ...base, deaths: 0, relaxed: true })).toBe(false)
  })
  it('her şehrin bir ustası (ilk şehir insanı) var', () => {
    for (const l of LEVELS) expect(l.npcs.length).toBeGreaterThan(0)
  })
})

describe('sinir bozucu modlar', () => {
  it('Ters Tuşlar: turun sonunda ters, dönmeden ve düzelmeden önce uyarı', () => {
    expect(swapPhase(0).flipped).toBe(false)
    expect(swapPhase(SWAP.cycle - SWAP.flipped - 0.5)).toEqual({ flipped: false, warn: true })
    expect(swapPhase(SWAP.cycle - SWAP.flipped + 0.5)).toEqual({ flipped: true, warn: false })
    expect(swapPhase(SWAP.cycle - 0.5)).toEqual({ flipped: true, warn: true })
    expect(swapPhase(SWAP.cycle + 0.1).flipped).toBe(false)
  })
  it('günlük meydan okuma zor mod seçmez; zor modlar fiziği yalnız bölüme yazar', () => {
    for (let d = 0; d < 200; d++) expect(RAGE_RULES).not.toContain(dailyRun(shiftDay('2026-11-16', d), LEVELS).rule)
    const lv = LEVELS[0]
    expect(ruleLevel('kaygan', lv).slippery).toBe(true)
    expect(ruleLevel('sonnefes', lv).crumbleAll).toBe(true)
    expect(ruleLevel('ters', lv)).toBe(lv)
    expect(ruleLevel('kaygan', lv).map).toBe(lv.map)
    expect(ruleLevel('ay', lv).lowGravity).toBe(true)
    expect(ruleLevel('firtina', lv).storm).toBe(true)
    expect(ruleLevel('firtina', lv).wind).toBeGreaterThan(0)
    expect(ruleLevel('agir', lv).heavy).toBe(true)
    expect(ruleLevel('kisadash', lv).shortDash).toBe(true)
    expect(ruleLevel('afyok', lv).noMercy).toBe(true)
    expect(ruleLevel('deprem', lv)).toBe(lv)
    expect(RAGE_RULES.length).toBe(23)
  })
  it('kaygan ve çöken modlar yalnız kanıtlanmış şehirlerde açılır', () => {
    for (const lv of LEVELS) {
      expect(ruleFits('kaygan', lv)).toBe(SLIPPERY_OK.includes(lv.id))
      expect(ruleFits('kabus', lv)).toBe(SLIPPERY_OK.includes(lv.id))
      expect(ruleFits('coken', lv)).toBe(CRUMBLE_OK.includes(lv.id))
      expect(ruleFits('cehennem', lv)).toBe(true)
      expect(ruleFits('ters', lv)).toBe(true)
      // yalnız görüntüyü değiştiren modlar her şehirde açık; kaos kaygan fiziğe bağlı
      for (const r of ['karanlik', 'basasagi', 'aynaekran', 'turbo', 'geceyarisi'] as const) expect(ruleFits(r, lv)).toBe(true)
      expect(ruleFits('kaos', lv)).toBe(SLIPPERY_OK.includes(lv.id))
      expect(ruleFits('ay', lv)).toBe(MOON_OK.includes(lv.id))
      expect(ruleFits('firtina', lv)).toBe(STORM_OK.includes(lv.id))
      for (const r of ['gorunmez', 'hayalet', 'dar', 'korkabus', 'deprem'] as const) expect(ruleFits(r, lv)).toBe(true)
      expect(ruleFits('agir', lv)).toBe(HEAVY_OK.includes(lv.id))
      expect(ruleFits('kisadash', lv)).toBe(SHORT_DASH_OK.includes(lv.id))
      expect(ruleFits('afyok', lv)).toBe(NO_MERCY_OK.includes(lv.id))
    }
    // kanıtlı listeler gerçek şehirlerden oluşur
    for (const id of [...HEAVY_OK, ...SHORT_DASH_OK, ...NO_MERCY_OK]) expect(LEVELS.some((l) => l.id === id)).toBe(true)
  })
  it('yeni fizik kuralları sim\'de gerçekten fark yaratır', () => {
    const lv = LEVELS[0]
    const jumpApex = (level: typeof lv) => {
      const w = new World(level)
      const idle = { left: false, right: false, up: false, down: false, jump: false, jumpPressed: false, dash: false, dashPressed: false } as never
      for (let i = 0; i < 240; i++) w.step(1 / 120, idle)
      const y0 = w.player.y
      let top = y0
      w.step(1 / 120, { ...(idle as object), jump: true, jumpPressed: true } as never)
      for (let i = 0; i < 160; i++) {
        w.step(1 / 120, { ...(idle as object), jump: true } as never)
        top = Math.min(top, w.player.y)
      }
      return y0 - top
    }
    expect(jumpApex(ruleLevel('agir', lv))).toBeLessThan(jumpApex(lv) - 4)
  })
  it('Gezgin Turu: tohum aynı kesitleri verir, şehirler tekrar etmez', () => {
    expect(gezginFor('yol', 4)).toEqual(gezginFor('YOL', 4))
    expect(gezginSeed(' ağ ac!! ')).toBe('AĞAC')
    for (const seed of ['YOL', 'ABCDE', '20261121', 'ÇAY']) {
      for (const n of GEZGIN_SIZES) {
        const ids = gezginFor(seed, n)
        expect(ids.length).toBe(n)
        expect(new Set(ids.map((id) => CHALLENGES.find((c) => c.id === id)!.level)).size).toBe(n)
      }
    }
    expect(gezginFor('A', 3)).not.toEqual(gezginFor('B', 3))
    expect(gezginKey('yol', 4)).toBe('YOL:4')
    const ids = gezginFor('YOL', 3)
    expect(gezginTotal(ids, { [ids[0]]: 1000, [ids[1]]: 2000 })).toBeNull()
    expect(gezginTotal(ids, { [ids[0]]: 1000, [ids[1]]: 2000, [ids[2]]: 3000 })).toBe(6000)
  })
  it('Gezgin Turu rekoru bulutla birleşir: küçük olan kalır', () => {
    const a = { ...defaultSave(), gezgin: { 'YOL:4': 90000, 'AB:3': 50000 } }
    const b = { ...defaultSave(), gezgin: { 'YOL:4': 80000 } }
    expect(mergeSaves(a, b).gezgin).toEqual({ 'YOL:4': 80000, 'AB:3': 50000 })
  })
  it('Sakin Gezi: düşüş sayılmaz', () => {
    const w = new World({ ...LEVELS[0], calm: true })
    w.kill()
    expect(w.deaths).toBe(0)
    const n = new World(LEVELS[0])
    n.kill()
    expect(n.deaths).toBe(1)
  })
})

describe('düello şartları ve Boss Rush çeşitleri', () => {
  it('skor: süre + düşüş cezası − hatıra − avantaj; bitiremeyen DNF', () => {
    const terms = { penalty: 5 as const, itemBonus: 5 as const, handicap: [0, 3] as [number, number] }
    expect(duelScoreWith(terms, 0, 30000, 2, 1)).toBe(30000 + 10000 - 5000)
    expect(duelScoreWith(terms, 1, 30000, 0, 0)).toBe(27000)
    expect(duelScoreWith(terms, 0, 1000, 0, 3)).toBe(0)
    expect(duelScoreWith(terms, 0, 1e9, 0, 0, 1e9)).toBe(1e9)
  })
  it('çifte Boss Rush boss\'ları ikişer eşler, tek kalan yalnız çıkar', () => {
    expect(rushPlan([1, 2, 3], undefined)).toEqual({ order: [1, 2, 3] })
    expect(rushPlan([1, 2, 3, 4, 5], 'cifte')).toEqual({ order: [1, 3, 5], pairs: [2, 4, -1] })
  })
})

describe('Günün Üçlüsü', () => {
  const days = Array.from({ length: 60 }, (_, i) => shiftDay('2026-11-01', i))
  it('günün mücadelesi ve boss\'u tarihe bağlı, herkes için aynı; art arda iki gün aynı gelmez', () => {
    for (const d of days) {
      expect(dailyMini(d)).toBe(dailyMini(d))
      expect(CHALLENGES.some((c) => c.id === dailyMini(d))).toBe(true)
      expect(dailyMini(d)).not.toBe(dailyMini(shiftDay(d, -1)))
      const b = dailyBoss(d, LEVELS)
      expect(b).toBeGreaterThanOrEqual(0)
      expect(b).toBeLessThan(LEVELS.length)
      expect(b).not.toBe(dailyBoss(shiftDay(d, -1), LEVELS))
      // meydan okuma şehriyle çakışmaz: üç ayrı iş
      expect(LEVELS[b].id).not.toBe(dailyRun(d, LEVELS).levelId)
    }
    expect(new Set(days.map((d) => dailyMini(d))).size).toBeGreaterThan(5)
    expect(new Set(days.map((d) => dailyBoss(d, LEVELS))).size).toBeGreaterThan(15)
  })
  it('parça en iyi süreyle tutulur, yeni günde sıfırlanır, Üçlü günde bir kez sayılır', () => {
    const d = '2026-11-21'
    const daily = { day: d, bestMs: 90000, streak: 1 }
    let a = markTrio(null, d, 'mini', 20000)
    expect(a.best).toBe(true)
    a = markTrio(a.mark, d, 'mini', 25000)
    expect(a.best).toBe(false)
    expect(a.mark.mini).toBe(20000)
    expect(settleTrio(a.mark, d, daily)!.days).toBe(0)
    const b = markTrio(a.mark, d, 'boss', 40000).mark
    expect(trioCount(trioParts(b, d, daily))).toBe(3)
    const done = settleTrio(b, d, daily)!
    expect(done).toMatchObject({ days: 1, last: d })
    expect(settleTrio(done, d, daily)!.days).toBe(1)
    // meydan okuma yapılmadıysa üçlü sayılmaz
    expect(settleTrio(b, d, null)!.days).toBe(0)
    // ertesi gün parçalar sıfır, sayaç sürer
    const n = markTrio(done, shiftDay(d, 1), 'boss', 30000).mark
    expect(n).toMatchObject({ day: shiftDay(d, 1), boss: 30000, days: 1 })
    expect(n.mini).toBeUndefined()
    // gece yarısını aşan dünkü koşu yeni günü silmez; ileri alınmış saatin izi ise bugünü kilitlemez
    expect(markTrio(n, d, 'mini', 9000)).toEqual({ mark: n, best: false })
    const far = { ...n, day: '2027-11-22' }
    expect(markTrio(far, d, 'mini', 9000)).toMatchObject({ best: true, mark: { day: d, mini: 9000, days: 1 } })
    expect(cleanTrio(far, d)).toMatchObject({ day: '', days: 1 })
  })
  it('iki cihazın izi birleşir: sayaç kaybolmaz, aynı günde en iyi süreler', () => {
    const x = { day: '2026-11-21', mini: 20000, days: 3, last: '2026-11-20' }
    const y = { day: '2026-11-21', mini: 18000, boss: 50000, days: 5, last: '2026-11-19' }
    expect(mergeTrio(x, y)).toEqual({ day: '2026-11-21', mini: 18000, boss: 50000, days: 5, last: '2026-11-20' })
    expect(mergeTrio(x, null)).toBe(x)
    expect(mergeTrio({ ...x, day: '2026-11-22', mini: undefined }, y)!.mini).toBeUndefined()
  })
  it('bozuk iz biçime zorlanır', () => {
    expect(cleanTrio('x')).toBeNull()
    expect(cleanTrio({ day: 5, mini: -1, boss: 'a', days: 1e9, last: '2026-11-21' })).toEqual({ day: '', mini: undefined, boss: undefined, days: 5000, last: '2026-11-21' })
  })
})

describe('Modlar ekranı: arama, süzgeç, öneri, gezinti', () => {
  const base = { cities: 0, ruleRecords: 0, bossesBeaten: 0, rushNeeds: 3, rushPlayed: false, dailyUsed: false, trioDone: 0, mirrorOpen: false, mirrorDone: 0, challengeDone: 0 }

  it('aramada Türkçe harf farkı ve büyük küçük harf yok sayılır', () => {
    expect(matchesQuery('mucadele', ['Mücadeleler'])).toBe(true)
    expect(matchesQuery('KANGAL', ['Kovalamaca', 'Kangal izini sürer'])).toBe(true)
    expect(matchesQuery('ıspanak', ['İspanak'])).toBe(true)
    expect(matchesQuery('iki kisi', ['Co-op', 'iki yolcu', '2 Kişi'])).toBe(true)
    expect(matchesQuery('boss yok', ['Boss Rush'])).toBe(false)
    expect(matchesQuery('   ', ['x'])).toBe(true)
  })

  it('sade ızgara: on kutucuk, her mod tam bir kutucukta ya da Bugün bölgesinde; Maraton yok', () => {
    expect(TILES).toHaveLength(10)
    const today: ModeId[] = ['daily', 'trio', 'tournament', 'event']
    const inTiles = TILES.flatMap((t) => t.variants)
    expect(new Set(inTiles).size).toBe(inTiles.length)
    expect([...inTiles, ...today].sort()).toEqual((Object.keys(MODES) as ModeId[]).sort())
    expect(Object.keys(NAME).sort()).toEqual(Object.keys(MODES).sort())
    for (const id of today) expect(tileOf(id)).toBeNull()
    expect(tileOf('tower')?.id).toBe('boss')
    expect(tileOf('kumsaati')?.id).toBe('mucadele')
    expect(tileOf('chase')?.id).toBe('sinir')
    expect(tileOf('kupa')?.id).toBe('kupa')
    expect(Object.keys(MODES)).not.toContain('marathon')
    // aile sırası DOM sırasıdır: sayı tuşları ızgaradaki sırayla aynı kutucuğu bulur
    const order = TILES.map((t) => Object.keys(FAMILY).indexOf(t.family))
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    // iki kişilik modlar yalnız Birlikte ailesinde
    for (const t of TILES) for (const id of t.variants) expect(MODES[id].players === 2).toBe(t.family === 'birlikte')
  })

  it('her çeşidin kaydı var; kutucuğun asıl modunun nasıl oynanır adımı var (sayfa açanlar hariç); sayı tuşları ilk dokuzu bulur', () => {
    for (const t of TILES) {
      expect(t.variants.length).toBeGreaterThan(0)
      const lead = t.variants[0]
      if (t.id !== 'atolye') expect(MODES[lead].howto.length).toBeGreaterThanOrEqual(2)
      for (const id of t.variants) expect(NAME[id]).toBeTruthy()
    }
    expect(tileForDigit('1')).toBe(TILE_ORDER[0])
    expect(tileForDigit('9')).toBe(TILE_ORDER[8])
    expect(tileForDigit('0')).toBeNull()
    expect(tileForDigit('a')).toBeNull()
    expect(tileForDigit('12')).toBeNull()
  })

  it('arama kutucuğun içindeki çeşidi de bulur; kutucuğun adı bütün çeşitleri getirir', () => {
    expect(tileMatches(tileById('sinir'), 'kangal')).toEqual(['chase'])
    expect(tileMatches(tileById('boss'), 'kule')).toEqual(['tower'])
    expect(tileMatches(tileById('mucadele'), 'kum saati')).toEqual(['kumsaati'])
    expect(tileMatches(tileById('kesif'), 'maraton')).toEqual(['gezgin'])
    expect(tileMatches(tileById('kupa'), 'karadeniz')).toEqual(['kupa'])
    expect(tileMatches(tileById('boss'), 'boss')).toEqual(tileById('boss').variants)
    expect(tileMatches(tileById('boss'), '')).toEqual(tileById('boss').variants)
    expect(tileMatches(tileById('duel'), 'kangal')).toEqual([])
    // çevrilmiş metin de aranır (İngilizce ad)
    expect(tileMatches(tileById('kupa'), 'region', () => ['Region Cup'])).toEqual(['kupa'])
  })

  it('öneri: hiç oynamamışa günlük ve Co-op, yeni bitirene Kurallı Koşu, boss yenene Boss Rush', () => {
    expect(recommend(base).map((r) => r.id)).toEqual(['daily', 'coop'])
    expect(recommend({ ...base, cities: 1, dailyUsed: true, trioDone: 1 }).map((r) => r.id)).toEqual(['trio', 'rules'])
    expect(recommend({ ...base, cities: 2, dailyUsed: true, trioDone: 3 })[0].id).toBe('rules')
    expect(recommend({ ...base, cities: 8, dailyUsed: true, trioDone: 3, bossesBeaten: 4, ruleRecords: 2 })[0].id).toBe('rush')
    expect(recommend({ ...base, cities: 8, dailyUsed: false })[0].id).toBe('daily')
    expect(recommend({ ...base, cities: 30, dailyUsed: true, trioDone: 3, ruleRecords: 1, bossesBeaten: 9, rushPlayed: true, mirrorOpen: true })[0].id).toBe('mirror')
    // Bölge Kupası: açık bölge var, hiç kupa yok → önerilir; kupa kazanınca önerilmez
    expect(recommend({ ...base, cities: 12, dailyUsed: true, trioDone: 3, ruleRecords: 3, bossesBeaten: 9, rushPlayed: true, kupaOpen: true })[0].id).toBe('kupa')
    expect(recommend({ ...base, cities: 12, dailyUsed: true, trioDone: 3, ruleRecords: 3, bossesBeaten: 9, rushPlayed: true, kupaOpen: true, kupaWon: 1 }).map((r) => r.id)).not.toContain('kupa')
  })

  it('öneri: Günün Çeşitleri açıkken ve bugün hiçbiri bitmemişken plus önerilir', () => {
    const st = { ...base, cities: 12, dailyUsed: true, trioDone: 3, ruleRecords: 3, bossesBeaten: 9, rushPlayed: true }
    expect(recommend({ ...st, plusOpen: true, plusDone: 0 })[0].id).toBe('plus')
    expect(recommend({ ...st, plusOpen: true, plusDone: 1 }).map((r) => r.id)).not.toContain('plus')
    expect(recommend({ ...st, plusOpen: false, plusDone: 0 }).map((r) => r.id)).not.toContain('plus')
  })

  it('öneri en çok ikidir, tekrarsızdır ve Devam Et\'teki modu önermez', () => {
    for (let c = 0; c <= 40; c += 5) {
      for (const dailyUsed of [false, true]) {
        for (const trioDone of [0, 1, 3]) {
          const r = recommend({ ...base, cities: c, dailyUsed, trioDone, bossesBeaten: c, last: 'rules' })
          expect(r.length).toBeLessThanOrEqual(2)
          expect(new Set(r.map((x) => x.id)).size).toBe(r.length)
          expect(r.some((x) => x.id === 'rules')).toBe(false)
        }
      }
    }
    expect(recommend({ ...base, cities: 1, dailyUsed: true, trioDone: 3 }).length).toBeGreaterThan(0)
  })

  it('oklarla gezinti: 4 sütunlu ızgarada sağ-sol bir adım, aşağı-yukarı alttaki satırın en yakını', () => {
    const boxes = Array.from({ length: 10 }, (_, i) => ({ x: (i % 4) * 100, y: Math.floor(i / 4) * 80, w: 90, h: 70 }))
    expect(neighbor(boxes, 5, 'right')).toBe(6)
    expect(neighbor(boxes, 0, 'left')).toBe(0)
    expect(neighbor(boxes, 9, 'right')).toBe(9)
    expect(neighbor(boxes, 1, 'down')).toBe(5)
    expect(neighbor(boxes, 5, 'up')).toBe(1)
    expect(neighbor(boxes, 3, 'down')).toBe(7)
    expect(neighbor(boxes, 3, 'up')).toBe(3)
    // son satırda eksik sütun: en yakın dolu kutucuk
    expect(neighbor(boxes, 7, 'down')).toBe(9)
    expect(neighbor(boxes, 0, 'down')).toBe(4)
  })
})

describe('Günlük sıralamanın gün etiketi', () => {
  it('tarih yazar, yanına Bugün / Dün der; başka yılın günü yılıyla', async () => {
    const { dayLabel } = await import('../lib/extras')
    expect(dayLabel('2026-12-01', '2026-12-01')).toEqual({ date: '1 Aralık', rel: 'Bugün' })
    expect(dayLabel('2026-11-30', '2026-12-01')).toEqual({ date: '30 Kasım', rel: 'Dün' })
    expect(dayLabel('2026-11-20', '2026-12-01')).toEqual({ date: '20 Kasım', rel: null })
    expect(dayLabel('2025-12-31', '2026-01-01')).toEqual({ date: '31 Aralık 2025', rel: 'Dün' })
    expect(dayLabel('2026-11-30', '2026-12-01', 'en').date).toBe('November 30')
    expect(dayLabel('2025-12-31', '2026-01-01', 'en').date).toBe('December 31, 2025')
  })
})

/** Günün Çeşitleri (lib/dailyPlus.ts, 21 Aralık 2026'dan): Ayna, Boss Üçlüsü, Çeşni, Hasat */
describe('Günün Çeşitleri', () => {
  const days = Array.from({ length: 90 }, (_, i) => shiftDay(DAILY_PLUS_FROM, i))
  const byId = new Map(ALL_LEVELS.map((l) => [l.id, l]))

  it('kapı: 21 Aralık 2026 ve sonrası açık, öncesi kapalı; çeşit başına ayrı tablo anahtarı', () => {
    expect(DAILY_PLUS_FROM).toBe('2026-12-21')
    expect(plusOpen('2026-12-20')).toBe(false)
    expect(plusOpen('2026-12-21')).toBe(true)
    expect(plusOpen('')).toBe(false)
    const keys = PLUS_MODES.map((m) => plusKey(m, '2026-12-21'))
    expect(new Set(keys).size).toBe(PLUS_MODES.length)
    expect(keys).toEqual(['gunluk-p1:2026-12-21', 'gunluk-p2:2026-12-21', 'gunluk-p3:2026-12-21', 'gunluk-a:2026-12-21', 'gunluk-r:2026-12-21', 'gunluk-x:2026-12-21', 'gunluk-t:2026-12-21'])
    for (const m of PLUS_MODES) expect(plusOfHead(PLUS_HEAD[m])).toBe(m)
    expect(plusOfHead('gunluk-m')).toBeNull()
  })

  it('Günün Aynası: kanıtlı havuzdan, günün meydan okuma şehrinden ve dünden farklı, herkes için aynı', () => {
    let prev = ''
    for (const d of days) {
      const c = mirrorDaily(d, ALL_LEVELS)!
      expect(MIRROR_PROVEN).toContain(c)
      expect(c).toBe(mirrorDaily(d, ALL_LEVELS))
      expect(c).not.toBe(dailyRun(d, ALL_LEVELS).levelId)
      expect(c).not.toBe(prev)
      prev = c
    }
    expect(new Set(days.map((d) => mirrorDaily(d, ALL_LEVELS))).size).toBeGreaterThan(10)
    // havuzdaki her şehir gerçek bir Çok Zor şehir (çözücü kanıtı scripts/verify-mirror.ts)
    for (const id of MIRROR_PROVEN) expect(byId.get(id)?.difficulty).toBe('Çok Zor')
  })

  it('Boss Üçlüsü: üç farklı arena, ilki Günün Boss\'u, günün meydan okuma şehri yok, tarihe bağlı', () => {
    for (const d of days) {
      const g = dailyGauntlet(d, LEVELS, ALL_LEVELS)
      expect(g).toHaveLength(GAUNTLET_SIZE)
      expect(new Set(g).size).toBe(GAUNTLET_SIZE)
      expect(g[0]).toBe(dailyBoss(d, LEVELS, ALL_LEVELS))
      expect(g).toEqual(dailyGauntlet(d, LEVELS, ALL_LEVELS))
      for (const i of g) {
        expect(i).toBeGreaterThanOrEqual(0)
        expect(i).toBeLessThan(LEVELS.length)
        expect(LEVELS[i].id).not.toBe(dailyRun(d, ALL_LEVELS).levelId)
      }
    }
    expect(new Set(days.map((d) => dailyGauntlet(d, LEVELS, ALL_LEVELS).join())).size).toBeGreaterThan(60)
  })

  it('Çeşni: günün şehrinde, şehre uyan ve klasik günlük kuralından farklı bir ek kural; skor çarpanı süreyi kısaltır', () => {
    for (const d of days) {
      const run = dailyRun(d, ALL_LEVELS)
      const rule = dailyTwist(d, ALL_LEVELS)
      expect(TWIST_RULES).toContain(rule)
      expect(rule).not.toBe(run.rule)
      expect(ruleFits(rule, byId.get(run.levelId)!)).toBe(true)
      // tek can ve bayraksız kural yok: süre skoru bu kurallarda anlamını yitirirdi
      expect(DAILY_RULES[rule].oneLife).toBeFalsy()
      expect(DAILY_RULES[rule].noFlags).toBeFalsy()
    }
    // the twist pool never overlaps the classic daily pool, so the twist can never repeat the day's own rule
    for (const r of TWIST_RULES) expect(FREE_RULES).not.toContain(r)
    expect(TWIST_MULT).toBeLessThan(1)
    expect(twistScore(100000)).toBe(85000)
    expect(twistScore(0)).toBe(0)
    expect(new Set(days.map((d) => dailyTwist(d, ALL_LEVELS))).size).toBeGreaterThan(6)
  })

  it('Hasat: Çok Zor bir şehir, günün meydan okuma şehri ve dünkü hasat şehri değil; iki kat toplanan indirimi, düşüş 5 sn', () => {
    let prev = ''
    for (const d of days) {
      const c = harvestCity(d, ALL_LEVELS)
      expect(byId.get(c)?.difficulty).toBe('Çok Zor')
      expect(c).not.toBe(dailyRun(d, ALL_LEVELS).levelId)
      expect(c).not.toBe(prev)
      prev = c
    }
    const none = { items: 0, stamp: false, charm: false }
    const all = { items: 3, stamp: true, charm: true }
    expect(harvestScore(100000, 0, none)).toBe(100000)
    // her şey: (3×5 + 10 + 10) sn × 2 = 70 sn indirim, günlüğün iki katı
    expect(harvestScore(100000, 0, all)).toBe(100000 - 2 * pickupBonusMs(all))
    expect(pickupBonusMs(all)).toBe(35000)
    expect(harvestScore(100000, 3, none)).toBe(115000)
    expect(harvestScore(10000, 0, all)).toBe(0)
    expect(harvestScore(100000, 0, { items: 1, stamp: false, charm: false })).toBeGreaterThan(harvestScore(100000, 0, { items: 2, stamp: false, charm: false }))
  })

  it('iz: çeşit parçası en iyi süreyle tutulur, ilk bitiş sayaçta bir kez sayılır, yeni günde parçalar sıfırlanır ama sayaç sürer', () => {
    const d = '2026-12-21'
    let a = markTrio(null, d, 'ayna', 90000)
    expect(a).toMatchObject({ best: true, mark: { ayna: 90000, plus: 1 } })
    a = markTrio(a.mark, d, 'ayna', 95000)
    expect(a.best).toBe(false)
    expect(a.mark).toMatchObject({ ayna: 90000, plus: 1 })
    // daha iyi süre aynı çeşidin sayacını artırmaz
    a = markTrio(a.mark, d, 'ayna', 80000)
    expect(a.mark).toMatchObject({ ayna: 80000, plus: 1 })
    a = markTrio(a.mark, d, 'hasat', 50000)
    expect(a.mark).toMatchObject({ ayna: 80000, hasat: 50000, plus: 2 })
    // klasik parçalar sayaca girmez
    expect(markTrio(a.mark, d, 'mini', 20000).mark.plus).toBe(2)
    const n = markTrio(a.mark, shiftDay(d, 1), 'boss3', 70000).mark
    expect(n).toMatchObject({ day: shiftDay(d, 1), boss3: 70000, plus: 3 })
    expect(n.ayna).toBeUndefined()
  })

  it('iki cihazın izi: aynı günde en iyi süreler, sayaç büyük olan; eski kayıt (çeşitsiz) bozulmaz; bozuk iz biçime zorlanır', () => {
    const x = { day: '2026-12-21', ayna: 90000, plus: 2, days: 1, last: '2026-12-20' }
    const y = { day: '2026-12-21', ayna: 85000, cesni: 60000, gece: 70000, plus: 4, days: 0, last: '' }
    expect(mergeTrio(x, y)).toMatchObject({ ayna: 85000, cesni: 60000, gece: 70000, plus: 4, days: 1 })
    expect(cleanTrio(JSON.parse(JSON.stringify(y)))).toMatchObject({ gece: 70000 })
    // sayaç hiçbir birleşmede azalmaz (gün farklı olsa da)
    expect(mergeTrio({ ...x, day: '2026-12-22' }, y)!.plus).toBe(4)
    // eski kayıtta çeşit alanı yok: sonuç alan eklemez, sayaç 0 sayılır
    const old = { day: '2026-12-01', mini: 20000, days: 2, last: '2026-12-01' }
    expect(mergeTrio(old, old)).toEqual(old)
    expect(cleanTrio(old)).toMatchObject({ mini: 20000, days: 2 })
    expect(cleanTrio(old)!.plus).toBeUndefined()
    expect(cleanTrio({ day: '2026-12-21', ayna: -5, boss3: 'x', cesni: 1e12, hasat: 42000, plus: 1e9, days: 0, last: '' })).toMatchObject({ ayna: undefined, boss3: undefined, cesni: undefined, hasat: 42000, plus: 5000 })
  })
})

/** Turnuva Serisi: üç aşamayı art arda bitirilen hafta sayısı (TournamentMark.run / done / top) */
describe('Turnuva Serisi', () => {
  const W1 = '2026-H52'
  const W2 = '2026-H53'
  const W4 = '2027-H02'
  /** bir haftanın üç aşamasını bitirir; önceki izin seri alanları taşınır (markTournament) */
  const finish = (prev: ReturnType<typeof markTournament>['mark'] | null, week: string) => {
    let m = prev
    for (const id of tournamentIds(week)) m = markTournament(m, week, id, 100000).mark
    return settleTournamentRun(m, week)!
  }

  it('hafta komşuluğu: prevWeek yıl sınırını geçer, bozuk anahtar null', () => {
    expect(prevWeek(W2)).toBe(W1)
    expect(prevWeek('2027-H01')).toBe(W2)
    expect(prevWeek('bozuk')).toBeNull()
  })

  it('yarım hafta seri saymaz; üç aşama bitince bir kez sayılır, tekrar çağrı artırmaz', () => {
    let m = markTournament(null, W1, tournamentIds(W1)[0], 100000).mark
    expect(settleTournamentRun(m, W1)).toBe(m)
    m = finish(null, W1)
    expect(m).toMatchObject({ run: 1, done: W1, top: 1 })
    expect(settleTournamentRun(m, W1)).toBe(m)
  })

  it('art arda haftalarda büyür, kaçırılan haftada 1\'e döner; en uzun seri (top) kaybolmaz', () => {
    const a = finish(null, W1)
    const b = finish(a, W2)
    expect(b).toMatchObject({ run: 2, done: W2, top: 2 })
    // W3 atlandı: W4 yeni seri başlatır, top 2 kalır
    const c = finish(b, W4)
    expect(c).toMatchObject({ run: 1, done: W4, top: 2 })
    expect(liveTournamentRun(b, W2)).toBe(2)
    expect(liveTournamentRun(b, W4)).toBe(0)
    // seri bir hafta sönmeden yaşar: bu hafta henüz bitmediyse geçen haftanınki görünür
    expect(liveTournamentRun(b, '2027-H01')).toBe(2)
    expect(liveTournamentRun(null, W1)).toBe(0)
  })

  it('yeni haftanın ilk skoru seriyi silmez; iki cihazın izi seriyi ve en uzun seriyi korur', () => {
    const a = finish(null, W1)
    const next = markTournament(a, W2, tournamentIds(W2)[0], 90000).mark
    expect(next).toMatchObject({ week: W2, run: 1, done: W1, top: 1 })
    const x = { ...next }
    const y = { week: W1, best: a.best, run: 5, done: '2026-H40', top: 5 }
    const merged = mergeTournament(x, y)!
    expect(merged).toMatchObject({ week: W2, run: 1, done: W1, top: 5 })
    expect(mergeTournament(y, x)).toEqual(merged)
    // seriz eski kayıt bozulmaz
    const old = { week: W1, best: { a: 1 } }
    expect(mergeTournament(old, old)).toEqual(old)
  })
})
