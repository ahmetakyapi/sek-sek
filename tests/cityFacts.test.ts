import { describe, expect, it } from 'vitest'
import { CITY_FACTS, FACT_MAX } from '@/game/cityFacts'
import { ALL_LEVELS } from '@/game/levels'

/** oyun içi kartta şehir adının altındaki bilgi satırı: her şehirde var, iki dilde, karta sığacak kısalıkta */
describe('şehir bilgi satırı', () => {
  it('her şehrin iki dilde, kısa ve kendine ait bir satırı var; fazlası yok', () => {
    const lines = Object.values(CITY_FACTS)
    expect(Object.keys(CITY_FACTS).sort()).toEqual(ALL_LEVELS.map((l) => l.id).sort())
    expect(lines.flat().filter((s) => !s.trim() || s.length > FACT_MAX || s.includes('—'))).toEqual([])
    for (const i of [0, 1]) expect(new Set(lines.map((l) => l[i])).size).toBe(lines.length)
  })

  it('satırdaki her yıl ve ölçü şehrin bilgi kartında da geçer', () => {
    const digits = (s: string): string[] => s.replace(/(\d)\.(\d{3})/g, '$1$2').match(/\d+(,\d+)?/g) ?? []
    const wrong = ALL_LEVELS.flatMap((l) => {
      const card = digits([...l.facts, l.secret].map((f) => `${f.title} ${f.text}`).join(' '))
      return digits(CITY_FACTS[l.id][0]).filter((n) => !card.includes(n)).map((n) => `${l.id}: ${n}`)
    })
    expect(wrong).toEqual([])
  })
})
