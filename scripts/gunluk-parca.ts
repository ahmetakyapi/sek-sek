/**
 * Günün Parkurları'nın parça havuzunu yazar (`game/gunlukParcalar.ts`): bütün şehirlerin ana yolundaki bayrak aralıkları kesilir,
 * tek başına kurulup çözücüyle denenir, geçenler zorluğuna göre üç kademeye ayrılır. Havuz donuktur (şehir sonradan değişse de
 * parça aynı kalır); var olan parçaların sırası korunur, yeniler sona eklenir.
 *
 *   npx tsx scripts/gunluk-parca.ts --dene [--pay=0/3]   aday dener, sonuç satırlarını (JSON) basar
 *   npx tsx scripts/gunluk-parca.ts --yaz dosya...       sonuçlardan havuzu yazar
 *   npx tsx scripts/gunluk-parca.ts --gun 2026-12-21 [--n=7] [--pay=0/3]   o günlerin üç parkurunu baştan sona çözer (kanıt)
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { challengeLevel } from '../game/challenges'
import { dik, gunlukParkur, parkurParcalari, PARKUR_KINDS, type Parca } from '../game/gunlukParkur'
import { GUNLUK_PARCALAR } from '../game/gunlukParcalar'
import { ALL_LEVELS } from '../game/levels'
import { World, snapshot, type Snapshot } from '../game/sim'
import { solve } from './solver'

const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1]
/** tek başına geçen ama zincirde çözücüyü çok yoran parçalar: kanıt dakikalar sürmesin diye havuza girmez */
const SLOW = new Set(['kyoto-2', 'gumushane-2'])
const [part, parts] = (arg('pay') ?? '0/1').split('/').map(Number)

