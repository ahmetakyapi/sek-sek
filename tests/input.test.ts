import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_KEYS, InputManager, mirrorInput, KEY_ACTIONS, bindKey, keyLabel, normalizeKeys, DEFAULT_DUO, bindDuo, normalizeDuo } from '../game/input'
import { emptyInput } from '../game/types'
import { mk, step } from './helpers/world'

describe('ters tuş kuralı', () => {
  it('dash yönü yürüyüşle birlikte döner: aynı anda basılan sol ve dash tek yöne gider', () => {
    const w = mk(['          ', '          ', '     P    ', '##########'])
    step(w, 0.3)
    const inp = { ...emptyInput(), left: true, dashPressed: true, aim: [-1, 0] as [number, number] }
    mirrorInput(inp)
    expect([inp.left, inp.right, inp.aim[0]]).toEqual([false, true, 1])
    const x = w.player.x
    w.step(1 / 120, inp)
    for (let i = 0; i < 6; i++) w.step(1 / 120, { ...inp, dashPressed: false })
    expect(w.player.x).toBeGreaterThan(x + 5)
  })
})

describe('tuş atama', () => {
  it('iki kare arasındaki kısa iniş basışını bir kez okur, moladan veya odak kaybından taşımaz', () => {
    const events = new EventTarget()
    vi.stubGlobal('window', events)
    vi.stubGlobal('document', new EventTarget())
    vi.stubGlobal('HTMLInputElement', class {})
    const input = new InputManager()
    input.setBindings(normalizeKeys({ down: ['KeyV'] }))
    const press = (type: string) => events.dispatchEvent(Object.assign(new Event(type), { code: 'KeyV' }))
    input.attach()
    try {
      press('keydown')
      press('keyup')
      expect(input.sample().down).toBe(true)
      expect(input.sample().down).toBe(false)
      press('keydown')
      press('keyup')
      input.clearPresses()
      expect(input.sample().down).toBe(false)
      press('keydown')
      input.clearPresses()
      expect(input.sample().down).toBe(true)
      events.dispatchEvent(new Event('blur'))
      expect(input.sample().down).toBe(false)
    } finally {
      input.detach()
      vi.unstubAllGlobals()
    }
  })

  it('eksik ya da bozuk kayıt varsayılana döner', () => {
    expect(normalizeKeys(undefined)).toEqual(DEFAULT_KEYS)
    expect(normalizeKeys({ jump: [] })).toEqual(DEFAULT_KEYS)
    expect(normalizeKeys({ dash: ['Escape'] }).dash).toEqual(DEFAULT_KEYS.dash)
  })

  it('bir tuş tek işe bağlanır: başka eylemden alınır', () => {
    const k = bindKey(DEFAULT_KEYS, 'jump', 'Space')
    expect(k.jump[0]).toBe('Space')
    expect(k.dash).not.toContain('Space')
    const all = KEY_ACTIONS.flatMap((a) => k[a])
    expect(new Set(all).size).toBe(all.length)
  })

  it('tuşu alınan eylem boş kalmaz', () => {
    let k = normalizeKeys({ dash: ['KeyX'] })
    k = bindKey(k, 'jump', 'KeyX')
    expect(k.dash.length).toBeGreaterThan(0)
    expect(k.dash).not.toContain('KeyX')
  })

  it('mola ve checkpoint tuşları atanamaz', () => {
    expect(bindKey(DEFAULT_KEYS, 'jump', 'Escape')).toBe(DEFAULT_KEYS)
    expect(bindKey(DEFAULT_KEYS, 'dash', 'KeyR')).toBe(DEFAULT_KEYS)
  })

  it('klavye sorununu haber verir: art arda Shift ve üç tuşu birlikte göndermeyen klavye; olağan basışta susar', () => {
    const events = new EventTarget()
    vi.stubGlobal('window', events)
    vi.stubGlobal('document', new EventTarget())
    vi.stubGlobal('HTMLInputElement', class {})
    const input = new InputManager()
    const seen: string[] = []
    input.onKeyTrouble = (kind) => seen.push(kind)
    const send = (type: string, code: string, at: number) => {
      const e = Object.assign(new Event(type), { code })
      Object.defineProperty(e, 'timeStamp', { value: at })
      events.dispatchEvent(e)
    }
    input.attach()
    try {
      const jumpDash = (t0: number, gap: number) => {
        send('keydown', 'ArrowLeft', t0)
        send('keydown', 'ArrowUp', t0 + 50)
        send('keyup', 'ArrowUp', t0 + 300)
        send('keydown', 'Space', t0 + 300 + gap)
        send('keyup', 'Space', t0 + 400)
        send('keyup', 'ArrowLeft', t0 + 450)
      }
      for (let i = 0; i < 4; i++) jumpDash(i * 1000, 40)
      expect(seen).toEqual([])
      for (let i = 4; i < 8; i++) jumpDash(i * 1000, 1)
      expect(seen).toEqual(['blocked'])
      send('keydown', 'ShiftLeft', 9000)
      expect(seen).toHaveLength(1)
      send('keydown', 'ShiftLeft', 9300)
      expect(seen).toEqual(['blocked', 'shift'])
    } finally {
      input.detach()
      vi.unstubAllGlobals()
    }
  })
  it('tuş adları okunur', () => {
    expect(keyLabel('KeyZ')).toBe('Z')
    expect(keyLabel('ArrowLeft')).toBe('←')
    expect(keyLabel('Space')).toBe('Boşluk')
    expect(keyLabel('Space', 'en')).toBe('Space')
  })
})

