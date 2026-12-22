/**
 * Saç parçaları (Mağaza: saç stili): arka saç (at kuyruğu, örgü, küt kesim, iki yandan örgü) başın arkasında, topuz başın
 * üstünde durur. İki yandan örgü portrede (önden) omuzların önüne düşer: orada `drawHairTop` çizer.
 * Parçalar `HeadFrame` ile yazılır (accessoryDraw.ts): tek yazım hem oyundaki karakteri (profil) hem portreyi (önden) çizer.
 * Uzun saçın (`long`) ve ön saç biçimlerinin çizimi heroDraw.ts / portraitDraw.ts'te kalır (kendi başlarına eski kodlar).
 * Saate bağlıdır (savrulma `hair`, `lift`, `t`); kare başına rastgelelik ve filtre yok.
 */
import type { AccessoryId } from './accessories'
import { kit, type Anim, type HeadFrame } from './accessoryDraw'
import { blob } from './heroDraw'
import type { Back, Front } from './looks'

export interface HairTones {
  hair: string
  hairS: string
  hairL: string
}

const band = '#e0566a'

/**
 * Başlığın başa oturuşu (19 Aralık 2026; 21 Aralık 2026'da yeniden kuruldu, sahibi: "şapka duruşu düzelsin"). Eskiden her başlık
 * saç hacmine göre büyüyor ama kendi kenarının nerede olduğunu kimse bilmiyordu: kimi (fes, aşçı) saçın tepesinde tünüyor,
 * altında kalın bir saç bandı kalıyordu. Şimdi her başlığın ölçüsü yazılı (`FIT`): alt kenarının ortası, taç yarı genişliği.
 * Oturuş bundan hesaplanır: kenar alın çizgisine (`REST`) iner, taç saçı sarar, yandan görünüşte arkası enseye alçalır (`rot`).
 * Kenarın üstündeki saç kırpılır (`clipUnderHat`), altından taşan saç kenarda içeri kıvrılır, kenarın altına ince temas gölgesi düşer (`seatHat`).
 */
export interface HatSeat {
  /** büyüme çarpanı, yatay ve dikey kayma (HeadFrame birimi), dönme (radyan; eksi: arkası alçak) */
  k: number
  dx: number
  dy: number
  rot: number
  /** başlık biriminde (kenar hattına göre): saçın kırpıldığı hat, eğimi, tacın yarı genişliği ve ortası, alt kenar */
  line: number
  tilt: number
  r: number
  c: number
  edge: number
}

/** saçın başlık hattındaki yarı genişliği: önden [yarı genişlik, orta], yandan yarı genişlik */
const SEAT_FRONT: Record<Front | 'parted', readonly [number, number]> = {
  fringe: [15, -0.4],
  quiff: [14.7, 0.4],
  short: [14.5, -0.1],
  curly: [15.2, 0.2],
  buzz: [13.7, 0],
  messy: [14.5, -0.1],
  side: [14.9, 0.2],
  wave: [14.5, -0.1],
  parted: [13.8, 0],
}
const SEAT_BACK_FRONT: Partial<Record<Back, number>> = { bob: 15.6, afro: 16.4, straight: 15.2, wavy: 15.2, long: 15 }
const SEAT_SIDE: Record<Front | 'parted', number> = { fringe: 17.9, quiff: 17.6, short: 17.4, curly: 17.9, buzz: 16.9, messy: 17.6, side: 17.6, wave: 17.6, parted: 17.4 }
const SEAT_BACK_SIDE: Partial<Record<Back, number>> = { bob: 18.2, afro: 19, long: 18, straight: 18, wavy: 18 }

/** alt kenarın ortası başta nereye iner (b, göz hattından aşağı +): önden kaşın hemen üstü, yandan alın ile kulak arası */
const REST_FRONT = -8.9
const REST_SIDE = -10.9

