import { emptyInput, type Input } from './types'

/** Yeniden atanabilen eylemler. Yukarı (kapı, merdiven) sabit kalır: ↑ / W */
export type KeyAction = 'left' | 'right' | 'down' | 'jump' | 'dash'
export type KeyBindings = Record<KeyAction, string[]>
export const KEY_ACTIONS: KeyAction[] = ['left', 'right', 'jump', 'dash', 'down']
// Shift yok: Windows'ta art arda 5 Shift "Yapışkan Tuşlar" sesini ve penceresini açar, dash'e hızlı basan oyuncuyu böler
export const DEFAULT_KEYS: KeyBindings = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  down: ['ArrowDown', 'KeyS'],
  jump: ['ArrowUp', 'KeyW', 'KeyZ', 'KeyK', 'KeyC'],
  // F: ← ↑ Boşluk'u birlikte göndermeyen klavyede (çoğu Windows klavyesi) yedek; `onKeyTrouble` söyler
  dash: ['Space', 'KeyX', 'KeyJ', 'KeyL', 'KeyF'],
}
/**
 * İki kişilik tuşlar (Co-op ve Yan Yana Yarış), oyuncu atayabilir (`save.duoKeys`, Ayarlar → Kontroller ve molada).
 * Varsayılan: solda WASD + F, sağda ok tuşları + Enter; her oyuncunun tek dash tuşu var. Sol Shift 22 Aralık 2026'da kalktı
 * (Windows'ta Yapışkan Tuşlar); isteyen atar. Boşluk ve Shift'ler
 * karışmasın diye Sağ Shift kimsede yok (bazı klavyelerde iki Shift aynı kodu verir). Boşluk varsayılanda
 * kimsede yok: tek kişilikte dash Boşluk, iki kişide alışkanlıkla basılınca öbürünü atıyordu. Bir tuş yalnız bir
 * oyuncunun bir eylemidir (`bindDuo`). Zıpla tuşu yukarıdır da (halat, kapı). Oyun kolu: 1. kol sola, 2. kol sağa.
 */
type DuoBindings = Record<KeyAction, string[]>
export type DuoKeys = [DuoBindings, DuoBindings]
export const DEFAULT_DUO: DuoKeys = [
  { left: ['KeyA'], right: ['KeyD'], jump: ['KeyW'], down: ['KeyS'], dash: ['KeyF'] },
  { left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['ArrowUp'], down: ['ArrowDown'], dash: ['Enter', 'NumpadEnter'] },
]
/** eski varsayılan dash tuşları (Sağ Shift 2. oyuncudaydı, Shift'ler karışıyordu): kayıtta bunlar duruyorsa yenisine geçilir */
const OLD_DUO_DASH = [['ShiftLeft,KeyX', 'ShiftLeft'], ['Enter,ShiftRight,NumpadEnter,Numpad0']]
/** iki kişilikte atanamayan tuşlar: mola ve tarayıcı tuşları (Shift burada serbest: istenen dash tuşu) */
export const DUO_RESERVED = ['Escape', 'KeyP', 'Tab', 'MetaLeft', 'MetaRight', 'F5', 'F11', 'F12']

/** Kayıttaki iki kişilik atamayı sağlamlaştırır: eksik ya da boş eylem varsayılandan */
export function normalizeDuo(k?: Partial<Record<KeyAction, string[]>>[] | null): DuoKeys {
  return [0, 1].map((i) => {
    const out = { ...DEFAULT_DUO[i] }
    for (const a of KEY_ACTIONS) {
      const v = k?.[i]?.[a]
      if (Array.isArray(v) && v.length) out[a] = v.filter((c) => typeof c === 'string' && !DUO_RESERVED.includes(c))
      if (a === 'dash' && OLD_DUO_DASH[i].includes(out.dash.join())) out.dash = DEFAULT_DUO[i].dash
      if (!out[a].length) out[a] = DEFAULT_DUO[i][a]
    }
    return out
  }) as DuoKeys
}

