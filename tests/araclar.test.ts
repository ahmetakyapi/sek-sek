import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ALL_LEVELS } from '../game/levels'
import { World } from '../game/sim'
import type { LevelDef } from '../game/types'
import { FAIL_AT, columns, plain, similar } from '../scripts/benzerlik'
import { defaultJobs, runJobs } from '../scripts/kosucu'
import { parseKeys, sandbox, strip } from '../scripts/parca-lab'
import { partStages } from '../scripts/parca'
import { closure, stageOfIndex, type Item } from '../scripts/respawn-kapanis'
import { solve } from '../scripts/solver'
import { parseWave, waveArgs } from '../scripts/sehir-dalgasi'
import { lint } from '../scripts/tasarim-denetim'
import { limitMs, slowTests } from '../scripts/yavas-test'

// Developer tooling of the city pipeline (18 Dec 2026): runner, design lint, layout similarity, slow test guard, city waves.

describe('kosucu: machine-aware runner', () => {
  it('worker count: JOBS wins, otherwise free cores clamped to [1, cpus - 1]', () => {
    expect(defaultJobs({ JOBS: '2' }, 10, 30)).toBe(2)
    expect(defaultJobs({}, 10, 0.5)).toBe(9)
    expect(defaultJobs({}, 10, 6.2)).toBe(3)
    expect(defaultJobs({}, 10, 35)).toBe(1)
  })
  it('a hanging step ends as TIMEOUT and is killed; FAIL lines and exit codes fail the step', async () => {
    const t0 = Date.now()
    const job = (mode: string) => ({ group: 'g', label: mode, script: '../tests/yardim/uyku', args: [mode] })
    vi.stubEnv('SIRA', '0') // the machine's queue may be full of other work
    const [hang, line, code] = await runJobs([job('uyu'), job('fail-satiri'), job('kod')], { jobs: 3, timeoutSec: 2 })
    expect(hang.status).toBe('timeout')
    expect(hang.log).toContain('TIMEOUT')
    expect(line.status).toBe('fail')
    expect(code.status).toBe('fail')
    expect(code.code).toBe(3)
    expect(Date.now() - t0).toBeLessThan(15_000)
  })
})

describe('kos and sira: one queue for the whole machine', () => {
  afterEach(() => vi.unstubAllEnvs())
  it('never more scripts at once than slots; a dead owner does not keep its slot', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sira-'))
    // browser slots: half the cores; one of them is held by a process that no longer exists
    writeFileSync(join(dir, 'tarayici-0'), String(spawnSync('true').pid))
    const code = `const s = await import(${JSON.stringify(join(process.cwd(), 'scripts/sira.mjs'))}); const free = await s.takeSlot('tarayici'); console.log('+'); await new Promise(r => setTimeout(r, 150)); console.log('-'); free()`
    const max = Math.max(1, Math.floor((await import('node:os')).availableParallelism() / 2))
    let now = 0
    let top = 0
    let ended = 0
    await Promise.all(Array.from({ length: max + 3 }, () => new Promise<void>((done) => {
      const p = spawn(process.execPath, ['--input-type=module', '-e', code], { env: { ...process.env, SIRA: '1', SIRA_DIZIN: dir } })
      p.stdout.on('data', (d) => { for (const c of String(d)) { if (c === '+') top = Math.max(top, ++now); if (c === '-') now--, ended++ } })
      p.on('close', () => done())
    })))
    expect(ended).toBe(max + 3)
    expect(top).toBeLessThanOrEqual(max)
  })
  it('a bundled script still knows its own file and its arguments', () => {
    const file = join(mkdtempSync(join(tmpdir(), 'kos-')), 'a.ts')
    writeFileSync(file, "import { pathToFileURL } from 'node:url'\nconsole.log(import.meta.url === pathToFileURL(process.argv[1]).href, process.argv[2])")
    const r = spawnSync(process.execPath, ['scripts/kos.mjs', file, 'panama'], { env: { ...process.env, SIRA: '0' }, encoding: 'utf8' })
    expect(r.stdout.trim()).toBe('true panama')
  })
})

const level = (rows: string[]): LevelDef => {
  const w = Math.max(...rows.map((r) => r.length))
  return { ...ALL_LEVELS[0], id: 'deneme', parts: undefined, map: rows.map((r) => r.padEnd(w)) }
}
const rules = (rows: string[]) => lint(level(rows)).map((f) => f.rule)
const sky = (n: number) => Array<string>(n).fill('')

