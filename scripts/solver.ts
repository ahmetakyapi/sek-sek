/**
 * Bölüm çözücüsü: gerçek fizik motoruyla BFS üzerinden "oynar".
 * Düşmanlar, ok tuzakları ve boss zamanlama engelidir, ulaşılabilirliği değiştirmez: çözücüde kapalı.
 * verify-levels (geçilebilir mi) ve audit-difficulty (ne kadar hassas oyun istiyor) kullanır.
 */
import type { LevelDef } from '../game/types'
import { BEAM_GATE, BREATH, CHIME_GATE, DOOR, DRAW_CYCLE, FROST, FROST_CYCLE, GUARD_A, GUARD_B, RHYTHM, RHYTHM_A, RHYTHM_B, TIDE_CYCLE, WALTZ, World, drawPhase, gearPhase, tidePhase, snapshot, restore, type Snapshot } from '../game/sim'
import { bridgeEnd, poolMoving } from '../game/contraptions'
import { CANNON, PAINT_WALL, RIDE, RIDE_TURNS, TWIN_GATE } from '../game/wonders'
import { ARROW, LIFTED, MARVEL_TURNS, STAINED, arrowAt, packMarvel } from '../game/marvels'
import { TENIS, sekOrder, tableEnd, type Ray, type Sinav } from '../game/sports'
import { T, emptyInput, type Input } from '../game/types'

const DT = 1 / 120

export interface Macro {
  dir: -1 | 0 | 1
  hold: number // yön tutma süresi
  jump: number // zıpla basılı süre (0: zıplama yok)
  jump2: number // ikinci zıplama anı (duvar sekmesi), 0: yok
  dashAt: number // 0: dash yok
  dashAgain?: number // yetenek parkurunda ikinci basış
  flipAt?: number // Akış Parkuru: bu andan sonra yön tutuşu tersine döner (duvardan duvara sekme)
  dashDir: [number, number]
  wait: number
  repeat?: number
}

/** basic: yürü + zıpla · dash: + dash · all: + duvar sekmesi ve ardışık zıplama */
export type MoveSet = 'basic' | 'dash' | 'all'

export function macros(set: MoveSet): Macro[] {
  const out: Macro[] = []
  for (const dir of [-1, 0, 1] as const) {
    for (const hold of dir === 0 ? [0] : [0.12, 0.35, 2.5]) out.push({ dir, hold, jump: 0, jump2: 0, dashAt: 0, dashDir: [0, 0], wait: 0 })
    for (const jump of [0.06, 0.14, 0.4]) {
      for (const jump2 of set === 'all' ? [0, 0.3, 0.45] : [0]) {
        out.push({ dir, hold: 2.5, jump, jump2, dashAt: 0, dashDir: [0, 0], wait: 0 })
        if (dir !== 0) out.push({ dir, hold: 0.2, jump, jump2, dashAt: 0, dashDir: [0, 0], wait: 0 })
      }
      if (set !== 'basic')
        for (const dashAt of [0.12, 0.28, 0.42]) {
          const dirs: [number, number][] = dir === 0 ? [[0, -1]] : [[dir, 0], [dir, -1], [0, -1]]
          for (const dd of dirs) out.push({ dir, hold: 2.5, jump, jump2: 0, dashAt, dashDir: dd, wait: 0 })
        }
    }
  }
  if (set === 'all')
    for (const dir of [-1, 0, 1] as const)
      for (const repeat of [0.2, 0.27, 0.34]) {
        out.push({ dir, hold: 2.5, jump: 0.12, jump2: 0, dashAt: 0, dashDir: [0, 0], wait: 0, repeat })
        out.push({ dir, hold: 0.25, jump: 0.12, jump2: 0, dashAt: 0, dashDir: [0, 0], wait: 0, repeat })
      }
  out.push({ dir: 0, hold: 0, jump: 0, jump2: 0, dashAt: 0, dashDir: [0, 0], wait: 0.5 })
  out.push({ dir: 0, hold: 0, jump: 0, jump2: 0, dashAt: 0, dashDir: [0, 0], wait: 1.2 })
  return out
}

/**
 * Balonda ve açık şemsiyede işe yarayan makrolar: balonda alev (basılı) ya da alçalış ve dash; şemsiyede üç yönde süzülüş, kapatış ve dash.
 * Kısa kısa dallanan yavaş uçuşta yüz makronun hepsini denemek aramayı on kat yavaşlatır.
 */
const slowFits = (m: Macro, p: { ride: number; canopy: boolean }): boolean => {
  if (p.ride !== LIFTED.balloon && !p.canopy) return true
  if (m.repeat || m.jump2 || m.dashAgain || m.flipAt !== undefined) return false
  if (m.dashAt > 0) return m.dashAt === 0.12 && m.jump === 0.4
  if (p.canopy) return m.wait === 0 && (m.dir === 0 || m.hold === 2.5) && (m.jump === 0.4 || m.jump === 0)
  return m.dir === 0 && (m.jump === 0.4 || m.wait === 0.5)
}

function inputAt(m: Macro, t: number, prev: { jump: boolean; dash: boolean }): Input {
  const i = emptyInput()
  if (m.wait > 0) return i
  if (t < m.hold) {
    const d = m.flipAt !== undefined && t >= m.flipAt ? -m.dir : m.dir
    i.left = d < 0
    i.right = d > 0
  }
  const j1 = m.repeat ? t % m.repeat < m.repeat * 0.6 : m.jump > 0 && t < m.jump
  const j2 = m.jump2 > 0 && t >= m.jump2 && t < m.jump2 + 0.25
  i.jump = j1 || j2
  i.jumpPressed = i.jump && !prev.jump
  const dashNow = (m.dashAt > 0 && t >= m.dashAt && t < m.dashAt + DT * 1.5)
    || (m.dashAgain !== undefined && t >= m.dashAgain && t < m.dashAgain + DT * 1.5)
  if (dashNow) {
    i.left = m.dashDir[0] < 0
    i.right = m.dashDir[0] > 0
    i.up = m.dashDir[1] < 0
    i.down = m.dashDir[1] > 0
  }
  i.dashPressed = dashNow && !prev.dash
  prev.jump = i.jump
  prev.dash = dashNow
  return i
}

/**
 * Çözücünün dal açtığı (karar verilebilir) durum: yerde (bambu salında da), halatta/teleferikte/uçurtmada, suda, termalde, uçuşta (tüy) ya da
 * ışınlanma kapısından yeni çıkmış ya da evren kapısından yeni geçmiş ya da kanat halkasından havada zıplama hakkı almış (her makro onu zıplamayla harcayabilir). verify-enemies de aynı durumlarda karar verir.
 */
export const canBranch = (p: { grounded: boolean; hang: number; swim: boolean; lift: boolean; fly: number; warpLock: number; wing: boolean; realmLock: number; gateLock: number; mag: number; ride: number; rideLock: number; canopy: boolean }) =>
  p.grounded || (p.ride !== RIDE.none ? p.ride !== RIDE.shot && p.ride !== RIDE.hook : p.rideLock > 0) || p.hang !== 0 || p.swim || p.lift || p.fly > 0 || p.warpLock >= 0 || p.wing || p.realmLock >= 0 || p.gateLock >= 0 || p.mag > 0 || p.canopy

/**
 * Akış Parkurları (`mucadele-akis-*`) için ek makrolar: zincirleme hamleler tek makroda (duvar tırmanışı sonra dash, dash sonra
 * duvar tırmanışı, tırmanıp duvardan karşıya sekme). Yalnız bu parkurlarda eklenir; öteki şehirlerin çözümünü yavaşlatmaz.
 */
export function flowMacros(): Macro[] {
  const out: Macro[] = []
  for (const dir of [-1, 0, 1] as const) {
    for (const repeat of [0.25, 0.34]) {
      // tırman, sonra dash (düz, yukarı çapraz, aşağı çapraz)
      for (const dashAt of [0.6, 0.9, 1.2, 1.6]) for (const dd of (dir === 0 ? [[1, 0], [-1, 0], [1, -1], [-1, -1]] : [[dir, 0], [dir, -1], [dir, 1]]) as [number, number][]) out.push({ dir, hold: 2.5, jump: 0.12, jump2: 0, dashAt, dashDir: dd, wait: 0, repeat })
      // dash, sonra tırman (hızı duvara taşır)
      for (const dashAt of [0.12, 0.25, 0.4]) for (const dd of (dir === 0 ? [[1, 0], [-1, 0]] : [[dir, 0], [dir, -1]]) as [number, number][]) out.push({ dir, hold: 2.5, jump: 0.12, jump2: 0, dashAt, dashDir: dd, wait: 0, repeat })
      // tırman, duvardan karşıya sek (yön tersine döner), tekrar tırman
      if (dir !== 0) for (const flipAt of [0.3, 0.5, 0.8]) out.push({ dir, hold: 2.5, jump: 0.12, jump2: 0, dashAt: 0, dashDir: [0, 0], wait: 0, repeat, flipAt })
    }
  }
  return out
}