interface Fit {
  /** alt kenarın ortası (başlığın kendi kenar hattı `brim`e göre) ve tacın yarı genişliği */
  edge: number
  r: number
  /** saçın kırpıldığı hat: tacın kenarla buluştuğu yer (yazılmazsa kenarın 1,4 üstü) ve eğimi */
  line?: number
  tilt?: number
  /** tacın ortası (`mid`e göre) */
  c?: number
  /** yandan ek dönme (başlığın kendi çizimi zaten eğikse 0) */
  rot?: number
  /** başa göre ek kayma: + daha alçak */
  dy?: number
}
/** başlık başına [önden, yandan] ölçü; siperli ve kenarlı başlıkta kenar, siperin değil başa değen hattın kendisidir */
const FIT: Partial<Record<AccessoryId, readonly [Fit, Fit]>> = {
  fes: [{ edge: -1.9, r: 13.3, line: -2.6 }, { edge: -2.1, r: 13.5, line: -3, tilt: -0.14, rot: 0, dy: 0.4 }],
  bere: [{ edge: 3.7, r: 15.5, line: 3.4 }, { edge: 0.8, r: 17.4, line: 0.2, tilt: -0.13, rot: 0, dy: 1 }],
  hasir: [{ edge: 3.9, r: 12.4, line: -0.2, dy: 1 }, { edge: 4, r: 12.6, line: -0.4, tilt: -0.1, rot: -0.04, dy: 1 }],
  bandana: [{ edge: 5, r: 11.4, line: 3.4, tilt: -0.23, dy: 0.6 }, { edge: 5, r: 14, line: 3.6, tilt: -0.19, c: 3.4, rot: 0 }],
  kovboy: [{ edge: 5, r: 11, line: 0.6, dy: 1.1 }, { edge: 5, r: 11, line: 0.6, c: 2.2, dy: 1.4 }],
  asci: [{ edge: 1.2, r: 12 }, { edge: 1.2, r: 12, line: 0.2, c: 1.2 }],
  melon: [{ edge: 4.9, r: 11.4, line: 2, dy: 0.6 }, { edge: 4.9, r: 11.4, line: 2, dy: 1 }],
  kask: [{ edge: 5.1, r: 11.8, line: 2.6, dy: 0.4 }, { edge: 5.1, r: 11.8, line: 2.4, dy: 0.8 }],
  takke: [{ edge: 2.1, r: 12.4, line: 1, dy: -1.6 }, { edge: 2.1, r: 12.4, line: 1, dy: -1 }],
  kasket: [{ edge: 4.4, r: 14, line: 2.6, dy: -0.2 }, { edge: 2.6, r: 14.4, line: 1.4, tilt: -0.08, c: 3, rot: -0.07 }],
  ressam: [{ edge: 3.8, r: 12, line: 1.4, dy: -0.8 }, { edge: 3.8, r: 12, line: 1.4, dy: 0 }],
  kep: [{ edge: 3, r: 12.6, line: 1.6, dy: -0.8 }, { edge: 2.6, r: 12.6, line: 1.4 }],
  kaptan: [{ edge: 2.6, r: 12, line: 1.2, dy: -0.8 }, { edge: 2.1, r: 12, line: 0.8 }],
  yuzucu: [{ edge: 6.3, r: 13.4, line: 5, dy: 0.2 }, { edge: 6.3, r: 13.4, line: 5, dy: 0.6 }],
  kova: [{ edge: 3.4, r: 11.8, line: 2, dy: 0.2 }, { edge: 3.4, r: 11.8, line: 2, dy: 0.4 }],
  sarik: [{ edge: 4.5, r: 13.4, line: 3 }, { edge: 4.5, r: 13.4, line: 3, dy: 0.4 }],
  kece: [{ edge: 5, r: 12, line: 2.4 }, { edge: 5, r: 12, line: 2.4, dy: 0.4 }],
  karbere: [{ edge: 8.3, r: 14, line: 6 }, { edge: 8.3, r: 14, line: 6, dy: 0.6 }],
  yilkulah: [{ edge: 9.4, r: 14.6, line: 7 }, { edge: 9.4, r: 14.6, line: 7, dy: 0.8 }],
  piyango: [{ edge: 6.5, r: 11.4, line: 4.6, dy: 0.8 }, { edge: 6.5, r: 11.4, line: 4.6, dy: 1 }],
  gondolcu: [{ edge: 9.2, r: 10.8, line: 5.6, dy: 1 }, { edge: 9.2, r: 10.8, line: 5.6, dy: 1.4 }],
  bambu: [{ edge: 8.5, r: 14, line: 6.2, dy: 0.8 }, { edge: 8.5, r: 15, line: 6.2, dy: 1 }],
  sombrero: [{ edge: 8.2, r: 11, line: 3.6, dy: 1 }, { edge: 8.2, r: 11, line: 3.6, dy: 1.4 }],
}
const FIT_DEFAULT: Fit = { edge: 2, r: 12.4 }

const seats = new Map<string, HatSeat>()
/** saç biçiminin başlık oturuşu (önbellekte: kare başına nesne ayrılmaz) */
export function hatSeat(id: AccessoryId, front: Front | 'parted', back: Back, profile: boolean): HatSeat {
  const key = `${id}|${front}|${back}|${profile ? 1 : 0}`
  let v = seats.get(key)
  if (v) return v
  const f = FIT[id]?.[profile ? 1 : 0] ?? FIT_DEFAULT
  const [fw, cx] = SEAT_FRONT[front]
  const hw = profile ? Math.max(SEAT_SIDE[front], SEAT_BACK_SIDE[back] ?? 0) : Math.max(fw, SEAT_BACK_FRONT[back] ?? 0)
  const k = Math.min(profile ? 1.46 : 1.34, Math.max(1, hw / f.r))
  const c = f.c ?? 0
  v = {
    k,
    // tacın ortası başın ortasına gelir (yandan saçın ortası kafatasının biraz gerisinde)
    dx: (profile ? 0.7 : cx) - c * k,
    dy: (profile ? REST_SIDE + 13.3 : REST_FRONT + 12.6) + (f.dy ?? 0) - f.edge * k,
    rot: profile ? f.rot ?? -0.12 : 0,
    line: f.line ?? f.edge - 1.4,
    tilt: f.tilt ?? 0,
    r: f.r,
    c,
    edge: f.edge,
  }
  seats.set(key, v)
  return v
}

/** başlığın kendi birimine geçer: (orta, kenar hattı) çevresinde kayar, döner, büyür */
function toHat(c: CanvasRenderingContext2D, H: HeadFrame, seat: HatSeat) {
  const ox = H.cx + (H.f > 4 ? -1 : 0) * H.sx
  const oy = H.cy + H.brim * H.sy
  c.translate(ox + seat.dx * H.sx, oy + seat.dy * H.sy)
  // dönme başın ortasından: tacın ortası (`c`) yerinde kalsın
  c.translate(seat.c * seat.k * H.sx, 0)
  c.rotate(seat.rot)
  c.translate(-seat.c * seat.k * H.sx, 0)
  c.scale(seat.k, seat.k)
  c.translate(-ox, -oy)
}

/** başlığı oturuşa göre çizer; altına, kenarın saça ve alna düşen ince temas gölgesini koyar */
export function seatHat(c: CanvasRenderingContext2D, H: HeadFrame, seat: HatSeat, draw: () => void) {
  c.save()
  toHat(c, H, seat)
  // temas gölgesi: kenarın hemen altında, başın içinde kalan yumuşak yay (iki kademe)
  const mid = H.cx + ((H.f > 4 ? -1 : 0) + seat.c) * H.sx
  const y = (b: number) => H.cy + (H.brim + b) * H.sy
  const w = (seat.r - 1.6) * H.sx
  const bow = H.f > 4 ? 0 : 0.8
  c.lineCap = 'butt'
  for (const [d, lw] of [[0.5, 2.6], [0.2, 1.4]] as const) {
    c.beginPath()
    c.moveTo(mid - w, y(seat.edge + d - bow - seat.tilt * seat.r))
    c.quadraticCurveTo(mid, y(seat.edge + d + bow), mid + w, y(seat.edge + d - bow + seat.tilt * seat.r))
    c.strokeStyle = 'rgba(58,22,34,0.2)'
    c.lineWidth = lw * H.sy
    c.stroke()
  }
  draw()
  c.restore()
}

/**
 * Başlık hattının altını kırpar (c.save içinde çağır): üstte kalan saç başlığın altındadır. Hattın iki ucunda sınır dışa doğru
 * yuvarlanır: saç kenarın altından köşeli bir kutu gibi değil, sıkışıp kabararak çıkar.
 */
