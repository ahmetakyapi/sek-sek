/**
 * Yeniden doğuş denetimi: oyuncu hangi bayrakta, hangi düğme / anahtar durumuyla ölürse ölsün
 * oradan çıkışa varabiliyor mu? (verify-levels bölümü hiç ölmeden çözer; bu, ölümden sonrasını kanıtlar.)
 *
 * İş listesi kapanışı (`respawn-kapanis.ts`): her (bayrak, durum) çiftinde oyuncu öldürülüp yeniden doğurulur ve yalnız SONRAKİ bayrağa
 * (son bayraktan meydan kapısına, kapıdan çıkışa) dek çözülür; varılan her yeni (bayrak, durum) çifti iş listesine girer. Her çift
 * bir sonrakine, son çift çıkışa vardığı için "her bayrakta, her durumda doğan çıkışa varır" kapanışla kanıtlanır; her adım yalnız
 * bir parça çözer (eskisi her çifti çıkışa dek çözüyordu: harita × bayrak sayısı).
 * Kullanım: node scripts/kos.mjs scripts/verify-respawn.ts [şehir]   (EXTRA: bir varıştan sonra toplanan ek durum sayısı, varsayılan: plaka ya da anahtar varsa 150, yoksa 0)
 */
// Avrupa Defteri de doğrulanır (ALL_LEVELS: Türkiye + Avrupa)
import { ALL_LEVELS as LEVELS } from '../game/levels'
import { World, restore, snapshot, type Snapshot } from '../game/sim'
import { T } from '../game/types'
import { closure, stageOfIndex, type Item } from './respawn-kapanis'
import { solve, stateSpots } from './solver'

interface Spot extends Item {
  snap: Snapshot | null
  switchOn: boolean
  hasKey: boolean
}

let failed = false
const only = process.argv[2]
const budget = Number(process.env.BUDGET ?? 9000)
// a level without plates or a key has one state per flag: stop at the first arrival; otherwise keep collecting other states
const extraOf = (w: World) => (process.env.EXTRA !== undefined ? Number(process.env.EXTRA) : w.plates.length || w.keyBox || stateSpots(w).length ? 150 : 0)
for (const level of LEVELS.filter((l) => !only || l.id === only)) {
  const t0 = Date.now()
  const w0 = new World(level)
  const cpCount = w0.checkpoints.length
  const extra = extraOf(w0)
  // flags left of the gate come before the gate stage, the square road's flags after it (checkpoint indexes run over the whole map)
  const before = w0.warp ? w0.checkpoints.filter((c) => c.x < w0.warp!.x).length : cpCount
  const exitStage = cpCount + 2
  const flagOf = (stage: number) => (stage > before + 1 ? stage - 1 : stage)
  const label = (s: Spot) => `${s.stage === before + 1 ? 'meydan varışı' : `bayrak ${flagOf(s.stage)}`} (düğme ${s.switchOn ? 'açık' : 'kapalı'}, anahtar ${s.hasKey ? 'var' : 'yok'}${s.id.length > 4 ? `, düzenek ${s.id.slice(4)}` : ''})`
  const start: Spot = { stage: 0, id: 'start', snap: null, switchOn: false, hasKey: false }
  const respawned = (item: Spot): Snapshot | undefined => {
    if (!item.snap) return undefined
    const w = new World(level)
    w.boss = null
    restore(w, item.snap)
    w.respawn()
    return snapshot(w)
  }
  const toSpot = (a: { index: number; switchOn: boolean; hasKey: boolean; mark: string; snap: Snapshot }): Spot => ({ stage: stageOfIndex(a.index, before), id: `${+a.switchOn}${+a.hasKey}${+a.snap.chestOpen}${+a.snap.doorOpen}${a.mark}`, snap: a.snap, switchOn: a.switchOn, hasKey: a.hasKey })
  // a flag the first-found paths skip (a side perch): aimed search from the items before it, at most 3 tries
  const rescue = (stage: number, from: Spot[]): Spot[] => {
    const index = stage <= before ? stage - 1 : stage - 2
    const cp = w0.checkpoints.find((c) => c.index === index)
    if (stage === before + 1 || !cp) return []
    const goal = { x: cp.x, y: cp.y + T, reached: (w: World) => w.checkpoints.find((c) => c.index === index)?.active === true }
    for (const item of from.slice(0, 3)) {
      const r = solve(level, { segment: { extra: 0 }, budget, start: respawned(item), goal })
      const got = r.arrivals.filter((a) => a.index === index).map(toSpot)
      if (process.env.AYRINTI) console.error(`  kurtarma bayrak ${flagOf(stage)} ← ${label(item)} → ${r.expanded} açılım · ${got.length} varış`)
      if (got.length) return got
    }
    return []
  }
  const want = Array.from({ length: cpCount + 1 }, (_, i) => i + 1)
  const res = closure(start, (item) => {
    const from = respawned(item)
    const ti = Date.now()
    const r = solve(level, { segment: { extra }, budget, start: from })
    const arrivals = r.arrivals.map(toSpot)
    if (process.env.AYRINTI) console.error(`  durum ${label(item as Spot)} → ${r.expanded} açılım · ${Date.now() - ti} ms · varış ${arrivals.map((a) => a.stage).join(',')}${r.won ? ' · çıkış' : ''}`)
    return { arrivals, exit: r.won, note: `takılır @${Math.floor(r.far.x / T)},${Math.floor(r.far.y / T)}` }
  }, want, rescue)
  const bad = res.failures.map((f) => `${label(f.item)} → ${f.note}`)
  // every flag and the gate must be arrived at at least once (a flag nobody can reach is not a respawn point worth trusting)
  const seen = res.seen.size
  const missing = seen < cpCount + 1
  if (bad.length || missing || !res.exit) failed = true
  console.log(`${bad.length || missing || !res.exit ? 'FAIL' : 'OK  '} ${level.name.padEnd(9)} doğuş noktası ${seen}/${cpCount + 1} · denenen durum ${res.tried} · ${Date.now() - t0} ms`)
  for (const b of bad) console.log('  - ' + b)
  if (missing) for (let s = 1; s < exitStage; s++) if (!res.seen.has(s)) console.log(`  - ${s === before + 1 ? 'meydan kapısına' : `bayrak ${flagOf(s)}`} hiç varılamadı`)
  if (!res.exit) console.log('  - çıkışa hiç varılamadı')
}
process.exit(failed ? 1 : 0)