/** Bir makroyu dünyada oynatır: iniş, ölüm ya da bitişte durur. each: her adımdan sonra (olayları okuyup boşaltmak için). */
export function runMacro(w: World, m: Macro, each: () => void) {
  const prev = { jump: false, dash: false }
  const deaths = w.deaths
  let t = 0
  let air = false
  let limit = m.wait > 0 ? m.wait : 2.6
  let hang = w.player.hang
  // bambu yayı bekleyen oyuncuyu kendiliğinden fırlatabilir: bekleme makrosu da o zaman inişe dek sürer
  let flung = false
  while (t < limit) {
    w.step(DT, inputAt(m, t, prev))
    t += DT
    // ışınlanma kapısından geçti: varılan kapının başından yeni dallar açılır (havadaysa da)
    // kanat halkasından geçti (havada): havadaki zıplamanın anı buradan dallanır
    // evren kapısından geçti: dünya değişti, yeni dallar buradan
    const warped = w.events.some((e) => e.type === 'portal' || e.type === 'realm' || (e.type === 'stateGate' && !e.blocked) || (e.type === 'wing' && !w.player.grounded) || (e.type === 'harika' && RIDE_TURNS.has(e.kind)) || (e.type === 'marvel' && MARVEL_TURNS.has(e.kind)))
    if (m.wait > 0 && !flung && w.events.some((e) => e.type === 'bambooFling')) {
      flung = true
      limit = t + 2.6
    }
    each()
    if (warped) break
    if (w.complete) break
    if (w.deaths > deaths) break
    // halata ya da teleferiğe yeni tutundu: buradan yeni dallar açılır; tutunurken de makro kısa sürer
    const p = w.player
    if (p.hang && (!hang || (t > 0.3 && t >= m.hold && !(m.jump > 0 && t < m.jump + 0.05)))) break
    hang = p.hang
    // rayda bırakma anı, topta namlunun adımı, baloncukta yön: kısa kısa dallanır
    if ((p.ride === RIDE.rail && t >= 0.12) || (p.ride === RIDE.cannon && t >= CANNON.tick / 2 && m.wait === 0) || (p.ride === RIDE.bubble && t >= 0.35)) break
    // balonda alev, mochide yürüyüş, açık şemsiyede süzülüş de öyle
    if ((p.ride === LIFTED.balloon || p.ride === LIFTED.mochi) && t >= 0.3) break
    if (p.canopy && t >= 0.35) break
    // suda yere basılmaz: makro kısa tutulur ki kulaç kulaç dallansın
    if (p.swim && t >= 0.5) break
    // yükselen havada da: termalin içinden yana yana dallanılır
    if (p.lift && t >= 0.35) break
    // mıknatısın kaldırdığı yolcu tavanda ya da havada yana yana dallanır
    if (p.mag > 0 && t >= 0.35) break
    // uçuşta da (tüy): zıplama basılı tutup yükselmek ya da bırakıp süzülmek kısa kısa dallanır
    if (p.fly > 0 && !p.grounded && t >= 0.3) break
    if (!w.player.grounded) air = true
    if (flung && air && w.player.grounded) break
    const jumping = m.jump > 0 || m.dashAt > 0
    if (m.wait === 0 && w.player.grounded && t > 0.05) {
      if (jumping && air && !m.repeat && (m.jump2 === 0 || t > m.jump2 + 0.05)) break
      if (m.repeat && air && t > 0.6) break
      if (!jumping && (t >= m.hold || air) && (air || Math.abs(w.player.vx) < 1)) break
    }
  }
  // göğe açık bacayı tırmanan makro haritanın üstünde, havada biter; bacada olan (çiçek, fener) inişle birlikte dala girsin
  for (let left = 2.5; left > 0 && m.repeat && (w.harika || w.marvel) && !canBranch(w.player) && w.deaths === deaths && !w.complete; left -= DT) {
    w.step(DT, emptyInput())
    each()
  }
  // atılan topun sonucu beklenir (sayı ya da yerine dönüş): havadaki topun yolu durum uzayına girmez
  const flying = () => w.spor?.toplar.some((b) => b.s >= 2 && !w.spor!.sinavlar[b.sinav].robot)
  for (let left = 5; left > 0 && flying() && w.deaths === deaths && !w.complete; left -= DT) {
    w.step(DT, emptyInput())
    each()
  }
  // kayan buz bloğunun durması beklenir: ara yerleri dal açmaz
  for (let left = 4; left > 0 && w.harika && w.player.grounded && w.crates.some((c) => c.ice && (c.vx || c.vy)) && w.deaths === deaths && !w.complete; left -= DT) {
    w.step(DT, emptyInput())
    each()
  }
  // yerde bekleyen, giden suyun oturmasını da bekler: ara seviyeler dal açmaz
  const moving = () => w.duzenek?.pools.some((q) => poolMoving(q) && w.player.x > (q.x0 - 24) * T && w.player.x < (q.x1 + 24) * T)
  while (m.wait > 0 && w.player.grounded && moving() && w.deaths === deaths && !w.complete) {
    w.step(DT, emptyInput())
    each()
  }
}

/**
 * restore() plakaları "basılı değil" bırakır: plakada duran oyuncu bir sonraki adımda düğmeyi yeniden çevirir.
 * Oyunda bu ancak inip yeniden basınca olur. İz çıkarılırken plakalar oyundaki gibi tutulur ki yol aynen oynanabilsin.
 */
export function holdPlates(w: World) {
  const p = w.player
  for (const pl of w.plates) pl.pressed = !p.dead && p.grounded && p.x < pl.x + pl.w && p.x + p.w > pl.x && p.y + 2 < pl.y + pl.h && p.y + 2 + p.h > pl.y
}

/** oyuncunun 10 karo çevresinde ritim bloğu var mı */
function rhythmNear(w: World, x: number, y: number) {
  const cx = Math.floor(x / 16)
  const cy = Math.floor(y / 16)
  for (let ty = cy - 6; ty <= cy + 6; ty++) for (let tx = cx - 10; tx <= cx + 10; tx++) {
    const t = w.tile(tx, ty)
    if (t === RHYTHM_A || t === RHYTHM_B) return true
  }
  return false
}

/** oyuncunun 10 karo çevresinde donan su var mı */
function frostNear(w: World, x: number, y: number) {
  const cx = Math.floor(x / 16)
  const cy = Math.floor(y / 16)
  for (let ty = cy - 6; ty <= cy + 6; ty++) for (let tx = cx - 10; tx <= cx + 10; tx++) if (w.raw(tx, ty) === FROST) return true
  return false
}

/** oyuncunun yakınında (12 karo yan, 9 karo dikey) gelgit havuzu var mı */
function tideNear(w: World, x: number, y: number) {
  const cx = Math.floor(x / 16)
  const cy = Math.floor(y / 16)
  return w.tidePools.some((q) => q.x0 - 12 <= cx && cx <= q.x1 + 12 && q.top / 16 - 9 <= cy && cy <= q.bottom / 16 + 9)
}

/** binilen araç: yeri, durumu (durak, binildi, gidiyor, sonda, dönüyor), sayacı ve boş kaldığı süre (yarım saniyelik dilimler) */
const vehicleKey = (q: Snapshot['platforms'][number]) =>
  `v${Math.round(q.x / 8)}.${q.vs}${q.vs === 1 || q.vs === 3 ? Math.ceil((q.vt ?? 0) * 4) : ''}.${Math.floor((q.vl ?? 0) * 2)}`

/** bambu yayı: eğilme (beşte bir dilimler) ve gerili kaldığı süre (çeyrek saniyelik dilimler); dik duran bambu kısa anahtar */
const bambooKey = (q: Snapshot['platforms'][number]) => (q.bend ? `k${Math.round(q.bend * 5)}${q.bt ? 't' + Math.floor(q.bt * 4) : ''}` : 'k')

/**
 * Uçurtmalar: yakındakilerin (20 karo) hattaki yeri (yarım karo), durumu, hızı (yolcuyla giderken) ve bırakılınca bekleme
 * süresi (yarım saniyelik dilimler). Uçurtma yoksa boş: başka şehirlerin anahtarı değişmez.
 */
function kiteKey(s: Snapshot, w: World, x: number): string {
  if (!w.hasKite) return ''
  const near = w.kites.flatMap((k, i) => {
    if (x < Math.min(k.home, k.end) - 320 || x > Math.max(k.home, k.end) + 320) return []
    const q = s.kites[i]
    return [`${Math.round(q.x / 8)}.${q.s}${q.s === 1 ? 'v' + Math.round(q.v / 24) : q.s === 2 ? 'l' + Math.floor(q.lonely * 2) : ''}`]
  })
  return near.length ? `|u${near.join(',')}` : ''
}

/**
 * Swinging ropes depend only on the clock: ropes within reach (their length + 12 tiles sideways) add their phase (1/20 of a period)
 * to the state. No ropes: empty string, other cities keep their keys.
 */
function swingKey(s: Snapshot, w: World, x: number): string {
  if (!w.hasSwing) return ''
  const near = w.swings.flatMap((q) => {
    if (Math.abs(q.x - x) > q.len + 12 * 16) return []
    const turns = (q.omega * s.clock + q.phase) / (Math.PI * 2)
    return [Math.floor((turns - Math.floor(turns)) * 20)]
  })
  return near.length ? `|w${near.join('.')}` : ''
}

/** açılır köprü saate bağlı: yakında köprü varsa evre (0,6 sn'lik dilimler; kalkış sınırına oturur) ve yakın köprülerin hâli */
function drawKey(s: Snapshot, w: World, x: number, y: number): string {
  if (!w.hasDraw) return ''
  const cx = x / 16
  const cy = y / 16
  const near = w.drawSpans.flatMap((q, i) => (q.x0 - 12 <= cx && cx <= q.x1 + 13 && Math.abs(q.ty - cy) <= 9 ? [s.draws[i] ? 1 : 0] : []))
  if (!near.length) return ''
  return `|d${Math.floor(drawPhase(s.clock).ph / ((DRAW_CYCLE.down + DRAW_CYCLE.up) / 10))}.${near.join('')}`
}

