/**
 * Parça laboratuvarı (24 Aralık 2026). `verify-part` "geçilir mi" der; bu araç "neden, nasıl" der. Üç işi var, hepsi hem şehrin kendi
 * haritasında hem de küçük bir deneme haritasında (`--harita=<dosya>`: düz metin, satır satır) çalışır:
 *
 *   node scripts/run.mjs scripts/part-lab.ts <şehir> [n | hepsi] --sil=ŝ          mekanik GEREKLİ mi: karolar silinince parça geçilmemeli
 *        [--yerine='#']                                                          silinen karonun yerine konan (varsayılan boşluk)
 *   node scripts/run.mjs scripts/part-lab.ts <şehir> [n | hepsi] --iz [--zayif]   çözücünün yolu: ayak yeri, tuş, olay, süre
 *   node scripts/run.mjs scripts/part-lab.ts <şehir> --yer=12,19 --oyna='0.3:r 0.5:rz 0.2:x'
 *        tuş tuş oynatır (saniye:tuşlar; l r u d yön, z zıpla, x dash, boş bekler) ve her olayı saniyesi ve yeriyle yazar
 *
 * Deneme haritasında `P` yoksa ilk satırın altındaki ilk zemine, `E` yoksa sağa eklenen düzlüğe konur. Ok, düşman ve boss kapalıdır
 * (`--ok`: oklar açık kalır). `--saat=2.5`: oynatmadan önce dünya bu kadar bekler (ritim, dişli, sarkaç evresi).
 */
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { ALL_LEVELS } from '../game/levels'
import { World, restore } from '../game/sim'
import { T, emptyInput, type LevelDef } from '../game/types'
import { holdPlates, runMacro, solve, type Macro } from './solver'
import { asWeak, partsOf, walk, type Leg } from './verify-part'

/** haritanın [from, to) sütunlarındaki `tiles` karolarının yerine `put` */
export const strip = (map: string[], tiles: string, put = ' ', from = 0, to = Infinity) =>
  map.map((r) => [...r].map((c, x) => (x >= from && x < to && tiles.includes(c) ? put : c)).join(''))

/** deneme haritasını oynanır yapar: satırlar eşit boy, eksik başlangıç ve çıkış eklenir */
export function sandbox(text: string): string[] {
  const rows = text.replace(/\n+$/, '').split('\n')
  const wide = Math.max(...rows.map((r) => r.length))
  let map = rows.map((r) => r.padEnd(wide))
  const stand = (x: number) => map.findIndex((r, y) => y > 0 && r[x] === '#' && map[y - 1][x] === ' ')
  if (!map.some((r) => r.includes('P'))) {
    const x = [...Array(wide).keys()].find((i) => stand(i) > 0) ?? 0
    map = map.map((r, y) => (y === stand(x) - 1 ? r.slice(0, x) + 'P' + r.slice(x + 1) : r))
  }
  if (!map.some((r) => r.includes('E'))) {
    const floor = map.findIndex((r) => r[wide - 1] === '#')
    const top = floor < 0 ? map.length - 1 : floor
    map = map.map((r, y) => r + (y >= top ? '######' : y === top - 1 ? '    E ' : '      '))
  }
  return map
}

/** "0.3:r 0.5:rz 0.2:x 1:" → adımlar */
export const parseKeys = (text: string) =>
  text.trim().split(/\s+/).map((part) => {
    const [sec, keys = ''] = part.split(':')
    if (!(Number(sec) > 0) || /[^lrudzx]/.test(keys)) throw new Error(`anlaşılmayan adım: ${part} (örnek 0.4:rz)`)
    return { sec: Number(sec), keys }
  })

const args = process.argv.slice(2)
const val = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3)
const has = (k: string) => args.includes(`--${k}`)
const col = (px: number) => (px / T).toFixed(1)

/** dünyanın olayları tek satırda: kare kare tekrarlanan sesler dışarıda */
const names = (w: World) => (w.events as Array<{ type: string; kind?: string }>).map((e) => (e.type === 'harika' || e.type === 'marvel' ? e.kind! : e.type)).filter((n) => !['gearTick', 'step', 'land', 'jump', 'dust'].includes(n))

function show(m: Macro) {
  if (m.wait) return `bekle ${m.wait}`
  const way = ['sol', 'dur', 'sağ'][m.dir + 1]
  return `${way} ${m.hold}${m.repeat ? ' sekerek' : m.jump ? ` zıp ${m.jump}` : ''}${m.jump2 ? `+${m.jump2}` : ''}${m.dashAt ? ` dash ${m.dashAt} (${m.dashDir})` : ''}`
}

