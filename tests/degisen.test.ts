import { describe, expect, it } from 'vitest'
import { DATA_TESTS, PATH_LITERAL, SENTINELS, citiesFor, cityDataOnly, cityIdsOf, pickTests } from '../scripts/degisen'

// Değişene göre doğrulamanın şehir kuralı (CI ve `npm run test:degisen` aynı kuralı kullanır)
describe('değişene göre şehir seçimi', () => {
  const ids = ['istanbul', 'edirne', 'atina', 'meksiko', 'seul', 'konya', 'roma']
  it('şehir dosyası değişen şehir girer; çizim ve arayüz şehir taramaz', () => {
    expect(citiesFor(['game/cities/konya.ts', 'game/finales/roma.ts'], ids)).toEqual(['konya', 'roma'])
    expect(citiesFor(['game/render.ts', 'game/heroMoves.ts', 'components/TitleMenu.tsx', 'app/globals.css'], ids)).toEqual([])
  })
  it('motor değişince her defterden nöbetçi şehir eklenir', () => {
    expect(citiesFor(['game/sim.ts'], ids)).toEqual(SENTINELS)
    expect(citiesFor(['game/cities/konya.ts', 'scripts/verify-respawn.ts'], ids)).toEqual(['konya', ...SENTINELS])
  })
})

describe('değişene göre test seçimi', () => {
  const g = (deps: string[], paths: string[] = []) => ({ deps: new Set(deps), paths })
  const graph = new Map([
    ['tests/sim.test.ts', g(['tests/sim.test.ts', 'game/sim.ts', 'game/levels.ts'])],
    ['tests/perf.test.ts', g(['tests/perf.test.ts', 'game/render.ts'], ['game/heroDraw.ts'])],
    ['tests/cloud.test.ts', g(['tests/cloud.test.ts', 'lib/cloud.ts'])],
  ])
  it('yalnız değişen dosyayı doğrudan okuyan test koşar, dolaylı zincir koşmaz', () => {
    expect(pickTests(graph, ['game/sim.ts'])).toEqual(['tests/sim.test.ts'])
    expect(pickTests(graph, ['game/heroDraw.ts'])).toEqual(['tests/perf.test.ts'])
    expect(pickTests(graph, ['game/terrainDraw.ts'])).toEqual([])
  })
  it('şehir verisi yalnız şehirleri dolaşan testleri koşar', () => {
    expect(pickTests(graph, ['game/cities/pekin.ts'])).toEqual(['tests/sim.test.ts'])
    expect(DATA_TESTS.every((t) => t.startsWith('tests/'))).toBe(true)
  })
})

// Yeni şehir kaydı "motor değişti" sayılmasın (18 Aralık 2026, kullanıcı: "şehir eklemek ve testler hızlı olsun")
describe('kayıt dosyasında şehir verisi ayrımı', () => {
  const ids = ['petra']
  const src = ['export const BOSSES = {', "  atina: { name: 'A' },", "  petra: { name: 'Kum Akrebi', hp: 5 },", '}', 'export const SPEED = 1.1', ''].join('\n')
  it('yalnız şehri anan satırlar şehir verisidir', () => {
    const d = ['@@ -2,0 +3 @@ export const BOSSES = {', "+  petra: { name: 'Kum Akrebi', hp: 5 },"].join('\n')
    expect(cityDataOnly(d, src, ids)).toBe(true)
  })
  it('yerinde uzayan tek satır (CityKey) şehir verisidir', () => {
    const s = "export type CityKey = 'atina' | 'petra'"
    const d = ['@@ -1 +1 @@', "-export type CityKey = 'atina'", "+export type CityKey = 'atina' | 'petra'"].join('\n')
    expect(cityDataOnly(d, s, ids)).toBe(true)
  })
  it('şehri anmayan bir satır motor değişikliğidir', () => {
    const d = ['@@ -5 +5 @@', '-export const SPEED = 1.0', '+export const SPEED = 1.1'].join('\n')
    expect(cityDataOnly(d, src, ids)).toBe(false)
    const mixed = ["@@ -2,0 +3 @@", "+  petra: { name: 'Kum Akrebi', hp: 5 },", '@@ -5 +6 @@', '-export const SPEED = 1.0', '+export const SPEED = 1.1'].join('\n')
    expect(cityDataOnly(mixed, src, ids)).toBe(false)
  })
  it('şehrin kendi bloğunun içindeki satırlar (id anmasa da) şehir verisidir', () => {
    const levels = ['export const ASIA = [', '  {', "    id: 'petra',", "    name: 'Petra',", "    intro: 'Siq’e giriş',", '  },', ']', ''].join('\n')
    expect(cityDataOnly(['@@ -4 +5 @@', "-    intro: 'TASLAK'", "+    intro: 'Siq’e giriş',"].join('\n'), levels, ids)).toBe(true)
    expect(cityDataOnly(['@@ -1 +1 @@', '-export const ASIA = [', '+export const ASIA2 = ['].join('\n'), levels, ids)).toBe(false)
  })
  it('şehir kimliği çıkarımı index ve types dosyalarını saymaz', () => {
    expect(cityIdsOf(['game/cities/petra.ts', 'game/finales/index.ts', 'game/stories/types.ts', 'game/sim.ts'])).toEqual(['petra'])
  })
})

describe('fs ile okunan yol dizeleri', () => {
  const found = (src: string) => [...src.matchAll(PATH_LITERAL)].map((m) => m[1])
  it('oyun dizinlerini, .claude belgelerini ve kök belgeleri yakalar, başka dizeyi yakalamaz', () => {
    expect(found(`read('game/render.ts'); x('../drizzle'); md('.claude/rules'); read('CLAUDE.md'); read("AGENTS.md")`)).toEqual([
      'game/render.ts',
      'drizzle',
      '.claude/rules',
      'CLAUDE.md',
      'AGENTS.md',
    ])
    expect(found(`'node_modules/x', 'README.md', 'gamex/y'`)).toEqual([])
  })
})