/**
 * Saat dişlisi ve vals pisti saate bağlı: yakında varsa evre durumun parçası (yoksa boş: başka şehirlerin anahtarı değişmez).
 * Dişli: evre içindeki 0,2 sn'lik dilim (dört kol eş: tepsilerin yeri evreden çıkar). Vals: ölçü çifti içindeki vuruş (6) ve
 * vuruşun hangi yarısı (yön ve uyarı vuruştan çıkar).
 */
function clockKey(s: Snapshot, w: World, x: number, y: number): string {
  let out = ''
  if (w.hasGear && w.gears.some((g) => Math.abs(g.cx - x) < 260 + g.r && Math.abs(g.cy - y) < 200 + g.r)) out += `|g${Math.floor(gearPhase(s.clock).ph / 0.2)}`
  if (w.hasWaltz) {
    const cx = Math.floor(x / 16)
    const cy = Math.floor(y / 16)
    let near = false
    for (let ty = cy - 10; ty <= cy + 10 && !near; ty++) for (let tx = cx - 16; tx <= cx + 16 && !near; tx++) if (tx >= 0 && tx < w.cols && w.waltz.has(ty * w.cols + tx)) near = true
    if (near) {
      const b = s.clock / WALTZ.beat
      out += `|z${Math.floor(b) % 6}.${Math.floor((b % 1) * 2)}`
    }
  }
  return out
}

/**
 * yangın merdiveni oyuncunun yanına gelişine bağlı iner ve toplanır: yakındaki merdivenlerin inik uzunluğu (karo), tıngırdıyor
 * mu ve boş kaldığı süre (saniyelik dilimler) durumun parçası. Kaba tutulur: merdiven yanındaki her konum bu hâllerle çarpılır
 */
function ladderKey(s: Snapshot, w: World, x: number, y: number): string {
  if (!w.hasLadder) return ''
  const cx = x / 16
  const cy = y / 16
  const near = w.ladders.flatMap((l, i) => {
    if (Math.abs(l.tx - cx) > 10 || cy < l.top - 8 || cy > l.bottom + 8) return []
    const [ext, idle, shake] = s.ladders[i]
    return [`${Math.round(ext / 16)}${shake > 0 ? 's' : ''}${idle > 0 ? 'i' + Math.floor(idle) : ''}`]
  })
  return near.length ? `|L${near.join('.')}` : ''
}

/**
 * Light beam: the mirror states (and open gate groups) near the player are part of the state (a mirror turns only when landed
 * on). Mirrors within 32 columns and 20 rows count; farther ones are folded (keep them to ~3 per part: every mirror doubles
 * the states in its range). No beam: empty string, other cities keep their keys.
 */
function beamKey(s: Snapshot, w: World, x: number, y: number): string {
  if (!w.hasBeam) return ''
  const cx = x / 16
  const cy = y / 16
  const bits = w.mirrors.map((m, i) => (Math.abs(m.tx - cx) <= 32 && Math.abs(m.ty - cy) <= 20 ? (s.mirrors[i] ? '/' : '\\') : '')).join('')
  const open = s.gateOpen.map((o) => (o ? 1 : 0)).join('')
  return `|b${bits}.${open}`
}

/**
 * Seesaws: which half is low and the soft-tip creak timer (0,15 sn slices) of the seesaws within 20 columns. No seesaw: empty.
 */
function seeKey(s: Snapshot, w: World, x: number): string {
  if (!w.hasSeesaw) return ''
  const near = w.seesaws.flatMap((q, i) => (Math.abs(q.px * 16 - x) <= 20 * 16 ? [`${s.seesaws[i][0]}${s.seesaws[i][1] > 0 ? Math.ceil(s.seesaws[i][1] / 0.15) : ''}`] : []))
  return near.length ? `|e${near.join('.')}` : ''
}

/**
 * Terazi: 20 karo yanındaki terazilerin denge farkı (bir karoluk dilimler; dengedeyken boş). Nefes bacası: 10 karo yanında, 7 karo
 * dikeyinde yüz varsa ortak döngünün yarım saniyelik dilimi (faz kaymaları 1 sn'nin katı: kapanma anı dilim sınırına oturur). İkisi de haritada yokken boş: başka şehirlerin anahtarı değişmez.
 */
function balanceKey(s: Snapshot, w: World, x: number, y: number): string {
  let out = ''
  if (w.hasScale) {
    const near = w.scales.flatMap((q, i) => ([q.a, q.b].some((k) => Math.abs(w.platforms[k].x + w.platforms[k].w / 2 - x) <= 20 * 16) ? [Math.round(s.scales[i] / 16) || ''] : []))
    if (near.length) out += `|a${near.join('.')}`
  }
  if (w.hasBreath) {
    const cx = Math.floor(x / 16)
    const cy = Math.floor(y / 16)
    let near = false
    for (let ty = cy - 7; ty <= cy + 7 && !near; ty++) for (let tx = Math.max(0, cx - 10); tx <= cx + 10 && !near; tx++) near = tx < w.cols && w.breaths.has(ty * w.cols + tx)
    if (near) out += `|n${Math.floor((s.clock % (BREATH.half * 2)) / (BREATH.half / 4))}`
  }
  return out
}

/**
 * Nöbet taşı ve çan sırası. Nöbet: 24 sütun, 14 satır yakında nöbet taşı varken hangi takımın katı olduğu (tek bit; uzaktayken önemsiz:
 * yerinde zıplayıp istenen sayıya her zaman geçilir). Çan: panosunun ya da çanlarının 32 sütun yakınındaki çözülmemiş bulmacanın
 * ilerlemesi; çözülmüş bulmaca (açık kapı) her yerde. İkisi de yoksa boş: başka şehirlerin anahtarı değişmez.
 */
function guardChimeKey(s: Snapshot, w: World, x: number, y: number): string {
  let out = ''
  const cx = Math.floor(x / 16)
  const cy = Math.floor(y / 16)
  if (w.hasGuard) {
    let near = false
    for (let ty = cy - 14; ty <= cy + 14 && !near; ty++) for (let tx = cx - 24; tx <= cx + 24 && !near; tx++) {
      const t = w.raw(tx, ty)
      near = t === GUARD_A || t === GUARD_B
    }
    if (near) out += s.guardB ? '|qB' : '|qA'
  }
  if (w.hasChime) {
    const bits = w.chimes.map((g, i) => {
      const [progress, solved] = s.chimes[i]
      if (solved) return '*'
      const near = (g.x0 - 32 <= cx && cx <= g.x1 + 32) || g.bells.some((b) => Math.abs(w.chimeBells[b].tx - cx) <= 32)
      return near ? String(progress) : '-'
    })
    out += `|t${bits.join('')}`
  }
  return out
}

/**
 * Hâller (states.ts): ters yerçekimi, boy, kutup, geçilen kapı; duran dünyanın kalan süresi (0,25 sn) ve yakındaki boş kum saatleri;
 * plakasının ya da kapısının 40 sütun yakınındaki yankı (bekleyen basışlar 0,2 sn'lik dilimlerle). Yoksa boş: eski anahtarlar değişmez.
 */
function stateKey(s: Snapshot, w: World): string {
  const p = s.player
  let out = ''
  if (p.inv || p.small || p.pole || p.gateLock >= 0) out += `|S${+p.inv}${+p.small}${p.pole}${p.gateLock >= 0 ? 'k' + p.gateLock : ''}${p.mag ? 'm' + p.mag + '.' + Math.round(p.vy / 50) : ''}`
  if (w.hourglasses.length) {
    const spent = s.hourglasses.flatMap(([a, t], i) => (!a && Math.abs(w.hourglasses[i].x - p.x) < 320 ? [`${i}.${Math.ceil(t)}`] : []))
    if (s.freeze > 0 || spent.length) out += `|F${Math.ceil(s.freeze * 4)}:${spent.join(',')}`
  }
  w.echoPlates.forEach((q, i) => {
    const log = s.echoLogs[i]
    if (log.length === 1 && !log[0][1]) return
    const near = Math.abs(q.x - p.x) < 640 || w.echoGates.some((g) => g.plate === i && Math.abs(g.cells[0].tx * T - p.x) < 640)
    if (near) out += `|E${i}${+log[0][1]}${log.slice(1).map(([t, on]) => `${on ? '+' : '-'}${Math.floor((s.clock - t) / 0.2)}`).join('')}`
  })
  return out
}

/**
 * Düzenekler (contraptions.ts): 12 sütun yakında çözülen köprünün yönü ve 0,2 sn'lik (boşken 0,5 sn'lik) dilimi; 24 sütun yakındaki havuzun hedefi ve
 * giden suyun üç karoluk dilimi; dik durmayan sütunun hâli. Spor (sports.ts): vurulmuş hedefler, eldeki top ve top eldeyken (hokeyde pakın 4
 * sütun yakınında) raylı hedef ve engellerin evresi (12 dilim); havadaki top anahtarda yoktur, çünkü `runMacro` atışın sonucunu bekler. Masa
 * tenisinde robotun 14 sütun yakınında servis evresi (0,2 sn) ve topun karşılanıp karşılanmadığı; sek sekte turda basılan kare. Haritada yokken boş: başka şehirlerin anahtarı değişmez.
 */