/** bir bayraktan ötekine çözücünün yolunu adım adım yazar */
function trace(level: LevelDef, leg: Leg) {
  const reached = (q: World) => Math.abs(q.player.x - leg.aim.x) < 20 && Math.abs(q.player.y - leg.aim.y) < 34
  const r = solve(level, { exitOnly: true, trace: true, budget: 9000, start: leg.start, goal: { x: leg.aim.x, y: leg.aim.y, reached, aim: false } })
  const w = new World(level)
  w.enemies.length = w.turrets.length = 0
  w.boss = null
  restore(w, leg.start)
  const t0 = w.time
  let waited = 0
  console.log(`  bayrak ${leg.from} → ${col(leg.aim.x)},${col(leg.aim.y)}${r.path.length ? '' : ' (yol yeniden bulunamadı)'}`)
  for (const m of r.path) {
    holdPlates(w)
    const at = `${col(w.player.x + w.player.w / 2)},${col(w.player.y + w.player.h)}`
    const t = w.time
    const seen: string[] = []
    runMacro(w, m, () => {
      seen.push(...names(w))
      w.events.length = 0
    })
    if (m.wait) waited += w.time - t
    console.log(`    ${(t - t0).toFixed(1).padStart(5)} sn  ${at.padEnd(11)} ${show(m)}${seen.length ? `  [${[...new Set(seen)].join(' ')}]` : ''}`)
  }
  console.log(`    ${(w.time - t0).toFixed(1).padStart(5)} sn  (bekleyerek ${waited.toFixed(1)})`)
}

function play(level: LevelDef) {
  const w = new World(level)
  w.enemies.length = 0
  if (!has('ok')) w.turrets.length = 0
  w.boss = null
  const p = w.player
  const at = val('yer')?.split(',').map(Number)
  if (at) Object.assign(p, { x: at[0] * T + T / 2 - p.w / 2, y: (at[1] + 1) * T - p.h })
  for (let i = 0; i < Number(val('saat') ?? 0) * 120; i++) w.step(1 / 120, emptyInput())
  w.events.length = 0
  let t = 0
  for (const s of parseKeys(val('oyna')!)) {
    for (let i = 0; i < Math.round(s.sec * 120); i++) {
      const k = (c: string) => s.keys.includes(c)
      w.step(1 / 120, { ...emptyInput(), left: k('l'), right: k('r'), up: k('u'), down: k('d'), jump: k('z'), jumpPressed: k('z') && i === 0, dashPressed: k('x') && i === 0 })
      t += 1 / 120
      const seen = names(w)
      w.events.length = 0
      if (seen.length) console.log(`      ${t.toFixed(2)} sn  ${col(p.x + p.w / 2)},${col(p.y + p.h)}  ${seen.join(' ')}`)
    }
    console.log(`${`${s.sec}:${s.keys}`.padEnd(8)} → ${col(p.x + p.w / 2)},${col(p.y + p.h)}  ${p.dead ? 'öldü' : p.grounded ? 'yerde' : 'havada'}  hız ${Math.round(p.vx)},${Math.round(p.vy)}${w.deaths ? `  ölüm ${w.deaths}` : ''}${w.complete ? '  ÇIKIŞ' : ''}`)
  }
}

async function main() {
  const rest = args.filter((a) => !a.startsWith('--'))
  const file = val('harita')
  const base = file ? ALL_LEVELS[0] : ALL_LEVELS.find((l) => l.id === rest[0])
  if (!base) throw new Error(`şehir yok: ${rest[0]}`)
  const level: LevelDef = file ? { ...base, id: 'deneme', wind: 0, map: sandbox(readFileSync(file, 'utf8')) } : base
  if (val('oyna') !== undefined) return play(level)
  const w = new World(level)
  const before = w.warp ? w.checkpoints.filter((c) => c.x < w.warp!.x).length : w.checkpoints.length
  const parts = file ? [{ n: 1, from: 0, startStage: 0, endStage: null, square: false }] : await partsOf(level)
  const pick = Number(rest[file ? 0 : 1]) || 0
  const tiles = val('sil')
  let open = 0
  for (const p of parts.filter((q) => !pick || q.n === pick)) {
    const name = `${level.id} parça ${p.n}${p.square ? ' (meydan)' : ''}`
    const to = parts[p.n]?.from ?? Infinity
    if (tiles && !level.map.some((r) => [...r.slice(p.from, to)].some((c) => tiles.includes(c)))) {
      console.log(`${name}: "${tiles}" bu parçada yok`)
      continue
    }
    const l = tiles ? { ...level, map: strip(level.map, tiles, val('yerine') ?? ' ', p.from, to) } : level
    const legs: Leg[] = []
    const go = () => walk(l, before, p.endStage, false, (leg) => leg.from >= p.startStage && legs.push(leg))
    const r = has('zayif') ? asWeak(go) : go()
    const passed = p.endStage === null ? r.stage === before + 2 : r.stage >= p.endStage
    if (tiles && passed) open++
    console.log(`${name}: ${tiles ? (passed ? `KESTİRME, "${tiles}" olmadan da geçiliyor` : `"${tiles}" gerekli`) : passed ? 'geçilir' : 'takılır'} · ${r.segments.filter((s) => s.from >= p.startStage).reduce((t, s) => t + s.time, 0).toFixed(1)} sn${r.stuck ? ` · ${r.stuck}` : ''}`)
    if (has('iz') || (tiles && passed)) for (const leg of legs) has('zayif') ? asWeak(() => trace(l, leg)) : trace(l, leg)
  }
  if (open) process.exit(1)
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) void main()
