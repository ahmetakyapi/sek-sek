import { describe, expect, it } from 'vitest'
import { ALL_LEVELS } from '../game/levels'
import type { LevelDef } from '../game/types'
import { FAIL_AT, columns, plain, similar } from '../scripts/benzerlik'
import { defaultJobs, runJobs } from '../scripts/kosucu'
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
    const [hang, line, code] = await runJobs([job('uyu'), job('fail-satiri'), job('kod')], { jobs: 3, timeoutSec: 2 })
    expect(hang.status).toBe('timeout')
    expect(hang.log).toContain('TIMEOUT')
    expect(line.status).toBe('fail')
    expect(code.status).toBe('fail')
    expect(code.code).toBe(3)
    expect(Date.now() - t0).toBeLessThan(15_000)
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
  it('solver cost: a swing rope and a moving platform in one part', () => {
    const rows = [...sky(4), '   ######       ', '      ö         ', '      ö         ', '      ö         ', '            |M |', ' P            E ', '####      ######', '################']
    expect(rules(rows)).toContain('cozucu-sarkac-M')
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