function duzenekKey(s: Snapshot, w: World, x: number): string {
  let out = ''
  const near = (x0: number, x1: number, tiles: number) => x > x0 - tiles * T && x < x1 + tiles * T
  if (w.duzenek && s.duzenek) {
    const { bridges, pools, pillars } = w.duzenek
    const q = s.duzenek
    const parts = [
      ...bridges.flatMap((b, i) => {
        const [dir, t] = q.bridges[i]
        return dir && near(b.x0 * T, b.x1 * T, 12) ? [`k${i}${dir}${t < bridgeEnd(b) ? Math.floor(t / 0.2) : 'b' + Math.floor((t - bridgeEnd(b)) * 2)}`] : []
      }),
      ...pools.flatMap((b, i) => {
        const [y, full] = q.pools[i]
        const still = y === (full ? b.top : b.low)
        return near(b.x0 * T, b.x1 * T, 24) || !still ? [`h${+full}${still ? '' : Math.floor((y - b.top) / (3 * T))}`] : [`h${+full}`]
      }),
      ...pillars.flatMap((b, i) => {
        const [st, dir, t, rest] = q.pillars[i]
        return st ? [`s${i}${st}${dir}${rest ? '!' : near(b.tx * T, b.tx * T, 24) ? Math.floor(t * 4) : ''}`] : []
      }),
    ]
    if (parts.length) out += `|D${parts.join('.')}`
  }
  if (w.spor && s.spor) {
    const held = s.spor.toplar.flatMap(([, , , , st], i) => (st === 1 ? [i] : []))
    out += `|T${s.spor.hits.map((h) => h.map(Number).join('')).join('.')}${held.length ? 'e' + held.join('.') : ''}`
    const phase = (h: Ray) => (h.amp ? (out += `.${Math.floor((((h.omega * s.clock) / (Math.PI * 2)) % 1) * 12)}`) : 0)
    for (const [i, b] of w.spor.toplar.entries()) {
      const q = w.spor.sinavlar[b.sinav]
      const hits = s.spor.hits[b.sinav]
      if (hits.every(Boolean)) continue
      if (q.robot) out += near(q.robot.x, q.robot.x, 14) ? `m${Math.floor((s.clock % TENIS.period) / 0.2)}${+s.spor.toplar[i][7]}` : ''
      else if (held.includes(i) || (q.tur === 'hokey' && near(b.hx, b.hx, 4))) {
        q.hedefler.forEach((h, k) => !hits[k] && phase(h))
        q.engeller.forEach(phase)
      }
    }
    for (const q of s.spor.sek) if (q?.[0]) out += `q${q[0]}`
  }
  return out
}

/**
 * On şehrin mekanikleri (wonders.ts): yolcuyu taşıyan ve raydaki hızı (30 px/sn), topta namlunun adımı, baloncukta kalan süre (yarım sn); az önce
 * bırakılan taşıyan; boya, ateş (saniye), rüzgâr, yanan nilüferler, 16 sütun yakındaki boş baloncuklar, 14 sütun yakındaki fenerler. Haritada yokken boş.
 */
function harikaKey(s: Snapshot, w: World): string {
  if (!w.harika || !s.harika) return ''
  const p = s.player
  const on = p.ride === RIDE.rail ? `v${Math.round(p.rideV / 30)}` : p.ride === RIDE.cannon ? `t${Math.floor(s.clock / CANNON.tick + 1e-6) % 8}` : p.ride === RIDE.bubble ? `b${Math.ceil(p.rideT * 2)}` : ''
  const ride = p.ride ? `${p.ride}.${p.rideI}${on}` : p.rideLock > 0 ? `x${p.rideWas}.${p.rideI}.${Math.round(p.vy / 60)}` : ''
  const gone = s.harika.bubbles.flatMap(([on2], i) => (!on2 && Math.abs(w.harika!.bubbles[i].x - p.x) < 16 * T ? [i] : [])).join('.')
  const lamps = s.platforms.flatMap((q, i) => (w.platforms[i].axis === 'l' && q.vs && Math.abs(q.x - p.x) < 14 * T ? [`${i}.${q.vs}.${Math.round(q.y / 12)}`] : [])).join(',')
  // namluya girecek yolcu namlunun adımını görür: yakındaysa evre yerdeyken de durumun parçası
  const tick = p.ride !== RIDE.cannon && w.harika.cannons.some((c) => Math.abs(c.x - p.x) < 5 * T && Math.abs(c.y - p.y) < 6 * T) ? `c${Math.floor(s.clock / CANNON.tick + 1e-6) % 8}` : ''
  return `|K${ride}/${p.paint}/${Math.ceil(p.flame)}/${s.harika.vane}/${s.harika.lit.map((l) => l.map(Number).join('')).join('.')}/${gone}/${lamps}/${tick}`
}

/**
 * İkinci on şehrin mekanikleri (marvels.ts): balonda kalan süre ve hız, mochide yüz ve kalan süre, şemsiye (saniye), yük, düşüş yolu; yakındaki kırık taş,
 * yürüyen yılan, uçan ok ve ışığın evresi; gerili ip, son makara, dublörlerin yeri. Haritada yokken boş.
 */
function marvelKey(s: Snapshot, w: World): string {
  if (!w.marvel || !s.marvel) return ''
  const [p, m, d] = [s.player, w.marvel, s.marvel]
  const near = (x: number, cols: number) => Math.abs(x - p.x) < cols * T
  const ride = p.ride === LIFTED.balloon ? `a${p.rideI}.${Math.ceil(p.rideT * 1.5)}.${Math.round(p.vy / 40)}` : p.ride === LIFTED.mochi ? `m${p.rideV}.${Math.ceil(p.rideT * 2)}` : p.rideLock > 0 ? `x${p.rideWas}.${Math.round(p.vy / 60)}` : ''
  const stones = d.stones.flatMap((broken, i) => (broken && near((m.stones[i].cells[0] % w.cols) * T, 24) ? [i] : [])).join('.')
  const balloons = d.balloons.flatMap(([active], i) => (!active && near(m.balloons[i].x, 16) ? [i] : [])).join('.')
  const snakes = m.snakes.flatMap((q, i) => (q.cells.some((c) => near(c.tx * T, 12)) ? [d.snakes[i][0] < 0 ? 'z' : `${Math.round(d.snakes[i][0])}${d.snakes[i][1] < 1 ? 'e' : ''}`] : [])).join('.')
  const arrows = m.bows.flatMap((b) => {
    if (p.x < Math.min(b.x0, b.x1) - 5 * T || p.x > Math.max(b.x0, b.x1) + 5 * T || Math.abs(b.y - p.y) > 7 * T) return []
    const at = arrowAt(b, s.clock)
    return [at.s === 1 ? `u${Math.round(at.x / 24)}` : `${at.s}.${Math.ceil((at.left / ARROW.stay) * 3)}`]
  }).join(',')
  const light = m.sweeps.flatMap((q) => {
    if (p.x < q.x0 - 5 * T || p.x > q.x1 + 5 * T || Math.abs(q.y - p.y) > 9 * T) return []
    return [Math.floor(((s.clock * STAINED.speed) % (2 * (q.x1 - q.x0))) / 28)]
  }).join(',')
  return `|M${ride}/${Math.ceil(p.brolly)}${p.canopy ? 'o' + Math.round(p.vy / 60) : ''}/${+p.load}/${p.starOn}/${d.gold.map(Number).join('')}/${stones}/${balloons}/${snakes}/${arrows}/${light}/${d.last}.${d.lace ?? ''}/${d.stunts.map(([at]) => at).join('')}`
}

/** bulmacanın hâli: yük, açılan altın kapı, gerili ip, dublörlerin yeri, kırık taşlar */
const marvelMark = (s: Pick<Snapshot, 'marvel'> & { player: { load: boolean } }) =>
  s.marvel ? `/${+s.player.load}.${s.marvel.gold.map(Number).join('')}.${s.marvel.lace ?? ''}.${s.marvel.stunts.map(([at]) => at).join('')}.${s.marvel.stones.map(Number).join('')}` : ''

/** bayrağa varışları ayıran kalıcı dünya hâli: havuzların hedefi, köprü olmuş sütunlar, vurulmuş hedefler (hiçbiri yoksa boş) */
export const worldMark = (w: World) =>
  (w.duzenek ? w.duzenek.pools.map((q) => +q.full).join('') + '/' + w.duzenek.pillars.map((q) => q.rest).join('') : '') + (w.spor ? '/' + w.spor.sinavlar.map((q) => q.hedefler.map((h) => +h.hit).join('')).join('.') : '') +
  (w.harika ? `/${w.player.paint}.${w.harika.vane}.${w.harika.twins.map((t) => t.lotus.map((l) => +l.lit).join('')).join('.')}` : '') +
  (w.marvel ? marvelMark({ marvel: packMarvel(w.marvel), player: w.player }) : '')

/** verify-enemies'in izi eşlediği hâl: `worldMark`, elde tutulan top ve sek sek turunda basılan kare (hiçbiri yoksa boş) */
export const liveMark = (w: World) => worldMark(w) + (w.spor ? '/' + w.spor.toplar.map((b) => +(b.s === 1)).join('') + '/' + w.spor.sinavlar.map((q) => q.sek?.step ?? '').join('.') : '')

/** kalıcı hâli değiştiren yerler (px): vanalar, sütunlar, spor hedefleri */
export const stateSpots = (w: World) => [...(w.duzenek ? [...w.duzenek.valves.map((v) => v.x), ...w.duzenek.pillars.map((q) => q.tx * T)] : []), ...(w.spor ? w.spor.sinavlar.flatMap((q) => q.hedefler.map((h) => h.mx)) : [])]

