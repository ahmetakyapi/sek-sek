import { describe, expect, it } from 'vitest'
import { PHYS, World } from '../game/sim'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { localize } from '../lib/i18n'
import { loadEnglish } from '../lib/english'
import { SIGN_MAX, fallCause, noteFall, signLine, type StuckState } from '../lib/stuckHint'

await loadEnglish()

const row = (s: string) => s.padEnd(60, ' ')
const world = (line: string, floor = '#'.repeat(60)) => new World({ ...LEVELS[0], map: [row(''), row(''), row(''), row(line), floor, floor], wind: 0 })
const put = (w: World, tx: number) => Object.assign(w.player, { x: tx * 16, y: 3 * 16, dead: true })

describe('takılana ipucu', () => {
  it('hiç şehir bitirmemiş oyuncu ilk ipucunu ikinci düşüşte alır', () => {
    const w = world('  P    ^^')
    const one = noteFall(null, w, null, false, true)
    expect(one.tip).toBeNull()
    expect(noteFall(one.state, w, null, false, true).tip?.text).toMatch(/basılı tut/)
    expect(noteFall(one.state, w).tip).toBeNull()
  })
  it('aynı bayraktan yalnız beşinci ve onuncu düşüşte çıkar', () => {
    const w = world('  P    ^^')
    put(w, 7)
    let s: StuckState | null = null
    const shown: number[] = []
    for (let i = 1; i <= 20; i++) {
      const r = noteFall(s, w)
      s = r.state
      if (r.tip) shown.push(i)
    }
    expect(shown).toEqual([5, 10])
  })

  it('elinde şemsiyeyle dikene düşene dash değil süzülmek anlatılır', () => {
    const w = world('  P    ^^')
    put(w, 7)
    expect(fallCause(w)).toBe('spike')
    w.player.brolly = 4
    expect(fallCause(w)).toBe('mech:umbrella')
  })

  it('on altıncı düşüşte Rahat Mod yalnız önerilebildiği koşuda hatırlatılır', () => {
    const tips = (calm: boolean) => {
      const w = world('  P    ^^')
      put(w, 7)
      let s: StuckState | null = null
      const out: string[] = []
      for (let i = 1; i <= 16; i++) {
        const r = noteFall(s, w, null, calm)
        s = r.state
        if (r.tip) out.push(r.tip.id)
      }
      return out
    }
    expect(tips(true)).toEqual(['stuck:spike', 'stuck:spike', 'stuck:rahat'])
    expect(tips(false)).toHaveLength(2)
  })

  it('dikenin üstüne yukarıdan inene geriden koş denmez (Brussels, elle oynandı)', () => {
    const first = (vy: number) => {
      const w = world('  P    ^^')
      put(w, 7)
      w.player.vy = vy
      let s: StuckState | null = null
      for (let i = 1; i <= 4; i++) s = noteFall(s, w).state
      return noteFall(s, w).tip?.textEn
    }
    expect(first(120)).toContain('Jump a little later')
    expect(first(0)).toContain('further back')
  })

  it('asılı bloğa başını çarpıp dikene düşene "tuşu basılı tut" denmez, alçak zıpla denir (Valparaíso, elle oynandı)', () => {
    const tip = (gap: number, from: number, facing: 1 | -1) => {
      const open = Array.from({ length: 8 }, () => row(''))
      open[7 - gap] = row(' '.repeat(from) + '###')
      const w = new World({ ...LEVELS[0], map: [...open.slice(0, 7), row('  P    ^^'), '#'.repeat(60), '#'.repeat(60)], wind: 0 })
      let s: StuckState | null = null
      for (let i = 1; i <= 5; i++) {
        Object.assign(w.player, { x: 7 * 16, y: 7 * 16, vy: 120, facing, dead: true })
        const r = noteFall(s, w)
        if (r.tip) return r.tip.textEn
        s = r.state
      }
    }
    expect(tip(3, 8, 1)).toContain('low hop')
    expect(tip(3, 4, -1)).toContain('low hop')
    // dört karo açıklıkta uzun basış daha uzağa götürür; geride kalan blok da baş çarptırmaz
    expect(tip(4, 8, 1)).toContain('hold the button')
    expect(tip(3, 3, 1)).toContain('hold the button')
  })

  it('çatlak taşın yanındaki dikene düşene taş değil diken anlatılır (Varanasi, elle oynandı)', () => {
    const w = world('  P   ^^', '#'.repeat(9) + 'XX' + '#'.repeat(49))
    put(w, 6)
    expect(fallCause(w)).toBe('spike')
    put(w, 12)
    expect(fallCause(w)).toBe('mech:crumble')
    // derin çukurun dibindeki diken: düşüren üstteki taştır
    const deep = ALL_LEVELS.find((l) => l.id === 'toronto')!
    const pit = new World(deep)
    const y = deep.map.findIndex((r) => r[54] === '^')
    Object.assign(pit.player, { x: 54 * 16, y: (y - 1) * 16, dead: true })
    expect(fallCause(pit)).toBe('mech:crumble')
  })

  it('kayak rayından düşene koşmayı değil, rayın ucunda zıplamayı söyler', () => {
    const w = world('  P  žžžž        ~~')
    Object.assign(w.player, { x: 13 * 16, y: 3 * 16, dead: true, rideWas: 1 })
    expect(fallCause(w)).toBe('rail')
    w.player.rideWas = 0
    expect(fallCause(w)).not.toBe('rail')
  })

  it('sarkaç halatı kaçırana ilerideki baca değil halat anlatılır (Toronto, elle oynandı)', () => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'toronto')!)
    const rope = w.level.map[1].lastIndexOf('ö')
    const fell = (tx: number) => {
      Object.assign(w.player, { x: tx * 16, y: 21 * 16, vy: PHYS.fallMax, dead: true })
      return fallCause(w)
    }
    expect(fell(rope + 3)).toBe('mech:swing')
    expect(fell(rope + 8)).toBe('mech:breath')
  })

  it('yeni bayrak ve yeni koşu sayacı sıfırlar', () => {
    const w = world('  P    ^^')
    put(w, 7)
    let s = noteFall(null, w).state
    for (let i = 0; i < 3; i++) s = noteFall(s, w).state
    expect(s.falls).toBe(4)
    w.checkpointIndex = 0
    const r = noteFall(s, w)
    expect(r.state.falls).toBe(1)
    expect(r.tip).toBeNull()
    expect(noteFall(s, world('  P    ^^')).state.falls).toBe(1)
  })

  it('nedeni düştüğü yerden okur: diken, su, çukur, ritim taşı, düşman, ok, nefes', () => {
    const at = (line: string, tx = 7) => {
      const w = world(line)
      put(w, tx)
      return w
    }
    expect(fallCause(at('  P    ^^'))).toBe('spike')
    expect(fallCause(at('  P    ~~'))).toBe('water')
    expect(fallCause(at('  P'))).toBe('pit')
    expect(fallCause(at('  P    {}  ^'))).toBe('mech:rhythm')
    const e = at('  P    e')
    expect(fallCause(e)).toBe('enemy')
    const a = at('  P    ^^')
    a.projectiles.push({ x: 7 * 16, y: 3 * 16, w: 8, h: 4, vx: 0, vy: 0, g: 0 })
    expect(fallCause(a)).toBe('arrow')
    expect(fallCause(at('  P    ^^'), 'drown')).toBe('breath')
  })

  it('çukurun dibindeki dikene düşene geriden koş demez; küçükse dash der (elle oynanan Nürnberg)', () => {
    const map = [row(''), row(''), row('  P'), '######    ' + '#'.repeat(50), '######    ' + '#'.repeat(50), '######^^^^' + '#'.repeat(50), '#'.repeat(60)]
    const w = new World({ ...LEVELS[0], map, wind: 0 })
    Object.assign(w.player, { x: 7 * 16, y: 5 * 16 - w.player.h + 8, dead: true })
    expect(fallCause(w)).toBe('pit')
    const text = (small: boolean) => {
      w.player.small = small
      let state = null, tip = null
      for (let i = 0; i < 12 && !tip; i++) ({ state, tip } = noteFall(state, w))
      return tip!.text
    }
    expect(text(false)).toContain('Kenara kadar koş')
    expect(text(true)).toContain('Küçükken')
  })

  it('yanında basamak olan düz zemin dikeni çukur sayılmaz', () => {
    const map = [row(''), row(''), row('###'), row('###  P  ^^     ##'), '#'.repeat(60)]
    const w = new World({ ...LEVELS[0], map, wind: 0 })
    Object.assign(w.player, { x: 8 * 16, y: 3 * 16 - 6, dead: true })
    expect(fallCause(w)).toBe('spike')
  })

  it('tavanda koşarken dikene değene kapıyı değil dikeni anlatır (elle oynanan Pisa)', () => {
    const map = ['#'.repeat(60), row('  à  vv'), row('  à'), row('  à'), row('P à'), '#'.repeat(60)]
    const w = new World({ ...LEVELS[0], map, wind: 0 })
    Object.assign(w.player, { x: 5 * 16, y: 1 * 16, dead: true, inv: true })
    expect(fallCause(w)).toBe('spike')
    // kapıyı kaçırıp aşağı düşen kapıyı bilmek ister
    w.player.inv = false
    expect(fallCause(w)).toBe('mech:flip')
  })

  it('sarmaşıktan dibe düşene dikeni değil sarmaşığı anlatır', () => {
    const air = Array.from({ length: 18 }, () => row(''))
    const map = [row('  P'), row('#####  L'), row('       L'), ...air.slice(0, 12), '^'.repeat(60), '#'.repeat(60)]
    const w = new World({ ...LEVELS[0], map, wind: 0 })
    Object.assign(w.player, { x: 9 * 16, y: 14 * 16, vy: PHYS.fallMax, dead: true })
    expect(fallCause(w)).toBe('mech:rope')
    // düz zeminden zıplayıp dikene hızla inen, 14 karo yukarıdaki sarmaşıktan düşmemiştir
    const flat = new World({ ...LEVELS[0], map: [...map.slice(0, 15), row('#####  ^^^^'), '#'.repeat(60)], wind: 0 })
    Object.assign(flat.player, { x: 9 * 16, y: 14 * 16, vy: PHYS.fallMax, dead: true })
    expect(fallCause(flat)).toBe('spike')
    w.player.vy = 60
    expect(fallCause(w), 'yerde dikene değen').toBe('spike')
  })

  it('yere dalga salan boss ikinci ipucunda dalganın üstünden atlatır', () => {
    const w = world('  P  ?')
    put(w, 7)
    const tenth = (move: string, tier: number) => {
      Object.assign(w, { boss: { state: 'attack', move, hidden: false, def: { tier } } })
      let s: StuckState | null = null
      let tip = null
      for (let i = 0; i < 10; i++) ({ state: s, tip } = noteFall(s, w))
      return tip!.text
    }
    expect(tenth('dive', 2)).toMatch(/dalga senden hızlı/)
    expect(tenth('hop', 3)).toMatch(/dalga senden hızlı/)
    // Edirne: birinci kademede sıçrayışın dalgası yoktur
    expect(tenth('hop', 1)).not.toMatch(/dalga/)
  })

  it('dövüşte düşüren hamlenin kartını söyler, tabelayı tekrarlamaz', () => {
    const w = world('  P  ?')
    put(w, 7)
    Object.assign(w, { boss: { state: 'attack', move: 'shield', hidden: false, def: { tier: 1 } } })
    let s: StuckState | null = null
    let tip = null
    for (let i = 0; i < 5; i++) ({ state: s, tip } = noteFall(s, w))
    expect(tip).toMatchObject({ id: 'stuck:boss:shield', sign: -1 })
    expect(tip!.text).toMatch(/plakaya bas/)
  })

  it('en yakın önceki tabelayı hatırlatır, ilerideki tabelayı değil', () => {
    const w = world('  P ?  ^^       ?')
    put(w, 7)
    let s: StuckState | null = null
    let tip = null
    for (let i = 0; i < 5; i++) ({ state: s, tip } = noteFall(s, w))
    expect(tip!.sign).toBe(0)
  })

  it('uzun tabeladan nedenle ilgili cümleyi seçer, ilgisiz tabelada susar', () => {
    const long = 'Rynek: dikenli oluğu tezgâh çatılarından geç, çatlak çatıda durma. İlk bacada duvardan duvara sek, tepede simit var. İkinci bacada ok geçince sek.'
    expect(signLine(long, 'arrow')).toBe('İkinci bacada ok geçince sek.')
    expect(signLine('Okçuluk Alanı: Yerdeki yay dosttur, oku seni taşır.', 'arrow')).toBeNull()
    expect(signLine(long, 'mech:realm')).toBeNull()
    // “arı” yalnız sözcük başında aranır
    expect(signLine('Puerto Madero: vinçlerin halatlarına zıplayıp tutun, halattan halata atla.', 'enemy')).toBeNull()
    expect(signLine('Bahçe: Arı alçalınca tepesine bas.', 'enemy')).not.toBeNull()
    // kısa da olsa nedenle ilgisi yoksa susar: tokmağa takılana lobut kulvarı anlatılıyordu (Kuala Lumpur, elle oynandı)
    expect(signLine('Isınma Kulvarı: Topu eline al, hepsi devrilince kapı açılır.', 'hammer')).toBeNull()
  })

  it('hiçbir şehirde hatırlatılan söz şeride sığmayacak kadar uzun değil', () => {
    for (const l of ALL_LEVELS)
      for (const h of [...l.hints, ...localize(l, 'en').hints]) expect((signLine(h, 'spike') ?? '').length).toBeLessThanOrEqual(SIGN_MAX)
  })
})
