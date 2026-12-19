import { describe, expect, it } from 'vitest'
import { CHARACTER_IDS } from '../game/characters'
import { LOOKS, resolveSkin } from '../game/heroDraw'
import { COLOR_PRESETS, CUSTOM_COLOR_AXES, CUSTOM_COLOR_PRICE, OUTFIT_COLORS, BOTTOM_COLORS, axisDef, customOption, hasLook, isCustomColor, lookKey, lookPrice, lum, normalizeLook, optionsFor, tonesOf } from '../game/looks'

describe('top and bottom colour axes (bc, custom #rrggbb)', () => {
  it('the bottom axis exists, defaults to the traveller own colour and is rich enough', () => {
    const ax = axisDef('bc')
    expect(ax.base).toBe('ozgun')
    expect(ax.options.filter((o) => o.id !== 'ozgun').length).toBeGreaterThanOrEqual(14)
    expect(ax.options.some((o) => o.price === 0 && o.id !== 'ozgun')).toBe(true)
    expect(ax.options.some((o) => o.price > 0)).toBe(true)
    expect(axisDef('oc').name).toBe('Üst Rengi')
  })

  it('normalizeLook keeps bc, accepts #rrggbb (upper case is lowered) and drops junk', () => {
    expect(normalizeLook('uktun', { bc: 'kot' })).toEqual({ bc: 'kot' })
    expect(normalizeLook('uktun', { oc: '#ABCDEF' })).toEqual({ oc: '#abcdef' })
    expect(normalizeLook('uktun', { oc: '#ABCDEF' })).toBe(normalizeLook('uktun', { oc: '#abcdef' }))
    expect(normalizeLook('memo', { bc: '#102030', oc: 'mavi' })).toEqual({ bc: '#102030', oc: 'mavi' })
    for (const bad of ['#abc', '#abcdeg', 'abcdef', '#abcdef0', 'kotx', '']) expect(normalizeLook('uktun', { oc: bad, bc: bad })).toBeUndefined()
    // other axes never take a free colour
    expect(normalizeLook('uktun', { hc: '#abcdef', ey: '#abcdef' })).toBeUndefined()
  })

  it('custom colour is unlocked once per axis and priced', () => {
    expect(CUSTOM_COLOR_AXES).toEqual(['oc', 'bc'])
    expect(isCustomColor('#a1b2c3')).toBe(true)
    expect(isCustomColor('#A1B2C3')).toBe(false)
    const o = customOption('#a1b2c3')
    expect(hasLook({}, 'uktun', 'oc', o)).toBe(false)
    expect(hasLook({ [lookKey('uktun', 'oc', 'ozel')]: true }, 'uktun', 'oc', o)).toBe(true)
    expect(hasLook({ [lookKey('uktun', 'oc', 'ozel')]: true }, 'uktun', 'bc', o)).toBe(false)
    // the wallet deducts an owned unlock; the full closet (no owned map) counts both unlocks
    expect(lookPrice('uktun', { [lookKey('uktun', 'bc', 'ozel')]: true }) - lookPrice('uktun', {})).toBe(CUSTOM_COLOR_PRICE)
    expect(lookPrice('uktun', { [lookKey('uktun', 'oc', 'ozel')]: true, [lookKey('uktun', 'bc', 'ozel')]: true })).toBe(CUSTOM_COLOR_PRICE * CUSTOM_COLOR_AXES.length)
  })

  it('every preset resolves to real options for every traveller', () => {
    expect(COLOR_PRESETS.length).toBeGreaterThanOrEqual(15)
    expect(COLOR_PRESETS.filter((p) => p.season === 'yilbasi').length).toBeGreaterThanOrEqual(3)
    expect(new Set(COLOR_PRESETS.map((p) => p.id)).size).toBe(COLOR_PRESETS.length)
    for (const p of COLOR_PRESETS) {
      expect(p.name && p.en).toBeTruthy()
      for (const h of CHARACTER_IDS) {
        expect(normalizeLook(h, { oc: p.oc, bc: p.bc, op: p.op }), p.id).toMatchObject({ oc: p.oc, bc: p.bc })
        expect(optionsFor(h, 'bc').some((o) => o.id === p.bc)).toBe(true)
      }
    }
  })

  it('resolveSkin paints top and bottom separately, with the cache keyed by identity', () => {
    for (const h of CHARACTER_IDS) {
      const pr = normalizeLook(h, { oc: 'kirmizi', bc: '#102030' })
      const s = resolveSkin(h, pr)
      expect(s.coat).toBe(OUTFIT_COLORS.kirmizi)
      expect(s.pants).toBe('#102030')
      expect(s.pantsS).not.toBe(s.pants)
      expect(resolveSkin(h, pr)).toBe(s)
      // untouched axes keep the traveller own colour
      const only = resolveSkin(h, normalizeLook(h, { oc: 'mavi' }))
      expect(only.pants).toBe(LOOKS[h].pants)
      expect(resolveSkin(h, normalizeLook(h, { bc: 'kot' })).coat).toBe(LOOKS[h].coat)
    }
    expect(BOTTOM_COLORS.kot).toBeTruthy()
  })

  it('shade and light tones stay distinct at the extremes', () => {
    for (const c of ['#000000', '#080808', '#ffffff', '#f8f8f0', '#7f7f7f', '#ff00aa']) {
      const t = tonesOf(c)
      expect(t.shade).not.toBe(t.light)
      expect(Math.abs(lum(t.light) - lum(c)) + Math.abs(lum(t.shade) - lum(c))).toBeGreaterThan(0.08)
    }
    expect(lum(tonesOf('#000000').light)).toBeGreaterThan(0.12)
  })
})