/** İki kişilikte bir tuşu bir oyuncunun eylemine bağlar: iki oyuncunun bütün eylemlerinden alınır (tuş tek işe yarar) */
export function bindDuo(k: DuoKeys, player: 0 | 1, action: KeyAction, code: string): DuoKeys {
  if (DUO_RESERVED.includes(code)) return k
  const out = k.map((b) => Object.fromEntries(KEY_ACTIONS.map((a) => [a, b[a].filter((c) => c !== code)]))) as DuoKeys
  out[player][action] = [code, ...out[player][action]].slice(0, 4)
  // tuşu elinden alınan eylem boş kalmasın: önce takas (yeni eylemin eski tuşu), yoksa varsayılanından boşta olan ilk tuş
  const used = () => out.flatMap((b) => Object.values(b).flat())
  const swap = k[player][action].find((c) => c !== code)
  for (const i of [0, 1] as const)
    for (const a of KEY_ACTIONS) {
      if (out[i][a].length) continue
      if (swap && out[player][action].includes(swap)) {
        out[player][action] = out[player][action].filter((c) => c !== swap)
        out[i][a] = [swap]
      } else out[i][a] = DEFAULT_DUO[i][a].filter((c) => !used().includes(c)).slice(0, 1)
    }
  return out
}

/** Oyunun kendi işi olan tuşlar atanamaz: mola, checkpoint, sekme ve tarayıcı tuşları */
export const RESERVED_KEYS = ['Escape', 'KeyP', 'KeyR', 'Tab', 'MetaLeft', 'MetaRight', 'ShiftLeft', 'ShiftRight', 'F5', 'F11', 'F12']

/** dans tuşu: D yürümeye bağlı olduğu için müziğin M'si. Oyuncu onu bir eyleme atadıysa dansı yalnız düğmesi başlatır */
export const DANCE_KEY = 'KeyM'
export const danceKeyFree = (k?: Partial<KeyBindings> | null) => !Object.values(normalizeKeys(k)).flat().includes(DANCE_KEY)

/** Kayıttaki atamayı sağlamlaştırır: eksik eylem varsayılandan, boş liste varsayılandan gelir */
export function normalizeKeys(k?: Partial<KeyBindings> | null): KeyBindings {
  const out = { ...DEFAULT_KEYS }
  for (const a of KEY_ACTIONS) {
    const v = k?.[a]
    if (Array.isArray(v) && v.length) out[a] = v.filter((c) => typeof c === 'string' && !RESERVED_KEYS.includes(c))
    if (!out[a].length) out[a] = DEFAULT_KEYS[a]
  }
  return out
}

/** Bir tuşu bir eyleme bağlar: başka eylemden alınır (bir tuş tek iş yapar), eylemin listesinin başına girer */
export function bindKey(k: KeyBindings, action: KeyAction, code: string): KeyBindings {
  if (RESERVED_KEYS.includes(code)) return k
  const out = {} as KeyBindings
  for (const a of KEY_ACTIONS) out[a] = k[a].filter((c) => c !== code)
  out[action] = [code, ...out[action]].slice(0, 5)
  // tuşu elinden alınan eylem boş kalmasın
  for (const a of KEY_ACTIONS) if (!out[a].length) out[a] = DEFAULT_KEYS[a].filter((c) => !Object.values(out).flat().includes(c)).slice(0, 1)
  return out
}

/** Tuş kodunu okunur ada çevirir: KeyZ → Z, ArrowLeft → ←, Space → Boşluk */
export function keyLabel(code: string, lang: 'tr' | 'en' = 'tr'): string {
  const arrows: Record<string, string> = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' }
  if (arrows[code]) return arrows[code]
  if (code === 'Space') return lang === 'en' ? 'Space' : 'Boşluk'
  if (code === 'Enter') return 'Enter'
  if (code.startsWith('Key')) return code.slice(3)
  if (code.startsWith('Digit')) return code.slice(5)
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6)
  if (code === 'ShiftLeft') return lang === 'en' ? 'L Shift' : 'Sol Shift'
  if (code === 'ShiftRight') return lang === 'en' ? 'R Shift' : 'Sağ Shift'
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl'
  if (code === 'AltLeft' || code === 'AltRight') return 'Alt'
  return code.replace(/(Left|Right)$/, '')
}

const SCROLL_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']
/** Oyun akarken basılan Boşluk'tan (dash) hemen sonra açılan ekranın odaktaki düğmesi bu süre (ms) Boşluk'la çalışmaz */
const PLAY_GRACE = 400

/** yazı alanı ya da açılır liste: tuş onundur, oyun duymaz */
function editing(t: EventTarget | null) {
  const el = t as HTMLElement | null
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))
}

/**
 * Klavye + oyun kolu + dokunmatik. Basışlar "mandallanır": iki kare arasında
 * yapılan kısa bir dokunuş bile kaçmaz, ilk simülasyon adımı tüketir.
 */