describe('tasarim-denetim: design lint', () => {
  it('a plain map has no findings', () => {
    expect(rules([...sky(8), ' P        F          E ', '#######################', '#######################'])).toEqual([])
  })
  it('flags: in the air, inside a wall, under a ceiling, inside a chimney', () => {
    expect(rules([...sky(8), ' P     n         E ', '#####   ###########', '###################'])).toContain('kisi-havada')
    expect(rules([...sky(8), ' P     F         E ', '#####   ###########', '###################'])).toContain('bayrak-havada')
    expect(rules([...sky(8), ' P    #F#        E ', '###################', '###################'])).toContain('bayrak-duvarda')
    expect(rules([...sky(7), '       #           ', ' P     F         E ', '###################', '###################'])).toContain('bayrak-tavan')
    const shaft = ['   #   #', '   #   #', '   #   #', '   #   #', '   #   #']
    expect(rules([...sky(3), ...shaft.map((r) => r.padEnd(19)), ' P #  F#         E ', '###################'])).toContain('bayrak-baca')
  })
  it('arrow traps: a line that reaches a flag, two traps facing each other', () => {
    expect(rules([...sky(8), ' P   F      <     E ', '####################'])).toContain('ok-hatti')
    expect(rules([...sky(6), '   #>      <#       ', '   #        #       ', ' P #        #     E ', '####################'])).toContain('ok-karsilikli')
  })
  it('spikes: crumbling stone on an open spike row, a wide pit in a low corridor', () => {
    expect(rules([...sky(8), ' P                E ', '#####XXX############', '##### ^^^###########', '####################'])).toContain('catlak-diken')
    // ceiling 3 tiles above the standing row over the whole span, open 4-wide pit
    const low = [...sky(4), '####################', '                    ', '                    ', ' P                E ', '#######    #########', '#######^^^^#########', '####################']
    expect(rules(low)).toContain('alcak-cukur')
    // tide water over the pit (Petra) is a mechanic to read, not a jump under the ceiling
    expect(rules(low.map((r) => (r === '#######    #########' ? '#######AAAA#########' : r)))).not.toContain('alcak-cukur')
    // the same pit under open sky is fine
    expect(rules([...sky(5), '', '', ' P                E ', '#######    #########', '#######^^^^#########', '####################'])).not.toContain('alcak-cukur')
  })
  it('a plank lid on a climbed shaft reads as a ceiling (Brussels, 22 Dec 2026)', () => {
    const shaft = (lid: string) => [...sky(3), ' P    ########' + lid + '#####E ', ...Array<string>(5).fill('      ########   #####  '), '                 #####  ', '########################']
    expect(rules(shaft('==='))).toContain('baca-kapak')
    expect(rules(shaft('   '))).not.toContain('baca-kapak')
  })
  it('solver cost: a swing rope and a moving platform in one part', () => {
    const rows = [...sky(4), '   ######       ', '      ö         ', '      ö         ', '      ö         ', '            |M |', ' P            E ', '####      ######', '################']
    expect(rules(rows)).toContain('cozucu-sarkac-M')
  })
})

describe('respawn-kapanis: work-list closure of verify-respawn', () => {
  const at = (stage: number, id = 'a'): Item => ({ stage, id })
  it('stage order: flags before the gate, the gate, flags behind the gate', () => {
    // 3 flags left of the gate: indexes 0..2 -> stages 1..3, gate (-1) -> 4, the next flag index 3 -> stage 5
    expect([0, 1, 2, -1, 3, 4].map((i) => stageOfIndex(i, 3))).toEqual([1, 2, 3, 4, 5, 6])
  })
  it('every (stage, state) pair is expanded once; a skipped flag still counts at the stage reached', () => {
    const calls: string[] = []
    const r = closure(at(0), (it) => {
      calls.push(`${it.stage}${it.id}`)
      if (it.stage === 0) return { arrivals: [at(1), at(3)], exit: false }
      if (it.stage === 1) return { arrivals: [at(2, 'a'), at(2, 'b'), at(3)], exit: false }
      if (it.stage === 2) return { arrivals: [at(3)], exit: false }
      return { arrivals: [], exit: true }
    })
    expect(r.failures).toEqual([])
    expect(r.exit).toBe(true)
    expect(r.tried).toBe(4)
    expect(calls).toEqual(['0a', '1a', '3a', '2a', '2b'])
    expect([...r.seen].sort()).toEqual([1, 2, 3])
  })
  it('a flag every first-found path skips is rescued by an aimed search, and then respawn-checked like the rest', () => {
    const expanded: string[] = []
    const r = closure(
      at(0),
      (it) => {
        expanded.push(`${it.stage}${it.id}`)
        if (it.stage === 0) return { arrivals: [at(1)], exit: false }
        if (it.stage === 1) return { arrivals: [at(3)], exit: false }
        if (it.stage === 2) return it.id === 'r' ? { arrivals: [at(3)], exit: false } : { arrivals: [], exit: false, note: 'stuck' }
        return { arrivals: [], exit: true }
      },
      [1, 2, 3],
      (stage, from) => (stage === 2 && from[0].stage === 1 ? [at(2, 'r')] : []),
    )
    expect(expanded).toEqual(['0a', '1a', '3a', '2r'])
    expect(r.failures).toEqual([])
    expect([...r.seen].sort()).toEqual([1, 2, 3])
    // without a rescue the flag stays unseen
    expect([...closure(at(0), (it) => (it.stage === 0 ? { arrivals: [at(3)], exit: false } : { arrivals: [], exit: true })).seen]).toEqual([3])
  })
  it('an item that arrives nowhere later and misses the exit is a failure with its note', () => {
    const r = closure(at(0), (it) => (it.stage === 0 ? { arrivals: [at(1, 'x')], exit: false } : { arrivals: [], exit: false, note: 'stuck @9,9' }))
    expect(r.failures.map((f) => [f.item.stage, f.note])).toEqual([[1, 'stuck @9,9']])
    expect(r.exit).toBe(false)
  })
})

