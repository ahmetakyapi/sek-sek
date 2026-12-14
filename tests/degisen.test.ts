import { describe, expect, it } from 'vitest'
import { SENTINELS, citiesFor } from '../scripts/degisen'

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