export class InputManager {
  private keys = new Set<string>()
  private jumpLatch = false
  private dashLatch = false
  // Tek basışla platformdan inme veya uçurtmayı bırakma iki kare arasına denk gelebilir.
  private downLatch = false
  private prevPadJump = false
  private prevPadDash = false
  private prevPadStart = false
  /** oyun akıyor mu: ok ve Boşluk yalnız o zaman tarayıcıdan alınır, menüde düğme ve liste kendi tuşunu görür */
  private playing: () => boolean = () => true
  private playedAt = -Infinity
  /** oyun akarken basılıp hâlâ tutulan tuşlar: yinelenmesi ve bırakılışı araya giren ekranın düğmesine basmasın */
  private playHeld = new Set<string>()
  touch = { x: 0, y: 0, jump: false, dash: false }
  /** joystick'in tuttuğu yön (-1, 0, 1): eşikte titremesin diye bırakma eşiği daha düşük */
  private stickDir = 0
  private bind: KeyBindings = DEFAULT_KEYS
  /** en son basılan yatay yön: sol ve sağ birlikte basılıyken bu kazanır (parmak değişirken yolcu durmasın) */
  private lastDir: -1 | 1 = 1
  private aim: [number, number] = [0, 0]
  onPause: (() => void) | null = null
  onRetry: (() => void) | null = null
  /** Shift + R: şehrin başından (R tek başına checkpoint) */
  onRestart: (() => void) | null = null
  /**
   * Klavye sorunu: `shift` art arda iki Shift (dash sanılıyor, Windows'ta Yapışkan Tuşlar açar); `blocked` klavye yön + zıpla + dash
   * üçlüsünü birlikte göndermiyor. Engellenen tuş, öbürlerinden biri kalktığı anda gelir: iki kez görülünce haber verilir.
   */
  onKeyTrouble: ((kind: 'shift' | 'blocked') => void) | null = null
  private shiftAt = -Infinity
  private freedAt = -Infinity
  private blocked = 0

  private down = (e: KeyboardEvent) => {
    if (editing(e.target)) return
    const k = e.code
    const playing = this.playing()
    if (!e.repeat) this.playHeld.delete(k)
    if (SCROLL_KEYS.includes(k)) {
      if (playing || (k === 'Space' && e.timeStamp - this.playedAt < PLAY_GRACE)) this.playHeld.add(k)
      if (this.playHeld.has(k)) e.preventDefault()
    }
    // tekrar olayı da tuşu basılı sayar: odak kayıp geri gelince ilk basış kaçmışsa yürüyüş sürsün
    this.keys.add(k)
    if (e.repeat) return
    if (this.bind.left.includes(k)) this.lastDir = -1
    if (this.bind.right.includes(k)) this.lastDir = 1
    if (this.bind.jump.includes(k)) this.jumpLatch = true
    if (this.bind.dash.includes(k)) {
      this.dashLatch = true
      if (e.timeStamp - this.freedAt < 5 && ++this.blocked === 2) this.onKeyTrouble?.('blocked')
    }
    if (k === 'ShiftLeft' || k === 'ShiftRight') {
      if (e.timeStamp - this.shiftAt < 1200) this.onKeyTrouble?.('shift')
      this.shiftAt = e.timeStamp
    }
    if (this.bind.down.includes(k)) this.downLatch = true
    if (k === 'Escape' || k === 'KeyP') this.onPause?.()
    if (k === 'KeyR') (e.shiftKey ? this.onRestart : this.onRetry)?.()
  }
  private up = (e: KeyboardEvent) => {
    if (this.playHeld.delete(e.code)) e.preventDefault()
    const held = (a: KeyAction) => this.bind[a].some((c) => this.keys.has(c))
    if (held('jump') && (held('left') || held('right'))) this.freedAt = e.timeStamp
    this.keys.delete(e.code)
    // macOS'ta ⌘ basılıyken öteki tuşların bırakılışı gelmez: ⌘ kalkınca takılı tuş kalmasın
    if (e.key === 'Meta') this.keys.clear()
  }
  private blur = () => {
    this.playHeld.clear()
    this.clear()
  }

  setBindings(b: KeyBindings) {
    this.bind = b
  }

  attach(playing: () => boolean = () => true) {
    this.playing = playing
    window.addEventListener('keydown', this.down)
    window.addEventListener('keyup', this.up)
    window.addEventListener('blur', this.blur)
    document.addEventListener('visibilitychange', this.blur)
  }

  detach() {
    window.removeEventListener('keydown', this.down)
    window.removeEventListener('keyup', this.up)
    window.removeEventListener('blur', this.blur)
    document.removeEventListener('visibilitychange', this.blur)
  }