describe('parca: part stages', () => {
  // flags at columns 20, 70, 130, 190; parts start at 0, 100, 160; the gate at 220
  const flags = [20, 70, 130, 190]
  it('each part starts at the last flag left of its first column and ends where the next part starts', () => {
    const parts = partStages([0, 100, 160, 220], flags, true)
    expect(parts.map((p) => [p.startStage, p.endStage, p.square])).toEqual([
      [0, 2, false], // level start -> flag 2 (col 70, the last flag left of col 100)
      [2, 3, false], // flag 2 -> flag 3 (col 130, the last flag left of col 160)
      [3, 5, false], // flag 3 -> the gate (stage 5, flags + 1)
      [5, null, true], // square road: from the gate arrival to the exit
    ])
  })
  it('a part without a flag of its own still progresses by one stage; no gate means the last part ends at the gate stage', () => {
    expect(partStages([0, 50, 100], [10, 120], false).map((p) => [p.startStage, p.endStage])).toEqual([
      [0, 1],
      [1, 1 + 1],
      [2, 3], // starts where the flagless part's chain ended, so no stretch is timed twice
    ])
  })
  it('a first part without a flag: the second part does not count the start stretch again (uyuni)', () => {
    expect(partStages([0, 50, 100, 150], [60, 90, 120], true).map((p) => [p.startStage, p.endStage])).toEqual([
      [0, 1],
      [1, 2],
      [2, 4],
      [4, null],
    ])
  })
})

describe('parca-lab: small maps to try one idea on', () => {
  it('strip: only the named tiles inside the columns go, every row keeps its width', () => {
    const map = ['ŝ  ŝ ŝ', '#ŝ#   ']
    expect(strip(map, 'ŝ')).toEqual(['      ', '# #   '])
    expect(strip(map, 'ŝ', '#', 1, 4)).toEqual(['ŝ  # ŝ', '###   '])
  })
  it('sandbox: a bare sketch becomes a playable level; its own start and exit are kept', () => {
    const map = sandbox('        \n        \n###  ###\n########\n')
    expect(new Set(map.map((r) => r.length)).size).toBe(1)
    const at = (c: string) => map.flatMap((r, y) => [...r].flatMap((k, x) => (k === c ? [[x, y]] : [])))
    // the start stands on the first floor, the exit on the ledge added at the right end
    expect(at('P')).toEqual([[0, 1]])
    expect(at('E')).toHaveLength(1)
    expect(map[at('E')[0][1] + 1][at('E')[0][0]]).toBe('#')
    expect(new World({ ...ALL_LEVELS[0], map }).player.y).toBeGreaterThan(0)
    expect(sandbox(' P   E \n#######')).toEqual([' P   E ', '#######'])
  })
  it('parseKeys: seconds and keys; an unknown key or a zero step is refused', () => {
    expect(parseKeys('0.3:r 0.5:rz 1:')).toEqual([{ sec: 0.3, keys: 'r' }, { sec: 0.5, keys: 'rz' }, { sec: 1, keys: '' }])
    expect(() => parseKeys('0.3:q')).toThrow('0.3:q')
    expect(() => parseKeys('0:r')).toThrow()
  })
})

