import { expect, it } from 'vitest'
import { ALL_LEVELS } from '../game/levels'
import { folkSkin, isFolkCode } from '../game/folk'
import { baseSkin } from '../game/heroDraw'

const people = ALL_LEVELS.flatMap((l) => l.npcs.map((n) => ({ city: l.id, ...n })))

it('her şehir insanının görünüş kodu geçerli, unvanı çizimiyle uyuşuyor', () => {
  const man = /(^| )(Amca|Dayı|Dede|Bey|Efendi|Bay|Don)( |$)/
  const woman = /(^| )(Teyze|Teyzesi|Hanım|Nine|Abla|Doña)( |$)/
  const wrong = people.filter((p) => !isFolkCode(p.look) || (man.test(p.name) && p.look[0] !== 'e') || (woman.test(p.name) && p.look[0] !== 'k'))
  expect(wrong.map((p) => `${p.city}: ${p.name} ${p.look}`)).toEqual([])
})

it('bir şehirde iki ayrı kişi aynı görünmez', () => {
  for (const l of ALL_LEVELS) {
    const seen = new Map<string, string>()
    for (const n of l.npcs) {
      const who = n.name.split(' ')[1] ?? n.name
      expect(seen.get(n.look) ?? who, `${l.id}: ${n.name}`).toBe(who)
      seen.set(n.look, who)
    }
  }
})

it('bozuk kod oyunu düşürmez, kılık bir kez üretilir', () => {
  expect(isFolkCode('kx9')).toBe(false)
  expect(folkSkin('kx9').skin).toBeTruthy()
  expect(baseSkin('ko1erT')).toBe(baseSkin('ko1erT'))
})

it('aynı görünüşü en çok üç kişi paylaşır (iskeletin taslak kişileri yenilenmeden kalmasın)', () => {
  const uses = new Map<string, string[]>()
  for (const p of people) uses.set(p.look, [...(uses.get(p.look) ?? []), `${p.city}: ${p.name}`])
  expect([...uses].filter(([code, who]) => isFolkCode(code) && who.length > 3)).toEqual([])
})
