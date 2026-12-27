import { describe, expect, it } from 'vitest'
import { BOSS_TIPS, MECH_TIPS, briefTip, isTipId, nextTip, tipMs } from '../game/tips'
import { TIP_FIT, TIP_SHORT } from '../game/tipShort'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { World } from '../game/sim'
import { cleanIncoming, defaultSave, mergeSaves } from '../lib/storage'

describe('ilk karşılaşma kartları', () => {
  it('her kartın TR ve EN başlığı ve metni var, kimlikler ve karakterler tekil', () => {
    const all = [...MECH_TIPS, ...Object.values(BOSS_TIPS)]
    for (const t of all) for (const s of [t.title, t.text, t.titleEn, t.textEn]) expect(s.trim().length, t.id).toBeGreaterThan(2)
    expect(new Set(all.map((t) => t.id)).size).toBe(all.length)
    const chars = MECH_TIPS.flatMap((t) => [...t.chars])
    expect(new Set(chars).size).toBe(chars.length)
  })

  it('oyunda gösterilen kart tek bakışta okunur: kısa söz, en çok dört saniye', () => {
    const all = [...MECH_TIPS, ...Object.values(BOSS_TIPS)]
    for (const t of all) {
      const b = briefTip(t)
      expect(b.text.length, t.id).toBeLessThanOrEqual(TIP_FIT.tr)
      expect(b.textEn.length, t.id).toBeLessThanOrEqual(TIP_FIT.en)
      expect(tipMs(b, false), t.id).toBeLessThanOrEqual(4000)
    }
    const ids = new Set(all.map((t) => t.id))
    expect(Object.keys(TIP_SHORT).filter((id) => !ids.has(id))).toEqual([])
  })

  it('her mekanik kartı en az bir şehrin haritasında karşılık bulur (ölü kart yok)', () => {
    const used = new Set(ALL_LEVELS.flatMap((l) => [...l.map.join('')]))
    for (const t of MECH_TIPS) expect([...t.chars].some((c) => used.has(c)), t.id).toBe(true)
  })

  it('boss kartları kuralı söyler: kalkan tek plakayı, yürüyüş üstünden atlamayı anlatır', () => {
    expect(BOSS_TIPS.shield.text).toMatch(/plakaya bas/)
    expect(BOSS_TIPS.shield.textEn).toMatch(/plate/)
    expect(BOSS_TIPS.summon.text).toMatch(/üstlerinden atla/)
    expect(BOSS_TIPS.summon.textEn).toMatch(/jump over them/)
    expect(BOSS_TIPS.decoy.text).toMatch(/gölgelinin üstüne bas/)
    expect(BOSS_TIPS.decoy.textEn).toMatch(/shadow/)
    expect(BOSS_TIPS.squeeze.text).toMatch(/üstünden atla.*yerde kal/)
    expect(BOSS_TIPS.squeeze.textEn).toMatch(/Jump the low one.*do not jump/)
  })

  it('mekanik kadrajdayken yolcu yaklaşınca bir kez çıkar', () => {
    const row = (s: string) => s.padEnd(80, ' ')
    const map = [row(''), row(''), row(''), row('  P' + ' '.repeat(50) + 'Ş   ñ   Ü'), '#'.repeat(80), '#'.repeat(80)]
    const w = new World({ ...LEVELS[0], map, wind: 0 })
    const seen = new Set<string>()
    expect(nextTip(w, { x: 0, y: 0, w: 320, h: 96 }, seen)).toBeNull()
    expect(nextTip(w, { x: 700, y: 0, w: 320, h: 96 }, seen)).toBeNull()
    w.player.x = 46 * 16
    const t = nextTip(w, { x: 700, y: 0, w: 320, h: 96 }, seen)
    expect(t?.id).toBe('beam')
    seen.add('beam')
    expect(nextTip(w, { x: 700, y: 0, w: 320, h: 96 }, seen)).toBeNull()
  })

  it('sahada spor kartı daha yakındaki ok tuzağından önce çıkar', () => {
    const w = new World({ ...LEVELS[0], map: ['              ', 'S  <   å      ', '##############'], wind: 0 })
    const view = { x: 0, y: 0, w: 224, h: 48 }
    expect(nextTip(w, view, new Set())?.id).toBe('basket')
    expect(nextTip(w, view, new Set(['basket']))?.id).toBe('arrow')
  })

  it('boss hamlesi işaretle başlayınca kartı çıkar, uykudayken çıkmaz', () => {
    const map = ['    ', '####']
    const w = new World({ ...LEVELS[0], map, wind: 0 })
    const boss = { state: 'sleep', move: 'shield', hidden: false }
    Object.assign(w, { boss })
    const view = { x: 0, y: 0, w: 64, h: 32 }
    expect(nextTip(w, view, new Set())).toBeNull()
    boss.state = 'warn'
    expect(nextTip(w, view, new Set())?.id).toBe('boss:shield')
    expect(nextTip(w, view, new Set(['boss:shield']))).toBeNull()
  })

  it('görülen kartlar bulutla birleşir, bilinmeyen kimlik atılır', () => {
    const local = { ...defaultSave(), tips: ['beam', 'boss:shield'] }
    const cloud = { ...defaultSave(), tips: ['seesaw', 'beam'] }
    expect(new Set(mergeSaves(local, cloud).tips)).toEqual(new Set(['beam', 'boss:shield', 'seesaw']))
    expect(cleanIncoming({ tips: ['beam', 'yok-boyle', 3] }).tips).toEqual(['beam'])
    expect(isTipId('boss:summon')).toBe(true)
  })
})