export function clipUnderHat(c: CanvasRenderingContext2D, H: HeadFrame, seat: HatSeat) {
  const m = H.cx + (H.f > 4 ? -1 : 0) * H.sx
  const y0 = H.cy + H.brim * H.sy
  const cs = Math.cos(seat.rot)
  const sn = Math.sin(seat.rot)
  // başlık birimindeki (a, b) noktasının baştaki yeri (`toHat` ile aynı dönüşüm)
  const X = (a: number, b: number) => m + (seat.dx + seat.c * seat.k + ((a - seat.c) * cs - b * sn) * seat.k) * H.sx
  const Y = (a: number, b: number) => y0 + (seat.dy + ((a - seat.c) * sn + b * cs) * seat.k) * H.sy
  const L = seat.c - seat.r + 0.5
  const R = seat.c + seat.r - 0.5
  const at = (a: number) => seat.line + seat.tilt * (a - seat.c)
  c.beginPath()
  c.moveTo(X(L, at(L)), Y(L, at(L)))
  c.lineTo(X(R, at(R)), Y(R, at(R)))
  c.quadraticCurveTo(X(R + 3, at(R) + 1), Y(R + 3, at(R) + 1), X(R + 5, at(R) + 7), Y(R + 5, at(R) + 7))
  c.lineTo(X(R + 60, at(R) + 40), Y(R + 60, at(R) + 40))
  c.lineTo(X(R + 60, 160), Y(R + 60, 160))
  c.lineTo(X(L - 60, 160), Y(L - 60, 160))
  c.lineTo(X(L - 60, at(L) + 40), Y(L - 60, at(L) + 40))
  c.lineTo(X(L - 5, at(L) + 7), Y(L - 5, at(L) + 7))
  c.quadraticCurveTo(X(L - 3, at(L) + 1), Y(L - 3, at(L) + 1), X(L, at(L)), Y(L, at(L)))
  c.closePath()
  c.clip()
}

/** başlık altında ensede toplanan topuz (tepe topuzu başlığa sığmaz): yandan başın arkasında, önden çenenin yanından görünür */
function drawLowBun(c: CanvasRenderingContext2D, H: HeadFrame, an: Anim, tone: HairTones, two: boolean) {
  const g = kit(c, H)
  const P = H.f > 4
  const bob = Math.sin(an.t * (an.moving ? 11 : 1.8)) * (an.moving ? 0.4 : 0.12) - an.lift * 0.5
  const spots: ReadonlyArray<readonly [number, number, number]> = P ? (two ? [[-15.6, -1.4, 4.6], [-13.4, 5.2, 4]] : [[-15.4, 1.6, 5.4]]) : two ? [[-13.6, 5.6, 4], [13.6, 5.6, 4]] : [[-13.2, 6.4, 5]]
  for (const [bx, by, r] of spots) {
    blob(c, () => g.ell(bx, by + bob, r, r * 0.9), tone.hair, { color: tone.hairS, dx: -1.4, dy: -1 })
    g.fine(bx - r * 0.7, by + bob, bx, by + bob - r * 0.6, bx + r * 0.6, by + bob, 0.8, tone.hairS)
    g.fine(bx - r * 0.6, by + bob - r * 0.3, bx - r * 0.3, by + bob - r * 0.7, bx + 0.4, by + bob - r * 0.8, 1.2, tone.hairL)
    blob(c, () => g.ell(bx + (P ? 3.6 : 0), by + bob - (P ? 0 : r * 0.7), P ? 1.2 : r * 0.6, P ? r * 0.6 : 1.2), band)
  }
}