describe('iki kişilik tuşlar', () => {
  it('varsayılanda bir tuş yalnız bir oyuncuya ait; Boşluk kimsede yok (tek kişilikte dash, alışkanlıkla basılıyor)', () => {
    const all = DEFAULT_DUO.map((k) => new Set(Object.values(k).flat()))
    for (const c of all[0]) expect(all[1].has(c)).toBe(false)
    for (const s of all) expect(s.has('Space')).toBe(false)
  })
  it('solda WASD + F, sağda ok tuşları + Enter', () => {
    expect(DEFAULT_DUO[0].dash[0]).toBe('KeyF')
    expect(DEFAULT_DUO[0].left).toContain('KeyA')
    expect(DEFAULT_DUO[1].dash[0]).toBe('Enter')
    expect(DEFAULT_DUO[1].left).toContain('ArrowLeft')
  })
  it('her oyuncunun tek dash tuşu var; Sağ Shift kimsede yok (biri ötekini dash attırmasın)', () => {
    expect(DEFAULT_DUO[0].dash).toEqual(['KeyF'])
    expect(DEFAULT_DUO[1].dash[0]).toBe('Enter')
    for (const b of DEFAULT_DUO) expect(Object.values(b).flat()).not.toContain('ShiftRight')
    // eski varsayılanı kayıtlı oyuncu yenisine geçer
    const old = normalizeDuo([{ dash: ['ShiftLeft', 'KeyX'] }, { dash: ['Enter', 'ShiftRight', 'NumpadEnter', 'Numpad0'] }])
    expect(old[0].dash).toEqual(['KeyF'])
    expect(normalizeDuo([{ dash: ['ShiftLeft'] }, {}])[0].dash).toEqual(['KeyF'])
    expect(old[1].dash).not.toContain('ShiftRight')
  })
  it('atanan tuş öbür oyuncudan ve öbür eylemden alınır; eylem boş kalmaz', () => {
    const k = bindDuo(DEFAULT_DUO, 1, 'dash', 'KeyX')
    expect(k[1].dash[0]).toBe('KeyX')
    expect(k[0].dash).not.toContain('KeyX')
    const j = bindDuo(DEFAULT_DUO, 0, 'jump', 'KeyA')
    expect(j[0].jump[0]).toBe('KeyA')
    expect(j[0].left.length).toBeGreaterThan(0)
    expect(j[0].left).not.toContain('KeyA')
  })
  it('bozuk kayıt varsayılana döner, mola tuşu atanamaz', () => {
    expect(normalizeDuo(null)).toEqual(DEFAULT_DUO)
    expect(normalizeDuo([{ dash: [] }, { left: ['Escape'] }])[1].left).toEqual(DEFAULT_DUO[1].left)
    expect(bindDuo(DEFAULT_DUO, 0, 'dash', 'Escape')).toEqual(DEFAULT_DUO)
  })
})