/** parçada kalabilen karolar: kendi içinde biten mekanikler. Anahtar, plaka, ışın, gelgit, araç ve evren kapısı dışarıda (bölümün geri kalanına bağlı) */
const OK = /^[ #=IXi^v{}ST*<>Y78LRV;WMN|:OBefhcuxjkltqwaobzmrdg~öÖüığç9%pHJ`ëÏï]*$/
const CLEAN = /[PEFC$!n?sz]/g
const HARD = /[\^v<>YX{}*MNOTefhcuxjöÖüığëÏï]/g
const MECH = [/[\^v]/, /[<>]/, /Y/, /X/, /[{}]/, /\*/, /[MN]/, /O/, /T/, /S/, /[78]/, /L/, /[V;]/, /W/, /[Ii]/, /[öÖ]/, /ü/, /[ığ]/, /[ëÏï]/, /ç/]

function* candidates(): Generator<Parca> {
  for (const l of ALL_LEVELS) {
    const w = Math.max(...l.map.map((r) => r.length))
    const map = l.map.map((r) => r.padEnd(w, ' '))
    const door = Math.min(...map.map((r) => (r.includes('@') ? r.indexOf('@') : Infinity)))
    const flags: [number, number][] = []
    for (let x = 0; x < Math.min(door, w); x++) for (let y = 0; y < map.length; y++) if (map[y][x] === 'F') flags.push([x, y])
    for (let i = 0; i + 1 < flags.length; i++) {
      const [x0, a] = flags[i]
      const [x1, b] = flags[i + 1]
      if (x1 - x0 < 14 || x1 - x0 > 62 || Math.abs(a - b) > 10) continue
      // bitiş ve başlangıç ayağı yerde
      if (map[a + 1]?.[x0] !== '#' || map[b + 1]?.[x1] !== '#') continue
      const rows = map.map((r) => r.slice(x0, x1).replace(CLEAN, ' '))
      if (!rows.every((r) => OK.test(r))) continue
      // yatay platformun hattı parçanın içinde bitmeli
      if (rows.some((r) => [...r.matchAll(/M+/g)].some((m) => !/[|#]/.test(r.slice(0, m.index)) || !/[|#]/.test(r.slice(m.index + m[0].length))))) continue
      const all = rows.join('')
      if ((all.match(HARD) ?? []).length < 6) continue
      yield { id: `${l.id}-${i}`, city: l.id, tier: 1, sec: 0, a, b, rows }
    }
  }
}

if (process.argv.includes('--dene')) {
  let i = -1
  for (const p of candidates()) {
    i++
    if (i % parts !== part) continue
    const lv = challengeLevel({ id: 'dene', level: p.city, name: '', from: 0, to: 0, par: 1, map: dik([p]) })
    const r = solve(lv, { exitOnly: true, budget: 2500 })
    if (r.won) console.log(JSON.stringify({ ...p, sec: Math.round(r.world.time * 10) / 10, ms: r.ms }))
  }
} else if (process.argv.includes('--yaz')) {
  const files = process.argv.slice(process.argv.indexOf('--yaz') + 1)
  const all = files.flatMap((f) => readFileSync(f, 'utf8').split('\n').filter(Boolean).map((s) => JSON.parse(s) as Parca & { ms: number }))
  const score = (p: Parca) => {
    const s = p.rows.join('')
    return ((s.match(HARD) ?? []).length / p.rows[0].length) * 10 + MECH.filter((m) => m.test(s)).length * 2 + p.sec / 4
  }
  const known = new Set(GUNLUK_PARCALAR.map((p) => p.id))
  const perCity = new Map<string, number>()
  // yavaş çözülen parça seyrek yolludur, uzun süren parça günlük tempoyu bozar: ikisi de dışarıda
  const pick = all
    .filter((p) => !known.has(p.id) && !SLOW.has(p.id) && p.ms < 8000 && p.sec >= 3 && p.sec <= 22)
    .sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id))
    .filter((p) => {
      const n = perCity.get(p.city) ?? 0
      perCity.set(p.city, n + 1)
      return n < 2
    })
    .slice(0, Number(arg('en') ?? 150))
  const cut = [Math.round(pick.length * 0.42), Math.round(pick.length * 0.88)]
  // üst boş satırlar kısalır (zıplama payı kalır); zorluk puana göre
  const fresh = pick.map((p, i): Parca => {
    const top = Math.max(0, Math.min(p.rows.findIndex((r) => r.trim() !== '') - 4, Math.min(p.a, p.b) - 5))
    return { id: p.id, city: p.city, tier: i < cut[0] ? 3 : i < cut[1] ? 2 : 1, sec: p.sec, a: p.a - top, b: p.b - top, rows: p.rows.slice(top) }
  })
  const list = [...GUNLUK_PARCALAR, ...fresh]
  writeFileSync(
    'game/gunlukParcalar.ts',
    `import type { Parca } from './gunlukParkur'\n\n/** Günün Parkurları'nın kanıtlı parçaları. Elle düzenlenmez: \`npx tsx scripts/gunluk-parca.ts\` yazar. SIRA DEĞİŞMEZ, yeni parça sona eklenir. */\n// prettier-ignore\nexport const GUNLUK_PARCALAR: Parca[] = [\n${list.map((p) => `  ${JSON.stringify(p)},`).join('\n')}\n]\n`,
  )
  // havuz büyüyünce yaşanan günlerin parkuru kaymasın: eski boy iki gün sonrasına dek geçerli kalır
  if (fresh.length && GUNLUK_PARCALAR.length) {
    const day = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)
    const file = 'game/gunlukParkur.ts'
    const src = readFileSync(file, 'utf8')
    const next = src.replace("['9999-12-31', GUNLUK_PARCALAR.length]", `['${day}', ${GUNLUK_PARCALAR.length}], ['9999-12-31', GUNLUK_PARCALAR.length]`)
    if (next === src) throw new Error(`${file}: PARCA_POOL satırı bulunamadı, ['${day}', ${GUNLUK_PARCALAR.length}] elle eklenmeli`)
    writeFileSync(file, next)
  }
  console.log(`${list.length} parça (${fresh.length} yeni); kademeler ${[1, 2, 3].map((t) => list.filter((p) => p.tier === t).length).join('/')}`)
} else {
  const at = process.argv.indexOf('--gun')
  const start = (at > 0 && process.argv[at + 1]) || new Date().toISOString().slice(0, 10)
  let bad = 0
  for (let d = 0; d < Number(arg('n') ?? 1); d++) {
    if (d % parts !== part) continue
    const day = new Date(Date.parse(`${start}T00:00:00Z`) + d * 86_400_000).toISOString().slice(0, 10)
    for (const k of PARKUR_KINDS) {
      const c = gunlukParkur(k, day)
      // bayraktan bayrağa: uzun haritada tek arama gereksiz yere katlanır, her ayak bir öncekinin vardığı durumdan sürer
      const level = challengeLevel(c)
      const flags = new World(level).checkpoints.map((f) => f.x).sort((x, y) => x - y)
      let start: Snapshot | undefined
      let stuck = -1
      let ms = 0
      let sec = 0
      for (let i = 0; i <= flags.length && stuck < 0; i++) {
        const x = flags[i]
        // varış durumu hedef sınanırken yakalanır: `r.world` aramanın son açtığı dalda kalır
        let at: Snapshot | undefined
        const reached = (w: World) => {
          const ok = w.player.x + w.player.w > x && w.player.x < x + 128
          if (ok) at ??= snapshot(w)
          return ok
        }
        const r = solve(level, { exitOnly: true, budget: 6000, start, ...(x !== undefined ? { goal: { x, y: 0, aim: false, reached } } : {}) })
        ms += r.ms
        if (r.ms > 6000) console.log(`     yavaş ayak: ${parkurParcalari(day)[k][i]?.id} ${r.ms} ms`)
        if (!r.won) stuck = i
        sec = at?.time ?? r.best
        start = at
      }
      if (stuck >= 0) bad++
      console.log(`${stuck < 0 ? 'OK  ' : 'FAIL'} ${day} ${k.padEnd(6)} ${c.level.padEnd(12)} ${c.map![0].length}x${c.map!.length} çözücü ${sec.toFixed(1)} sn · par ${c.par} · altın ${c.gold} · ${ms} ms${stuck >= 0 ? ` · takıldığı parça: ${parkurParcalari(day)[k][stuck]?.id}` : ''}`)
    }
  }
  process.exit(bad ? 1 : 0)
}
