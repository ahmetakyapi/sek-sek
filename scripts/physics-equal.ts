/**
 * Fizik eşitliği: çalışma ağacındaki motor eski şehirlerde yayındaki sürümle bire bir aynı mı oynuyor (dakikalar; bütün şehirleri
 * çözücüyle taramak saatler sürer). İki sürümde her şehrin her bayrak, tabela ve başlangıcından aynı tohumlu rastgele tuşlarla
 * 10 sn oynanır, oyuncunun her adımdaki yeri ve hızı özetlenir. Özet ve harita aynıysa eski çözücü kanıtı geçerlidir.
 *   npx tsx scripts/physics-equal.ts [şehir ...] [--taban origin/main]     fark varsa çıkış kodu 1
 * Sınırı: boss davranışını (bossbot) ve düşmanları (verify-enemies) ölçmez; rastgele tuşun varmadığı yeri görmez.
 */
import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type * as Levels from '../game/levels'
import type * as Sim from '../game/sim'
import type * as Types from '../game/types'

const JOBS = Number(process.env.JOBS ?? 2)
const STEPS = 1200

/** Tek sürümün özeti: `root` altındaki oyunla, `part`/`of` diliminin şehirleri */
async function digest(root: string, part: number, of: number, only: string[]) {
  const load = <T>(f: string) => import(pathToFileURL(join(root, 'game', f)).href) as Promise<T>
  const { ALL_LEVELS } = await load<typeof Levels>('levels.ts')
  const { World } = await load<typeof Sim>('sim.ts')
  const { emptyInput } = await load<typeof Types>('types.ts')
  const list = ALL_LEVELS.filter((l) => !only.length || only.includes(l.id)).filter((_, i) => i % of === part)
  for (const l of list) {
    const map = createHash('md5').update(JSON.stringify([l.map, l.wind ?? 0])).digest('hex').slice(0, 8)
    const starts = l.map.flatMap((r, y) => [...r].flatMap((c, x) => ('F?P'.includes(c) ? [[x, y]] : [])))
    const runs = starts.map(([tx, ty], k) => {
      let s = k * 7919 + 13
      const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296
      const w = new World(l)
      const h = createHash('md5')
      w.player.x = tx * 16 + 2
      w.player.y = (ty + 1) * 16 - w.player.h
      let inp = emptyInput()
      for (let i = 0, left = 0; i < STEPS; i++) {
        let jumpPressed = false
        let dashPressed = false
        if (left-- <= 0) {
          left = 8 + Math.floor(rnd() * 50)
          const d = rnd()
          inp = { ...emptyInput(), right: d < 0.62, left: d > 0.8, jump: rnd() < 0.6, up: rnd() < 0.2, down: rnd() < 0.08 }
          jumpPressed = inp.jump
          dashPressed = rnd() < 0.22
        }
        w.step(1 / 120, { ...inp, jumpPressed, dashPressed })
        w.events = []
        const p = w.player
        h.update(`${p.x},${p.y},${p.vx},${p.vy},${p.dead};`)
      }
      return `${tx},${ty}:${h.digest('hex').slice(0, 8)}`
    })
    console.log([l.id, map, ...runs].join(' '))
  }
}

const args = process.argv.slice(2)
if (args[0] === '--ozet') {
  await digest(args[1], Number(args[2]), Number(args[3]), args.slice(4))
} else {
  const at = args.indexOf('--taban')
  const base = at >= 0 ? args.splice(at, 2)[1] : 'origin/main'
  const root = fileURLToPath(new URL('..', import.meta.url))
  const dir = mkdtempSync(join(tmpdir(), 'fizik-'))
  const self = 'scripts/physics-equal.ts'
  try {
    execFileSync('sh', ['-c', 'git archive "$1" game lib tsconfig.json package.json | tar -x -C "$2"', 'sh', base, dir], { cwd: root })
    symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'))
    mkdirSync(join(dir, 'scripts'))
    copyFileSync(join(root, self), join(dir, self))
    const run = (cwd: string, part: number) =>
      new Promise<string>((ok, fail) => {
        const p = spawn('npx', ['tsx', self, '--ozet', cwd, String(part), String(JOBS), ...args], { cwd, stdio: ['ignore', 'pipe', 'inherit'] })
        let out = ''
        p.stdout.on('data', (d) => (out += d))
        p.on('close', (code) => (code ? fail(new Error(`özet koşusu düştü (${code})`)) : ok(out)))
      })
    const all = async (cwd: string) => {
      const out = await Promise.all(Array.from({ length: JOBS }, (_, i) => run(cwd, i)))
      return new Map(out.join('').split('\n').filter(Boolean).map((r) => [r.split(' ')[0], r.split(' ').slice(1)]))
    }
    const before = await all(dir)
    const now = await all(root)
    const bad = [...before].flatMap(([id, a]) => {
      const b = now.get(id)
      if (!b) return [`${id}: şehir kalkmış`]
      if (a[0] !== b[0]) return [`${id}: harita değişmiş (verify-all ister)`]
      const diff = a.slice(1).filter((r, i) => r !== b[i + 1]).map((r) => r.split(':')[0])
      return diff.length ? [`${id}: ${diff.length} yerde farklı oynuyor (ilk karolar ${diff.slice(0, 4).join(' ')})`] : []
    })
    const n = [...before.values()].reduce((m, a) => m + a.length - 1, 0)
    console.log(bad.length ? `FARK\n${bad.join('\n')}` : `AYNI · ${before.size} şehir, ${n} başlangıç · taban ${base}`)
    process.exitCode = bad.length ? 1 : 0
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