/** başın arkasında duran saç; çizildiyse true. `hat`: başı örten başlık takılı (topuz enseye iner, yüksek kuyruk alçalır) */
export function drawHairBack(c: CanvasRenderingContext2D, back0: Back, H: HeadFrame, an: Anim, tone: HairTones, hat = false): boolean {
  const P = H.f > 4
  if (hat && (back0 === 'bun' || back0 === 'buns')) {
    drawLowBun(c, H, an, tone, back0 === 'buns')
    return true
  }
  const back: Back = hat && back0 === 'hightail' ? 'tail' : back0
  if (back === 'pigtails') return P ? drawPigtails(c, H, an, tone) : false
  if (back === 'wavy') return P ? drawWavy(c, H, an, tone) : false
  if (back === 'straight') return drawStraight(c, H, an, tone)
  if (back === 'afro') return drawAfro(c, H, an, tone)
  if (back === 'hightail') return drawHighTail(c, H, an, tone)
  if (back !== 'tail' && back !== 'braid' && back !== 'bob') return false
  const g = kit(c, H)
  const moving = an.moving
  // savrulma: koşarken geriye uzanır ve dalgalanır, dururken hafifçe salınır (saate bağlı)
  const sw = an.hair * 3.2 + Math.sin(an.t * (moving ? 11 : 1.7)) * (moving ? 0.9 : 0.45)
  const tp = Math.sin(an.t * (moving ? 11 : 1.7) - 1.4) * (moving ? 1.8 : 0.7)
  const up = an.lift * 5
  const sh = { color: tone.hairS, dx: -1.6, dy: -0.8 }
  if (back === 'tail') {
    if (P) {
      // ponytail seen from the side: gathered at the back of the head, hangs down behind it to about the shoulder
      // (same as the front and back views); sw trails it backwards while running, tp is the soft swing of the tip
      const rx = -15
      const ry = -6
      const dr = 26 - up * 0.8
      blob(c, () => {
        g.m(rx + 2.5, ry - 3.5)
        g.bz(rx - 4, ry - 5, rx - 9 - sw * 0.5, ry + 3, rx - 8 - sw * 0.9 - tp * 0.4, ry + 13)
        g.bz(rx - 8 - sw * 1.2 - tp * 0.8, ry + dr * 0.8, rx - 5 - sw * 1.4 - tp, ry + dr, rx - 3.5 - sw * 1.5 - tp, ry + dr + 2)
        g.q(rx - 0.5 - sw * 0.9 - tp * 0.5, ry + dr * 0.6, rx + 2, ry + 12)
        g.bz(rx + 4, ry + 7, rx + 4, ry + 1, rx + 2.5, ry - 3.5)
      }, tone.hair, sh)
      g.fine(rx - 2, ry - 2, rx - 6 - sw * 0.5, ry + 6, rx - 5.5 - sw * 1.1 - tp * 0.5, ry + dr - 3, 1.2, tone.hairL)
      g.fine(rx - 5, ry + 2, rx - 7 - sw * 0.8, ry + 10, rx - 6.5 - sw * 1.3 - tp * 0.6, ry + dr - 1, 0.8, tone.hairS)
      // bağ
      blob(c, () => g.ell(rx + 1, ry - 1.2, 2.2, 3.8, -0.3), band)
    } else {
      // önden: omzun üstüne düşen yan at kuyruğu
      const rx = 15
      const ry = -8
      blob(c, () => {
        g.m(rx - 3, ry)
        g.bz(rx + 5, ry - 4, rx + 12 + sw * 0.4, ry + 4, rx + 11 + sw * 0.5, ry + 20)
        g.q(rx + 9 + sw * 0.5, ry + 28, rx + 4, ry + 31)
        g.q(rx + 3, ry + 20, rx - 4, ry + 12)
      }, tone.hair, sh)
      g.fine(rx + 2, ry + 1, rx + 8, ry + 8, rx + 8 + sw * 0.4, ry + 21, 1.4, tone.hairL)
      blob(c, () => g.ell(rx - 0.5, ry + 1, 3.2, 2.2, -0.5), band)
    }
    return true
  }
  if (back === 'braid') {
    // örgü: üç loblu halkalar, her halka bir önceki gibi hafif kayar; ucunda bağ
    const n = 5
    const rx = P ? -11 : 14.5
    const ry = P ? -7 : 2
    const dirx = P ? -0.36 : 0.18
    const diry = P ? 1 : 1
    const step = P ? 5.6 : 6
    const px = (i: number) => rx + (dirx * i * step) - (P ? sw * 0.5 * (i / n) * 3 + tp * 0.2 * i : sw * 0.3 * i * 0.3)
    const py = (i: number) => ry + diry * i * step - up * 0.3 * (i / n)
    for (let i = 0; i < n; i++) {
      const lx = px(i)
      const ly = py(i)
      blob(c, () => g.ell(lx, ly, 3.4 - i * 0.18, 3.5, (i % 2 ? 0.5 : -0.5)), i % 2 ? tone.hairS : tone.hair, i % 2 ? undefined : sh)
    }
    const ex = px(n)
    const ey = py(n)
    blob(c, () => g.ell(ex, ey - 1, 2.4, 2.4), band)
    g.fine(ex - 1, ey + 0.5, ex - 2 - sw * 0.5, ey + 4, ex - 1.5 - tp * 0.5, ey + 6.5, 1.8, tone.hair)
    g.fine(px(0) - 1.5, py(0) - 1, px(2) - 1.8, py(2), px(3) - 1.6, py(3), 0.8, tone.hairL)
    return true
  }
  // bob: yüzü çerçeveleyen, çene hizasında biten küt kesim
  if (P) {
    blob(c, () => {
      g.m(-2, -19)
      g.bz(-14, -19, -20 - sw * 0.4, -6, -19 - sw * 0.6, 9)
      g.q(-18 - sw * 0.8, 15 - up * 0.3, -11 - sw * 0.6, 14.4 - up * 0.3)
      g.q(-5, 12, -2, 6)
    }, tone.hair, sh)
    g.fine(-14, -8, -16.5 - sw * 0.4, 2, -15.4 - sw * 0.6, 10, 1.5, tone.hairL)
    g.fine(-9, 3, -9 - sw * 0.3, 8, -9.6 - sw * 0.5, 12.4, 0.8, tone.hairS)
  } else {
    // iki yan perde: kulakların yanından çeneye iner
    for (const side of [-1, 1]) {
      blob(c, () => {
        g.m(side * 12.5, -14)
        g.bz(side * 20, -10, side * 21 + side * sw * 0.2, 2, side * 20 + side * sw * 0.3, 11)
        g.q(side * 15, 15.5, side * 8.6, 13)
        g.q(side * 10.6, 3, side * 11, -6)
      }, tone.hair, side < 0 ? sh : undefined)
    }
    g.fine(-19, -6, -19.6, 2, -18.4, 9, 1.4, tone.hairL)
  }
  return true
}

/** başın üstündeki topuz (ön saçtan sonra çizilir); `hat`: başlık takılıysa topuz altta kalır, çizilmez */
export function drawHairTop(c: CanvasRenderingContext2D, back: Back, H: HeadFrame, an: Anim, tone: HairTones, hat: boolean): boolean {
  const P = H.f > 4
  // iki yandan örgü önden: kulakların arkasından omuzların önüne iner (başlık takılı olsa da görünür)
  if (back === 'pigtails') return P ? false : drawPigtails(c, H, an, tone)
  // yan örgü: omzun önüne düşer, başlık takılı olsa da görünür
  if (back === 'sidebraid') return drawSideBraid(c, H, an, tone)
  if (back === 'buns') return hat ? false : drawBuns(c, H, an, tone)
  if (back === 'crown') return hat ? false : drawCrown(c, H, an, tone)
  if (back !== 'bun' || hat) return false
  const g = kit(c, H)
  const bx = P ? -3.4 : 0.6
  const by = P ? -26 : -19.2
  const r = P ? 6.4 : 5.8
  const bob = Math.sin(an.t * (an.moving ? 11 : 1.8)) * (an.moving ? 0.5 : 0.15) - an.lift * 0.8
  blob(c, () => g.ell(bx, by + bob, r, r * 0.92), tone.hair, { color: tone.hairS, dx: -1.8, dy: -1.2 })
  // saç telleri: topuzu saran iki yay ve tepede ışık
  g.fine(bx - r * 0.7, by + bob + 1, bx, by + bob - r * 0.6, bx + r * 0.7, by + bob + 0.6, 0.9, tone.hairS)
  g.fine(bx - r * 0.5, by + bob + 3, bx + 0.4, by + bob + 1.2, bx + r * 0.6, by + bob + 3, 0.8, tone.hairS)
  g.fine(bx - r * 0.8, by + bob - 1.5, bx - r * 0.4, by + bob - 3.8, bx + 0.6, by + bob - 4.3, 1.5, tone.hairL)
  // bağ
  blob(c, () => g.ell(bx, by + bob + r * 0.82, r * 0.68, 1.4), band)
  return true
}