describe('solver segment mode: stops at the first flag', () => {
  it('çözücü without segment mode ignores the segment cap: a flag does not stop the plain exit search', () => {
    const lv = level([...sky(8), ' P     F                              E ', '#########################################', '#########################################'])
    expect(solve(lv, { exitOnly: true, budget: 3000 }).won).toBe(true)
  })
  it('çözücü reaches flag 0 from the start and does not run on to flag 1 or the exit; the next part starts from the respawn', () => {
    const rows = [...sky(8), ' P     F        F        E ', '########################', '########################']
    const lv = level(rows)
    const first = solve(lv, { segment: { extra: 0 }, budget: 3000 })
    // a long run may skip a flag on flat ground (that is a valid arrival too), but never reaches the exit
    expect(first.arrivals[0].index).toBe(0)
    expect(first.won).toBe(false)
    const rest = solve(lv, { segment: { extra: 0 }, budget: 3000, start: first.arrivals[0].snap })
    expect(rest.arrivals.map((a) => a.index)).toContain(1)
    expect(rest.arrivals.every((a) => a.index > 0)).toBe(true)
    const last = solve(lv, { segment: { extra: 0 }, budget: 3000, start: rest.arrivals[0].snap })
    expect(last.won).toBe(true)
  })
})

describe('benzerlik: layout similarity', () => {
  it('signatures keep structure and blank decoration; floor and full walls are plain', () => {
    expect(columns(['C', '?', '#'])).toEqual(['  #'])
    expect(columns(['^', 'X', '#'])).toEqual(['^X#'])
    expect(plain('   ##')).toBe(true)
    expect(plain('#####')).toBe(true)
    expect(plain('  X##')).toBe(false)
  })
  it('a part pasted from another city fails; the same map with its own part does not match', () => {
    const k = ALL_LEVELS.find((l) => l.id === 'kathmandu')!
    const ist = ALL_LEVELS.find((l) => l.id === 'istanbul')!
    const copy = { ...ist, id: 'kopya', map: ist.map.map((r, i) => r.slice(0, 80) + k.map[i].slice(160, 320) + r.slice(80, 200)) }
    const found = similar([copy], [k, copy]).filter((m) => m.b === 'kathmandu')
    expect(found[0].structure).toBeGreaterThanOrEqual(FAIL_AT)
    expect(similar([ist], [k, ist])).toEqual([])
  })
})

describe('yavas-test: slow test guard', () => {
  const report = {
    testResults: [
      {
        name: '/r/tests/a.test.ts',
        assertionResults: [
          { fullName: 'günlük havuzu', duration: 21_000, status: 'passed' },
          { fullName: 'çözücü köprüyü geçer', duration: 15_000, status: 'passed' },
          { fullName: 'hızlı', duration: 40, status: 'passed' },
        ],
      },
    ],
  }
  it('a slow non-solver test is reported, solver tests are allowed', () => {
    expect(slowTests(report, 5000, '/r/')).toEqual([{ file: 'tests/a.test.ts', name: 'günlük havuzu', ms: 21_000 }])
  })
  it('the limit stretches with the load, never shrinks', () => {
    expect(limitMs(5000, 2, 10)).toBe(5000)
    expect(limitMs(5000, 30, 10)).toBe(15_000)
  })
})

describe('sehir-dalgasi: new-city --toplu file', () => {
  it('JSON and TSV give the same new-city arguments', () => {
    const json = parseWave('[{"id":"lyon","defter":"avrupa","ad":"Lyon","plaka":33}]', 'd.json')
    const tsv = parseWave('id\tdefter\tad\tplaka\tkod\nlyon\tavrupa\tLyon\t33\t\n', 'd.tsv')
    expect(waveArgs(json[0])).toEqual(['lyon', '--defter', 'avrupa', '--ad', 'Lyon', '--plaka', '33'])
    expect(waveArgs(tsv[0])).toEqual(waveArgs(json[0]))
  })
  it('rejects unknown keys, bad ids and duplicates', () => {
    expect(() => parseWave('[{"id":"lyon","sehir":"x"}]', 'd.json')).toThrow(/bilinmeyen alan/)
    expect(() => parseWave('[{"id":"Lyon"}]', 'd.json')).toThrow(/küçük harf/)
    expect(() => parseWave('[{"id":"lyon"},{"id":"lyon"}]', 'd.json')).toThrow(/iki kez/)
  })
})