describe('menüde klavye tarayıcınındır', () => {
  const setup = (run: (h: { input: InputManager; screen: { play: boolean }; send: (type: string, code: string, o?: { target?: object; repeat?: boolean; at?: number }) => boolean }) => void) => {
    const events = new EventTarget()
    vi.stubGlobal('window', events)
    vi.stubGlobal('document', new EventTarget())
    const input = new InputManager()
    const screen = { play: false }
    input.attach(() => screen.play)
    let clock = 10_000
    /** true: tarayıcının kendi işi (düğmeye basmak, listeyi gezmek) engellendi */
    const send = (type: string, code: string, { target, repeat = false, at }: { target?: object; repeat?: boolean; at?: number } = {}) => {
      const e = Object.assign(new Event(type, { cancelable: true }), { code, repeat })
      Object.defineProperty(e, 'timeStamp', { value: at ?? (clock += 1000) })
      if (target) Object.defineProperty(e, 'target', { value: target })
      events.dispatchEvent(e)
      return e.defaultPrevented
    }
    try {
      run({ input, screen, send })
    } finally {
      input.detach()
      vi.unstubAllGlobals()
    }
  }

  it('Boşluk düğmeye basar, oklar listeyi gezer; oyunda ikisi de oyunundur', () =>
    setup(({ screen, send }) => {
      for (const code of ['Space', 'ArrowDown', 'ArrowUp']) {
        expect(send('keydown', code), code).toBe(false)
        expect(send('keyup', code), code).toBe(false)
      }
      screen.play = true
      for (const code of ['Space', 'ArrowDown', 'ArrowLeft']) expect(send('keydown', code), code).toBe(true)
      expect(send('keyup', 'Space')).toBe(true)
    }))

  it('oyunda basılı tutulan Boşluk açılan ekranın düğmesine basmaz, yeniden basılınca basar', () =>
    setup(({ screen, send }) => {
      screen.play = true
      send('keydown', 'Space')
      screen.play = false
      expect(send('keydown', 'Space', { repeat: true })).toBe(true)
      expect(send('keyup', 'Space')).toBe(true)
      expect(send('keydown', 'Space')).toBe(false)
      expect(send('keyup', 'Space')).toBe(false)
    }))

  it('koşu biter bitmez gelen Boşluk (üst üste dash) düğmeye basmaz', () =>
    setup(({ input, send }) => {
      const at = performance.now()
      input.sample()
      expect(send('keydown', 'Space', { at: at + 100 })).toBe(true)
      expect(send('keyup', 'Space', { at: at + 150 })).toBe(true)
      expect(send('keydown', 'Space', { at: at + 5000 })).toBe(false)
    }))

  it('yazı alanı ve açılır liste oyunda da kendi tuşunu alır', () =>
    setup(({ input, screen, send }) => {
      screen.play = true
      for (const target of [{ tagName: 'INPUT' }, { tagName: 'TEXTAREA' }, { tagName: 'SELECT' }, { tagName: 'DIV', isContentEditable: true }]) {
        expect(send('keydown', 'ArrowRight', { target })).toBe(false)
        expect(send('keydown', 'Space', { target })).toBe(false)
      }
      expect(input.sample()).toMatchObject({ right: false, dashPressed: false })
    }))
})

describe('oyun kolu', () => {
  const pad = (...on: number[]) => ({ axes: [0, 0], buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: on.includes(i) })) })
  const withPads = (run: (set: (...pads: (object | null)[]) => void, input: InputManager) => void) => {
    let pads: (object | null)[] = []
    vi.stubGlobal('navigator', { getGamepads: () => pads })
    try {
      run((...p) => (pads = p), new InputManager())
    } finally {
      vi.unstubAllGlobals()
    }
  }

  it('iki kol takılıyken basılı tutulan düğme tek basıştır', () =>
    withPads((set, input) => {
      for (const order of [[pad(0, 2), pad()], [pad(), pad(0, 2)], [null, pad(0, 2), pad()]]) {
        set(...order)
        expect(input.sample()).toMatchObject({ jump: true, jumpPressed: true, dashPressed: true })
        for (let i = 0; i < 5; i++) expect(input.sample()).toMatchObject({ jump: true, jumpPressed: false, dashPressed: false })
        set(pad(), pad())
        expect(input.sample()).toMatchObject({ jump: false, jumpPressed: false })
      }
    }))

  it('Start molayı açar, basılı tutmak kapatmaz, yeni basış kapatır', () =>
    withPads((set, input) => {
      let paused = false
      input.onPause = () => (paused = !paused)
      set(pad(9), pad())
      input.sample()
      expect(paused).toBe(true)
      for (let i = 0; i < 5; i++) input.pollPads()
      expect(paused).toBe(true)
      set(pad(), pad())
      input.pollPads()
      set(pad(), pad(9))
      input.pollPads()
      expect(paused).toBe(false)
      input.sample()
      expect(paused).toBe(false)
    }))

  it('menüde tutulan düğme oyuna dönünce zıplatmaz', () =>
    withPads((set, input) => {
      set(pad(0))
      input.pollPads()
      input.clearPresses()
      expect(input.sample()).toMatchObject({ jump: true, jumpPressed: false })
    }))
})
