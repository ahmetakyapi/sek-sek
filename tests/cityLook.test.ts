import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ALL_LEVELS } from '@/game/levels'
import type { CityKey } from '@/game/types'
import { cityImage, cityThumb, hasPainting } from '@/game/paintings'
import { scenePaint } from '@/game/streetScenes'
import { townPaint } from '@/game/townStreet'

describe('her şehrin manzarası ve sokağı', () => {
  it('boyalı manzarası, odağı ve küçük kartı var (scripts/art/manzara.cjs, postcards.ts)', () => {
    const missing = ALL_LEVELS.filter(({ id }) => !hasPainting(id) || !existsSync(`public${cityImage(id)}`) || !existsSync(`public${cityThumb(id)}`))
    expect(missing.map((l) => l.id)).toEqual([])
  })
  it('sokak lambası ve ağacı kendi bölgesinden (townStreet.ts ya da streetScenes.ts)', () => {
    const missing = ALL_LEVELS.filter(({ id }) => ['l', 't'].some((ch) => !(scenePaint(id as CityKey, ch, 1, false) ?? townPaint(id as CityKey, ch, 1))))
    expect(missing.map((l) => l.id)).toEqual([])
  })
})