/**
 * İki yandan örgü: kulağın arkasında bağlanan kısa bir tutam, altında halka halka inen örgü ve ucunda püskül gibi açılan saç.
 * Profilde (oyun) iki örgü ensenin arkasından sarkar (uzak olan gölgede, biraz önde); önden (portre)
 * iki örgü kulakların dışından omuzların önüne düşer. Kulak ve boyun açık kalır.
 */
function drawPigtails(c: CanvasRenderingContext2D, H: HeadFrame, an: Anim, tone: HairTones): boolean {
  const g = kit(c, H)
  const P = H.f > 4
  const moving = an.moving
  const sw = an.hair * 2.6 + Math.sin(an.t * (moving ? 11 : 1.7)) * (moving ? 0.8 : 0.35)
  const up = an.lift * 4
  const sh = { color: tone.hairS, dx: -1.2, dy: -0.8 }
  const braid = (x0: number, y0: number, dx: number, n: number, step: number, r: number, swing: number, far: boolean) => {
    const px = (i: number) => x0 + dx * i * step - swing * (i / n) * 1.6
    const py = (i: number) => y0 + i * step - up * 0.35 * (i / n)
    // ucu: bağın altında fırça gibi açılan saç
    const ex = px(n)
    const ey = py(n)
    blob(c, () => {
      g.m(ex - 2.2, ey - 1)
      g.q(ex - 3.4 - swing * 0.3, ey + 3, ex - 2 - swing * 0.6, ey + 5.6)
      g.l(ex - 0.6 - swing * 0.6, ey + 3.8)
      g.l(ex + 0.6 - swing * 0.5, ey + 6.2)
      g.l(ex + 1.4 - swing * 0.4, ey + 3.8)
      g.q(ex + 3.2 - swing * 0.2, ey + 3.6, ex + 2.2, ey - 1)
    }, far ? tone.hairS : tone.hair, far ? undefined : sh)
    for (let i = n - 1; i >= 0; i--) {
      const lx = px(i)
      const ly = py(i)
      const rr = r - i * 0.12
      blob(c, () => g.ell(lx, ly, rr * 0.92, rr, i % 2 ? 0.45 : -0.45), far ? tone.hairS : i % 2 ? tone.hairS : tone.hair, far || i % 2 ? undefined : sh)
      if (!far) g.fine(lx - rr * 0.5, ly - rr * 0.3, lx - rr * 0.2, ly - rr * 0.8, lx + rr * 0.3, ly - rr * 0.7, 0.8, tone.hairL)
    }
    blob(c, () => g.ell(ex, ey - 1, 2, 1.5), band)
  }
  if (P) {
    // uzak örgü: yakının biraz önünde ve gölgede, ensenin arkasından sarkar
    braid(-14.4, 3.4, -0.1, 4, 4.2, 2.6, sw * 0.8, true)
    // yakın örgü: kulağın arkasındaki bağdan ensenin arkasına
    blob(c, () => g.ell(-16.4, -2.4, 3.8, 3.4, 0.3), tone.hair, sh)
    braid(-18, 2, -0.14, 4, 4.4, 2.9, sw, false)
    blob(c, () => g.ell(-17.2, -0.2, 2.2, 1.6, 0.4), band)
    return true
  }
  for (const side of [-1, 1]) {
    const x0 = side * 15.6
    blob(c, () => g.ell(x0, -2, 3.6, 3.2), tone.hair, side < 0 ? sh : undefined)
    braid(x0 + side * 0.6, 2.4, side * 0.06, 6, 4.6, 3, side * sw * 0.4, false)
    blob(c, () => g.ell(x0 + side * 0.2, 0.4, 2.4, 1.4), band)
  }
  return true
}

/** halka halka örgü: (x0, y0)'dan (x1, y1)'e kavisle (ortası (mx, my)) iner; uçta bağ ve fırça gibi açılan saç */
function braidAlong(c: CanvasRenderingContext2D, g: ReturnType<typeof kit>, tone: HairTones, x0: number, y0: number, mx: number, my: number, x1: number, y1: number, n: number, r0: number, swing: number) {
  const at = (u: number): [number, number] => {
    const v = 1 - u
    return [v * v * x0 + 2 * v * u * mx + u * u * x1, v * v * y0 + 2 * v * u * my + u * u * y1]
  }
  const sh = { color: tone.hairS, dx: -1.2, dy: -0.8 }
  // uç: bağın altında açılan tutam
  const [ex, ey] = at(1)
  const [px, py] = at(0.94)
  const dx = ex - px
  const dy = ey - py
  const l = Math.hypot(dx, dy) || 1
  const ux = dx / l
  const uy = dy / l
  blob(c, () => {
    g.m(ex - uy * 2.2, ey + ux * 2.2)
    g.q(ex + ux * 3 - uy * 3.2 + swing * 0.3, ey + uy * 3 + ux * 3.2, ex + ux * 5.6 - uy * 1.6 + swing * 0.5, ey + uy * 5.6 + ux * 1.6)
    g.l(ex + ux * 3.6, ey + uy * 3.6)
    g.l(ex + ux * 6.2 + uy * 0.8 + swing * 0.5, ey + uy * 6.2 - ux * 0.8)
    g.l(ex + ux * 3.6 + uy * 1.6, ey + uy * 3.6 - ux * 1.6)
    g.q(ex + ux * 3.4 + uy * 3.4, ey + uy * 3.4 - ux * 3.4, ex + uy * 2.2, ey - ux * 2.2)
  }, tone.hair, sh)
  for (let i = n - 1; i >= 0; i--) {
    const [lx, ly] = at(i / n)
    const rr = r0 * (1 - (i / n) * 0.28)
    blob(c, () => g.ell(lx, ly, rr * 0.95, rr * 1.02, i % 2 ? 0.5 : -0.5), i % 2 ? tone.hairS : tone.hair, i % 2 ? undefined : sh)
    g.fine(lx - rr * 0.55, ly - rr * 0.2, lx - rr * 0.2, ly - rr * 0.75, lx + rr * 0.35, ly - rr * 0.65, 0.8, tone.hairL)
  }
  // bağ: kurdele fiyonk
  const bx = ex - ux * 0.6
  const by = ey - uy * 0.6
  for (const sd of [-1, 1]) blob(c, () => g.ell(bx - uy * sd * 2.4, by + ux * sd * 2.4, 2, 1.3, Math.atan2(ux, -uy)), band, { color: '#b03a4e', dx: -0.5, dy: -0.4 })
  blob(c, () => g.ell(bx, by, 1.4, 1.4), '#c8445a')
}

