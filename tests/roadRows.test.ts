import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { chunk } from '../game/levels'

const DIR = join(__dirname, '../game/cities')

/** `chunk` kısa satırı sağdan doldurur: ortasından bir boşluk düşen satırın gerisi sessizce sola kayar (Bern, 27 Aralık 2026) */
describe('şehir parçalarının satırları', () => {
  it('her parçada bütün satırlar aynı genişliktedir', async () => {
    const bad: string[] = []
    let seen = 0
    for (const f of readdirSync(DIR).filter((x) => x.endsWith('.ts') && x !== 'types.ts')) {
      const mod: Record<string, unknown> = await import(join(DIR, f))
      for (const road of Object.values(mod)) {
        if (!road || typeof road !== 'object' || !('chunks' in road)) continue
        for (const [i, rows] of (road.chunks as string[][]).entries()) {
          seen++
          const w = chunk(rows)[0].length
          rows.forEach((r, y) => r.length !== w && bad.push(`${f} parça ${i + 1} satır ${y + 1}: ${r.length}, beklenen ${w}`))
        }
      }
    }
    expect(seen).toBeGreaterThan(500)
    expect(bad).toEqual([])
  })
})
