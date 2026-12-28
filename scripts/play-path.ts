/** Çözücünün yolunu girişlere çevirir: `autoplay.ts` (föy) ve `film.ts` (yenilik filmi) gerçek oyunda aynı yolu oynatır. */
import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ALL_LEVELS } from '../game/levels'
import { World, restore, snapshot } from '../game/sim'
import { T, type Input } from '../game/types'
import { holdPlates, runMacro, solve, type Macro } from './solver'

/** her adımın girişi ve sonundaki yer: tarayıcıdaki dünya bununla sürülür */
export function record(id: string) {
  const level = ALL_LEVELS.find((l) => l.id === id)
  if (!level) throw new Error(`şehir yok: ${id}`)
  const dir = join(tmpdir(), 'seksek-yol')
  mkdirSync(dir, { recursive: true })
  const cached = readdirSync(dir).filter((n) => n.startsWith(`${id}-full-`) && n.endsWith('.json')).map((f) => () => {
    // yarım yazılmış yol dosyası: yok sayılır, sıradaki yola ya da çözücüye geçilir
    try { return JSON.parse(readFileSync(join(dir, f), 'utf8')) as Macro[] | null } catch { return null }
  })
  const fresh = () => {
    const r = solve(level, { exitOnly: true, budget: 12000, trace: true })
    if (!r.won) throw new Error(`${id}: çözücü bu haritada çıkışa yol bulamadı`)
    const file = join(dir, `${id}-full-oyna.json`)
    writeFileSync(`${file}.${process.pid}`, JSON.stringify(r.path))
    renameSync(`${file}.${process.pid}`, file)
    return r.path
  }
  for (const read of [...cached, fresh]) {
    const path = read()
    if (!path) continue
    const w = new World(level)
    w.enemies.length = 0
    w.turrets.length = 0
    w.boss = null
    const inputs: Input[] = []
    const at: number[][] = []
    const moments: string[] = []
    const step = w.step.bind(w)
    w.step = (dt, input) => {
      step(dt, input)
      inputs.push({ ...input })
      at.push([w.player.x, w.player.y, w.player.vx, w.player.vy].map((v) => +v.toFixed(2)))
    }
    for (const m of path) {
      restore(w, snapshot(w))
      holdPlates(w)
      const deaths = w.deaths
      runMacro(w, m, () => {
        for (const e of w.events) if (e.type === 'harika' || e.type === 'marvel') moments.push(`${(inputs.length / 120).toFixed(1)} ${e.kind}`)
        w.events.length = 0
      })
      if (w.deaths > deaths) break
    }
    if (w.complete) return { inputs, at, moments }
  }
  throw new Error(`${id}: bulunan yol yeniden oynatılınca çıkışa varmadı`)
}

/**
 * Elle yazılmış sahne: yolcu `[sütun, satır]` karosunda başlar, sonra tuşlar sırayla basılı tutulur. Her adım `tuşlar` + saniye:
 * `R` sağ, `L` sol, `U` yukarı, `D` aşağı, `J` zıpla (adımın başında basılır), `X` dash, `.` bekle. Örnek: `.0.4 R0.8 RJ0.35 R1`.
 */
export function act(id: string, [col, row]: [number, number], keys: string) {
  const level = ALL_LEVELS.find((l) => l.id === id)
  if (!level) throw new Error(`şehir yok: ${id}`)
  const w = new World(level)
  w.enemies.length = 0
  w.turrets.length = 0
  w.boss = null
  const start = { x: col * T + 2, y: (row + 1) * T - w.player.h, vx: 0, vy: 0 }
  Object.assign(w.player, start)
  const inputs: Input[] = []
  const at: number[][] = []
  const moments: string[] = []
  for (const part of keys.trim().split(/\s+/)) {
    const [, held, sec] = part.match(/^([RLUDJX.]+?)(\d*\.?\d+)$/) ?? []
    if (!held) throw new Error(`${id}: anlaşılmayan adım ${part}`)
    for (let n = Math.round(Number(sec) * 120), k = 0; k < n; k++) {
      const has = (c: string) => held.includes(c)
      const input: Input = { left: has('L'), right: has('R'), up: has('U'), down: has('D'), jump: has('J'), jumpPressed: has('J') && k === 0, dashPressed: has('X') && k === 0 }
      w.step(1 / 120, input)
      inputs.push(input)
      at.push([w.player.x, w.player.y, w.player.vx, w.player.vy].map((v) => +v.toFixed(2)))
      for (const e of w.events) if (['harika', 'marvel', 'death', 'pickup'].includes(e.type)) moments.push(`${(inputs.length / 120).toFixed(1)} ${'kind' in e ? e.kind : e.type}`)
      w.events.length = 0
    }
  }
  return { inputs, at, moments, start }
}