/** sınavda durulacak yer (px): topun yanı, eldeyken potanın altı sütun önü, masa tenisinde masanın ardı, sek sekte sıradaki kare */
function sporSpot(w: World, i: number, s: Snapshot): number {
  const q: Sinav = w.spor!.sinavlar[i]
  const { hits, toplar, sek } = s.spor!
  if (q.robot) return tableEnd(q.robot) + q.robot.dir * TENIS.stand
  if (q.sek) {
    const k = q.sek.kareler[sekOrder(q.sek, hits[i].filter(Boolean).length)[sek[i]![0]]]
    return ((k.x0 + k.x1 + 1) / 2) * T
  }
  const ball = w.spor!.toplar.findIndex((b) => b.sinav === i)
  const hx = w.spor!.toplar[ball]?.hx ?? NaN
  const next = q.hedefler.find((_, k) => !hits[i][k])!
  if (q.tur === 'hokey') return hx - next.back * 1.5 * T
  return q.tur === 'basket' && toplar[ball]?.[4] === 1 ? next.mx - next.back * 6 * T : hx
}

/** the solver's state key (exported so tests can pin which state parts it separates) */
export function key(s: Snapshot, w: World) {
  const p = s.player
  // sema halkaları ve tokmaklar ortak saate bağlı: konumları yerine saatin evresi yeter
  const near = s.platforms.map((q, i) => ({ q, a: w.platforms[i].axis })).filter(({ q }) => Math.abs(q.x - p.x) < 260 && Math.abs(q.y - p.y) < 200)
  // yüzen ada: batma derinliği ve suyun altında kalma süresi (yarım saniyelik dilimler) durumun parçası
  const plats = near
    .filter(({ a }) => a === 'x' || a === 'y' || a === 'b' || a === 'f' || a === 'v' || a === 'k' || a === 'n' || a === 's')
    .map(({ q, a }) => (a === 'b' ? `b${Math.round(q.y / 16)}` : a === 'f' ? `f${Math.round(q.y / 4)}${q.under ? 'u' + Math.ceil(q.under * 2) : ''}` : a === 'v' ? vehicleKey(q) : a === 'n' ? 'n' + vehicleKey(q) : a === 'k' ? bambooKey(q) : `${Math.round((q.x + q.y) / 12)}${q.dir}`))
  const clocked = near.some(({ q, a }) => (a === 'o' || a === 'h') && Math.abs(q.x - p.x) < 120) || w.hammers.some((h) => Math.abs(h.x - p.x) < 40 && p.y > h.top - 8)
  const phase = clocked ? Math.floor(((s.clock * 1.35) / (Math.PI * 2)) * 8) % 8 + '/' + Math.floor((s.clock % 3.11) * 4) : ''
  // bayrak numarası anahtarda yok: çözücü ölen dalı atar, bayraktan hiç doğmaz; bayrak eklemek aramayı katlamasın
  // sandıkların yeri durumun parçası: itilen sandık yolu değiştirir
  const crates = s.crates.map(([x, y]) => `${Math.round(x / 8)}.${Math.round(y / 16)}`).join(',')
  // halatta/teleferikte asılı ya da suda olmak ayrı durum: aynı yerde serbest düşen oyuncuyla birleşmesin
  // uçuşta (tüy) kalan süre çeyrek saniyelik dilimlerle ve dikey hız durumun parçası
  const held = p.hang ? `h${p.hang}` : p.swim ? `s${Math.round(p.vy / 60)}` : p.lift ? `l${Math.round(p.vy / 50)}` : p.fly > 0 ? `y${Math.ceil(p.fly * 4)}.${Math.round(p.vy / 40)}` : ''
  // nitroyla koşan oyuncu aynı yerde yürüyenle birleşmesin (yarım saniyelik dilimler)
  const boost = p.nitro > 0 ? `n${Math.ceil(p.nitro * 2)}` : ''
  // ritim blokları saate bağlı: yakında ritim bloğu varsa evre (takım + dörtte bir dilim) durumun parçası
  // donan su saate bağlı: yakındaysa evre (buz/su + dörtte bir dilim) durumun parçası
  const frost = w.hasFrost && frostNear(w, p.x, p.y) ? `f${Math.floor(s.clock / FROST_CYCLE.half) % 2}.${Math.floor(((s.clock % FROST_CYCLE.half) / FROST_CYCLE.half) * 4)}` : ''
  const beat = w.hasRhythm && rhythmNear(w, p.x, p.y) ? `${Math.floor(s.clock / RHYTHM.half) % 2}.${Math.floor(((s.clock % RHYTHM.half) / RHYTHM.half) * 4)}` : ''
  // gelgit saate bağlı: yakında gelgit havuzu varsa evre (yüksek, iniyor, alçak, yükseliyor) ve evrenin hangi yarısı
  // durumun parçası; dilimler evre sınırlarına oturur (dolu su ile inmeye başlayan su aynı anahtarı almaz). Gelgit suyunda
  // yüzerken konum daha kaba tutulur: havuz geniştir, evreyle çarpılan su durumları aramayı boğmasın
  const nearTide = w.hasTide && tideNear(w, p.x, p.y)
  const tp = nearTide ? tidePhase(s.clock) : null
  const tide = tp ? `t${tp.phase[0]}${tp.next > (tp.phase === 'high' || tp.phase === 'low' ? TIDE_CYCLE.hold : TIDE_CYCLE.move) / 2 ? 0 : 1}` : ''
  // açık şemsiye ve balon da yavaş süzülür: yer kaba tutulur
  const coarse = (p.swim && (nearTide || !!w.duzenek?.pools.length)) || p.canopy || p.ride === LIFTED.balloon
  // çubukta yer açıdan çıkar: çubuk, 16 dilimlik açı ve dönüş yönü
  const pos = p.hang === 5 ? [`B${p.bar}`, Math.floor((p.barAng / (Math.PI * 2) + 1) * 16) % 16, p.barSpin] : coarse ? [Math.round(p.x / 12), Math.round(p.y / 8), Math.round(p.vx / 60)] : [Math.round(p.x / 6), Math.round(p.y / 4), Math.round(p.vx / 40)]
  const swim = coarse ? `s${Math.round(p.vy / 120)}` : held
  // hazine sandığı açık mı, anahtar kapıda mı harcandı (yalnız sandıklı haritada); ışınlanınca varılan kapı (çıkana dek)
  const chest = w.chestBox ? `c${s.chestOpen ? 1 : 0}${s.doorOpen ? 1 : 0}` : ''
  const warp = p.warpLock >= 0 ? `w${p.warpLock}` : ''
  // kanat halkası: havada zıplama hakkı ve yakındaki boşalmış halkalar (dolana dek kullanılamaz) durumun parçası
  const wing = w.hasWing ? (p.wing ? 'g' : '') + s.wings.flatMap(([a], i) => (!a && Math.abs(w.wings[i].x - p.x) < 260 ? [i] : [])).join('.') : ''
  // evren (Gün / Gölge) ve geçilen kapı (çıkana dek) durumun parçası
  const power = w.level.power ? `|p${+p.powerReady}${+p.canDash}` : ''
  const realm = w.hasRealm ? `|r${s.realm}${p.realmLock >= 0 ? 'k' + p.realmLock : ''}` : ''
  return [...pos, plats.join(','), phase, s.hasKey ? 1 : 0, s.switchOn ? 1 : 0, crates, swim, boost, beat, tide, frost].join('|') + chest + warp + (wing ? '|' + wing : '') + realm + power + harikaKey(s, w) + marvelKey(s, w) + stateKey(s, w) + guardChimeKey(s, w, p.x, p.y) + drawKey(s, w, p.x, p.y) + clockKey(s, w, p.x, p.y) + ladderKey(s, w, p.x, p.y) + kiteKey(s, w, p.x) + swingKey(s, w, p.x) + beamKey(s, w, p.x, p.y) + seeKey(s, w, p.x) + balanceKey(s, w, p.x, p.y) + duzenekKey(s, w, p.x)
}

export interface SolveResult {
  world: World
  won: boolean
  stamp: boolean
  charm: boolean
  gotKey: boolean
  picks: Set<number>
  cps: Set<number>
  expanded: number
  ms: number
  /** en sağa varılan yer (dünya pikseli) */
  far: { x: number; y: number }
  /** her bayrağa (ve meydan kapısının varışına, index -1) varıldığı an: düğme/anahtar durumu başına bir görüntü */
  arrivals: Array<{ index: number; switchOn: boolean; hasKey: boolean; mark: string; snap: Snapshot }>
  /** trace istenirse: başlangıçtan çıkışa giden makro dizisi (çıkışa varılamadıysa boş) */
  path: Macro[]
  /** grabs istenirse: her toplanabilir şeyin (C0, C1…, $, !, K) alındığı anın durumu, şey başına en çok üç; oradan çıkışa varılıyor mu diye sınanır */
  grabs: Map<string, Snapshot[]>
  /** çıkışa varılan en kısa oyun süresi (sn; order 'time' ile en hızlı makro yolu, yoksa ilk bulunan yolun süresi), varılmadıysa Infinity */
  best: number
}

/** exitOnly: yalnızca çıkışa giden yol aranır (anahtar kapısı varsa anahtar da, çünkü yol ona bağlı) */
/** start: aramayı bu durumdan başlat (bayraktan yeniden doğuş denetimi için) */
/** trace: çıkışa giden yolu da döndür (verify-enemies yol gösterici olarak kullanır); kapalıyken hiçbir şey saklanmaz */
/**
 * order: 'time' süreye göre en iyi öncelikli arar (aynı duruma daha geç varan atılır, en iyi süreyi aşan dal açılmaz): en hızlı
 * makro yolu; yalnız exitOnly ile. speed (px/sn): öncelik süre + çıkışa kuş uçuşu uzaklık / speed (A*); 0 ya da yoksa yalnız süre.
 * revisit: order 'time' ile anahtar başına en çok kaç varış saklanır (varsayılan 1).
 * speed en yüksek hızdan (dash 285) küçükse tahmin iyimser olmayabilir: daha hızlı biter, en iyi süreyi biraz kaçırabilir.
 */