/**
 * Yan örgü: saç kulağın arkasında toplanır, tek kalın örgü omzun önüne düşer (kulak ve boyun açık).
 * Profilde (oyun) yakın omzun üstünden göğse iner; önden (portre) yakın yanda omzun önüne düşer.
 */
function drawSideBraid(c: CanvasRenderingContext2D, H: HeadFrame, an: Anim, tone: HairTones): boolean {
  const g = kit(c, H)
  const P = H.f > 4
  const moving = an.moving
  const sw = an.hair * 2.4 + Math.sin(an.t * (moving ? 11 : 1.7)) * (moving ? 0.8 : 0.3)
  const up = an.lift * 3
  const sh = { color: tone.hairS, dx: -1.2, dy: -0.8 }
  if (P) {
    // kulağın arkasında toplanan tutam, enseden omzun üstüne
    blob(c, () => {
      g.m(-16.8, -5)
      g.q(-19.8, 3, -15.6, 8.4)
      g.q(-12.4, 9.6, -12.2, 6.6)
      g.q(-13.6, 1, -13.4, -5)
    }, tone.hair, sh)
    g.fine(-17.4, -2, -17.8, 3, -15.4, 6.6, 1.2, tone.hairL)
    braidAlong(c, g, tone, -14, 8, -12.4 - sw * 0.6, 16.4 - up * 0.3, -6 - sw, 25.6 - up, 6, 3.3, -sw)
    return true
  }
  blob(c, () => {
    g.m(-15.6, 3)
    g.q(-19, 7, -17.4, 11.6)
    g.q(-14, 13, -13.4, 9.6)
    g.q(-13.2, 6, -13.8, 3.4)
  }, tone.hair, sh)
  braidAlong(c, g, tone, -15.6, 11.4, -17.4 + sw * 0.3, 19.6, -14 + sw * 0.5, 29, 5, 3.4, sw * 0.4)
  return true
}

/** çift topuz: başın iki yanında, tepeye yakın iki yuvarlak topuz; profilde uzak olan gölgede ve geride */
function drawBuns(c: CanvasRenderingContext2D, H: HeadFrame, an: Anim, tone: HairTones): boolean {
  const g = kit(c, H)
  const P = H.f > 4
  const bob = Math.sin(an.t * (an.moving ? 11 : 1.8)) * (an.moving ? 0.5 : 0.15) - an.lift * 0.8
  const bun = (bx: number, by: number, r: number, far: boolean) => {
    blob(c, () => g.ell(bx, by, r, r * 0.94), far ? tone.hairS : tone.hair, far ? undefined : { color: tone.hairS, dx: -1.6, dy: -1.1 })
    if (far) return
    g.fine(bx - r * 0.7, by + 0.8, bx, by - r * 0.6, bx + r * 0.7, by + 0.4, 0.85, tone.hairS)
    g.fine(bx - r * 0.45, by + 2.6, bx + 0.4, by + 1.1, bx + r * 0.6, by + 2.6, 0.75, tone.hairS)
    g.fine(bx - r * 0.75, by - 1.2, bx - r * 0.35, by - r * 0.62, bx + 0.6, by - r * 0.7, 1.4, tone.hairL)
    // altında ince kurdele
    blob(c, () => g.ell(bx, by + r * 0.84, r * 0.64, 1.2), band)
  }
  if (P) {
    bun(-12.2, -18.6 + bob * 0.8, 4.4, true)
    bun(-0.8, -25 + bob, 5, false)
    return true
  }
  for (const sd of [-1, 1]) bun(sd * 10.2, -18.8 + bob, 5.2, false)
  return true
}

/**
 * Dalgalı uzun saç (profil): başın arkasından sırta dökülür, dış hat dalga dalga, uçlar üç tutam; savruldukça uçlar
 * gecikerek izler. Önden (portre) çizimi portraitDraw `wavyHairBack`.
 */
