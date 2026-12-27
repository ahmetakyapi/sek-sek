import { expect, test } from 'vitest'
import { ALL_LEVELS } from '../game/levels'
import { CHANGE_MAX, CITY_CHANGES } from '../lib/cityChanges'

test('yenilenen şehrin değişiklik cümlesi: şehir gerçek, iki dilde, kısa ve noktalı', () => {
  const ids = new Set(ALL_LEVELS.map((l) => l.id))
  for (const [id, pair] of Object.entries(CITY_CHANGES)) {
    expect(ids.has(id), id).toBe(true)
    for (const line of pair) {
      expect(line.length, `${id}: ${line}`).toBeLessThanOrEqual(CHANGE_MAX)
      expect(line, id).toMatch(/^[^—]+\.$/)
    }
  }
})
