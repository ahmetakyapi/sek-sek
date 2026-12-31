/**
 * Şehir kayıt denetimi: bir şehrin (ya da bütün şehirlerin) oyunun her köşesine eksiksiz kaydedildiğini saniyeler içinde
 * söyler. Tip denetimi `Record<CityKey, …>` tablolarını (art, boss, bossDraw, enemyDraw, music, flagMoments, terrainDraw,
 * finales) zaten yakalar; bu betik tipin göremediklerine bakar: madalya süreleri, şehir görselleri,
 * hikâye diyalogları, İngilizce metin, harita koordinatı, düzenleyici kodu, eski şehir sırası, plaka testi, README, haritanın
 * toplanabilirleri, metin sayıları ve iskeletten kalan TASLAK işaretleri (scripts/new-city.ts). Yeni şehirde (`/yeni-sehir`) her adımdan sonra koş; FAIL kalan şehir bitmemiştir.
 *
 *   npx tsx scripts/city-check.ts balikesir elazig     (argümansız: bütün şehirler)
 */
import { needsParts } from '../game/interiors'
import { COK_ZOR, COK_ZOR_MIN, ZORLU, ZORLU_MIN, challengeOf } from '../game/challenge'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
// Avrupa Defteri de doğrulanır (ALL_LEVELS: Türkiye + Avrupa)
import { ALL_LEVELS as LEVELS, bookById } from '../game/levels'
import { LEVELS_EN } from '../game/content.en'
import { PRELUDES } from '../game/finales'
import { talkOf } from '../game/stories'
import { BOSS_TIME, SOLVER_TIME } from '../game/medals'
import { BOSSES } from '../game/boss'
import { BOSS_LINES } from '../game/bossLines'
import { FEATURES } from '../game/features'
import { FLAG_MOMENTS } from '../game/flagMoments'
import { CITY_CODES } from '../lib/customLevel'
import { MAP_VERSION } from '../lib/storage'

const root = join(import.meta.dirname, '..')
const read = (p: string) => readFileSync(join(root, p), 'utf8')
const map = read('components/TurkeyMap.tsx')
const storage = read('lib/storage.ts')
const simTest = read('tests/sim.test.ts')
const readme = read('README.md')
const allNames = LEVELS.flatMap((l) => l.npcs.map((n) => n.name))
const medals = read('game/medals.ts')
const bossAt = medals.indexOf('export const BOSS_TIME')
/** scripts/new-city.ts'in iskelet işareti: kalan her yer doldurulmamış demektir */
const DRAFT = 'TASLAK'
const DRAFT_FILES: ((id: string) => string)[] = [
  (id) => `game/cities/${id}.ts`,
  (id) => `game/finales/${id}.ts`,
  (id) => `game/stories/${id}.ts`,
  () => 'game/art.ts',
  () => 'game/bossDraw.ts',
  () => 'game/enemyDraw.ts',
  () => 'game/music.ts',
  () => 'game/terrainDraw.ts',
  () => 'components/Game.tsx',
  () => 'README.md',
]

const ids = process.argv.slice(2)
const list = ids.length ? LEVELS.filter((l) => ids.includes(l.id)) : LEVELS
for (const id of ids) if (!LEVELS.some((l) => l.id === id)) console.log(`FAIL ${id}: LEVELS'te yok (game/levels.ts)`)