function drawWavy(c: CanvasRenderingContext2D, H: HeadFrame, an: Anim, tone: HairTones): boolean {
  const g = kit(c, H)
  const moving = an.moving
  const fl = moving ? 1 : 0.3
  const sw = an.hair * 3.4 + Math.sin(an.t * (moving ? 11 : 1.7)) * 0.5 * fl
  const tp = Math.sin(an.t * (moving ? 11 : 1.7) - 1.4) * 1.5 * fl
  const up = an.lift * 5.5
  blob(c, () => {
    g.m(-5, -21.3)
    g.bz(-21, -21, -25 - sw * 0.3, -9, -21.6 - sw * 0.6, -1)
    // dış hat: üç dalga
    g.q(-26.4 - sw * 0.9, 5, -22.6 - sw * 1.1, 10.6 - up * 0.3)
    g.q(-19.6 - sw * 1.2, 15, -24.4 - sw * 1.6, 20 - up * 0.6)
    g.q(-28.2 - sw * 2 - tp, 25 - up * 0.8, -24.6 - sw * 2.2 - tp, 30.4 - up)
    // uçlar: üç tutam, aralarında çentik
    g.q(-21.4 - sw * 1.7, 27.6 - up * 0.8, -19 - sw * 1.6, 24.2 - up * 0.6)
    g.q(-19.4 - sw * 1.8, 30 - up * 0.8, -15.2 - sw * 1.8 - tp, 33.8 - up)
    g.q(-11.6 - sw * 1.3, 29.4 - up * 0.7, -11.6 - sw * 1.1, 24.4 - up * 0.5)
    g.q(-9.6 - sw * 1.2, 28.6 - up * 0.6, -6.4 - sw * 1.2 - tp * 0.7, 30 - up * 0.8)
    g.q(-3 - sw * 0.6, 24, -5.6, 17)
    g.q(-2.4, 13, -4, 10)
    g.l(1, 0.7)
  }, tone.hair, { color: tone.hairS, dx: -3.2, dy: -1.2 })
  // dalgayı izleyen S telleri (koyu) ve dalga sırtlarında ışık
  g.fine(-17.4, -2, -21 - sw * 0.7, 5, -18 - sw * 0.9, 11 - up * 0.3, 0.9, tone.hairS)
  g.fine(-18 - sw * 0.9, 11 - up * 0.3, -15.4 - sw * 1.1, 16, -19 - sw * 1.6, 24.2 - up * 0.6, 0.9, tone.hairS)
  g.fine(-11, 6, -14.4 - sw * 0.6, 12, -11.6 - sw * 0.9, 17 - up * 0.4, 0.8, tone.hairS)
  g.fine(-11.6 - sw * 0.9, 17 - up * 0.4, -9.4 - sw * 1, 21, -11.6 - sw * 1.1, 24.4 - up * 0.5, 0.8, tone.hairS)
  g.fine(-20.4, -12, -23.6 - sw * 0.4, -5, -22.4 - sw * 0.7, 1, 2.2, tone.hairL)
  g.fine(-23.6 - sw * 1, 6, -24.4 - sw * 1.1, 8.4, -22.8 - sw * 1.2, 11, 1.6, tone.hairL)
  g.fine(-25.4 - sw * 1.8, 21.4 - up * 0.6, -26.2 - sw * 2, 24 - up * 0.8, -25.2 - sw * 2.1 - tp, 27 - up * 0.9, 1.3, tone.hairL)
  g.fine(-15.6 - sw * 1.2, 22 - up * 0.6, -16.6 - sw * 1.6, 26.6 - up * 0.8, -15.6 - sw * 1.7 - tp * 0.6, 30.6 - up * 0.9, 1, tone.hairL)
  return true
}

/**
 * Uzun düz saç: başın arkasından bele dek düz iner, uçları küt ve hafif sivri; savruldukça bütün kütle geriye yatar.
 * Profilde (oyun) tek perde, önden (portre) yüzü çerçeveleyen iki uzun perde omuzların ardından aşağı iner.
 */
function drawStraight(c: CanvasRenderingContext2D, H: HeadFrame, an: Anim, tone: HairTones): boolean {
  const g = kit(c, H)
  const P = H.f > 4
  const moving = an.moving
  const sw = an.hair * 3.6 + Math.sin(an.t * (moving ? 11 : 1.7)) * (moving ? 0.7 : 0.3)
  const tp = Math.sin(an.t * (moving ? 11 : 1.7) - 1.2) * (moving ? 1.2 : 0.4)
  const up = an.lift * 5
  const sh = { color: tone.hairS, dx: -2.6, dy: -1 }
  if (P) {
    blob(c, () => {
      g.m(-4, -21.4)
      g.bz(-19, -21.4, -22.6 - sw * 0.3, -9, -21.4 - sw * 0.8, 6)
      g.l(-22.6 - sw * 1.8 - tp, 36 - up)
      g.l(-18.4 - sw * 1.7 - tp, 34.4 - up)
      g.l(-14.2 - sw * 1.5 - tp, 37 - up)
      g.l(-10.2 - sw * 1.3 - tp * 0.7, 34.6 - up * 0.9)
      g.q(-8 - sw, 22, -6, 12)
      g.l(1, 0.6)
    }, tone.hair, sh)
    // düz teller: ince koyu çizgiler ve sırtta uzun ışık
    g.fine(-16, -4, -17.4 - sw * 0.6, 14, -18.2 - sw * 1.4 - tp * 0.6, 32 - up, 0.8, tone.hairS)
    g.fine(-10, 6, -11 - sw * 0.6, 18, -12.4 - sw * 1.2 - tp * 0.6, 32 - up, 0.8, tone.hairS)
    g.fine(-19.6, -12, -21 - sw * 0.5, 2, -20.6 - sw * 1.2, 22 - up * 0.6, 2, tone.hairL)
    return true
  }
  // önden tek kütle: başın üstünden iki yana iner (ortası yüzün ve gövdenin arkasında kalır)
  blob(c, () => {
    g.m(-21.6 - sw * 0.3, 40)
    g.l(-21.2, 4)
    g.bz(-23.4, -27, 23.4, -27, 21.2, 4)
    g.l(21.6 + sw * 0.3, 40)
    g.l(16.6, 38.6)
    g.l(12.4, 40.4)
    g.q(12.6, 22, 12.2, 8)
    g.l(-12.2, 8)
    g.q(-12.6, 22, -12.4, 40.4)
    g.l(-16.6, 38.6)
  }, tone.hair, sh)
  for (const side of [-1, 1]) g.fine(side * 18.6, -6, side * 19.4, 12, side * 18.8, 36, 0.8, tone.hairS)
  g.fine(-19.4, -10, -20.4, 4, -20, 22, 1.8, tone.hairL)
  return true
}

