import { describe, expect, it } from 'vitest'
import { DATA_TESTS, SENTINELS, citiesFor, pickTests } from '../scripts/degisen'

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