let bad = 0
for (const l of list) {
  const errs: string[] = []
  const need = (ok: unknown, msg: string) => {
    if (!ok) errs.push(msg)
  }
  const count = (ch: string) => l.map.reduce((n, r) => n + [...r].filter((c) => c === ch).length, 0)
  // harita: toplanabilirler ve kapılar (finale eklendikten sonraki birleşik harita)
  need(count('P') === 1, `başlangıç P: ${count('P')}`)
  need(count('E') === 1, `çıkış E: ${count('E')}`)
  need(count('@') === 1, `meydan kapısı @: ${count('@')}`)
  need(count('C') === 3, `hatıra C: ${count('C')} (3 olmalı)`)
  need(count('$') === 1, `gizli pul $: ${count('$')}`)
  need(count('!') === 1, `nazar boncuğu !: ${count('!')}`)
  need(count('Q') === 1, `boss Q: ${count('Q')}`)
  // bir satırı uzun kalan parçayı `chunk` boşlukla tamamlar: zeminde tek karoluk, gözden kaçan bir yarık açılır (Siem Reap)
  for (const dir of ['cities', 'finales']) {
    const file = `game/${dir}/${dir === 'cities' ? l.id : l.city}.ts`
    if (!existsSync(join(root, file))) continue
    read(file).split(/^ {4}\[$/m).slice(1).forEach((part, i) => {
      const rows = [...part.split(/^ {4}\],?$/m)[0].matchAll(/^ {6}(['"])(.*)\1,/gm)].map((m) => m[2].replace(/\\(.)/g, '$1').length)
      const odd = rows.findIndex((n) => n !== rows[0])
      need(odd < 0, `${file} ${i + 1}. parça, satır ${odd}: ${rows[odd]} karakter, ilk satır ${rows[0]}`)
    })
  }
  // metin sayıları: haritadaki tabela/kişi kadar metin; boş metin yok
  need(count('?') === l.hints.length, `tabela ? ${count('?')} ama hints ${l.hints.length}`)
  need(l.hints.every((h) => h.trim().length > 0), 'boş tabela metni var')
  need(count('n') === l.npcs.length, `kişi n ${count('n')} ama npcs ${l.npcs.length}`)
  for (const n of l.npcs) need(allNames.filter((x) => x === n.name).length === 1, `kişi adı tekrar ediyor: ${n.name}`)
  need(l.facts.length === 3 && l.secret?.title, 'üç bilgi (facts) ve gizli bilgi (secret) eksik')
  // İngilizce
  const en = LEVELS_EN[l.id]
  need(en, 'content.en.ts LEVELS_EN kaydı yok')
  // yeni düzendeki şehirler (game/cities/<id>.ts): ana yolun metinleri tek yerde, sayılar birebir tutar
  // (eski şehirlerin bir kısım metni imza ve ek parça dosyalarında, İngilizcesiyle birlikte durur)
  if (en && existsSync(join(root, `game/cities/${l.id}.ts`))) {
    const pre = PRELUDES[l.city]
    const roadHints = l.finaleAt ? l.finaleAt.hint : l.hints.length
    need(en.hints.length === roadHints, `EN hints ${en.hints.length}, ana yol tabelası ${roadHints}`)
    const roadNpcs = l.finaleAt ? l.finaleAt.npc : l.npcs.length
    need(en.npcs.length === roadNpcs, `EN npcs ${en.npcs.length}, ana yol kişisi ${roadNpcs}`)
    need(en.facts.length === 3 && en.secret, 'EN facts/secret eksik')
    need(pre.hintsEn.length === pre.hints.length && (pre.npcsEn?.length ?? 0) === (pre.npcs?.length ?? 0), 'meydan yolunun EN metinleri eksik (finales hintsEn / npcsEn)')
  }
  // Hikâye Gezisi: en az iki diyaloglu kişi
  need(l.npcs.filter((n) => talkOf(n.name)).length >= 2, 'game/stories: en az iki şehir insanına diyalog yaz')
  // madalya ve hile önleme
  const draftLine = (src: string) => new RegExp(`\\n  ${l.id}: [\\d.]+, // ${DRAFT}`).test(src)
  need(SOLVER_TIME[l.id] > 0 && !draftLine(medals.slice(0, bossAt)), `medals.ts SOLVER_TIME ${SOLVER_TIME[l.id] ? 'taslak' : 'yok'} (node scripts/run.mjs scripts/solver-time.ts ${l.id})`)
  need(BOSS_TIME[l.id] > 0 && !draftLine(medals.slice(bossAt)), `medals.ts BOSS_TIME ${BOSS_TIME[l.id] ? 'taslak' : 'yok'} (bossbot "insan paylı" süresi)`)
  // iskeletten kalan TASLAK (scripts/new-city.ts): metin tabloları ve kaynak satırları
  const draftData = Object.entries({
    'levels.ts': l,
    'content.en.ts': LEVELS_EN[l.id],
    'finales (metin)': { h: PRELUDES[l.city]?.hints, he: PRELUDES[l.city]?.hintsEn, n: PRELUDES[l.city]?.npcs, ne: PRELUDES[l.city]?.npcsEn },
    'stories': l.npcs.map((x) => talkOf(x.name)),
    'flagMoments.ts': FLAG_MOMENTS[l.city],
    'features.ts': FEATURES[l.id],
    'boss.ts': BOSSES[l.city],
    'bossLines.ts': BOSS_LINES[l.city],
  })
    .filter(([, v]) => JSON.stringify(v ?? '').includes(DRAFT))
    .map(([k]) => k)
  need(!draftData.length, `taslak metin kaldı: ${draftData.join(', ')}`)
  const draftSrc = DRAFT_FILES.map((f) => [f, existsSync(join(root, f(l.id))) ? read(f(l.id)) : ''] as const)
    .filter(([f, src]) => src.split('\n').some((ln) => ln.includes(DRAFT) && (f(l.id).includes(l.id) || ln.includes(l.id) || ln.includes(l.name))))
    .map(([f]) => f(l.id))
  need(!draftSrc.length, `taslak kod/çizim kaldı: ${draftSrc.join(', ')}`)
  // kayıtlar
  // yurt dışı defterinin şehirleri Türkiye haritasında, plaka listesinde ve README'nin il tablosunda yer almaz; defterin planında durur
  if (l.book) need(bookById(l.book).plan.some((p) => p.id === l.id), `game/levels.ts ${l.book} planında (WORLD_BOOKS) yok`)
  if (!l.book) need(new RegExp(`\\b${l.id}: \\[`).test(map), 'components/TurkeyMap.tsx COORDS koordinatı yok')
  need((CITY_CODES as readonly string[]).includes(l.id), 'lib/customLevel.ts CITY_CODES sonuna ekle (düzenleyici kodu)')
  if (!l.book) need(simTest.includes(`['${l.name}', ${l.plate}]`), `tests/sim.test.ts plaka listesinde yok: ['${l.name}', ${l.plate}]`)
  if (!l.book) need(readme.includes(`| ${l.name} ·`), 'README.md şehir tablosunda satırı yok')
  // yüklü makinede boş çekilen kart da dosyadır (Pisa, 148 bayt): en küçük gerçek kart ~28 KB webp, ~117 KB png
  for (const [card, least] of [[`public/cities/${l.id}.webp`, 12_000], [`assets/cities/${l.id}.png`, 50_000]] as const) {
    const file = join(root, card)
    const size = existsSync(file) ? statSync(file).size : 0
    need(size >= least, `${card} ${size ? `boş görünüyor (${size} bayt)` : 'yok'} (node scripts/art/banners.cjs ${l.id})`)
  }
  need(existsSync(join(root, `game/finales/${l.city}.ts`)), `game/finales/${l.city}.ts yok`)
  need(!!l.parts || !needsParts(l.city), 'iç duvarı var ama parts yok: levels.ts kaydına `parts: partStarts(<id>Road)` ekle')
  // zorlu bölüm kuralı (game/challenge.ts): yeni şehirler Zor, bacalı ve zamanlamalı
  if (ZORLU.includes(l.id)) {
    const c = challengeOf(l.map)
    need(l.difficulty === 'Zor' || l.difficulty === 'Çok Zor', `zorlu bölüm: zorluk ${l.difficulty} (Zor ya da Çok Zor olmalı)`)
    need(c.chimneys >= ZORLU_MIN.chimneys, `zorlu bölüm: duvar sekmesi bacası ${c.chimneys} (en az ${ZORLU_MIN.chimneys}; 4+ karo yüksek, 1-3 karo geniş)`)
    need(c.timing >= ZORLU_MIN.timing, `zorlu bölüm: zamanlama karosu ${c.timing} (en az ${ZORLU_MIN.timing}: M N X > < [ ] _ - / , ç ş ı ğ ü \` Y H J)`)
    need(c.kinds >= ZORLU_MIN.kinds, `zorlu bölüm: zamanlama türü ${c.kinds} (en az ${ZORLU_MIN.kinds} farklı karo: aynı fikri tekrarlama)`)
    need(c.calm <= ZORLU_MIN.calm, `zorlu bölüm: ${c.calmAt}. sütundan ${c.calm} sütun engelsiz düz yol (en çok ${ZORLU_MIN.calm}): araya baca, ok, çukur, platform koy`)
  }
  // çok zor kademe (17 Aralık 2026): yeni her şehir ZORLU'nun üstüne daha çok baca, zamanlama, tür ve en çok 16 sütun düz yol ister
  if (COK_ZOR.includes(l.id)) {
    const c = challengeOf(l.map)
    need(l.difficulty === 'Çok Zor', `çok zor kademe: zorluk ${l.difficulty} (Çok Zor olmalı)`)
    need(c.chimneys >= COK_ZOR_MIN.chimneys, `çok zor kademe: baca ${c.chimneys} (en az ${COK_ZOR_MIN.chimneys})`)
    need(c.timing >= COK_ZOR_MIN.timing, `çok zor kademe: zamanlama karosu ${c.timing} (en az ${COK_ZOR_MIN.timing})`)
    need(c.kinds >= COK_ZOR_MIN.kinds, `çok zor kademe: zamanlama türü ${c.kinds} (en az ${COK_ZOR_MIN.kinds})`)
    need(c.calm <= COK_ZOR_MIN.calm, `çok zor kademe: ${c.calmAt}. sütundan ${c.calm} sütun engelsiz düz yol (en çok ${COK_ZOR_MIN.calm})`)
  }
  if (errs.length) {
    bad++
    console.log(`FAIL ${l.id}\n${errs.map((e) => '     · ' + e).join('\n')}`)
  } else console.log(`OK   ${l.id}`)
}
// şehir sırası: bu sürümden önceki sıra ORDERS'ta olmalı (yeni şehir eklenince MAP_VERSION artar)
if (!new RegExp(`\\n  ${MAP_VERSION - 1}: `).test(storage)) {
  bad++
  console.log(`FAIL lib/storage.ts ORDERS[${MAP_VERSION - 1}] yok: şehir sırası değiştiyse eski sırayı yaz`)
}
process.exit(bad ? 1 : 0)