/** afro: başı saran iri yuvarlak kıvırcık bulut; dış hat küçük boğumlu, sol üstte ışık, içinde koyu bukle izleri */
function drawAfro(c: CanvasRenderingContext2D, H: HeadFrame, an: Anim, tone: HairTones): boolean {
  const g = kit(c, H)
  const P = H.f > 4
  const bob = Math.sin(an.t * (an.moving ? 11 : 1.8)) * (an.moving ? 0.6 : 0.2) - an.lift * 1
  const cx = P ? -4 : 0
  const cy = (P ? -8 : -7) + bob
  const rx = P ? 20.5 : 24
  const ry = P ? 19 : 20.5
  const n = 16
  blob(c, () => {
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2
      const b = ((i + 0.5) / n) * Math.PI * 2
      const px = cx + Math.cos(a) * rx
      const py = cy + Math.sin(a) * ry
      if (i === 0) g.m(px, py)
      else g.q(cx + Math.cos(b - Math.PI / n) * rx * 1.09, cy + Math.sin(b - Math.PI / n) * ry * 1.09, px, py)
    }
  }, tone.hair, { color: tone.hairS, dx: -3.4, dy: -2 })
  // bukle izleri: kütlenin içinde küçük koyu yaylar (konuma bağlı, sabit)
  const curls: [number, number][] = [[-0.62, -0.35], [-0.2, -0.7], [0.35, -0.55], [-0.75, 0.2], [0.68, -0.05], [-0.45, 0.55], [0.5, 0.5], [0.05, -0.2]]
  for (const [u, v] of curls) {
    const x = cx + u * rx
    const y = cy + v * ry
    g.fine(x - 1.6, y + 0.6, x - 0.4, y - 1.6, x + 1.6, y - 0.2, 0.75, tone.hairS)
  }
  // ışık: sol üstte iki kısa yay
  g.fine(cx - rx * 0.8, cy - ry * 0.25, cx - rx * 0.66, cy - ry * 0.7, cx - rx * 0.25, cy - ry * 0.88, 2, tone.hairL)
  g.fine(cx - rx * 0.92, cy + ry * 0.12, cx - rx * 0.9, cy + ry * 0.02, cx - rx * 0.86, cy - ry * 0.12, 1.4, tone.hairL)
  return true
}

/**
 * Yüksek at kuyruğu: tepede bağlanır, önce yukarı kalkar sonra geriye ve aşağı kavisle düşer (normal at kuyruğundan
 * yüksek ve uzun). Önden (portre) tepeden bir yana kalkıp omuza iner.
 */
function drawHighTail(c: CanvasRenderingContext2D, H: HeadFrame, an: Anim, tone: HairTones): boolean {
  const g = kit(c, H)
  const P = H.f > 4
  const moving = an.moving
  const sw = an.hair * 3.4 + Math.sin(an.t * (moving ? 11 : 1.7)) * (moving ? 1 : 0.45)
  const tp = Math.sin(an.t * (moving ? 11 : 1.7) - 1.4) * (moving ? 2 : 0.8)
  const up = an.lift * 6
  const sh = { color: tone.hairS, dx: -1.6, dy: -0.8 }
  if (P) {
    const rx = -6
    const ry = -23
    blob(c, () => {
      g.m(rx + 2.4, ry + 1)
      g.bz(rx - 2 - sw * 0.3, ry - 9 - up * 0.4, rx - 14 - sw * 1.2, ry - 9 - up, rx - 19 - sw * 1.8, ry + 4 - up)
      g.q(rx - 23 - sw * 2.2 - tp, ry + 16 - up, rx - 21 - sw * 2.4 - tp, ry + 27 - up)
      g.q(rx - 18 - sw * 1.9, ry + 19 - up * 0.8, rx - 14 - sw * 1.4, ry + 14 - up * 0.6)
      g.bz(rx - 12 - sw, ry + 4, rx - 6, ry + 2, rx - 1, ry + 3.6)
    }, tone.hair, sh)
    g.fine(rx - 4, ry - 3, rx - 12 - sw, ry - 5 - up * 0.6, rx - 18 - sw * 1.6, ry + 6 - up * 0.8, 1.5, tone.hairL)
    g.fine(rx - 9, ry + 2, rx - 15 - sw * 1.4, ry + 6 - up * 0.6, rx - 19 - sw * 2 - tp * 0.5, ry + 18 - up * 0.9, 0.8, tone.hairS)
    blob(c, () => g.ell(rx + 0.6, ry + 1.4, 2.4, 3.4, 0.5), band)
    return true
  }
  const rx = 3
  const ry = -24
  blob(c, () => {
    g.m(rx - 3, ry + 2)
    g.bz(rx - 1, ry - 8, rx + 12 + sw * 0.3, ry - 8, rx + 17 + sw * 0.5, ry + 4)
    g.q(rx + 22 + sw * 0.6, ry + 18, rx + 18 + sw * 0.6, ry + 34)
    g.q(rx + 15, ry + 22, rx + 9, ry + 10)
    g.q(rx + 5, ry + 4, rx + 3, ry + 3)
  }, tone.hair, sh)
  g.fine(rx + 3, ry - 3, rx + 13, ry - 3, rx + 17 + sw * 0.4, ry + 12, 1.4, tone.hairL)
  blob(c, () => g.ell(rx, ry + 1.2, 3.4, 2.2, 0.2), band)
  return true
}

/** taç örgü: kulağın arkasından başın üstünü aşıp öbür yana uzanan halka halka örgü (ön saçın üstünde); başlık takılıysa çizilmez */
function drawCrown(c: CanvasRenderingContext2D, H: HeadFrame, an: Anim, tone: HairTones): boolean {
  const g = kit(c, H)
  const P = H.f > 4
  const bob = Math.sin(an.t * (an.moving ? 11 : 1.8)) * (an.moving ? 0.3 : 0.1) - an.lift * 0.5
  // örgünün yolu: ikinci dereceden eğri (x0, y0) → (mx, my) denetim → (x1, y1)
  const [x0, y0, mx, my, x1, y1] = P ? [-14.6, -4, -13, -27, 7.4, -19.6] : [-15, -3, 0, -31, 15, -3]
  const n = P ? 9 : 11
  const sh = { color: tone.hairS, dx: -1, dy: -0.8 }
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const v = 1 - u
    const x = v * v * x0 + 2 * v * u * mx + u * u * x1
    const y = v * v * y0 + 2 * v * u * my + u * u * y1 + bob
    blob(c, () => g.ell(x, y, 2.5, 2.2, i % 2 ? 0.6 : -0.6), i % 2 ? tone.hairS : tone.hair, i % 2 ? undefined : sh)
    if (i % 2 === 0) g.fine(x - 1.2, y - 0.4, x - 0.4, y - 1.6, x + 0.9, y - 1.4, 0.7, tone.hairL)
  }
  // ucunda küçük çiçek tokası (profilde ensede, önden sol kulağın üstünde)
  const fx = x0
  const fy = y0 + bob
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2
    blob(c, () => g.ell(fx + Math.cos(a) * 1.5, fy + Math.sin(a) * 1.5, 1.2, 1.2), '#f4eedc')
  }
  g.dot(fx, fy, 0.9, '#f2c24e')
  return true
}