  pressJump() {
    this.touch.jump = true
    this.jumpLatch = true
  }
  releaseJump() {
    this.touch.jump = false
  }
  pressDash() {
    this.touch.dash = true
    this.dashLatch = true
  }
  releaseDash() {
    this.touch.dash = false
  }

  clearPresses() {
    this.jumpLatch = false
    this.dashLatch = false
    this.downLatch = false
  }

  clear() {
    this.keys.clear()
    this.clearPresses()
    this.stickDir = 0
    this.touch = { x: 0, y: 0, jump: false, dash: false }
  }

  /**
   * Oyun kollarının düğmeleri: bütün kollar birlikte tek oyuncudur (biri basılıyken öbürünün boş durması yeni basış üretmez).
   * Oyun akmazken kare başına bir kez doğrudan çağrılır: Start'ın yeni basışı molayı kapatır, menüde tutulan düğme zıplatmaz.
   */
  pollPads(): Gamepad[] {
    const all = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : []
    const pads = all.filter((p): p is Gamepad => !!p)
    const any = (...n: number[]) => pads.some((p) => n.some((b) => p.buttons[b]?.pressed))
    const jump = any(0, 3)
    const dash = any(1, 2, 7)
    const start = any(9)
    if (jump && !this.prevPadJump) this.jumpLatch = true
    if (dash && !this.prevPadDash) this.dashLatch = true
    const paused = start && !this.prevPadStart
    this.prevPadJump = jump
    this.prevPadDash = dash
    this.prevPadStart = start
    if (paused) this.onPause?.()
    return pads
  }

  /** Bir karede bir kez çağrılır; `first` dışındaki adımlara basış bayrakları sıfırlanmış kopya verilir. */
  sample(): Input {
    this.playedAt = performance.now()
    const i = emptyInput()
    const k = this.keys
    const b = this.bind
    i.left = b.left.some((c) => k.has(c))
    i.right = b.right.some((c) => k.has(c))
    i.up = k.has('ArrowUp') || k.has('KeyW')
    i.down = this.downLatch || b.down.some((c) => k.has(c))
    i.jump = b.jump.some((c) => k.has(c)) || this.touch.jump

    // dokunmatik joystick: basmak için 0,28, bırakmak için 0,18 (eşikte titreyen başparmak yönü açıp kapatmasın)
    const tx = this.touch.x
    this.stickDir = this.stickDir > 0 ? (tx > 0.18 ? 1 : tx < -0.28 ? -1 : 0) : this.stickDir < 0 ? (tx < -0.18 ? -1 : tx > 0.28 ? 1 : 0) : tx > 0.28 ? 1 : tx < -0.28 ? -1 : 0
    if (this.stickDir < 0) i.left = true
    if (this.stickDir > 0) i.right = true
    if (this.touch.y < -0.5) i.up = true
    // aşağı yalnızca bilinçli ve dike yakın bir itişle: koşarken başparmak kayınca ince platformdan düşmesin
    if (this.touch.y > 0.72 && Math.abs(this.touch.x) < this.touch.y * 0.7) i.down = true

    for (const p of this.pollPads()) {
      const ax = p.axes[0] ?? 0
      const ay = p.axes[1] ?? 0
      if (ax < -0.4 || p.buttons[14]?.pressed) i.left = true
      if (ax > 0.4 || p.buttons[15]?.pressed) i.right = true
      if (ay < -0.5 || p.buttons[12]?.pressed) i.up = true
      if (ay > 0.5 || p.buttons[13]?.pressed) i.down = true
    }
    if (this.prevPadJump) i.jump = true

    if (i.left && i.right) {
      i.left = this.lastDir < 0
      i.right = this.lastDir > 0
    }
    const ax = (i.right ? 1 : 0) - (i.left ? 1 : 0)
    const ay = (i.down ? 1 : 0) - (i.up ? 1 : 0)
    if ((ax !== 0 && ax !== this.aim[0]) || (ay !== 0 && ay !== this.aim[1])) i.aim = [ax, ay]
    this.aim = [ax, ay]

    i.jumpPressed = this.jumpLatch
    i.dashPressed = this.dashLatch
    this.clearPresses()
    return i
  }
}

/** Ters tuş kuralı (Ters Tuşlar, Kâbus, Kaos): basılı yönler ve dash'in yönü birlikte döner */
export function mirrorInput(inp: Input) {
  ;[inp.left, inp.right] = [inp.right, inp.left]
  if (inp.aim) inp.aim = [-inp.aim[0], inp.aim[1]]
}