/**
 * segment: segment search for verify-respawn. A branch stops at the first checkpoint / gate arrival (or the exit) instead of running on
 * to the exit, so the cost is one map part, not the rest of the map. After the first arrival the search keeps `extra` (default 600)
 * more expansions to collect other arrival states (button on/off, key held) of the same flag; `arrivals` then lists them.
 * With order 'time' the search is a shortest-time search that stops once no state can arrive earlier than the best arrival (`best`);
 * aimAt + speed make it A* toward that point (the next flag) instead of Dijkstra.
 */
/** goal: çıkış yerine bu koşulu sağlayan ilk yere varmak yeter (yere basılı durumda sınanır); arama (x, y) noktasına yakın durumlardan açılır (aim false: ilerleme sırası, yalnız bitiş koşulu; sağda yüksek duvar aşılacaksa bu daha iyi) */
export function solve(level: LevelDef, opts: { moves?: MoveSet; exitOnly?: boolean; budget?: number; start?: Snapshot; trace?: boolean; grabs?: boolean; goal?: { x: number; y: number; reached: (w: World) => boolean; aim?: boolean }; order?: 'time'; speed?: number; revisit?: number; segment?: { extra?: number }; aimAt?: { x: number; y: number } } = {}): SolveResult {
  const w = new World(level)
  w.enemies.length = 0
  w.turrets.length = 0
  // boss da zamanlama engelidir: çözücüde yok sayılır, meydan kapısı açık kabul edilir
  // (yenilebilirliği tests/boss.test.ts oynayarak doğrular)
  w.boss = null
  w.boss2 = null
  const ms = macros(opts.moves ?? 'all')
  // halat ve uçurtmalı parkurda ek makrolar durum sayısını katlar: orada yalnız olağan makrolar
  if (level.id.startsWith('mucadele-akis-') && !level.map.some((r) => /[öÖü]/.test(r))) ms.push(...flowMacros())
  if (level.power && (!opts.moves || opts.moves === 'all')) {
    // Yetenekli rotalarda ilk dash'in ardından ya doğrudan ikinci dash ya da bir hava adımı gelir.
    for (const dir of [1, -1] as const) {
      for (const dashAt of [0.18, 0.28, 0.36]) {
        const jump2 = level.power === 'step' ? dashAt + 0.18 : 0
        for (const dy of [0, -1]) {
          ms.push({ dir, hold: 2.5, jump: dashAt, jump2, dashAt, dashAgain: jump2 ? jump2 + 0.25 : dashAt + 0.31, dashDir: [dir, dy], wait: 0 })
        }
      }
    }
  }
  // buz bloğu (`Ō`) yerdeki yatay dash ister: olağan hamlelerin hepsi dash'ten önce zıplar, bir karoluk bloğun üstünden aşar
  if (level.map.some((r) => r.includes('Ō'))) for (const dir of [-1, 1] as const) ms.push({ dir, hold: 0.3, jump: 0, jump2: 0, dashAt: 0.04, dashDir: [dir, 0], wait: 0 })
  // ikizli haritada (`ĭ`) çiçeğin aynası çoğu kez bacanın içindedir: zıpla, yukarı dash ile ağza gir, sekerek tırman
  if (level.map.some((r) => r.includes('ĭ'))) for (const dir of [-1, 0, 1] as const) for (const dashAt of [0.2, 0.3, 0.4]) for (const repeat of [0.27, 0.34]) ms.push({ dir, hold: dir === 0 ? 0 : 0.25, jump: 0.12, jump2: 0, dashAt, dashDir: [0, -1], wait: 0, repeat })
  let far = { x: w.player.x, y: w.player.y }
  if (opts.start) restore(w, opts.start)
  const arrivals: SolveResult['arrivals'] = []
  const arrive = (index: number) => {
    const mark = worldMark(w)
    const same = arrivals.find((a) => a.index === index && a.switchOn === w.switchOn && a.hasKey === w.hasKey && a.snap.chestOpen === w.chestOpen && a.snap.doorOpen === w.doorOpen && a.mark === mark)
    if (!same) arrivals.push({ index, switchOn: w.switchOn, hasKey: w.hasKey, mark, snap: snapshot(w) })
    // order 'time': keep the earliest arrival per state (the fastest path to that flag)
    else if (opts.order === 'time' && w.time < same.snap.time) same.snap = snapshot(w)
  }
  const start = snapshot(w)
  const links = new Map<Snapshot, { from: Snapshot; via: Macro }>()
  let goal: { from: Snapshot; via: Macro } | null = null
  const seen = new Set<string>([key(start, w)])
  // süre sırası: anahtar başına en erken varış; kuyruktan çıkan durum daha erken varışla geçildiyse atlanır
  const byTime = opts.order === 'time'
  // revisit: anahtar başına en çok bu kadar varış (birbirinden en az 0,4 sn arayla); anahtarda olmayan saate bağlı şeyler
  // (rüzgâr esintisi, uzaktaki platformun evresi, çöken taş) yüzünden en erken varış çıkmaza düşebilir
  const revisit = opts.revisit ?? 1
  const earliest = new Map<string, number[]>([[key(start, w), [start.time]]])
  let best = Infinity
  const queue: (Snapshot & { pr?: number; k?: string })[] = [start]
  // hedefli tur: eksik kalan bir hedefe en yakın durumlar önce açılır
  let target: { x: number; y: number } | null = opts.goal && opts.goal.aim !== false ? opts.goal : null
  const pool: Snapshot[] = []
  const aim = opts.aimAt ?? w.exit
  const toExit = (q: Snapshot) => (opts.speed ? Math.hypot(q.player.x - aim.x, q.player.y - aim.y) / opts.speed : 0)
  // terazi: çözüm geriye bakar (önce bir kefeyi batır, sonra ötekine koş). Batık terazi önceliği yükseltir (en çok 4 kat yol = 16 karo),
  // yoksa arama altındaki zeminin bütün denge dilimlerini tüketmeden kefede beklemeyi denemez; anahtarı alan dal da öne geçer
  // aynı bulmaca hâlinde (aynalar, anahtar, düğme, terazinin yattığı yan) uzun oyalanan arama önceliğini yitirir: geri dönüp aynayı yeniden çeviren dal da sıra bulur
  const spent = new Map<string, number>()
  // (30 karoluk bölge başına sayılır, ceza sınırlıdır: uzun haritada arama en başa dönmez)
  const puzzle = (q: Snapshot) => `${Math.floor(q.player.x / (30 * T))}.${q.mirrors.map(Number).join('')}.${+q.hasKey}.${+q.switchOn}.${q.scales.map((d) => (Math.abs(d) > 2 ? Math.sign(d) : 0)).join('')}`
  const tilt = (q: Snapshot) => (w.hasScale ? Math.max(0, ...q.scales.map(Math.abs)) * 4 + (q.hasKey ? 25 * T : 0) - Math.min(spent.get(puzzle(q)) ?? 0, 200) * 6 : 0)
  // gerçek yol uzaklığı: hedefin karosundan duvarların çevresinden bir kez yayılır. Açık havada (yanında duvar yokken) yükselmek `climb` kat sayılır
  const fields = new Map<number, Int16Array>()
  const wayTo = (x: number, y: number, q: Snapshot, climb = 1) => {
    const at = Math.floor(y / T) * w.cols + Math.floor(x / T)
    let f = fields.get(at * 100 + climb)
    if (!f) {
      f = new Int16Array(w.cols * w.rows).fill(-1)
      const rings: number[][] = [[at]]
      // bulmacayla açılan kapı, boyalı taş ve donan su yoldur; kırılan kilit taşı, altın kapı ve dekor kapısı da
      const opens = (c: number) => ['stone', 'gold', 'stage'].includes(w.marvel?.cells.get(c)?.k ?? '')
      const solid = (c: number) => w.isSolid(c % w.cols, Math.floor(c / w.cols)) && ![BEAM_GATE, CHIME_GATE, TWIN_GATE, PAINT_WALL, DOOR, FROST].includes(w.raw(c % w.cols, Math.floor(c / w.cols))) && !opens(c)
      for (let d = 0; d < rings.length; d++) for (const c of rings[d] ?? []) {
        if (f[c] >= 0) continue
        f[c] = d
        // ışınlanma kapısı (`1`-`9`) çiftine açılır: kapalı oda ancak oradan yakındır
        const twin = w.portals[w.portals.find((g) => Math.floor(g.y / T) * w.cols + Math.floor(g.x / T) === c)?.to ?? -1]
        if (twin) (rings[d + 1] ??= []).push(Math.floor(twin.y / T) * w.cols + Math.floor(twin.x / T))
        for (const step of [1, -1, w.cols, -w.cols]) {
          const n = c + step
          if (n < 0 || n >= f.length || f[n] >= 0 || Math.abs((n % w.cols) - (at % w.cols)) > 90 || solid(n)) continue
          // geriye doğru yayılır: alttaki karodan üsttekine geçmek yolcu için tırmanıştır
          const cost = step === w.cols && !solid(n - 1) && !solid(n + 1) && !solid(n - 2) && !solid(n + 2) ? climb : 1
          ;(rings[d + cost] ??= []).push(n)
        }
      }
      fields.set(at * 100 + climb, f)
    }
    const steps = f[Math.max(0, Math.floor((q.player.y + 10) / T)) * w.cols + Math.floor((q.player.x + 6) / T)] ?? -1
    // hiç yol yoksa kuş uçuşu uzaklık yine de yön gösterir
    return steps < 0 ? 300 * T + Math.hypot(q.player.x - x, q.player.y - y) : steps * T
  }
  // alev (`ŋ`) ve fener (`Ŋ`): sağa koşmak hendeği yüzüp alevi söndürür, arama karşı kıyıda tükenir. Alevli yolcu ve yanındaki yanan fener
  // öne geçer; aynı yerde uzun oyalanan dal (`hearth`) payını yitirir
  const fiery = !!w.harika?.fires.length && !byTime
  // buz bloğu ve yelkenli taş: yol çoğu kez geriden dolanır (bacanın üstünden, bloğun ardından)
  const roam = !!w.harika && !byTime && (w.crates.some((c) => c.ice) || w.harika.vanes.length > 0)
  // ikinci on şehrin bulmacaları da geriden dolanır (altını getirmek, ipi germek, dublörü yerleştirmek)
  const bent = !!w.marvel && !byTime
  const lamps = w.platforms.flatMap((f, i) => (f.axis === 'l' ? [i] : []))
  /** 2 yanan fenerin üstünde, 1 yanan fenerin yakınında */
  const lampUp = (q: Snapshot) => Math.max(0, ...lamps.map((i) => {
    const f = q.platforms[i]
    const dx = q.player.x - f.x
    return !f.vs || Math.abs(dx) > 10 * T ? 0 : dx > -12 && dx < w.platforms[i].w && Math.abs(q.player.y + w.player.h - f.y) < 3 ? 2 : 1
  }))
  /** oyalanma sayacının yeri; bloğun yeri, aynalar değişince sayaç baştan başlar: bulmacanın yeni hâli yeniden denenir */
  const hearth = (q: Snapshot) => `${Math.floor(q.player.x / (6 * T))}.${Math.floor(q.player.y / (3 * T))}.${+(q.player.flame > 0)}.${lampUp(q)}${marvelMark(q)}` +
    (roam ? `.${q.player.onPlatform >= 0 ? q.harika!.vane : ''}.${q.mirrors.map(Number).join('')}.${q.crates.flatMap(([x, y], i) => (w.crates[i].ice && Math.abs(x - q.player.x) < 30 * T ? [`${Math.round(x / T)},${Math.round(y / T)}`] : [])).join('.')}` : '')
  /** sıradaki bayrak (araya meydan kapısı giriyorsa kapı, bayrak kalmadıysa çıkış) */
  const nextStop = (q: Snapshot) => {
    const stop = w.checkpoints.reduce<{ x: number; y: number; index: number } | null>((a, c) => (c.index > q.checkpointIndex && (!a || c.index < a.index) ? c : a), null) ?? w.exit
    return w.warp && q.player.x < w.warp.x && stop.x > w.warp.x ? w.warp : stop
  }
  const wicks = lamps.map((i) => ({ i, x: w.platforms[i].x + w.platforms[i].w / 2, y: w.platforms[i].y - 8 }))
  /** çan panosu: çalınan her çan kalıcı kazançtır, sıradaki çan yakınken hedef odur (px) */
  const peal = (q: Snapshot) => w.chimes.reduce((sum, g, i) => {
    const [n, solved] = q.chimes[i]
    if (solved) return sum + 200 * T
    const bell = w.chimeBells[g.bells[g.order[n]]]
    return Math.abs(q.player.x - bell.tx * T) > 40 * T ? sum : sum + n * 50 * T + Math.max(0, 30 * T - wayTo(bell.tx * T, bell.ty * T, q, 3) / 2)
  }, 0)
  /** altın: açılan kapı kalıcı kazançtır; kapalıyken yolcu önce altına, altınlıyken plakaya çekilir (px) */
  const treasure = (q: Snapshot) => (w.marvel?.goldGates ?? []).reduce((sum, g, i) => {
    if (q.marvel!.gold[i]) return sum + 200 * T
    if (!g.cells.length || Math.abs(q.player.x - g.plate.x) > 45 * T) return sum
    const pull = (x: number, y: number) => Math.max(0, 30 * T - wayTo(x, y, q, 3) / 2)
    return sum + (q.player.load ? 50 * T + pull(g.plate.x + 4, g.plate.y) : Math.max(0, ...w.marvel!.golds.map((c) => pull(c.x, c.y))))
  }, 0)
  // bayrağa gerçek yol uzaklığı; alevli yolcu yanmamış fenere, yanan fenerin yanındaki onun üstüne çekilir; oyalanılan yer payını yitirir
  const journey = (q: Snapshot) => {
    const stop = nextStop(q)
    const up = lampUp(q)
    const lamp = q.player.flame > 0 ? Math.min(...wicks.map((f) => (q.platforms[f.i].vs ? Infinity : wayTo(f.x, f.y, q)))) : Infinity
    // yelkenli taşın üstünde: rüzgâr bayrağa doğru esiyorsa taş taşır
    const sail = q.player.onPlatform >= 0 && w.platforms[q.player.onPlatform].axis === 's' && q.harika!.vane === Math.sign(stop.x - q.player.x) ? 25 * T : 0
    return sail + (q.checkpointIndex + 1) * 600 * T - wayTo(stop.x + 4, stop.y + T, q, 8) + peal(q) + treasure(q) + ((up ? 20 + up * 5 : lamp < 40 * T ? 30 - (lamp / T) * 0.7 : 0) - Math.min(spent.get(hearth(q)) ?? 0, 400) / 2) * T
  }
  // ikiz (`ĭ`): çiçeği (`ĩ`) yansı yakar, durulacak yer çoğu kez geride kalan aynasıdır. Kapısı kapalı takımın yanında öncelik sağa koşmak
  // değil çiçek yakmak ve sıradaki çiçeğin aynasına yaklaşmaktır; aynı hâlde uzun süren arama bu payı yitirir
  const twinning = !!w.harika?.twins.some((t) => t.gates.length && t.lotus.length) && !byTime
  /** oyuncunun ikizini yürüten takım (en yakın çizgi), kapısı daha kapalıysa ve oyuncu kapının solundaysa */
  const pondOf = (q: Snapshot) => {
    const twins = w.harika!.twins
    let i = -1
    twins.forEach((t, k) => {
      if (i < 0 || Math.abs(q.player.x - t.ax) < Math.abs(q.player.x - twins[i].ax)) i = k
    })
    const t = twins[i]
    return t.gates.length && q.harika!.lit[i].some((l) => !l) && Math.abs(q.player.x - t.ax) < 24 * T && q.player.x < Math.max(...t.gates.map((g) => g % w.cols)) * T ? i : -1
  }
  const pond = (q: Snapshot, i: number) => `t${i}.${q.harika!.lit[i].map(Number).join('')}`
  /** yanan takım kapısını açtı: o dal, çiçek arayan bütün dalların önünde kalır */
  const gatesOpen = (q: Snapshot) => (twinning ? w.harika!.twins.reduce((a, t, i) => a + (t.gates.length && q.harika!.lit[i].every(Boolean) ? t.lotus.length * 12 + 60 : 0), 0) * T : 0)
  const mirrorPull = (q: Snapshot): number => {
    const i = twinning ? pondOf(q) : -1
    if (i < 0) return NaN
    const t = w.harika!.twins[i]
    const lit = q.harika!.lit[i]
    const off = Math.min(...t.lotus.flatMap((l, k) => (lit[k] ? [] : [wayTo(2 * t.ax - l.x, l.y, q) + (q.player.swim && l.y < q.player.y - 2 * T ? 10 * T : 0)])))
    return t.ax + (lit.filter(Boolean).length * 12 - Math.min(30, (spent.get(pond(q, i)) ?? 0) / 20)) * T - off
  }
  // bitmemiş spor sınavının 24 sütun yakınında öncelik kapıya koşmak değil sınavı sürdürmektir: ilerleme (vurulan hedef, basılan kare) önce,
  // sonra sınavda durulacak yere yakınlık; bitmiş sınav her zaman öndedir
  const sport = (q: Snapshot) => {
    const { sinavlar } = w.spor!
    const done = q.spor!.hits.filter((h) => h.every(Boolean)).length * 100 * T
    const base = target ? done - Math.hypot(q.player.x - target.x, q.player.y - target.y) : done + q.player.x - q.player.y * 0.3
    for (const [i, c] of sinavlar.entries()) {
      const hits = q.spor!.hits[i].filter(Boolean).length
      if (hits === c.hedefler.length || !c.gates.length) continue
      const gate = (c.gates[0] % w.cols) * T
      const off = Math.abs(q.player.x + 6 - sporSpot(w, i, q))
      if (off < 24 * T && q.player.x < gate && (!target || target.x > gate)) return done + (target ? -Math.abs(target.x - gate) : gate) + (hits * 8 + (q.spor!.sek[i]?.[0] ?? 0)) * T - off
    }
    return base
  }
  /** boyalı taşın ardındaki hedef: hedefe en yakın taşın rengine giren her doğru boya kazanç, yanlışı kayıptır (px) */
  const dye = (q: Snapshot) => {
    if (!w.harika) return 0
    let near = 10
    let want = 0
    for (const [c, colour] of w.harika.walls) {
      const d = Math.hypot((c % w.cols) - target!.x / T, Math.floor(c / w.cols) - target!.y / T)
      if (d < near) [near, want] = [d, colour]
    }
    return want ? [1, 2, 4].reduce((sum, bit) => sum + (q.player.paint & bit ? (want & bit ? 25 : -25) : 0), 0) * T : 0
  }
  /** hedefli aşamada aynı yerde (8 × 4 karo, aynı boya ve bayrak) açılan durum sayısı: hedefe kuş uçuşu yakın ama kapalı yer bütçeyi yemez */
  const crowd = new Map<string, number>()
  const spot = (q: Snapshot) => `${Math.floor(q.player.x / (8 * T))}.${Math.floor(q.player.y / (4 * T))}.${q.player.paint}.${q.checkpointIndex}${marvelMark(q)}`
  const pri = (q: Snapshot) => (byTime ? -(q.time + toExit(q)) : tilt(q) + gatesOpen(q) + ((fiery || roam || bent) && !target ? journey(q) : w.spor ? sport(q) : !target && !Number.isNaN(mirrorPull(q)) ? mirrorPull(q) : target ? (w.harika || w.marvel ? dye(q) - wayTo(target.x, target.y, q) - (crowd.get(spot(q)) ?? 0) * 0.5 * T : -Math.hypot(q.player.x - target.x, q.player.y - target.y)) : q.player.x - q.player.y * 0.3 + ((q.player.x * 7 + q.player.y * 13) % 40)))
  const push = (q: Snapshot & { pr?: number }, keep = true) => {
    if (keep) pool.push(q)
    q.pr = pri(q)
    queue.push(q)
    let i = queue.length - 1
    while (i > 0) {
      const par = (i - 1) >> 1
      if (queue[par].pr! >= queue[i].pr!) break
      ;[queue[par], queue[i]] = [queue[i], queue[par]]
      i = par
    }
  }
  const pop = (): Snapshot => {
    const top = queue[0]
    const last = queue.pop()!
    if (queue.length) {
      queue[0] = last
      let i = 0
      for (;;) {
        const l = i * 2 + 1
        const r = l + 1
        let m = i
        if (l < queue.length && queue[l].pr! > queue[m].pr!) m = l
        if (r < queue.length && queue[r].pr! > queue[m].pr!) m = r
        if (m === i) break
        ;[queue[m], queue[i]] = [queue[i], queue[m]]
        i = m
      }
    }
    return top
  }
  const picks = new Set<number>()
  const grabs = new Map<string, Snapshot[]>()
  const cps = new Set<number>()
  let won = false
  let stamp = !w.stampBox
  let charm = !w.charmBox
  let gotKey = !w.keyBox
  let expanded = 0
  const t0 = Date.now()
  const segExtra = opts.segment?.extra ?? 600
  let firstAt = -1
  // segment: once a flag / the gate is reached, states more than 8 tiles past it are dropped (they would only run on to later flags)
  let segCap = Infinity
  // other arrival states (button on / off, key held) only exist when a plate, key or chest lies between the start and the flag
  const stateBetween = (x0: number) => w.plates.some((q) => q.x >= x0 - T && q.x <= segCap) || [w.keyBox, w.chestBox].some((b) => b && b.x >= x0 - T && b.x <= segCap) || stateSpots(w).some((x) => x >= x0 - T && x <= segCap)
  const segX0 = w.player.x
  const segDone = () => firstAt >= 0 && (expanded - firstAt >= segExtra || !stateBetween(segX0))
  const allDone = () => won && (opts.exitOnly || (stamp && charm && gotKey && picks.size === w.pickups.length && cps.size === w.checkpoints.length))
  // çıkış bulunduktan sonra bir süre yeni bir şey alınmadıysa genel arama ara verir: genel öncelik haritanın ucuna bakar, geride
  // kalan hatırayı hedefli tur çok daha çabuk bulur (bulamazsa genel arama kaldığı yerden kalan bütçeyle sürer)
  let foundN = 0
  let foundAt = 0
  const stale = () => {
    const n = picks.size + cps.size + +stamp + +charm + +gotKey + +won
    if (n !== foundN) [foundN, foundAt] = [n, expanded]
    return won && expanded - foundAt > (w.hasScale ? 800 : 250)
  }
  // açılmış durum yeniden açılmaz: çocukları zaten havuzdadır
  const opened = new Set<Snapshot>()
  const loop = (budget: number, done: () => boolean) => {
    let n = 0
    while (queue.length && n < budget && !done()) {
      const s = pop() as Snapshot & { k?: string }
      if (byTime) {
        if (s.time + toExit(s) >= best) break
        if (revisit === 1 && s.k !== undefined && earliest.get(s.k)![0] < s.time) continue
      }
      if ((w.hasScale || fiery || roam || bent || twinning || (target && (w.harika || w.marvel))) && !byTime && pri(s) < (s as { pr?: number }).pr! - 32) {
        push(s, false)
        continue
      }
      if (!byTime) {
        if (opened.has(s)) continue
        opened.add(s)
      }
      expanded++
      n++
      if (w.hasScale) spent.set(puzzle(s), (spent.get(puzzle(s)) ?? 0) + 1)
      const nearPond = twinning ? pondOf(s) : -1
      if (nearPond >= 0) spent.set(pond(s, nearPond), (spent.get(pond(s, nearPond)) ?? 0) + 1)
      if (target && (w.harika || w.marvel)) crowd.set(spot(s), (crowd.get(spot(s)) ?? 0) + 1)
      if (fiery || roam || bent) spent.set(hearth(s), (spent.get(hearth(s)) ?? 0) + 1)
      for (const m of ms) {
        if (!slowFits(m, s.player)) continue
        restore(w, s)
        if (opts.trace) holdPlates(w)
        const deaths = w.deaths
        const got: string[] = []
        let arrivedNow = false
        runMacro(w, m, () => {
          for (const e of w.events) {
            if (opts.grabs) {
              if (e.type === 'collect') got.push('C' + e.index)
              if (e.type === 'stamp') got.push('$')
              if (e.type === 'charm') got.push('!')
              if (e.type === 'key') got.push('K')
            }
            if (e.type === 'collect') picks.add(e.index)
            if (e.type === 'checkpoint') {
              cps.add(e.index)
              arrive(e.index)
              arrivedNow = true
              if (opts.segment && byTime) best = Math.min(best, w.time)
              if (opts.segment && segCap === Infinity) segCap = (w.checkpoints.find((c) => c.index === e.index)?.x ?? w.player.x) + 8 * T
            }
            if (e.type === 'warp') {
              arrive(-1)
              arrivedNow = true
              if (opts.segment && byTime) best = Math.min(best, w.time)
              if (opts.segment && segCap === Infinity) segCap = (w.warp?.x ?? w.player.x) + 8 * T
            }
            if (e.type === 'stamp') stamp = true
            if (e.type === 'charm') charm = true
            if (e.type === 'key') gotKey = true
          }
          w.events.length = 0
        })
        if (got.length && w.deaths === deaths && !w.complete)
          for (const g of got) {
            const list = grabs.get(g) ?? []
            if (list.length < 3) grabs.set(g, [...list, snapshot(w)])
          }
        const hit = w.complete || (opts.goal !== undefined && w.deaths === deaths && w.player.grounded && opts.goal.reached(w))
        if (hit && (!goal || (byTime && w.time < best))) goal = { from: s, via: m }
        if (hit) {
          won = true
          best = Math.min(best, w.time)
        }
        if (opts.segment && (arrivedNow || hit)) {
          if (firstAt < 0) firstAt = expanded
          continue
        }
        // yerde, halatta/teleferikte asılı, suda, termalde, uçuşta ya da kapıdan yeni çıkmış durum yeni dal olur (havada kalan olmaz)
        if (w.deaths > deaths || w.complete || !canBranch(w.player)) continue
        if (w.player.x > segCap) continue
        if (w.player.x > far.x) far = { x: w.player.x, y: w.player.y }
        const ns = snapshot(w)
        const k = key(ns, w)
        if (byTime) {
          if (ns.time + toExit(ns) >= best) continue
          const at = earliest.get(k) ?? []
          if (revisit === 1 ? at.length && at[0] <= ns.time : at.length >= revisit || at.some((t) => Math.abs(t - ns.time) < 0.4)) continue
          earliest.set(k, revisit === 1 ? [ns.time] : [...at, ns.time])
          if (opts.trace) links.set(ns, { from: s, via: m })
          push(Object.assign(ns, { k }), false)
        } else if (!seen.has(k)) {
          seen.add(k)
          if (opts.trace) links.set(ns, { from: s, via: m })
          push(ns)
        }
      }
    }
  }
  loop(opts.budget ?? 15000, byTime ? () => false : opts.segment ? segDone : () => allDone() || stale())
  const goals = () =>
    opts.exitOnly
      ? !won ? [w.exit] : []
      : [...w.pickups.filter((p) => !picks.has(p.index)), ...w.checkpoints.filter((c) => !cps.has(c.index)), ...(!stamp && w.stampBox ? [w.stampBox] : []), ...(!charm && w.charmBox ? [w.charmBox] : []), ...(!gotKey && w.keyBox ? [w.keyBox] : []), ...(!won ? [w.exit] : [])]
  const refill = () => {
    queue.length = 0
    for (const q of [start, ...pool]) if (!opened.has(q)) push(q, false)
  }
  // `harika` haritasında kısa hedefli arama (verify-enemies) bulamazsa çıkışa 6000 açılım daha harcamaz
  const brief = !!opts.goal && !!(w.harika || w.marvel)
  for (const g of byTime || opts.segment || brief ? [] : goals()) {
    if (!goals().includes(g)) continue // önceki hedefin yolunda alındı
    target = { x: g.x, y: g.y }
    crowd.clear()
    refill()
    loop(6000, () => !goals().includes(g))
  }
  if (!byTime && !opts.segment && goals().length && expanded < (opts.budget ?? 15000)) {
    target = null
    refill()
    loop((opts.budget ?? 15000) - expanded, allDone)
  }
  const path: Macro[] = []
  if (opts.trace) for (let g = goal as { from: Snapshot; via: Macro } | null | undefined; g; g = links.get(g.from)) path.unshift(g.via)
  return { world: w, won, stamp, charm, gotKey, picks, cps, expanded, ms: Date.now() - t0, far, arrivals, path, grabs, best }
}
