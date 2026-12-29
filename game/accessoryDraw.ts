/**
 * Karaktere özgü Mağaza parçalarının çizimi (game/accessories.ts: `for`). Baş ve yüz parçaları tek yerde çizilir,
 * karakteri çizen heroDraw çağırır (portre de odur): parça "baş çerçevesi"ne (`HeadFrame`) göre
 * yazılır; çerçeve gözün, ağzın, çenenin ve alnın yerini söyler (`heroHead` yandan, `heroHeadFront` önden). Koordinatlar karakter birimidir (karakter 100 birim boyunda, göz hattı sıfır); çerçeve onları kendi
 * ölçeğine çevirir. Sırt parçalarının oyun ve portre çizimi ayrıdır (gövdenin yeri farklı).
 * Fırça: mürekkep hat, düz renk, tek kademe gölge, ışık sol üstten (`blob`, `stroke`). Saate bağlıdır, rastgele yok.
 */
import type { AccessoryId } from './accessories'
import { INK, blob, getInkWidth, setInkWidth, setShadeBox, stroke } from './heroDraw'

const TAU = Math.PI * 2

/** Başın nerede durduğu: (cx, cy) göz hattının orta çizgisi, (sx, sy) karakter biriminden çizici birimine ölçek */
export interface HeadFrame {
  cx: number
  cy: number
  sx: number
  sy: number
  /** yüz ekseni (iki gözün ortası), göz yarı aralığı ve uzak gözün dar kalma oranı (profilde ~0,35) */
  f: number
  e: number
  fw: number
  /** burun ucu (palyaço ve geyik burnu oraya oturur) */
  nx: number
  ny: number
  /** ağzın orta noktası ve yarı genişliği, çene hattı ve alın (şapka kenarı) hattı (b, göz hattından aşağı +) */
  mx: number
  mw: number
  mouth: number
  chin: number
  brim: number
  /** tepesi yüksek başlıkların (aşçı, kovboy) boy çarpanı: portre kadrajına sığsın diye kısalır */
  crown: number
  /** arkadan görünüş (Mağaza döner sahnesi): arma, siper ve toka başın öbür yüzünde kalır, çizilmez */
  rear?: boolean
  /** yanakta sakal var (Memo): yanağa takılan parça (yara bandı) sakalın üstüne çıkar */
  beard?: boolean
}

/** oyundaki karakterin başı (heroDraw drawHead: hx, hy) */
export const heroHead = (hx: number, hy: number): HeadFrame => ({ cx: hx, cy: hy + 1.3, sx: 1, sy: 1, f: 12, e: 3.6, fw: 0.35, nx: 18.4, ny: 3.3, mx: 14, mw: 2.4, mouth: 8.7, chin: 12.7, brim: -13.3, crown: 1 })
/** oyundaki başın önden çerçevesi: portreyle aynı oranlar, gözler ve kafatası oyundaki ön yüzünkiyle örtüşür */
export const heroHeadFront = (hx: number, hy: number): HeadFrame => ({ cx: hx, cy: hy + 1.3, sx: 1.2, sy: 1.2, f: 0.83, e: 4.83, fw: 1, nx: 0.83, ny: 4.2, mx: 0.83, mw: 3.2, mouth: 7.3, chin: 12.6, brim: -12.6, crown: 0.85 })
/** uzak yanağın görünen payı: yandan yanak yüzün ardındadır, dönünce açılır */
const cheekSeen = (H: HeadFrame) => Math.max(0, Math.min(1, (H.fw - 0.47) * 5))
export interface Anim {
  t: number
  moving: boolean
  /** başın arkaya ve yukarı savrulması (püskül, kurdele, ponpon izler) */
  hair: number
  lift: number
}

/** çerçeveyle çalışan küçük çizim takımı */
export function kit(c: CanvasRenderingContext2D, H: HeadFrame) {
  const x = (a: number) => H.cx + a * H.sx
  const y = (b: number) => H.cy + b * H.sy
  const k = (H.sx + H.sy) / 2
  const flat = (p: number[]) => p.map((v, i) => (i % 2 ? y(v) : x(v)))
  return {
    x,
    y,
    k,
    m: (a: number, b: number) => c.moveTo(x(a), y(b)),
    l: (a: number, b: number) => c.lineTo(x(a), y(b)),
    q: (ca: number, cb: number, a: number, b: number) => c.quadraticCurveTo(x(ca), y(cb), x(a), y(b)),
    bz: (a1: number, b1: number, a2: number, b2: number, a: number, b: number) => c.bezierCurveTo(x(a1), y(b1), x(a2), y(b2), x(a), y(b)),
    ell: (a: number, b: number, ra: number, rb: number, rot = 0) => c.ellipse(x(a), y(b), ra * H.sx, rb * H.sy, rot, 0, TAU),
    st: (p: number[], w: number, color: string, ink = true) => stroke(c, flat(p), w * k, color, ink),
    fine: (a0: number, b0: number, ca: number, cb: number, a1: number, b1: number, w: number, color: string) => {
      c.beginPath()
      c.moveTo(x(a0), y(b0))
      c.quadraticCurveTo(x(ca), y(cb), x(a1), y(b1))
      c.strokeStyle = color
      c.lineWidth = w * k
      c.lineCap = 'round'
      c.stroke()
    },
    dot: (a: number, b: number, r: number, color: string) => {
      c.beginPath()
      c.arc(x(a), y(b), r * k, 0, TAU)
      c.fillStyle = color
      c.fill()
    },
  }
}

/** ışığın sol üstten geldiği düz parlama */
const GLOSS = 'rgba(255,255,255,0.75)'

function heartPath(g: ReturnType<typeof kit>, a: number, b: number, r: number) {
  g.m(a, b + r * 0.95)
  g.bz(a - r * 1.5, b + r * 0.1, a - r * 1.1, b - r * 1.0, a, b - r * 0.35)
  g.bz(a + r * 1.1, b - r * 1.0, a + r * 1.5, b + r * 0.1, a, b + r * 0.95)
}

function starPath(g: ReturnType<typeof kit>, a: number, b: number, r: number, rot: number) {
  for (let i = 0; i < 10; i++) {
    const ang = rot - Math.PI / 2 + (i * Math.PI) / 5
    const rr = i % 2 ? r * 0.45 : r
    const px = a + Math.cos(ang) * rr
    const py = b + Math.sin(ang) * rr
    if (i === 0) g.m(px, py)
    else g.l(px, py)
  }
}

/**
 * Kubbenin ışığı: tacın sol omzunu izleyen yumuşak yay. Kubbenin kendi eğrisinden (`cf` tepe çarpanı) içeri çekilerek
 * hesaplanır, dış hattın dışına taşamaz (21 Aralık 2026: elle verilen yaylar şapkanın üstünde havada duruyordu).
 */
function shine(c: CanvasRenderingContext2D, g: ReturnType<typeof kit>, cx: number, by: number, R: number, H2: number, cf: number, w: number, color: string) {
  const h = H2 * cf
  c.beginPath()
  for (let i = 0; i <= 8; i++) {
    const t = 0.2 + (i / 8) * 0.24
    const u = 1 - t
    const a = (-u * u * u - 3 * u * u * t + 3 * u * t * t + t * t * t) * R
    const b = -3 * u * t * h
    const x = g.x(cx + a * 0.8)
    const y = g.y(by - h * 0.06 + b * 0.86)
    if (i) c.lineTo(x, y)
    else c.moveTo(x, y)
  }
  c.strokeStyle = color
  c.lineWidth = w * g.k
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.stroke()
}

/** `draw`ı kapalı yolun içine kırpar (ışık ve dikiş çizgileri dış hattın dışına taşmasın) */
export function within(c: CanvasRenderingContext2D, path: () => void, draw: () => void) {
  c.save()
  c.beginPath()
  path()
  c.closePath()
  c.clip()
  draw()
  c.restore()
}

/** başa takılan, karaktere özgü parça; çizildiyse true (heroDraw / portraitDraw bilinmeyen kimlikte eskisine döner) */
export function drawHeadItem(c: CanvasRenderingContext2D, id: AccessoryId, H: HeadFrame, an: Anim): boolean {
  if (NEW_HEAD.has(id)) return headNew(c, id, H, an)
  const g = kit(c, H)
  const sway = Math.sin(an.t * (an.moving ? 11 : 1.8) - 0.8) * (an.moving ? 1.2 : 0.5)
  const top = H.brim
  // başın orta çizgisi (şapkaların oturduğu yer): profilde yüz ekseninin gerisinde
  const mid = H.f > 4 ? -1 : 0
  switch (id) {
    case 'kiraz': {
      // kiraz tokası: kulağın üstünde saça takılı iki kiraz; saplar tek yaprakta birleşir, kirazlar adımla sallanır
      const P = H.f > 4
      const ax = P ? -5 : -9
      const ay = top + 3.2
      const sw = sway * 0.35
      // yaprak ve tokanın küçük kıskacı
      blob(c, () => {
        g.m(ax, ay)
        g.q(ax + 2.6, ay - 3.6, ax + 6, ay - 2.6)
        g.q(ax + 3.6, ay + 0.6, ax, ay)
      }, '#5aae4a', { color: '#3a7a30', dx: -0.6, dy: -0.4 })
      g.fine(ax + 0.6, ay - 0.2, ax + 3, ay - 1.8, ax + 5.2, ay - 2.4, 0.5, '#3a7a30')
      const cher: [number, number][] = [[ax - 2.6 + sw, ay + 5.4], [ax + 1.8 + sw, ay + 6.4]]
      for (const [a, b] of cher) g.fine(ax, ay, (ax + a) / 2 - 0.6, ay + 1.4, a, b - 1.8, 0.75, '#6a8a2a')
      for (const [a, b] of cher) {
        blob(c, () => g.ell(a, b, 2.3, 2.2), '#e2333f', { color: '#a81c2c', dx: -0.8, dy: -0.6 })
        g.dot(a - 0.8, b - 0.7, 0.6, GLOSS)
      }
      return true
    }
    case 'kep': {
      // spor şapka: altı dilimli yumuşak kubbe, tepede düğme, önde yıldız arması; siper profilde öne, önden alnın üstünde
      const P = H.f > 4
      const col = '#3a78d0'
      const dark = '#24508e'
      const by = top + 1.6
      const R = 12.6
      const H2 = 12 * (0.6 + 0.4 * H.crown)
      const cx = mid
      if (!P && !H.rear) blob(c, () => g.ell(cx, by + 1.2, 13.4, 2.6), dark, { color: '#163664', dx: 0, dy: 1 })
      const dome = () => {
        g.m(cx - R, by)
        g.bz(cx - R - 0.6, by - H2 * 1.24, cx + R + 0.6, by - H2 * 1.24, cx + R, by)
        g.q(cx, by + 2, cx - R, by)
      }
      blob(c, dome, col, { color: dark, dx: -3, dy: -1.4 })
      // dilim dikişleri ve ışık
      g.fine(cx + (P ? 3 : 0), by - H2 * 0.92, cx + (P ? 6.6 : 0), by - H2 * 0.5, cx + (P ? 8 : 0), by + 0.6, 0.6, dark)
      g.fine(cx + (P ? 3 : 0), by - H2 * 0.92, cx - 3.6, by - H2 * 0.6, cx - 6.6, by + 0.4, 0.6, dark)
      if (!P) g.fine(cx, by - H2 * 0.92, cx + 3.6, by - H2 * 0.6, cx + 6.6, by + 0.4, 0.6, dark)
      shine(c, g, cx, by, R, H2, 1.24, 1.6, 'rgba(255,255,255,0.4)')
      blob(c, () => g.ell(cx + (P ? 3 : 0), by - H2 * 0.96, 1.4, 0.9), '#f6f2e6')
      if (H.rear) {
        // arkada ayar bandı: kubbenin altında yarım ay açıklık ve kayış
        blob(c, () => {
          g.m(-4.4, by + 0.9)
          g.bz(-4, by - 5, 4, by - 5, 4.4, by + 0.9)
          g.q(0, by + 1.7, -4.4, by + 0.9)
        }, dark)
        g.st([-5.4, by + 0.3, 0, by + 1, 5.4, by + 0.3], 1.4, dark, false)
        return true
      }
      // arma: önde beyaz yıldız
      blob(c, () => starPath(g, cx + (P ? 8.6 : 0), by - H2 * 0.42, 2.4, 0.1), '#fff6dc', { color: '#d8cba8', dx: -0.4, dy: -0.3 })
      if (P) {
        // siper: alnın önünden öne uzanır
        blob(c, () => {
          g.m(cx + 6, by - 0.4)
          g.q(cx + 16, by - 2.2, cx + 22.4, by + 0.8)
          g.q(cx + 17, by + 3.6, cx + 6, by + 1.8)
        }, dark, { color: '#163664', dx: 0, dy: 1 })
      } else {
        blob(c, () => {
          g.m(-11.6, by + 0.6)
          g.q(0, by - 1.8, 11.6, by + 0.6)
          g.q(0, by + 6.8, -11.6, by + 0.6)
        }, dark, { color: '#163664', dx: 0, dy: 1.2 })
        g.fine(-8, by + 2.2, 0, by + 3.6, 8, by + 2.2, 0.6, 'rgba(255,255,255,0.3)')
      }
      return true
    }
    case 'ressam': {
      // ressam beresi: başın üstüne yana yatık oturan yumuşak, yassı daire; tepede kısa sap, kenarda ince kıvrım
      const P = H.f > 4
      const col = '#b8384a'
      const dark = '#7e2232'
      const cx = mid + (P ? -1.6 : 3)
      const by = top - 1.2
      const rot = P ? -0.16 : 0.2
      const RX = P ? 14.6 : 15.4
      const RY = 6.2 * (0.7 + 0.3 * H.crown)
      // kenar bandı: başa oturan alt halka
      blob(c, () => g.ell(mid, top + 1.4, 12, 2.4), dark, { color: '#5a1622', dx: 0, dy: 0.8 })
      blob(c, () => {
        c.save()
        c.translate(g.x(cx), g.y(by))
        c.rotate(rot)
        c.scale(H.sx, H.sy)
        c.moveTo(-RX, 1)
        c.bezierCurveTo(-RX - 0.6, -RY * 1.3, RX + 0.6, -RY * 1.5, RX, 0.6)
        c.bezierCurveTo(RX - 1, RY * 0.7, -RX + 1, RY * 0.8, -RX, 1)
        c.restore()
      }, col, { color: dark, dx: -2.6, dy: -1.2 })
      g.fine(cx - RX + 2.6, by - 1.4, cx - RX * 0.5, by - RY * 0.9, cx + 1, by - RY * 1.05, 1.8, 'rgba(255,220,220,0.42)')
      g.fine(cx - RX + 1.6, by + 2.2, cx, by + 3.6, cx + RX - 1.6, by + 1.6 + rot * 8, 0.7, dark)
      // sap
      g.st([cx + (P ? 1 : -1), by - RY * 1.02, cx + (P ? 1.6 : -0.6), by - RY * 1.02 - 2.6], 1.4, dark)
      return true
    }
    case 'kaptan': {
      // kaptan şapkası: geniş beyaz tepe, lacivert bant, siyah parlak siper, altın çapa arması ve altın kordon
      const P = H.f > 4
      const by = top + 1.2
      const hh = 0.6 + 0.4 * H.crown
      const band = () => {
        g.m(mid - 12, by)
        g.l(mid - 12.4, by - 4.6 * hh)
        g.q(mid, by - 5.6 * hh, mid + 12.4, by - 4.6 * hh)
        g.l(mid + 12, by)
        g.q(mid, by + 1.8, mid - 12, by)
      }
      // tepe: bandın üstünde öne doğru taşan beyaz disk
      const crown = P
        ? () => {
            g.m(mid - 13.6, by - 4.4 * hh)
            g.bz(mid - 16.4, by - 11 * hh, mid + 8, by - 13.4 * hh, mid + 18.4, by - 8.6 * hh)
            g.q(mid + 19, by - 5.2 * hh, mid + 12, by - 4.6 * hh)
            g.q(mid, by - 6 * hh, mid - 13.6, by - 4.4 * hh)
          }
        : () => {
            g.m(mid - 15.4, by - 6.4 * hh)
            g.bz(mid - 17.6, by - 13.4 * hh, mid + 17.6, by - 13.4 * hh, mid + 15.4, by - 6.4 * hh)
            g.q(mid, by - 3.4 * hh, mid - 15.4, by - 6.4 * hh)
          }
      blob(c, band, '#2a3866', { color: '#18224a', dx: -2, dy: -0.6 })
      blob(c, crown, '#f8f6f0', { color: '#c8c8d4', dx: -2.6, dy: -1.2 })
      g.fine(mid - 11, by - 8 * hh, mid - 4, by - 11.4 * hh, mid + 6, by - 11 * hh, 1.4, 'rgba(255,255,255,0.9)')
      // altın kordon
      g.st([mid - 11, by - 1.4, mid, by - 0.4, mid + 11, by - 1.4], 0.9, '#e6b640', false)
      // siper
      if (P) {
        blob(c, () => {
          g.m(mid + 7, by - 0.6)
          g.q(mid + 16, by - 1.6, mid + 20.6, by + 1.6)
          g.q(mid + 15, by + 3.6, mid + 7, by + 1.8)
        }, '#1e1c26', { color: '#0e0c14', dx: 0, dy: 1 })
        g.fine(mid + 9, by + 0.2, mid + 14, by - 0.6, mid + 18.4, by + 0.8, 0.7, 'rgba(255,255,255,0.45)')
      } else if (!H.rear) {
        blob(c, () => {
          g.m(-11, by + 0.4)
          g.q(0, by - 1.4, 11, by + 0.4)
          g.q(0, by + 5.6, -11, by + 0.4)
        }, '#1e1c26', { color: '#0e0c14', dx: 0, dy: 1.2 })
        g.fine(-7, by + 1.6, 0, by + 2.8, 7, by + 1.6, 0.7, 'rgba(255,255,255,0.4)')
      }
      if (H.rear) return true
      // çapa arması
      const ax = mid + (P ? 8.4 : 0)
      const ay = by - 5.2 * hh
      blob(c, () => g.ell(ax, ay, 2.6, 2.6), '#f2c850', { color: '#b88a24', dx: -0.6, dy: -0.5 })
      g.st([ax, ay - 1.5, ax, ay + 1.4], 0.6, '#7a5214', false)
      g.st([ax - 1.4, ay + 0.6, ax, ay + 1.6, ax + 1.4, ay + 0.6], 0.6, '#7a5214', false)
      g.st([ax - 0.9, ay - 0.8, ax + 0.9, ay - 0.8], 0.5, '#7a5214', false)
      return true
    }
    case 'kelebek': {
      // kulağın üstünde saça takılı kelebek: iki çift kanat, gövde ve ince tüyler; koşarken kanat çırpar
      const flap = 1 + Math.sin(an.t * (an.moving ? 15 : 3.2)) * (an.moving ? 0.18 : 0.07)
      const ax = H.f > 4 ? -5.5 : -8.5
      const ay = top + 4.4
      const ang = H.f > 4 ? -0.5 : -0.35
      const rot = (a: number, b: number): [number, number] => [ax + Math.cos(ang) * a - Math.sin(ang) * b, ay + Math.sin(ang) * a + Math.cos(ang) * b]
      for (const side of [-1, 1]) {
        // alt kanat (küçük), üst kanat (büyük)
        const lo = rot(side * 2.8 * flap, 2.4)
        const up = rot(side * 3.4 * flap, -2.4)
        blob(c, () => g.ell(lo[0], lo[1], 2.6 * flap, 2.3, side * 0.5), '#f08ac0', { color: '#c4559a', dx: -0.8, dy: -0.6 })
        blob(c, () => g.ell(up[0], up[1], 3.6 * flap, 3.0, side * -0.5), '#ff9ccf', { color: '#d85fa8', dx: -1, dy: -0.8 })
        g.dot(up[0] + side * 0.6, up[1] - 0.4, 0.8, '#fff6fa')
      }
      const b0 = rot(0, -4.4)
      const b1 = rot(0, 4)
      g.st([b0[0], b0[1], b1[0], b1[1]], 1.3, '#4a2a52')
      const t0 = rot(-0.6, -4.2)
      const t1 = rot(0.6, -4.2)
      g.fine(t0[0], t0[1], t0[0] - 1.2, t0[1] - 2.4, t0[0] - 2.2, t0[1] - 2.8, 0.6, INK)
      g.fine(t1[0], t1[1], t1[0] + 1.2, t1[1] - 2.4, t1[0] + 2.2, t1[1] - 2.8, 0.6, INK)
      return true
    }
    case 'fiyonk': {
      // tepede, perçemin üstünde (alnı ve kaşı örtmez) puantiyeli fiyonk: iki kulak, düğüm, iki kurdele ucu (savrulur)
      const bx = mid + (H.f > 4 ? 1 : 0)
      const by = top - 6
      const lift = -an.lift * 0.8
      const loop = (s: number) => {
        g.m(bx, by)
        g.bz(bx + s * 3, by - 7.4 + lift, bx + s * 11.6, by - 6.6 + lift, bx + s * 11, by + 0.4)
        g.bz(bx + s * 10.4, by + 6, bx + s * 3.6, by + 3.6, bx, by)
      }
      const tail = (s: number) => {
        g.m(bx, by)
        g.q(bx + s * 3.4 + sway * 0.3, by + 3.6, bx + s * (7 + an.hair), by + 7 - an.hair * 2)
        g.l(bx + s * (4.2 + an.hair), by + 8.2 - an.hair * 2)
        g.q(bx + s * 1.2, by + 5, bx, by)
      }
      blob(c, () => tail(-1), '#d83a5a', { color: '#a82444', dx: -1, dy: -0.6 })
      blob(c, () => tail(1), '#d83a5a', { color: '#a82444', dx: -1, dy: -0.6 })
      blob(c, () => loop(-1), '#ec4a68', { color: '#b82a4c', dx: -1.8, dy: -0.8 })
      blob(c, () => loop(1), '#ec4a68', { color: '#b82a4c', dx: -1.8, dy: -0.8 })
      // kulakların içinde düğüme doğru toplanan kumaş kıvrımları (gölge tonu) ve sırtlarında ışık
      for (const sd of [-1, 1]) {
        g.fine(bx + sd * 2.2, by - 0.6, bx + sd * 5.6, by - 2.2, bx + sd * 9.2, by - 3.4, 0.7, '#a82444')
        g.fine(bx + sd * 2.2, by + 0.8, bx + sd * 5.4, by + 1.6, bx + sd * 8.6, by + 1.4, 0.6, '#a82444')
        g.fine(bx + sd * 4, by - 4.6 + lift * 0.6, bx + sd * 7.4, by - 5.6 + lift * 0.8, bx + sd * 9.8, by - 4.2 + lift * 0.8, 0.8, 'rgba(255,214,222,0.7)')
      }
      for (const [dx, dy] of [[-7, -2.6], [-4.4, 0.4], [7, -3], [5, 1]]) g.dot(bx + dx, by + dy, 0.95, '#fff4f2')
      blob(c, () => g.ell(bx, by, 2.2, 2.4), '#d83a5a', { color: '#a82444', dx: -0.8, dy: -0.6 })
      g.fine(bx - 1.1, by - 1.4, bx - 0.4, by - 1.8, bx + 0.4, by - 1.6, 0.6, GLOSS)
      return true
    }
    case 'tac': {
      // altın taç: alnın üstünde kıvrık bant, üç sivri uç, ortada pembe taş, yanlarda mavi taş
      const cx = mid
      const base = top + 1.6
      const tip = (a: number, h: number) => base - h + Math.abs(a - cx) * 0.06
      const w = H.f > 4 ? 10.6 : 10.8
      blob(
        c,
        () => {
          g.m(cx - w, base + 2.6)
          g.l(cx - w, tip(cx - w, 5))
          g.l(cx - w * 0.62, base - 1.2)
          g.l(cx - w * 0.34, tip(cx - w * 0.34, 8.4))
          g.l(cx, base - 2.4)
          g.l(cx + w * 0.34, tip(cx + w * 0.34, 8.4))
          g.l(cx + w * 0.62, base - 1.2)
          g.l(cx + w, tip(cx + w, 5))
          g.l(cx + w, base + 2.6)
          g.q(cx, base + 4.6, cx - w, base + 2.6)
        },
        '#f4c64e',
        { color: '#c48a28', dx: -2, dy: -1 },
      )
      g.fine(cx - w + 1, base + 1.2, cx, base + 3.2, cx + w - 1, base + 1.2, 0.8, '#c48a28')
      g.fine(cx - w + 0.6, base + 0.2, cx - w + 0.8, tip(cx - w, 5) + 2, cx - w * 0.64, base - 1.8, 0.9, 'rgba(255,248,200,0.8)')
      for (const s of [-1, 1]) g.dot(cx + s * w * 0.34, tip(cx + s * w * 0.34, 8.4) - 0.4, 0.8, '#fff4c2')
      if (H.rear) return true
      blob(c, () => g.ell(cx, base + 0.2, 1.7, 1.9), '#ff6f9a', { color: '#c63c6a', dx: -0.6, dy: -0.5 })
      g.dot(cx - 0.5, base - 0.4, 0.45, GLOSS)
      for (const s of [-1, 1]) blob(c, () => g.ell(cx + s * w * 0.62, base + 1, 1.1, 1.2), '#5ab8ff', { color: '#2a7acb', dx: -0.4, dy: -0.4 })
      return true
    }
    case 'bandana': {
      // kırmızı bandana: kafatasını sarar, alnı kesen kenar, enseden düğüm ve iki ucu savrulur; beyaz benekli
      const wave = sway * 0.5 + an.hair * 2.5
      if (H.f < 4) {
        // önden ve arkadan: örtü iki yana eşit oturur; düğüm ensededir, önden yalnız iki ucu yanlardan görünür
        const cloth = '#d63a3a'
        const dark = '#9c2430'
        const end = (x: number, y: number, dx: number, dy: number, dir: number) =>
          blob(c, () => {
            g.m(x - dir * 0.8, y - 1.4)
            g.q(x + dx * 0.5 + dir * 1.4, y + dy * 0.4 - 1, x + dx + dir * 1.6, y + dy - 1 - an.lift * 2)
            g.l(x + dx - dir * 1.8, y + dy + 1.2 - an.lift * 2)
            g.q(x + dx * 0.4 - dir, y + dy * 0.7, x - dir * 0.8, y + 1.6)
          }, '#e04646', { color: dark, dx: -1, dy: -0.6 })
        if (!H.rear) for (const d of [-1, 1]) end(d * 11.4, top + 5, d * (2.6 + wave * 0.4), 4.6, d)
        const cap = () => {
          g.m(-12.6, top + 6)
          g.bz(-14.6, top - 9.6, 14.6, top - 9.6, 12.6, top + 6)
          g.q(0, top + 1, -12.6, top + 6)
        }
        blob(c, cap, cloth, { color: dark, dx: -3, dy: -1.4 })
        within(c, cap, () => {
          g.fine(-12.4, top + 4.2, 0, top - 0.8, 12.4, top + 4.2, 0.9, dark)
          g.fine(-10.6, top + 1, -9.6, top - 4, -4.4, top - 5.4, 1.5, 'rgba(255,190,170,0.6)')
          g.fine(12, top + 3.4, 8.4, top - 0.6, 4, top - 1.4, 0.6, dark)
        })
        for (const [a, b] of [[-8, top + 0.6], [-3.4, top - 3], [2.6, top - 1.2], [7.4, top - 2.6], [9.6, top + 1.6], [-0.8, top - 5.4]]) g.dot(a, b, 0.7, '#fff2e0')
        if (H.rear) {
          end(-0.6, top + 4, -2.6 - wave * 0.5, 9, -1)
          end(0.6, top + 4, 2.4 - wave * 0.4, 8, 1)
          blob(c, () => g.ell(0, top + 3.6, 2, 1.7), '#e04646', { color: dark, dx: -0.6, dy: -0.4 })
        }
        return true
      }
      const left = -11.5
      const right = 16.4
      const tailX = left - 1
      // düğüm uçları (arkada)
      blob(
        c,
        () => {
          g.m(tailX + 1, top + 5)
          g.q(tailX - 3 - wave, top + 8, tailX - 7 - wave * 1.4, top + 12 - an.lift * 2)
          g.l(tailX - 3.4 - wave * 1.4, top + 13.4 - an.lift * 2)
          g.q(tailX - 1, top + 9, tailX + 1, top + 5)
        },
        '#d63a3a',
        { color: '#9c2430', dx: -1, dy: -0.6 },
      )
      blob(
        c,
        () => {
          g.m(tailX + 1, top + 5)
          g.q(tailX - 2 - wave * 0.6, top + 5, tailX - 8 - wave, top + 5.4 - an.lift * 2)
          g.l(tailX - 7 - wave, top + 8 - an.lift * 2)
          g.q(tailX - 1, top + 7.6, tailX + 1, top + 5)
        },
        '#e04646',
        { color: '#9c2430', dx: -1, dy: -0.6 },
      )
      const wrap = () => {
        g.m(left, top + 6.4)
        g.bz(left - 0.6, top - 8, right - 8, top - 10.4, right, top + 1.2)
        g.q(right - 2, top + 3.2, right - 5, top + 3)
        g.q((left + right) / 2, top + 6.4, left, top + 6.4)
      }
      blob(c, wrap, '#d63a3a', { color: '#9c2430', dx: -3, dy: -1.4 })
      // alın bandı kenarı, kumaş kıvrımı, benekler, düğüm
      g.fine(left + 0.4, top + 4.8, (left + right) / 2, top + 4.6, right - 3, top + 1.6, 0.9, '#9c2430')
      within(c, wrap, () => {
        g.fine(left + 2.4, top + 1.6, left + 3.6, top - 2.6, left + 8, top - 4.6, 1.5, 'rgba(255,190,170,0.6)')
        // düğüme toplanan kıvrımlar
        g.fine(left + 0.6, top + 4.6, left + 5, top + 2.4, left + 10.4, top + 2.6, 0.6, '#9c2430')
        g.fine(left + 0.6, top + 4.2, left + 4, top - 0.6, left + 9.4, top - 1.6, 0.5, 'rgba(120,24,38,0.7)')
      })
      for (const [a, b] of [[left + 5, top + 0.4], [left + 9.4, top - 3], [(left + right) / 2 + 2, top - 1.4], [right - 5.4, top + 0.2], [left + 3.4, top + 3.4]]) g.dot(a, b, 0.7, '#fff2e0')
      blob(c, () => g.ell(tailX + 1, top + 5, 1.6, 1.8), '#e04646', { color: '#9c2430', dx: -0.6, dy: -0.4 })
      return true
    }
    case 'kovboy': {
      // kovboy şapkası: geniş, uçları yukarı kıvrık kenar; ortası çukur tepe; deri kordon ve tokası
      const col = '#b27a3e'
      const dark = '#7c4e24'
      const lite = '#d9a566'
      const cx = H.f > 4 ? 1.2 : 0
      const by = top + 1.4
      blob(
        c,
        () => {
          g.m(cx - 22, by - 2.6)
          g.bz(cx - 15, by + 4.4, cx + 12, by + 5.4, cx + 23, by - 3)
          g.bz(cx + 17, by - 0.4, cx + 8, by - 3.6, cx, by - 3.6)
          g.bz(cx - 8, by - 3.6, cx - 15, by - 0.6, cx - 22, by - 2.6)
        },
        col,
        { color: dark, dx: 0, dy: 1.8 },
      )
      blob(
        c,
        () => {
          g.m(cx - 10.6, by - 2.4)
          g.bz(cx - 11.6, by - 11, cx - 9, by - 17, cx - 5, by - 17.6)
          g.q(cx - 2, by - 14.2, cx + 1, by - 15.8)
          g.q(cx + 4, by - 17.6, cx + 6.4, by - 16.6)
          g.bz(cx + 10.2, by - 14, cx + 11.6, by - 8, cx + 11.4, by - 2.2)
          g.q(cx, by + 0.4, cx - 10.6, by - 2.4)
        },
        col,
        { color: dark, dx: -3, dy: -1 },
      )
      // kordon ve toka, çukur çizgisi, ışık
      blob(
        c,
        () => {
          g.m(cx - 10.8, by - 2.2)
          g.q(cx, by + 0.5, cx + 11.4, by - 2)
          g.l(cx + 11.2, by - 5.4)
          g.q(cx, by - 3.2, cx - 11, by - 5.6)
        },
        '#5a3a22',
        { color: '#3a2414', dx: 0, dy: 0.8 },
      )
      if (!H.rear) blob(c, () => g.ell(cx + 1.5, by - 3.2, 1.9, 1.7), '#f0c050', { color: '#b8862a', dx: -0.6, dy: -0.5 })
      g.fine(cx - 4.6, by - 17, cx - 2, by - 13.2, cx + 1, by - 15.6, 0.8, dark)
      g.fine(cx - 9, by - 5.6, cx - 9.4, by - 11, cx - 7, by - 15.2, 1.4, lite)
      g.fine(cx - 19, by - 1.6, cx - 12, by + 1.6, cx - 4, by + 2.2, 1, lite)
      return true
    }
    case 'asci': {
      // aşçı başlığı: sıkı bant, üstünde üç kabarık beyaz tepe, kıvrımlar
      const cx = 0
      const by = top + 1.8
      const u = (n: number) => by - n * H.crown
      const band = () => {
        g.m(cx - 11.6, by + 1.4)
        g.q(cx, by - 1.8, cx + 12.4, by - 0.2)
        g.l(cx + 12, by - 5.6)
        g.q(cx, by - 8, cx - 11.8, by - 5.4)
      }
      blob(
        c,
        () => {
          g.m(cx - 11, by - 5.6)
          g.bz(cx - 22, u(8), cx - 18, u(22), cx - 7, u(21))
          g.bz(cx - 6, u(30), cx + 8, u(30), cx + 9, u(21.4))
          g.bz(cx + 20, u(22), cx + 22, u(8), cx + 12, by - 5.2)
          g.q(cx, by - 8, cx - 11, by - 5.6)
        },
        '#fbf7ee',
        { color: '#d6cfbe', dx: -3, dy: -1.4 },
      )
      g.fine(cx - 7, u(21), cx - 8.6, u(13), cx - 7.4, by - 7.6, 0.9, '#d6cfbe')
      g.fine(cx + 9, u(21.4), cx + 9.4, u(14), cx + 8, by - 7.4, 0.9, '#d6cfbe')
      g.fine(cx - 14, u(11), cx - 13, u(17), cx - 9.4, u(19.6), 1.6, '#fff')
      blob(c, band, '#f2ece0', { color: '#cfc8ba', dx: 0, dy: 1.4 })
      return true
    }
    case 'kedikulak':
    case 'tavsan': {
      // kulaklı saç bandı: bant başın tepesinden geçer; kedi kulakları sivri ve içi pembe, tavşan kulakları uzun ve sarkık (koşarken savrulur)
      const P = H.f > 4
      const rabbit = id === 'tavsan'
      const col = rabbit ? '#f6eef0' : '#3a3446'
      const colS = rabbit ? '#d8c8d0' : '#22202c'
      const inner = '#ff9fbd'
      const crown = H.crown
      const by = top - (P ? 6 : 3.4)
      const xs = P ? [-9, 1.5] : [-8.2, 8.2]
      const sw2 = sway * 0.8 - an.hair * 2.4
      g.st(P ? [-13.4, top + 5, -11, top - 2.6, -4, top - 8.2, 5.4, top - 7.8, 11.2, top - 2.4] : [-13.4, top + 3.6, -11, top - 3.4, 0, top - 6.4, 11, top - 3.4, 13.4, top + 3.6], 2.2, rabbit ? '#ff8fb4' : '#e0566a')
      xs.forEach((x, i) => {
        const far = P && i === 1
        const k = far ? 0.88 : 1
        if (rabbit) {
          // uzun kulak: tabandan yukarı doğru, ucu geriye sarkık
          const h = 14.5 * crown * k
          const lean = (P ? -0.14 : i ? 0.2 : -0.2) + sw2 * 0.05
          const tipX = x + Math.sin(lean) * h - (P ? 3.2 : 0) + sw2 * 0.9
          const tipY = by - Math.cos(lean) * h
          blob(c, () => {
            g.m(x - 3.2 * k, by + 1)
            g.bz(x - 5 * k, by - h * 0.5, tipX - 3 * k, tipY + 3, tipX, tipY)
            g.bz(tipX + 3.6 * k, tipY + 3, x + 5 * k, by - h * 0.4, x + 3.2 * k, by + 1)
          }, col, { color: colS, dx: -1.2, dy: -0.4 })
          g.fine(x - 0.4, by - 2, (x + tipX) / 2 - 0.4, by - h * 0.5, tipX - 0.4, tipY + 3.4, 1.7, inner)
        } else {
          const h = 8.2 * crown * k
          blob(c, () => {
            g.m(x - 4.4 * k, by + 1)
            g.l(x - 3.6 * k + sway * 0.2, by - h)
            g.l(x + 4 * k, by - 1)
          }, col, { color: colS, dx: -1.4, dy: -0.6 })
          blob(c, () => {
            g.m(x - 2.6 * k, by)
            g.l(x - 2.2 * k + sway * 0.15, by - h * 0.62)
            g.l(x + 2.4 * k, by - 0.6)
          }, inner)
        }
      })
      return true
    }
    case 'melon': {
      // melon şapka: yuvarlak tepe, dar kenar, koyu kırmızı bant
      const cx = mid
      const by = top + 1.6
      const R = 11.4
      const H2 = 16 * (0.6 + 0.4 * H.crown)
      blob(c, () => {
        g.m(cx - R, by)
        g.bz(cx - R - 1.4, by - H2 * 0.9, cx + R + 1.4, by - H2 * 0.9, cx + R, by)
      }, '#58546a', { color: '#34303f', dx: -3, dy: -1.6 })
      shine(c, g, cx, by, R, H2, 0.9, 1.7, 'rgba(255,255,255,0.28)')
      blob(c, () => {
        g.m(cx - R - 0.4, by - 0.4)
        g.q(cx, by - 4.2, cx + R + 0.4, by - 0.4)
        g.l(cx + R + 0.2, by - 3)
        g.q(cx, by - 6.6, cx - R - 0.2, by - 3)
      }, '#a8324a', { color: '#781f34', dx: 0, dy: 1 })
      blob(c, () => g.ell(cx + (H.f > 4 ? 1.4 : 0), by + 0.6, R + 3.8, 2.7), '#2c2a34', { color: '#18161e', dx: -2, dy: 1 })
      return true
    }
    case 'kask': {
      // mühendis kaskı: sarı kubbe, ortada sırt çıkıntısı, öne uzanan siper ve alında küçük fener
      const cx = mid
      const by = top + 1.4
      const R = 11.8
      const H2 = 12.4 * H.crown
      blob(c, () => {
        g.m(cx - R, by)
        g.bz(cx - R - 0.8, by - H2 * 1.1, cx + R + 0.8, by - H2 * 1.1, cx + R, by)
        g.q(cx, by + 2.4, cx - R, by)
      }, '#f4c01e', { color: '#c8920e', dx: -3, dy: -1.4 })
      blob(c, () => {
        g.m(cx - 2.4, by - H2 * 0.82)
        g.l(cx + 2.4, by - H2 * 0.82)
        g.l(cx + 2.2, by + 0.6)
        g.l(cx - 2.2, by + 0.6)
      }, '#ffd84a', { color: '#d9a418', dx: -1, dy: 0 })
      shine(c, g, cx, by, R, H2, 1.1, 1.6, 'rgba(255,255,255,0.45)')
      // siper: profilde öne, portrede alna doğru
      blob(c, () => g.ell(cx + (H.f > 4 ? 4.2 : 0), by + 1.4, R + 2.4, 2.3), '#e0aa14', { color: '#b88408', dx: -1.6, dy: 1 })
      if (!H.rear) blob(c, () => g.ell(cx + (H.f > 4 ? 8 : 0), by - 4.6, 2.2, 1.8), '#f6f2e6', { color: '#cfc8b0', dx: -0.6, dy: 0.4 })
      return true
    }
    case 'yuzucu': {
      // yüzücü bonesi: başı kulak hizasına dek saran parlak lastik kubbe; turkuaz, iki beyaz şerit, tepede ılık ışık
      const cx = mid
      const by = top + 5
      const R = 13.4
      const H2 = 15 * (0.6 + 0.4 * H.crown)
      const dome = () => {
        g.m(cx - R, by)
        g.bz(cx - R - 0.8, by - H2 * 1.22, cx + R + 0.8, by - H2 * 1.22, cx + R, by)
        g.q(cx, by + 2.6, cx - R, by)
      }
      blob(c, dome, '#2fb3c0', { color: '#1c7c88', dx: -3, dy: -1.6 })
      c.save()
      c.beginPath()
      dome()
      c.closePath()
      c.clip()
      for (const o of [-4.4, 4.4]) g.st([cx + o - 2.4, by + 1, cx + o * 0.7, by - H2 * 0.6, cx + o * 0.2, by - H2 * 1.1], 1.3, '#f4fbfb', false)
      c.restore()
      shine(c, g, cx, by, R, H2, 1.22, 2, 'rgba(255,255,255,0.55)')
      return true
    }
    case 'kova': {
      // balıkçı şapkası: yumuşak alçak tepe, dört yana aşağı eğilen geniş kenar; kenarda dikiş halkaları
      const P = H.f > 4
      const cx = mid
      const by = top + 2.2
      const R = 11.8
      const H2 = 11 * (0.6 + 0.4 * H.crown)
      const col = '#c8b48a'
      const dark = '#8e7a54'
      blob(c, () => {
        g.m(cx - R, by)
        g.bz(cx - R + 0.4, by - H2 * 1.25, cx + R - 0.4, by - H2 * 1.25, cx + R, by)
        g.q(cx, by + 1.6, cx - R, by)
      }, col, { color: dark, dx: -3, dy: -1.2 })
      shine(c, g, cx, by, R, H2, 1.25, 1.6, 'rgba(255,255,255,0.35)')
      const f = P ? 1.6 : 0
      const brim = () => {
        g.m(cx - R - 4.2 + f * 0.4, by + 4)
        g.q(cx + f, by - 1.6, cx + R + 4.2 + f, by + 4)
        g.l(cx + R + 0.6, by - 0.6)
        g.q(cx, by - 3.4, cx - R - 0.6, by - 0.6)
      }
      blob(c, brim, '#b8a276', { color: dark, dx: 0, dy: 1.2 })
      g.fine(cx - R - 2.4 + f * 0.4, by + 2.2, cx + f, by - 1.4, cx + R + 2.4 + f, by + 2.2, 0.55, dark)
      g.fine(cx - R + 0.6, by - 1.4, cx, by - 3, cx + R - 0.6, by - 1.4, 0.55, dark)
      return true
    }
    case 'sarik': {
      // kervancı sarığı: krem keten başa sarılı; çapraz kat izleri, alnın üstünde koyu kırmızı taşlı toka, profilde ensede sarkan uç
      const P = H.f > 4
      const cx = mid
      const by = top + 3
      const R = 13.4
      const H2 = 13.6 * (0.6 + 0.4 * H.crown)
      if (P) {
        blob(c, () => {
          g.m(cx - R + 1.4, by - 1)
          g.q(cx - R - 4, by + 6, cx - R - 2.6, by + 13)
          g.l(cx - R + 1.2, by + 12)
          g.q(cx - R + 0.6, by + 5, cx - R + 4, by + 1)
        }, '#e2d2ac', { color: '#b8a47a', dx: -1, dy: 0 })
      }
      const dome = () => {
        g.m(cx - R, by)
        g.bz(cx - R - 1.6, by - H2 * 1.3, cx + R + 1.6, by - H2 * 1.3, cx + R, by)
        g.q(cx, by + 3, cx - R, by)
      }
      blob(c, dome, '#efe2c4', { color: '#c4ae84', dx: -3.2, dy: -1.6 })
      c.save()
      c.beginPath()
      dome()
      c.closePath()
      c.clip()
      for (let i = 0; i < 4; i++) {
        const y = by - H2 * (0.12 + i * 0.24)
        g.fine(cx - R - 1, y + 3.4, cx, y - 2.6, cx + R + 1, y - 0.4, 0.75, '#b89e70')
      }
      c.restore()
      shine(c, g, cx, by, R, H2, 1.3, 1.8, 'rgba(255,255,255,0.5)')
      if (H.rear) return true
      const jx = cx + (P ? 9.6 : 0)
      const jy = by - H2 * 0.36
      blob(c, () => g.ell(jx, jy, 2, 2.4), '#c8a03a', { color: '#8e6c1e', dx: -0.6, dy: -0.4 })
      blob(c, () => g.ell(jx, jy, 1.1, 1.4), '#c02a3a')
      g.dot(jx - 0.4, jy - 0.6, 0.4, GLOSS)
      return true
    }
    case 'pullu': {
      // pullu alın bandı: alnın üstünden geçen kırmızı nakışlı bant; altında sallanan küçük altın pullar
      const P = H.f > 4
      const band = P ? [-13.6, top + 7, -9, top + 2.6, 0, top + 1.4, 8.4, top + 3.6] : [-13.6, top + 6.6, -8, top + 3, 0, top + 2.4, 8, top + 3, 13.6, top + 6.6]
      g.st(band, 2.6, '#c8304a')
      g.st(band, 0.7, '#f2c24e', false)
      const n = band.length / 2 - 1
      const at = (u: number): [number, number] => {
        const f = Math.min(n - 1e-6, u * n)
        const i = Math.floor(f)
        const k = f - i
        return [band[i * 2] + (band[i * 2 + 2] - band[i * 2]) * k, band[i * 2 + 1] + (band[i * 2 + 3] - band[i * 2 + 1]) * k]
      }
      const cnt = P ? 5 : 7
      for (let j = 0; j < cnt; j++) {
        const [x, y] = at(0.08 + (j / (cnt - 1)) * 0.84)
        const swing = sway * 0.25 * (j % 2 ? 1 : -1)
        g.fine(x, y + 0.8, x + swing * 0.4, y + 1.8, x + swing, y + 2.6, 0.4, '#a8802a')
        blob(c, () => g.ell(x + swing, y + 3.6, 1.25, 1.25), '#f2c24e', { color: '#b88a24', dx: -0.4, dy: -0.4 })
        g.dot(x + swing - 0.4, y + 3.2, 0.35, GLOSS)
      }
      return true
    }
    case 'kece': {
      // keçe külah: krem keçeden yuvarlak tepeli yüksek külah, kıvrık kenar; kenarda kırmızı-lacivert nakış noktaları
      const cx = mid
      const by = top + 2
      const R = 12
      const H2 = 17 * (0.6 + 0.4 * H.crown)
      const dome = () => {
        g.m(cx - R, by)
        g.bz(cx - R + 1, by - H2 * 0.9, cx - 3.4, by - H2 * 1.08, cx + 0.6, by - H2 * 1.06)
        g.bz(cx + 4.6, by - H2 * 1.04, cx + R - 0.4, by - H2 * 0.88, cx + R, by)
        g.q(cx, by + 2, cx - R, by)
      }
      blob(c, dome, '#e6dcc4', { color: '#b8aa88', dx: -3, dy: -1.4 })
      shine(c, g, cx, by, R, H2, 1.02, 1.6, 'rgba(255,255,255,0.45)')
      g.fine(cx - 1, by - H2 * 1.0, cx + 2, by - H2 * 0.6, cx + 1.4, by - 1, 0.55, '#b8aa88')
      blob(c, () => g.ell(cx + (H.f > 4 ? 1 : 0), by + 0.4, R + 1.4, 2.6), '#d4c8a8', { color: '#a89a78', dx: 0, dy: 1 })
      for (let i = -3; i <= 3; i++) g.dot(cx + i * 3.2, by - 2.6 + Math.abs(i) * 0.15, 0.6, i % 2 ? '#c8304a' : '#2e3c74')
      return true
    }
    case 'takke': {
      // nakışlı takke: başın tepesine oturan alçak kubbe; koyu yeşil keçe, altın zikzak kenar, tepede düğme
      const cx = mid
      const by = top + 1
      const R = 12.4
      const H2 = 11 * (0.6 + 0.4 * H.crown)
      const dome = () => {
        g.m(cx - R, by)
        g.bz(cx - R - 0.4, by - H2 * 1.25, cx + R + 0.4, by - H2 * 1.25, cx + R, by)
        g.q(cx, by + 2.2, cx - R, by)
      }
      blob(c, dome, '#2f6f62', { color: '#1d4a40', dx: -3, dy: -1.4 })
      c.save()
      c.beginPath()
      dome()
      c.closePath()
      c.clip()
      // kenar bandı: altın zikzak ve noktalar; kubbede dört yapraklı nakış
      const zy = by - 2.6
      const pts: number[] = []
      for (let i = 0; i <= 12; i++) pts.push(cx - R + (i * 2 * R) / 12, zy + (i % 2 ? -1.3 : 0.6) + Math.abs(i - 6) * 0.12)
      g.st(pts, 0.9, '#f0c24e', false)
      for (const a of [-7, 0, 7]) {
        const fy = by - H2 * 0.6 - (a ? 0 : 0.8)
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI) / 2 + 0.4
          g.dot(cx + a + Math.cos(ang) * 1.2, fy + Math.sin(ang) * 1.2, 0.75, '#f0c24e')
        }
        g.dot(cx + a, fy, 0.6, '#e04a44')
      }
      c.restore()
      shine(c, g, cx, by, R, H2, 1.25, 1.4, 'rgba(255,255,255,0.3)')
      blob(c, () => g.ell(cx, by - H2 * 0.95, 1.5, 1.1), '#f0c24e', { color: '#b8862a', dx: -0.5, dy: -0.4 })
      return true
    }
    case 'oya': {
      // oyalı saç bandı: başın üstünden geçen krem bant; önünde iğne oyasından küçük çiçekler ve yapraklar
      const P = H.f > 4
      const band = P ? [-13.4, top + 5, -11, top - 2.6, -4, top - 8.2, 5.4, top - 7.8, 11.2, top - 2.4] : [-13.4, top + 3.6, -11, top - 3.4, 0, top - 6.4, 11, top - 3.4, 13.4, top + 3.6]
      g.st(band, 2.4, '#f6eedc')
      g.st(band, 0.7, '#d8c8a8', false)
      // çiçekler bandın üstünde (profilde öne doğru dizilir), yolun yarısı noktalarında
      const at = (u: number): [number, number] => {
        const n = band.length / 2 - 1
        const f = Math.min(n - 1e-6, u * n)
        const i = Math.floor(f)
        const k = f - i
        return [band[i * 2] + (band[i * 2 + 2] - band[i * 2]) * k, band[i * 2 + 1] + (band[i * 2 + 3] - band[i * 2 + 1]) * k]
      }
      const cols = ['#e04a5a', '#f4c64e', '#8a5ac0', '#e04a5a', '#f08a3a']
      const us = P ? [0.3, 0.46, 0.62, 0.78, 0.93] : [0.12, 0.31, 0.5, 0.69, 0.88]
      us.forEach((u, j) => {
        const [fx, fy] = at(u)
        const r = j % 2 ? 1.3 : 1.6
        // iki yaprak: çiçeğin iki yanında
        blob(c, () => g.ell(fx - r * 1.3, fy + r * 0.5, r * 0.9, r * 0.45, 0.5), '#4f9a4a')
        blob(c, () => {
          for (let i = 0; i < 5; i++) {
            const a = (i * Math.PI * 2) / 5 - Math.PI / 2
            g.m(fx + Math.cos(a) * r * 1.5, fy + Math.sin(a) * r)
            g.ell(fx + Math.cos(a) * r * 0.8, fy + Math.sin(a) * r * 0.8, r * 0.7, r * 0.7)
          }
        }, cols[j])
        g.dot(fx, fy, r * 0.42, '#fff4c2')
      })
      return true
    }
    case 'kasket': {
      // tüvit kasket: yumuşak, öne yatık tepe; kısa siper; tepede düğme; balıksırtı doku
      const col = '#7a6e60'
      const dark = '#4e463c'
      const lite = '#a2968a'
      const P = H.f > 4
      const by = top + 1.4
      const hh = 0.6 + 0.4 * H.crown
      const crown = P
        ? () => {
            g.m(-13.4, by + 2.4)
            g.bz(-15.4, by - 8 * hh, -4, by - 12 * hh, 6.4, by - 10 * hh)
            g.bz(13.6, by - 8.6 * hh, 18.4, by - 4.4 * hh, 17.6, by - 0.6)
            g.q(4, by + 1.4, -13.4, by + 2.4)
          }
        : () => {
            g.m(-14.6, by + 1.6)
            g.bz(-18, by - 9 * hh, -7, by - 13.4 * hh, 2, by - 12.6 * hh)
            g.bz(12, by - 12 * hh, 18.4, by - 7.4 * hh, 14.8, by + 1.4)
            g.q(0, by - 1.4, -14.6, by + 1.6)
          }
      if (!P && !H.rear) blob(c, () => g.ell(0, by + 1.6, 13.6, 3.2), dark, { color: '#2e2a24', dx: 0, dy: 1 })
      blob(c, crown, col, { color: dark, dx: -3, dy: -1.4 })
      c.save()
      c.beginPath()
      crown()
      c.closePath()
      c.clip()
      // balıksırtı: kısa eğik çizgi çiftleri
      c.beginPath()
      for (let x = -16; x < 18; x += 3.2)
        for (let y = by - 14; y < by + 2; y += 2.6) {
          const d = Math.round((x + 16) / 3.2) % 2 ? 1 : -1
          c.moveTo(g.x(x), g.y(y))
          c.lineTo(g.x(x + 1.4), g.y(y + d * 1.1))
        }
      c.strokeStyle = 'rgba(40,32,26,0.28)'
      c.lineWidth = 0.6 * g.k
      c.stroke()
      c.restore()
      g.fine(P ? -11 : -12, by - 3, P ? -9.6 : -11, by - 8 * hh, P ? -3 : -4, by - 10.6 * hh, 1.6, lite)
      if (P) {
        blob(c, () => {
          g.m(10.4, by - 0.6)
          g.q(18.4, by - 2, 22, by + 1.4)
          g.q(17.4, by + 3.4, 9.6, by + 2)
        }, dark, { color: '#2e2a24', dx: 0, dy: 1 })
        g.fine(-11.6, by + 0.6, -2, by - 1.4, 12.6, by - 1.2, 0.8, dark)
      } else if (!H.rear) {
        blob(c, () => {
          g.m(-11.6, by + 0.8)
          g.q(0, by - 1.6, 11.6, by + 0.8)
          g.q(0, by + 6.4, -11.6, by + 0.8)
        }, dark, { color: '#2e2a24', dx: 0, dy: 1.2 })
      }
      blob(c, () => g.ell(P ? 3 : 1, by - (P ? 10.4 : 12.6) * hh, 1.4, 1), dark)
      return true
    }
  }
  return false
}

/** yüze takılan, karaktere özgü parça */
export function drawFaceItem(c: CanvasRenderingContext2D, id: AccessoryId, H: HeadFrame, an: Anim): boolean {
  if (NEW_FACE.has(id)) return faceNew(c, id, H, an)
  const g = kit(c, H)
  // bize döndükçe gözlüğün iki sapı da kulağa kısalır; uzak yandaki sap bu payla belirir
  const wing = Math.max(0, Math.min(1, (4 - H.f) / 3))
  const near = H.f - H.e
  const far = H.f + H.e
  const farR = (r: number) => r * H.fw
  const farCheek = cheekSeen(H)
  switch (id) {
    case 'cicekboya': {
      // çiçek yanak boyası: iki yanakta beş yapraklı küçük çiçek, ortası sarı; yanında minik nokta
      const P = H.fw < 1
      const flower = (a: number, b: number, r: number) => {
        blob(c, () => {
          for (let i = 0; i < 5; i++) {
            const ang = (i * TAU) / 5 - Math.PI / 2
            g.m(a + Math.cos(ang) * r * 1.6, b + Math.sin(ang) * r * 0.9)
            g.ell(a + Math.cos(ang) * r * 0.85, b + Math.sin(ang) * r * 0.85, r * 0.7, r * 0.7)
          }
        }, '#9a6ad8', { color: '#7048b0', dx: -0.4, dy: -0.3 })
        g.dot(a, b, r * 0.45, '#ffd84a')
      }
      flower(P ? near - 2.4 : near - 3, 6.6, P ? 1.5 : 1.8)
      if (farCheek) flower(P ? far + 0.6 : far + 3, 6.4, (P ? 1.05 : 1.7) * farCheek)
      g.dot(P ? near + 0.8 : near + 1, 8.6, 0.45, '#f2a8d0')
      return true
    }
    case 'pece': {
      // kervan peçesi: burnu, ağzı ve çeneyi örten lacivert örtü; kenarında hardal şerit, yanakta düğüm izi
      const P = H.f > 4
      const cloth = P
        ? () => {
            g.m(H.f - 16, 2.2)
            g.q(H.f - 2, 0.6, H.mx + 5.8, 3)
            g.q(H.mx + 6, H.mouth + 3, H.mx + 2.6, H.chin + 4.4)
            g.q(H.f - 3, H.chin + 2.4, H.f - 15, H.chin + 1)
          }
        : () => {
            g.m(-13.4, 2.4)
            g.q(0, 0.4, 13.4, 2.4)
            g.q(14, 9, 9, H.chin + 1.6)
            g.q(3, H.chin + 5, 0, H.chin + 8.4)
            g.q(-3, H.chin + 5, -9, H.chin + 1.6)
            g.q(-14, 9, -13.4, 2.4)
          }
      blob(c, cloth, '#34507e', { color: '#1f3456', dx: -2, dy: -0.6 })
      c.save()
      c.beginPath()
      cloth()
      c.closePath()
      c.clip()
      if (P) g.st([H.f - 16, 3.6, H.f - 2, 2, H.mx + 6, 4.4], 1.1, '#e0aa3e', false)
      else g.st([-13.4, 3.8, 0, 1.8, 13.4, 3.8], 1.1, '#e0aa3e', false)
      // seyrek hardal benekler ve kumaşın kıvrımı (bandana gibi)
      const dots: [number, number][] = P ? [[H.f - 7, 7], [H.f - 1, 9.6], [H.f + 3, 6.4], [H.f - 4, 12]] : [[-8, 7], [-2.6, 9.4], [3, 7], [8, 8.6], [0, 13.4], [-5, 12.4], [5, 12.4]]
      for (const [a0, b0] of dots) g.dot(a0, b0, 0.6, '#e0aa3e')
      if (P) g.fine(H.f - 6, 4, H.f - 2, 8, H.f - 6, 12, 0.6, '#1f3456')
      else g.fine(-9, 5, 0, 10, 9, 5, 0.6, '#1f3456')
      c.restore()
      g.fine(P ? H.f - 9 : -10, 4.4, P ? H.f - 6 : -8.6, 7, P ? H.f - 7 : -9.6, 10, 1.2, 'rgba(255,255,255,0.22)')
      return true
    }
    case 'dalis': {
      // dalış maskesi: iki gözü ve burnu saran tek cam, sarı lastik çerçeve, başın yanından geçen kayış; yanda şnorkel borusu
      const P = H.fw < 1
      const x0 = near - 6
      const x1 = far + (P ? 3.6 : 6)
      const lens = () => {
        g.m(x0, -4.4)
        g.q((x0 + x1) / 2, -6.2, x1, -4.4)
        g.q(x1 + 1, 1.6, x1 - 1.2, 4.4)
        g.q((x0 + x1) / 2 + 1, 2.4, (x0 + x1) / 2, 5.6)
        g.q((x0 + x1) / 2 - 1, 2.4, x0 + 1.2, 4.4)
        g.q(x0 - 1, 1.6, x0, -4.4)
      }
      // şnorkel: ağızdan yanağın yanından yukarı, ucu turuncu
      const sx = P ? near - 8.4 : far + 9.4
      g.st([H.mx + (P ? -1 : 2), H.mouth + 0.6, sx, H.mouth - 1, sx, -6, sx + (P ? -0.6 : 0.6), -22], 1.8, '#3a8ad8')
      blob(c, () => g.ell(sx + (P ? -0.6 : 0.6), -23.4, 1.6, 2.2), '#f08a2e', { color: '#c0601a', dx: -0.4, dy: -0.4 })
      g.st([x0, -1.4, x0 - (P ? 8 : 4.4), -2.2], 1.6, '#2a2a3a')
      if (!P) g.st([x1, -1.4, x1 + 3, -2.2], 1.6, '#2a2a3a')
      c.beginPath()
      lens()
      c.closePath()
      c.fillStyle = 'rgba(190,232,250,0.38)'
      c.fill()
      c.strokeStyle = '#d89a1c'
      c.lineWidth = 2.6 * g.k
      c.lineJoin = 'round'
      c.stroke()
      c.strokeStyle = '#f4c43a'
      c.lineWidth = 1.4 * g.k
      c.stroke()
      g.fine(x0 + 1.6, -1.4, x0 + 2.4, -3.6, x0 + 5, -4.2, 1, GLOSS)
      return true
    }
    case 'kalpboya': {
      // kalp yanak boyası: iki yanakta pembe kalp, yanlarında minik beyaz parıltı
      const P = H.fw < 1
      const a1 = P ? near - 2.4 : near - 3
      const b1 = P ? 6.6 : 6.6
      blob(c, () => heartPath(g, a1, b1, P ? 2 : 2.4), '#f2588e', { color: '#c83a6c', dx: -0.6, dy: -0.4 })
      g.dot(a1 - 0.8, b1 - 0.6, 0.45, GLOSS)
      const a2 = P ? far + 0.6 : far + 3
      if (farCheek) blob(c, () => heartPath(g, a2, b1 - 0.2, (P ? 1.4 : 2.2) * farCheek), '#f2588e', { color: '#c83a6c', dx: -0.6, dy: -0.4 })
      g.dot(a1 + (P ? 3 : 3.8), b1 - 2.4, 0.5, '#fff6fa')
      g.dot(a1 - (P ? 3.2 : 3.6), b1 + 1.6, 0.4, '#ffd0e2')
      return true
    }
    case 'kalin': {
      // kalın çerçeve gözlük: koyu kahve, köşeli-yuvarlak kalın çerçeve; camda ince ışık
      const col = '#3a2a24'
      const lite = '#7a5a48'
      const r1 = 4.4
      const r2 = farR(4.4) + 0.4
      const lens = (a: number, w: number) => () => c.roundRect(g.x(a - w), g.y(-3.6), w * 2 * H.sx, 7.6 * H.sy, 2.4 * g.k)
      g.st([near + r1, -1.2, (near + far) / 2, -2, far - r2, -1.2], 1.4, col)
      g.st([near - r1, -1.4, near - r1 - 6.6 + 2.4 * wing, -2.2], 1.4, col)
      if (wing) g.st([far + r2, -1.4, far + r2 + 4.2 * wing, -2.2], 1.4, col)
      for (const [a, w] of [[near, r1], [far, r2]] as const) {
        c.beginPath()
        lens(a, w)()
        c.fillStyle = 'rgba(220,236,255,0.22)'
        c.fill()
        c.strokeStyle = col
        c.lineWidth = 1.8 * g.k
        c.stroke()
        c.beginPath()
        c.moveTo(g.x(a - w + 1), g.y(-3.1))
        c.lineTo(g.x(a + w - 1.2), g.y(-3.1))
        c.strokeStyle = lite
        c.lineWidth = 0.6 * g.k
        c.stroke()
      }
      g.fine(near - 2.6, 1.6, near - 1.8, -0.6, near - 0.4, -1.8, 0.8, GLOSS)
      return true
    }
    case 'yarabandi': {
      // yara bandı: yakın yanakta çapraz, ortasında pembe ped ve delikler
      const P = H.fw < 1
      // sakallı yüzde (Memo) yanağın sakalsız üst kısmına, elmacık kemiğine çıkar
      const a = P ? near - 2.2 : near - (H.beard ? 2.6 : 3.2)
      const b = P ? (H.beard ? 5.4 : 6.8) : H.beard ? 3.7 : 7
      const ang = P ? -0.5 : -0.45
      c.save()
      c.translate(g.x(a), g.y(b))
      c.rotate(ang)
      c.scale(H.sx, H.sy)
      const L = P ? 3.6 : 4.2
      blob(c, () => c.roundRect(-L, -1.3, L * 2, 2.6, 1.3), '#f4cfa0', { color: '#d4a874', dx: 0, dy: 0.5 })
      c.beginPath()
      c.roundRect(-1.1, -1, 2.2, 2, 0.6)
      c.fillStyle = '#f0a8a0'
      c.fill()
      c.fillStyle = 'rgba(150,100,60,0.5)'
      for (const x of [-L + 0.9, -L + 1.8, L - 1.8, L - 0.9]) {
        c.beginPath()
        c.arc(x, 0, 0.25, 0, TAU)
        c.fill()
      }
      c.restore()
      return true
    }
    case 'burun': {
      // palyaço burnu: burnun ucunda parlak kırmızı top
      const P = H.fw < 1
      const a = H.nx
      const b = H.ny
      const r = P ? 2.6 : 3
      blob(c, () => g.ell(a, b, r, r), '#e8322e', { color: '#a81e1e', dx: -0.9, dy: -0.8 })
      g.dot(a - r * 0.35, b - r * 0.4, r * 0.28, GLOSS)
      g.dot(a + r * 0.4, b + r * 0.35, r * 0.12, 'rgba(255,255,255,0.5)')
      return true
    }
    case 'kedi': {
      // kedi gözlüğü: dış üst köşeleri kanatlı, bordo çerçeve; camda ışık
      const col = '#a82a5e'
      // dir: dış köşenin yönü (yakın camda kulağa, uzak camda yüzün kenarına)
      const lens = (a: number, r: number, wing: number, dir: number) => {
        g.m(a - dir * r, -3.4)
        g.bz(a - dir * r * 0.2, -5.6, a + dir * r * 0.8, -5.4, a + dir * (r + wing), -7)
        g.bz(a + dir * (r + 0.6), -3.4, a + dir * r * 1.1, 3.6, a + dir * r * 0.2, 4.8)
        g.bz(a - dir * r * 0.6, 5.2, a - dir * r * 1.1, 2.4, a - dir * r, -3.4)
      }
      const r1 = 4.2
      const r2 = farR(4.2) + 0.5
      // köprü ve sap
      g.st([near + r1 * 0.8, -2.2, (near + far) / 2, -3.2, far - r2 * 0.8, -2.2], 0.9, col)
      g.st([near - r1 - 1.4, -5, near - r1 - 7.6 + 2.4 * wing, -3.4], 0.9, col)
      if (wing) g.st([far + r2 + 1.4, -5, far + r2 + 5.2 * wing, -3.4], 0.9, col)
      for (const [a, r, wing, dir] of [[near, r1, 1.8, -1], [far, r2, 1.2, 1]] as const) {
        c.beginPath()
        lens(a, r, wing, dir)
        c.closePath()
        c.fillStyle = 'rgba(210,230,255,0.22)'
        c.fill()
        c.strokeStyle = INK
        c.lineWidth = 2.5 * g.k
        c.lineJoin = 'round'
        c.stroke()
        c.strokeStyle = col
        c.lineWidth = 1.2 * g.k
        c.stroke()
      }
      g.fine(near - 2.6, 0.4, near - 2, -2.4, near, -3.2, 0.9, GLOSS)
      g.dot(near - r1 - 1.4, -6.4, 0.6, '#f4c64e')
      return true
    }
    case 'kalpli': {
      // kalp camlı güneş gözlüğü: pembe kalpler, ince çerçeve; camda tek parıltı
      const r1 = 4.4
      const r2 = farR(4.4) + 0.5
      g.st([near + r1 * 0.9, -1.4, (near + far) / 2, -2.6, far - r2 * 0.9, -1.6], 0.9, '#e0408a')
      g.st([near - r1 * 1.2, -1.6, near - r1 - 6.8 + 2.4 * wing, -2.4], 0.9, '#e0408a')
      if (wing) g.st([far + r2 * 1.2, -1.6, far + r2 + 4.4 * wing, -2.4], 0.9, '#e0408a')
      blob(c, () => heartPath(g, near, 0.4, r1), '#ff5fa2', { color: '#c7357a', dx: -1.2, dy: -0.8 })
      blob(c, () => heartPath(g, far, 0.4, r2), '#ff5fa2', { color: '#c7357a', dx: -1.2, dy: -0.8 })
      g.fine(near - 2.4, -0.4, near - 1.6, -2.2, near - 0.2, -2.4, 1, GLOSS)
      return true
    }
    case 'pul': {
      // yanağa yapıştırılmış altın yıldız pulu ve iki küçük pembe nokta
      const a = H.fw < 1 ? near + 0.8 : near - 2.6
      const b = H.fw < 1 ? 7 : 6.4
      blob(c, () => starPath(g, a, b, 2.9, 0.2), '#ffd84a', { color: '#d9a020', dx: -0.8, dy: -0.6 })
      g.dot(a - 0.6, b - 0.8, 0.5, GLOSS)
      g.dot(a + 4.6, b + 1.2, 0.7, '#ff7aa8')
      g.dot(a - 4.2, b + 1.4, 0.55, '#ff7aa8')
      return true
    }
    case 'tek': {
      // tek gözlük: yakın gözde altın halka, camda ışık, çenenin yanına inen ince zincir
      const a = near
      const r = 4.9
      c.beginPath()
      g.ell(a, 0.9, r, r)
      c.fillStyle = 'rgba(210,230,255,0.24)'
      c.fill()
      c.beginPath()
      g.ell(a, 0.9, r, r)
      c.strokeStyle = INK
      c.lineWidth = 2.6 * g.k
      c.stroke()
      c.strokeStyle = '#e0b040'
      c.lineWidth = 1.2 * g.k
      c.stroke()
      g.fine(a - 2.6, 0.2, a - 2.2, -2.4, a - 0.4, -2.8, 1, GLOSS)
      // zincir: halkanın altından çeneye sarkar
      c.setLineDash([1.1 * g.k, 0.9 * g.k])
      g.fine(a - 0.4, 0.9 + r, a - 4.4 - an.hair, 9, a - 3.4 - an.hair, H.chin + 3, 0.8, '#e0b040')
      c.setLineDash([])
      return true
    }
    case 'pilot': {
      // pilot gözlüğü: damla camlar, ince altın çerçeve, üstte çift köprü; camda turuncudan yeşile geçiş
      const glass = (a: number, r: number) => {
        g.m(a - r, -3)
        g.bz(a - r * 0.4, -4.2, a + r * 0.8, -4.2, a + r, -3)
        g.bz(a + r * 1.05, 1.6, a + r * 0.4, 5.6, a - r * 0.1, 5.6)
        g.bz(a - r * 0.8, 5.6, a - r * 1.15, 1.6, a - r, -3)
      }
      const r1 = 4.5
      const r2 = farR(4.5) + 0.5
      g.st([near + r1, -2.6, (near + far) / 2, -3.6, far - r2, -2.8], 0.8, '#d0a038')
      g.st([near - r1 + 0.4, -3, near - r1 - 6.4 + 2.4 * wing, -2.6], 0.9, '#d0a038')
      if (wing) g.st([far + r2 - 0.4, -3, far + r2 + 4.0 * wing, -2.6], 0.9, '#d0a038')
      for (const [a, r] of [[near, r1], [far, r2]] as const) {
        c.save()
        c.beginPath()
        glass(a, r)
        c.closePath()
        const gr = c.createLinearGradient(g.x(a), g.y(-4.2), g.x(a), g.y(5.6))
        gr.addColorStop(0, '#3a3a52')
        gr.addColorStop(1, '#8a9a6a')
        c.fillStyle = gr
        c.fill()
        c.strokeStyle = INK
        c.lineWidth = 2.6 * g.k
        c.lineJoin = 'round'
        c.stroke()
        c.strokeStyle = '#d0a038'
        c.lineWidth = 1.1 * g.k
        c.stroke()
        c.restore()
      }
      g.fine(near - 3.2, -2.6, near - 2.4, -0.2, near - 0.4, 0.8, 1.2, 'rgba(255,255,255,0.55)')
      return true
    }
    case 'bant': {
      // göz bandı: yakın gözü örten siyah yama, alından geçen ve ensede bağlanan ince kayış
      const a = near
      g.st([a - 0.2, -5.2, (a + far) / 2, -8.4, far + H.e * 0.6, -6.6], 0.7, '#2a2230', false)
      g.st([a - 4, -3.6, a - 9.4, -8.6, a - 13.6, -7.4], 0.8, '#2a2230', false)
      blob(
        c,
        () => {
          g.m(a - 4.6, -1.6)
          g.bz(a - 4.6, -5, a + 4.4, -6, a + 5, -2.4)
          g.bz(a + 5.4, 2.4, a + 2, 5.4, a - 1.4, 5.4)
          g.bz(a - 4.2, 5.4, a - 5, 2, a - 4.6, -1.6)
        },
        '#2a2530',
        { color: '#16121a', dx: -1.4, dy: -1 },
      )
      g.fine(a - 3.4, 0.6, a - 3.2, -3, a - 0.8, -4, 1, 'rgba(255,255,255,0.28)')
      return true
    }
    case 'yildizgoz': {
      // yıldız camlı gözlük: altın sarısı çerçeve, camda pembe ışık
      const r1 = 5.4
      const r2 = farR(5.4) + 0.6
      g.st([near + r1 * 0.5, -0.6, (near + far) / 2, -1.6, far - r2 * 0.5, -0.8], 0.9, '#d9a020')
      g.st([near - r1 * 0.9, -1.8, near - r1 - 6.4 + 2.4 * wing, -2.6], 0.9, '#d9a020')
      if (wing) g.st([far + r2 * 0.9, -1.8, far + r2 + 4.0 * wing, -2.6], 0.9, '#d9a020')
      blob(c, () => starPath(g, near, 0.8, r1, 0.1), '#ffe36a', { color: '#e0b020', dx: -1.2, dy: -0.8 })
      blob(c, () => starPath(g, far, 0.8, r2, 0.1), '#ffe36a', { color: '#e0b020', dx: -1.2, dy: -0.8 })
      blob(c, () => starPath(g, near, 0.8, r1 * 0.5, 0.1), 'rgba(255,170,205,0.7)')
      blob(c, () => starPath(g, far, 0.8, r2 * 0.5, 0.1), 'rgba(255,170,205,0.7)')
      g.dot(near - 1.8, -1.4, 0.7, GLOSS)
      return true
    }
    case 'vizor': {
      // siber vizör: gözleri saran koyu şerit, ortasında parlayan turkuaz tarama çizgisi (zamanla gezinir)
      const x0 = near - 6.2
      const x1 = far + (H.fw < 1 ? 3.4 : 6.4)
      blob(c, () => {
        g.m(x0, -3.4)
        g.q((x0 + x1) / 2, -5.4, x1, -3.6)
        g.l(x1 + 0.4, 3.6)
        g.q((x0 + x1) / 2, 5.4, x0 - 0.4, 3.8)
      }, '#262a3c', { color: '#14172a', dx: -1.6, dy: -1.2 })
      const sc = 0.5 + 0.5 * Math.sin(an.t * 1.6)
      const sx = x0 + (x1 - x0) * (0.12 + 0.76 * sc)
      g.st([x0 + 1.2, 0.2, x1 - 1.2, 0.4], 1.5, 'rgba(70,240,230,0.55)', false)
      g.st([sx - 3, 0.2, sx + 3, 0.3], 1.9, '#b8fff6', false)
      g.fine(x0 + 1.4, -2.6, (x0 + x1) / 2, -3.8, x1 - 2, -2.4, 0.9, 'rgba(255,255,255,0.28)')
      g.st([x0 - 0.4, -1.4, x0 - 6.4 + 2.4 * wing, -2.2], 1, '#262a3c')
      if (wing) g.st([x1 + 0.4, -1.4, x1 + 4.0 * wing, -2.2], 1, '#262a3c')
      return true
    }
    case 'cil': {
      // çiller: burun köprüsünde ve iki yanakta seyrek noktalar (uzak yanak dar)
      const near0: [number, number][] = [[-3.2, 5.4], [-1.6, 6.6], [-0.2, 5.2], [-2.4, 4], [-4.4, 6.6], [1.2, 6.2]]
      const far0: [number, number][] = [[1.4, 5.2], [3, 6.4], [0.2, 6.6], [2.4, 4]]
      for (const [a, b] of near0) g.dot(near + a, b, 0.5, 'rgba(150,78,44,0.62)')
      if (farCheek) for (const [a, b] of far0) g.dot(far + a * H.fw, b, 0.45 * farCheek, 'rgba(150,78,44,0.55)')
      return true
    }
    case 'nazar': {
      // yanağa yapıştırılmış nazar boncuğu: lacivert, beyaz, açık mavi halka ve siyah göz; sol üstte parıltı
      const P = H.fw < 1
      const a = P ? near - 2 : near - 2.6
      const b = P ? 7.2 : 6.4
      const r = P ? 2.1 : 2.7
      blob(c, () => g.ell(a, b, r, r), '#1f4fa8', { color: '#163a80', dx: -0.6, dy: -0.6 })
      blob(c, () => g.ell(a, b, r * 0.65, r * 0.65), '#fbf8f0')
      g.dot(a, b, r * 0.4, '#62b4ec')
      g.dot(a, b, r * 0.2, '#14101a')
      g.dot(a - r * 0.45, b - r * 0.48, r * 0.18, GLOSS)
      return true
    }
    case 'biyik': {
      // burma bıyık: burnun altından iki yana kalın lob, uçları yukarı kıvrılır; profilde uzak lob dar
      const P = H.f > 4
      const cx = H.mx
      const b = P ? H.mouth - 1.4 : H.mouth + 0.8
      const col = '#3e2a20'
      const lobe = (side: number, w: number) => {
        g.m(cx, b - 0.8)
        g.q(cx + side * w * 0.45, b - 2.2, cx + side * w * 0.78, b - 0.4)
        g.q(cx + side * w * 0.95, b + 0.4, cx + side * w * 1.02, b - 1.6)
        g.q(cx + side * w * 1.05, b - 3, cx + side * w * 0.9, b - 3.2)
        g.q(cx + side * w * 1.22, b - 3.6, cx + side * w * 1.22, b - 1.4)
        g.q(cx + side * w * 1.1, b + 2.2, cx + side * w * 0.5, b + 1.6)
        g.q(cx + side * w * 0.2, b + 1.4, cx, b + 0.8)
      }
      const sides: [number, number][] = P ? [[1, 3], [-1, 5]] : [[-1, 6.6], [1, 6.6]]
      for (const [side, w] of sides) blob(c, () => lobe(side, w), col, { color: '#24180f', dx: 0, dy: 1 })
      g.fine(cx - (P ? 4 : 5.4), b - 1, cx - 2, b - 1.6, cx - 0.6, b - 0.8, 0.8, 'rgba(255,220,190,0.35)')
      return true
    }
  }
  return false
}

/** simit: susamlı halka (ortası boş); (a, b) merkez, rx / ry yarıçap, rot dönüş */
function simitRing(c: CanvasRenderingContext2D, a: number, b: number, rx: number, ry: number, rot: number) {
  const path = () => {
    c.beginPath()
    c.ellipse(a, b, rx, ry, rot, 0, TAU)
    c.ellipse(a, b, rx * 0.42, ry * 0.36, rot, 0, TAU, true)
  }
  path()
  c.strokeStyle = INK
  c.lineWidth = 2.2
  c.lineJoin = 'round'
  c.stroke()
  c.fillStyle = '#c47a34'
  c.fill()
  // üst yüzde açık kızarmış ton ve susam
  c.save()
  path()
  c.clip()
  c.beginPath()
  c.ellipse(a - Math.cos(rot) * rx * 0.08, b - ry * 0.3, rx * 0.9, ry * 0.6, rot, 0, TAU)
  c.fillStyle = '#dc9a4c'
  c.fill()
  c.fillStyle = '#fbefd0'
  for (let i = 0; i < 9; i++) {
    const t = (i / 9) * TAU + 0.3
    const r = 0.72 + (i % 3) * 0.06
    c.beginPath()
    c.ellipse(a + Math.cos(t + rot) * rx * r, b + Math.sin(t) * ry * r, Math.max(0.5, rx * 0.07), Math.max(0.3, ry * 0.08), t, 0, TAU)
    c.fill()
  }
  c.restore()
}

/** uçurtma: dörde bölünmüş baklava, çapraz çıtalar; (0, 0) merkez, w / h yarı genişlik ve yarı boy */
function kiteBody(c: CanvasRenderingContext2D, w: number, h: number) {
  const outline = () => {
    c.moveTo(0, -h)
    c.lineTo(w, -h * 0.25)
    c.lineTo(0, h)
    c.lineTo(-w, -h * 0.25)
  }
  blob(c, outline, '#f4c64e', { color: '#d09a2a', dx: -1.6, dy: -0.6 })
  // karşılıklı iki çeyrek kırmızı
  c.beginPath()
  c.moveTo(0, -h)
  c.lineTo(w, -h * 0.25)
  c.lineTo(0, -h * 0.25)
  c.closePath()
  c.moveTo(0, -h * 0.25)
  c.lineTo(-w, -h * 0.25)
  c.lineTo(0, h)
  c.closePath()
  c.fillStyle = '#e04a3e'
  c.fill()
  stroke(c, [0, -h, 0, h], 0.8, '#7a5230', false)
  stroke(c, [-w, -h * 0.25, w, -h * 0.25], 0.8, '#7a5230', false)
  c.beginPath()
  outline()
  c.closePath()
  c.strokeStyle = INK
  c.lineWidth = 1.4
  c.stroke()
}

/** oyundaki karakterin sırt parçası: gövdeden önce çizilir (heroDraw: tx, ty gövde, sw sallanma) */
export function drawHeroBack(c: CanvasRenderingContext2D, id: AccessoryId, tx: number, ty: number, t: number, sw: number, flow: number, lift: number): boolean {
  if (NEW_BACK.has(id)) {
    c.save()
    c.translate(tx - 9, ty - 25)
    c.rotate(sw * 0.025)
    const ok = backNew(c, id, t, flow)
    c.restore()
    return ok
  }
  switch (id) {
    case 'gitar': {
      // gitar: bağlamadan ayrı okunsun diye geniş, sekiz biçimli kiraz kırmızısı gövde krem kenarlı, büyük ses deliği
      // gül süslü, siyah pena koruyucu; kısa sap ve geniş burguluk (3 + 3). Sırtta yatık durur: gövde kalçanın gerisinde
      // aşağıda, sap omzun arkasından geriye çıkar (bağlamanın uzun, ince, dik sapının tersine)
      c.save()
      c.translate(tx - 11, ty + 3)
      c.rotate(-0.95 + sw * 0.03)
      // sap: kısa ve kalın, koyu gül ağacı klavye, metal perdeler
      stroke(c, [0, -10, 0, -36], 4, '#3a2418')
      c.beginPath()
      for (const y of [-15, -19.5, -23.6, -27.4, -30.8, -33.8]) {
        c.moveTo(-1.8, y)
        c.lineTo(1.8, y)
      }
      c.strokeStyle = '#d8d4cc'
      c.lineWidth = 0.55
      c.stroke()
      // burguluk: geniş kürek, iki yanda üçer burgu
      blob(
        c,
        () => {
          c.moveTo(-2.4, -35.6)
          c.lineTo(-3.8, -46)
          c.quadraticCurveTo(0, -48.4, 3.8, -46)
          c.lineTo(2.4, -35.6)
        },
        '#2a1a12',
        { color: '#160c08', dx: -0.8, dy: 0 },
      )
      for (const y of [-38.6, -41.6, -44.6]) {
        g0(c, -4.8, y, 1)
        g0(c, 4.8, y, 1)
      }
      // gövde: belirgin belli, geniş alt bölme
      const body = () => {
        c.moveTo(0, -13)
        c.bezierCurveTo(-8.4, -13, -8.8, -4.6, -5, -2.4)
        c.bezierCurveTo(-12.6, 0.6, -12.2, 14.6, 0, 14.6)
        c.bezierCurveTo(12.2, 14.6, 12.6, 0.6, 5, -2.4)
        c.bezierCurveTo(8.8, -4.6, 8.4, -13, 0, -13)
      }
      blob(c, body, '#c4382c', { color: '#7e1c1a', dx: -2.6, dy: -1.2 })
      // krem kenar bandı (binding)
      c.save()
      c.beginPath()
      body()
      c.closePath()
      c.strokeStyle = '#f2e2c0'
      c.lineWidth = 0.9
      c.stroke()
      c.restore()
      // ortası açık sunburst: göğüs tahtasının merkezinde ılık turuncu
      c.beginPath()
      c.ellipse(0, 4.4, 6.2, 6.6, 0, 0, TAU)
      c.fillStyle = 'rgba(255,170,90,0.35)'
      c.fill()
      // pena koruyucu (siyah, ses deliğinin altında yanda)
      c.beginPath()
      c.moveTo(2.2, 1.6)
      c.quadraticCurveTo(7.4, 2.4, 6.6, 8.6)
      c.quadraticCurveTo(3.4, 7.2, 2.6, 4.6)
      c.closePath()
      c.fillStyle = '#1e1416'
      c.fill()
      // ses deliği ve gülü
      c.beginPath()
      c.arc(0, -1, 3.1, 0, TAU)
      c.fillStyle = '#1e120c'
      c.fill()
      c.beginPath()
      c.arc(0, -1, 4, 0, TAU)
      c.strokeStyle = '#f2e2c0'
      c.lineWidth = 0.6
      c.stroke()
      // köprü ve teller
      blob(c, () => c.roundRect(-3.4, 8, 6.8, 1.8, 0.7), '#2a1a12')
      c.beginPath()
      for (const x of [-0.9, 0, 0.9]) {
        c.moveTo(x, 8.4)
        c.lineTo(x * 0.8, -36)
      }
      c.strokeStyle = 'rgba(240,236,226,0.6)'
      c.lineWidth = 0.3
      c.stroke()
      stroke(c, [-8.6, 1.4, -9.4, 8, -6.6, 12.4], 1, 'rgba(255,226,200,0.55)', false)
      c.restore()
      return true
    }
    case 'kaykay': {
      // kaykay: sırta dik bağlı tahta; sırtın gerisinde dört tekerlek, tahtada şerit
      c.save()
      c.translate(tx - 12, ty - 10)
      c.rotate(-0.22 + sw * 0.03)
      blob(c, () => c.roundRect(-3.2, -24, 6.4, 40, 3.2), '#e2503e', { color: '#a8302a', dx: -1.6, dy: 0 })
      stroke(c, [0, -20, 0, 12], 1.4, '#f6d24a', false)
      stroke(c, [-2.2, -18, -2.4, 10], 0.8, 'rgba(255,230,210,0.55)', false)
      for (const y of [-17, 9]) {
        stroke(c, [-3.2, y, -5.6, y], 1.6, '#8a8e9a')
        for (const d of [-2.4, 2.4]) blob(c, () => c.arc(-6.4, y + d, 1.8, 0, TAU), '#f4e4b0', { color: '#c4b07a', dx: -0.5, dy: -0.4 })
      }
      c.restore()
      return true
    }
    case 'balon': {
      // kalp balon: kemerin arkasına bağlı ip, başın gerisinde süzülen pembe kalp; koşarken geride kalır, dururken hafifçe yükselip iner
      const back = Math.max(0, Math.min(1.2, flow)) * 7 + lift * 2
      const bob = Math.sin(t * 1.6) * 1.6
      const bx = tx - 20 - back + Math.sin(t * 1.1) * 1.2
      const by = ty - 54 + bob + back * 0.4
      stroke(c, [tx - 8, ty - 6, tx - 14 - back * 0.5, ty - 24, bx + 1, by + 9], 0.6, '#f4ece0', false)
      c.save()
      c.translate(bx, by)
      c.rotate(-0.12 - back * 0.02 + sw * 0.02)
      blob(c, () => {
        c.moveTo(0, 9)
        c.bezierCurveTo(-12, 1.4, -9, -9, 0, -3.6)
        c.bezierCurveTo(9, -9, 12, 1.4, 0, 9)
      }, '#ff4f7a', { color: '#c8305a', dx: -2, dy: -1.2 })
      c.beginPath()
      c.moveTo(-1.2, 9)
      c.lineTo(0, 11)
      c.lineTo(1.2, 9)
      c.fillStyle = '#c8305a'
      c.fill()
      c.beginPath()
      c.ellipse(-4.6, -2.6, 1.7, 2.6, -0.6, 0, TAU)
      c.fillStyle = 'rgba(255,255,255,0.7)'
      c.fill()
      c.restore()
      return true
    }
    case 'kamp': {
      // kamp çantası: uzun yeşil çanta, tepesinde turuncu rulo mat, yanında asılı teneke kupa
      c.save()
      c.translate(tx - 9, ty - 25)
      c.rotate(sw * 0.025)
      const body = () => {
        c.moveTo(1.5, 0)
        c.lineTo(-9, -0.6)
        c.quadraticCurveTo(-16, -0.4, -16, 6)
        c.lineTo(-15.4, 23)
        c.quadraticCurveTo(-15, 27, -10, 27)
        c.lineTo(1.5, 26.6)
      }
      blob(c, body, '#5e8a4c', { color: '#3a5e2e', dx: -3, dy: -0.4 })
      // kapak ve iki yan cep
      blob(c, () => {
        c.moveTo(1.5, 0)
        c.quadraticCurveTo(-8, 1, -15.8, 2.4)
        c.quadraticCurveTo(-16, 9.6, -8, 10.4)
        c.lineTo(1.5, 9.6)
      }, '#4e7640', { color: '#34522a', dx: -1.4, dy: 0 })
      stroke(c, [-8, 8.6, -8, 12.6], 1.2, '#c8a060', false)
      blob(c, () => c.roundRect(-14.8, 15, 8.4, 9, 1.8), '#6e9a58', { color: '#4a6e3a', dx: -1.2, dy: 0 })
      // rulo mat: tepede, enine
      blob(c, () => c.roundRect(-17.6, -6.4, 19.6, 6.4, 3.2), '#ec8e3a', { color: '#b85e1c', dx: -1, dy: -0.8 })
      stroke(c, [-12, -6.4, -12, 0], 0.9, '#8a4a1e', false)
      stroke(c, [-4, -6.4, -4, 0], 0.9, '#8a4a1e', false)
      blob(c, () => c.ellipse(-17.4, -3.2, 1.6, 3.2, 0, 0, TAU), '#f6b46a', { color: '#c8782e', dx: 0, dy: 0 })
      // kupa
      blob(c, () => c.roundRect(-19.6, 9, 3.6, 4.2, 0.8), '#b8c0cc', { color: '#7a8496', dx: -0.6, dy: 0 })
      stroke(c, [-19.6, 10, -21, 11, -19.6, 12.2], 0.7, '#7a8496', false)
      stroke(c, [-14.8, 4, -15.2, 12, -14.6, 22], 1.1, 'rgba(220,255,200,0.4)', false)
      c.restore()
      return true
    }
    case 'kanat': {
      // melek kanadı: omuz kürek kemiğinden çıkar, yukarı ve geriye süzülür; koşarken çırpar, dururken hafif nefes alır
      // koşarken çırpar, adımın salınımını (sw) biraz geriden izler; dururken hafif nefes alır
      const flap = Math.sin(t * (flow > 0.5 ? 15 : 2.2)) * (flow > 0.5 ? 0.14 : 0.06) - lift * 0.18 + sw * 0.07
      for (const near of [false, true]) {
        c.save()
        c.translate(tx - 8.4, ty - 19)
        c.rotate(-0.4 + flap + (near ? 0.22 : 0))
        const k = near ? 1.3 : 1.1
        c.scale(k, k)
        const wing = () => {
          c.moveTo(0, 0)
          c.bezierCurveTo(-4, -12, -14, -26, -26, -27)
          c.quadraticCurveTo(-22, -22, -24, -17.6)
          c.quadraticCurveTo(-19, -16.4, -21, -11.4)
          c.quadraticCurveTo(-15, -10.8, -16, -6.2)
          c.quadraticCurveTo(-10, -6.2, -8.4, -1.4)
          c.quadraticCurveTo(-4, 0, 0, 0)
        }
        blob(c, wing, near ? '#fdfbf4' : '#e7e3f0', { color: near ? '#cbd0e6' : '#b7bad2', dx: -2.2, dy: -1 })
        stroke(c, [-3, -3, -10, -12, -19, -21.6], 0.9, near ? '#cbd0e6' : '#b7bad2', false)
        stroke(c, [-2.2, -2.4, -8, -6.4, -14.4, -9], 0.8, near ? '#cbd0e6' : '#b7bad2', false)
        c.restore()
      }
      return true
    }
    case 'jet': {
      // jet sırt çantası: iki gümüş tüp, kırmızı üst ve alt kapak; hızlandıkça alevi uzar (saate bağlı titreşim)
      c.save()
      c.translate(tx - 10, ty - 15)
      c.rotate(sw * 0.02)
      const flame = Math.max(0, flow - 0.15) * (7 + Math.sin(t * 34) * 2.2 + Math.sin(t * 21) * 1.4)
      for (const x of [-5.6, 1.6]) {
        if (flame > 0.6) {
          blob(c, () => {
            c.moveTo(x - 2.2, 22.6)
            c.quadraticCurveTo(x - 2.4, 22.6 + flame * 0.6, x + 0.4, 23.4 + flame * 1.5)
            c.quadraticCurveTo(x + 2.4, 22.6 + flame * 0.6, x + 2.6, 22.6)
          }, '#ff9a2e', { color: '#e0561c', dx: -0.6, dy: -0.4 })
          blob(c, () => {
            c.moveTo(x - 1, 22.6)
            c.quadraticCurveTo(x - 0.8, 22.6 + flame * 0.4, x + 0.4, 23 + flame * 0.8)
            c.quadraticCurveTo(x + 1.6, 22.6 + flame * 0.4, x + 1.6, 22.6)
          }, '#ffe97a')
        }
        blob(c, () => c.roundRect(x - 3.2, -5, 6.8, 28, 3.2), '#c9d0dc', { color: '#8a94a8', dx: -2.2, dy: 0 })
        blob(c, () => c.roundRect(x - 3.4, -6, 7.2, 4.4, 2), '#d8403a', { color: '#a42a2a', dx: -1.4, dy: 0 })
        blob(c, () => c.roundRect(x - 3, 19, 6.4, 4.2, 1.6), '#4a4e60', { color: '#2e3144', dx: -1, dy: 0 })
        stroke(c, [x - 1.6, -1, x - 1.8, 16], 0.8, 'rgba(255,255,255,0.6)', false)
      }
      stroke(c, [-4.4, 4, 0.6, 4], 1.2, '#4a4e60', false)
      c.restore()
      return true
    }
    case 'sirtcanta': {
      c.save()
      c.translate(tx - 9, ty - 25)
      c.rotate(sw * 0.025)
      const body = () => {
        c.moveTo(1.5, 1)
        c.lineTo(-9, 0.4)
        c.quadraticCurveTo(-15, 0.6, -15, 6)
        c.lineTo(-14.6, 20)
        c.quadraticCurveTo(-14.4, 24, -10, 24)
        c.lineTo(1.5, 23.6)
      }
      blob(c, body, '#e8802e', { color: '#a8501c', dx: -3, dy: -0.4 })
      // kapak, fermuarlı cep, tutma kulpu
      c.beginPath()
      c.moveTo(1.5, 8.2)
      c.quadraticCurveTo(-8, 10.4, -14.8, 7.4)
      c.strokeStyle = '#a8501c'
      c.lineWidth = 1
      c.stroke()
      blob(c, () => c.roundRect(-12.4, 13, 9.6, 8.4, 1.6), '#f09a50', { color: '#c0642a', dx: -1.4, dy: 0 })
      stroke(c, [-11.4, 15.4, -4.4, 15.4], 0.7, '#7a3a14', false)
      stroke(c, [-9.4, 0.4, -9.4, -2.4, -4.6, -2.4, -4.6, 0.6], 1.1, '#7a3a14')
      c.beginPath()
      c.moveTo(-14, 3)
      c.quadraticCurveTo(-14.4, 10, -13.8, 18)
      c.strokeStyle = 'rgba(255,215,170,0.55)'
      c.lineWidth = 1.2
      c.lineCap = 'round'
      c.stroke()
      c.restore()
      return true
    }
    case 'okluk': {
      c.save()
      c.translate(tx - 8, ty - 7)
      c.rotate(-0.42 + sw * 0.02)
      // oklar: tüyleri omuzun arkasından görünür
      const arrows: [number, string][] = [[-2.2, '#d8403a'], [0.2, '#f4ead2'], [2.6, '#d8403a']]
      for (const [x, col] of arrows) {
        stroke(c, [x, -3, x * 1.3, -32], 0.9, '#9a7448')
        blob(c, () => c.ellipse(x * 1.35, -32.4, 1.5, 3.4, 0, 0, TAU), col, { color: col === '#f4ead2' ? '#cdbd9a' : '#a42a2a', dx: -0.5, dy: 0 })
      }
      blob(
        c,
        () => {
          c.moveTo(-4.4, -20)
          c.lineTo(4.6, -20)
          c.lineTo(5.4, 14)
          c.quadraticCurveTo(0, 16.4, -5.4, 14)
        },
        '#8a5a2e',
        { color: '#5e3a1c', dx: -2, dy: 0 },
      )
      stroke(c, [-4.8, -17, 4.8, -17], 1.2, '#c8a060')
      stroke(c, [-5, 9, 5.2, 9], 1.2, '#c8a060')
      stroke(c, [-3, -14, -3.4, 8], 0.8, 'rgba(255,215,170,0.5)', false)
      c.restore()
      return true
    }
    case 'semsiye': {
      // güneş şemsiyesi: omza yaslanan ince sap, başın arkasında yükselen dilimli pembe-krem kubbe; püskül uçlar adımla sallanır
      c.save()
      c.translate(tx - 6, ty - 8)
      c.rotate(-0.36 + sw * 0.025)
      stroke(c, [0, 6, 0, -44], 1.3, '#8a5a3a')
      stroke(c, [0, 6, 1.6, 8.4, 3.4, 7], 1.3, '#8a5a3a')
      const R = 15
      const cy = -44
      const dome = () => {
        c.moveTo(-R, cy + 4)
        c.bezierCurveTo(-R, cy - 10, R, cy - 10, R, cy + 4)
        for (let i = 4; i > 0; i--) {
          const x0 = -R + (i * 2 * R) / 4
          const x1 = -R + ((i - 1) * 2 * R) / 4
          c.quadraticCurveTo((x0 + x1) / 2, cy + 1.2, x1, cy + 4)
        }
      }
      blob(c, dome, '#f4a6c0', { color: '#c86a8e', dx: -3, dy: -1 })
      c.save()
      c.beginPath()
      dome()
      c.closePath()
      c.clip()
      c.fillStyle = '#fbeee2'
      for (const k of [-1, 1]) {
        c.beginPath()
        c.moveTo(0, cy - 7)
        c.quadraticCurveTo(k * R * 0.42, cy - 2, k * R * 0.5, cy + 5)
        c.lineTo(k * R * 0.02, cy + 5)
        c.closePath()
        c.fill()
      }
      c.restore()
      for (let i = 0; i <= 4; i++) {
        const x = -R + (i * 2 * R) / 4
        c.beginPath()
        c.arc(x + Math.sin(t * 6 + i) * 0.3 * flow, cy + 5, 0.9, 0, TAU)
        c.fillStyle = '#e0566a'
        c.fill()
      }
      blob(c, () => c.arc(0, cy - 7.4, 1.3, 0, TAU), '#e0b84e')
      c.restore()
      return true
    }
    case 'fener': {
      // kervan feneri: omuzdaki sopanın ucunda sallanan pirinç fener; camında sıcak alev ışığı (saate bağlı titrer)
      const swing = Math.sin(t * (flow > 0.5 ? 9 : 2)) * (flow > 0.5 ? 0.22 : 0.08) + lift * 0.2
      stroke(c, [tx - 3, ty - 20, tx - 24, ty - 36], 1.8, '#7a4e2a')
      c.save()
      c.translate(tx - 23, ty - 35.4)
      c.rotate(swing)
      stroke(c, [0, 0, 0, 5], 0.8, '#5a4a3a', false)
      blob(c, () => c.roundRect(-4, 6.6, 8, 10.6, 1.4), 'rgba(255,214,120,0.55)', { color: '#c8902e', dx: 0, dy: 0 })
      const fl = 0.75 + 0.25 * Math.sin(t * 13)
      c.beginPath()
      c.ellipse(0, 12.4, 1.6, 2.8 * fl, 0, 0, TAU)
      c.fillStyle = '#ffb030'
      c.fill()
      c.beginPath()
      c.ellipse(0, 12.8, 0.8, 1.6 * fl, 0, 0, TAU)
      c.fillStyle = '#fff2c0'
      c.fill()
      // pirinç çerçeve: kapak, taban, iki dikme
      blob(c, () => {
        c.moveTo(-5, 7)
        c.lineTo(0, 3.2)
        c.lineTo(5, 7)
      }, '#c8902e', { color: '#8e6118', dx: -0.6, dy: 0 })
      blob(c, () => c.roundRect(-5, 16.6, 10, 2, 0.8), '#b07a22')
      stroke(c, [-4, 7, -4, 16.8], 0.9, '#a8741c', false)
      stroke(c, [4, 7, 4, 16.8], 0.9, '#a8741c', false)
      c.beginPath()
      c.arc(0, 3, 1.2, Math.PI, 0)
      c.strokeStyle = '#8e6118'
      c.lineWidth = 0.8
      c.stroke()
      c.restore()
      return true
    }
    case 'can': {
      // can simidi: sırtta asılı kırmızı-beyaz dilimli halka; ortası boş, tepede ılık ışık
      c.save()
      c.translate(tx - 11.4, ty - 15)
      c.rotate(sw * 0.03)
      ring(c, 11.6, 5)
      c.restore()
      return true
    }
    case 'kalkan': {
      c.save()
      c.translate(tx - 11, ty - 14)
      c.rotate(sw * 0.02)
      const R = 12.4
      blob(c, () => c.arc(0, 0, R, 0, TAU), '#b9c2d0', { color: '#7f8aa0', dx: -3.4, dy: -1.6 })
      c.beginPath()
      c.arc(0, 0, R - 2.6, 0, TAU)
      c.strokeStyle = '#d8b04a'
      c.lineWidth = 1.2
      c.stroke()
      for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4 + 0.4
        stroke(c, [Math.cos(a) * 3.4, Math.sin(a) * 3.4, Math.cos(a) * (R - 2.8), Math.sin(a) * (R - 2.8)], 0.8, '#7f8aa0', false)
      }
      blob(c, () => c.arc(0, 0, 3.6, 0, TAU), '#e0b84e', { color: '#b0832a', dx: -1.2, dy: -1 })
      c.beginPath()
      c.arc(-1.2, -1.2, 0.9, 0, TAU)
      c.fillStyle = GLOSS
      c.fill()
      c.restore()
      return true
    }
    case 'sepet': {
      c.save()
      c.translate(tx - 9, ty - 14)
      c.rotate(sw * 0.04)
      // çiçekler: sepetin ağzından taşar
      const fl: [number, number, string][] = [[-10.4, -3.4, '#ff7aa8'], [-6, -5.8, '#f4c64e'], [-1.6, -3.2, '#ffffff']]
      for (const [x, y, col] of fl) {
        stroke(c, [x, 1, x, y + 1.4], 0.9, '#4f8f3a', false)
        for (let i = 0; i < 5; i++) {
          const a = (i * TAU) / 5 + x
          c.beginPath()
          c.ellipse(x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, 1.5, 1.3, a, 0, TAU)
          c.fillStyle = col
          c.fill()
        }
        c.beginPath()
        c.arc(x, y, 1, 0, TAU)
        c.fillStyle = col === '#f4c64e' ? '#d86a2a' : '#f2b33a'
        c.fill()
      }
      const basket = () => {
        c.moveTo(1.5, 0)
        c.lineTo(-13, 0.4)
        c.lineTo(-11.6, 15.4)
        c.quadraticCurveTo(-8, 18, 0.6, 16.4)
      }
      blob(c, basket, '#d8a652', { color: '#a87830', dx: -2.6, dy: 0 })
      c.save()
      c.beginPath()
      c.moveTo(1.5, 0)
      c.lineTo(-13, 0.4)
      c.lineTo(-11.6, 15.4)
      c.quadraticCurveTo(-8, 18, 0.6, 16.4)
      c.closePath()
      c.clip()
      c.beginPath()
      for (let i = 0; i < 5; i++) {
        c.moveTo(-13, 3 + i * 3.2)
        c.lineTo(2, 3 + i * 3.2)
      }
      for (let i = 0; i < 6; i++) {
        c.moveTo(-11 + i * 2.8, 0)
        c.lineTo(-11 + i * 2.8, 18)
      }
      c.strokeStyle = '#a87830'
      c.lineWidth = 0.7
      c.stroke()
      c.restore()
      c.restore()
      return true
    }
    case 'sal': {
      // kilim şal: omuzlardan beline inen geniş kumaş; koşarken hafif savrulur; ucu saçaklı
      const f = Math.max(0, Math.min(1.4, flow))
      const w = Math.sin(t * 11) * f * 1.4
      const sx = tx - 8
      const sy = ty - 25
      const lx = sx - 9 - f * 4 - lift * 2
      const ly = sy + 20 - f * 4
      blob(
        c,
        () => {
          c.moveTo(tx + 2, sy + 0.4)
          c.quadraticCurveTo(tx - 5, sy - 2, sx, sy - 0.6)
          c.quadraticCurveTo(sx - 4, sy + 6, lx + 1, ly - 4 + w)
          c.lineTo(lx, ly + w)
          c.quadraticCurveTo(sx + 1, ly + 3 + w * 0.5, tx + 3.4, ty - 5)
        },
        '#c8486e',
        { color: '#8c2c4e', dx: -2.6, dy: -0.6 },
      )
      // kilim bandı ve saçak
      stroke(c, [lx + 1.4, ly - 5.6 + w, sx + 3, ly - 2.4 + w * 0.5, tx + 3, ty - 9], 2, '#f2c45a', false)
      stroke(c, [lx + 1.6, ly - 4.6 + w, sx + 3, ly - 1.2 + w * 0.5, tx + 3, ty - 8], 0.7, '#2c4a7a', false)
      for (let i = 0; i < 4; i++) stroke(c, [lx + i * 3.2, ly + w, lx + i * 3.2 - 0.6, ly + 3.4 + w], 0.8, '#f4e6c8', false)
      return true
    }
    case 'simit': {
      // simit sırığı: belden omzun arkasına uzanan çubuk, üst yarısına dizilmiş dört simit; adımla hafifçe sallanır
      c.save()
      // uzun saçın arkasından görünsün diye geriye yatık: simitler sırtın gerisinde durur
      c.translate(tx - 4, ty)
      c.rotate(-0.66 + sw * 0.02)
      stroke(c, [0, 4, 0, -50], 1.8, '#9a6a3a')
      stroke(c, [-0.5, -48, -0.5, 0], 0.6, 'rgba(255,220,170,0.5)', false)
      for (let i = 0; i < 4; i++) simitRing(c, 0, -45 + i * 5.4, 5.4, 2.6, 0)
      c.restore()
      return true
    }
    case 'ucurtma': {
      // uçurtma: sırta bağlı baklava; kuyruğu fiyonklarla geriye dalgalanır (koşarken çırpınır)
      const f = Math.max(0, Math.min(1.4, flow))
      // sırttaki bağdan kısa ip: uçurtma omzun gerisinde, uzun saçın arkasından görünür
      stroke(c, [tx - 8, ty - 16, tx - 14, ty - 14, tx - 20, ty - 12], 0.7, '#3a2a30', false)
      c.save()
      c.translate(tx - 23, ty - 24)
      c.rotate(-0.42 + sw * 0.03)
      // kuyruk: alt uçtan geriye ve aşağı
      const pts: number[] = []
      const bows: [number, number][] = []
      for (let i = 0; i <= 10; i++) {
        const u = i / 10
        const x = -u * (6 + f * 14) - lift * 2 * u
        const y = 12 + u * (18 - f * 8) + Math.sin(t * (f > 0.5 ? 12 : 2.4) - u * 6) * (1 + f * 1.6) * u
        pts.push(x, y)
        if (i === 3 || i === 6 || i === 9) bows.push([x, y])
      }
      stroke(c, pts, 0.7, '#3a2a30', false)
      for (const [x, y] of bows) {
        blob(c, () => {
          c.moveTo(x, y)
          c.lineTo(x - 2.4, y - 1.6)
          c.lineTo(x - 2.4, y + 1.6)
          c.closePath()
          c.moveTo(x, y)
          c.lineTo(x + 2.4, y - 1.6)
          c.lineTo(x + 2.4, y + 1.6)
        }, '#4aa8d8')
      }
      kiteBody(c, 7.4, 12)
      c.restore()
      return true
    }
    case 'ayi': {
      // ayıcık çanta: sırtta yuvarlak peluş, iki kulağı omzun arkasından görünür
      c.save()
      c.translate(tx - 9, ty - 24)
      c.rotate(sw * 0.03)
      const fur = '#b57a42'
      const shade = '#7e4c24'
      for (const ex of [-12.4, -3.8]) {
        blob(c, () => c.arc(ex, -0.4, 3.6, 0, TAU), fur, { color: shade, dx: -1.2, dy: -0.8 })
        c.beginPath()
        c.arc(ex + 0.3, 0.2, 1.7, 0, TAU)
        c.fillStyle = '#f0a8a0'
        c.fill()
      }
      blob(
        c,
        () => {
          c.moveTo(1.5, 2)
          c.quadraticCurveTo(-8, -2.4, -15, 3)
          c.quadraticCurveTo(-17.4, 13, -14, 21)
          c.quadraticCurveTo(-8, 25.6, 1.5, 22.6)
        },
        fur,
        { color: shade, dx: -3, dy: -0.6 },
      )
      blob(c, () => c.ellipse(-12.6, 15.4, 3.2, 4.8, 0, 0, TAU), '#ecc890', { color: '#c49a5e', dx: -0.8, dy: 0 })
      stroke(c, [-13.6, 5, -14.2, 10, -13.8, 14], 1, 'rgba(255,215,170,0.5)', false)
      c.restore()
      return true
    }
  }
  return false
}

/** sırt parçalarının askısı ve öne taşan kısmı: gövdeden sonra çizilir */
export function drawHeroBackFront(c: CanvasRenderingContext2D, id: AccessoryId, tx: number, ty: number): boolean {
  const strap = BACK_STRAP[id]
  if (strap) {
    stroke(c, [tx - 9.6, ty - 16, tx - 8.4, ty - 21.6, tx - 3.6, ty - 26.4, tx + 1, ty - 22, tx + 8.6, ty - 8], 1.7, strap)
    return true
  }
  switch (id) {
    case 'gitar':
      // kayış: yakın omuzdan göğsü çaprazlama geçer
      stroke(c, [tx - 9.6, ty - 15, tx - 8.4, ty - 21.6, tx - 4, ty - 26.4, tx + 1, ty - 22, tx + 8.8, ty - 7], 1.9, '#3a3050')
      return true
    case 'semsiye':
      // sapı tutan el yerine omuzdan geçen ince kurdele
      stroke(c, [tx - 8.6, ty - 22, tx - 4, ty - 26, tx + 1, ty - 22], 1.2, '#e0566a')
      return true
    case 'can':
      stroke(c, [tx - 9.4, ty - 18, tx - 8.4, ty - 21.6, tx - 3.6, ty - 26.4, tx + 1, ty - 22, tx + 8.6, ty - 8], 1.6, '#f4f0e6')
      return true
    case 'kaykay':
    case 'kamp':
      stroke(c, [tx - 9, ty - 23, tx - 7.4, ty - 21, tx - 3.4, ty - 24, tx - 2, ty - 15], 2.4, id === 'kamp' ? '#3a5e2e' : '#4a3a5a')
      stroke(c, [tx - 4.4, ty - 23.6, tx - 3, ty - 20], 0.7, 'rgba(255,255,255,0.4)', false)
      return true
    case 'jet':
      stroke(c, [tx - 9.4, ty - 23, tx - 6.4, ty - 26, tx - 2, ty - 22, tx + 8.4, ty - 6], 1.9, '#4a4e60')
      return true
    case 'sirtcanta':
      stroke(c, [tx - 9, ty - 23, tx - 7.4, ty - 21, tx - 3.4, ty - 24, tx - 2, ty - 15], 2.4, '#4a3a5a')
      stroke(c, [tx - 4.4, ty - 23.6, tx - 3, ty - 20], 0.7, 'rgba(255,255,255,0.4)', false)
      return true
    case 'okluk':
      stroke(c, [tx - 9, ty - 23, tx - 6, ty - 26, tx - 2, ty - 22, tx + 8.4, ty - 6], 2.1, '#6a4428')
      return true
    case 'kalkan':
      stroke(c, [tx - 9.4, ty - 14, tx - 8.4, ty - 21.6, tx - 3.6, ty - 26.4, tx + 1, ty - 22, tx + 8.6, ty - 8], 2.1, '#6a4428')
      return true
    case 'sepet':
      stroke(c, [tx - 9.6, ty - 13, tx - 8.4, ty - 21.6, tx - 4, ty - 26.4, tx + 1, ty - 22, tx + 8.8, ty - 7], 1.9, '#c89a4a')
      return true
    case 'sal':
      // omuzdan göğse düşen şal ucu: kilim bantlı, saçaklı
      stroke(c, [tx - 7.6, ty - 25.2, tx - 3, ty - 27.2, tx + 4, ty - 25.4], 3.2, '#c8486e')
      stroke(c, [tx - 6, ty - 25.8, tx - 2, ty - 27.4, tx + 3, ty - 26], 0.8, '#f2c45a', false)
      stroke(c, [tx - 4.6, ty - 24.6, tx - 5, ty - 15, tx - 4.4, ty - 7], 4.2, '#c8486e')
      stroke(c, [tx - 4.8, ty - 15, tx - 4.8, ty - 13], 1.3, '#f2c45a', false)
      stroke(c, [tx - 4.7, ty - 11.6, tx - 4.6, ty - 10], 1.3, '#2c4a7a', false)
      for (let i = 0; i < 3; i++) stroke(c, [tx - 6 + i * 1.5, ty - 6.2, tx - 6.1 + i * 1.5, ty - 3.4], 0.7, '#f4e6c8', false)
      return true
    case 'ayi':
      stroke(c, [tx - 9.6, ty - 20, tx - 8, ty - 21.8, tx - 3.6, ty - 26, tx + 1, ty - 22, tx + 9, ty - 7], 2, '#7e4c24')
      return true
    case 'ucurtma':
      stroke(c, [tx - 9.6, ty - 15, tx - 8.4, ty - 21.6, tx - 4, ty - 26.4, tx + 1, ty - 22, tx + 8.8, ty - 7], 1.4, '#e8e0d0')
      return true
  }
  return false
}

/* ───────── portre: gövdenin arkasında görünen parçalar (portraitDraw koordinatı, 100 genişlik) ───────── */

/** portrede sırt parçası: omuzlardan önce çizilir, saç ve baş onun üstündedir */
export function drawPortraitBack(c: CanvasRenderingContext2D, id: AccessoryId): boolean {
  if (NEW_BACK.has(id)) return inPortrait(c, id, 34, 78, 2.3, 0)
  switch (id) {
    case 'gitar': {
      // gitar: sol omzun arkasında; gövde omzun yanından görünür, sap başın yanından yükselir
      c.save()
      c.translate(9, 128)
      c.rotate(0.06)
      blob(c, () => {
        c.moveTo(0, -36)
        c.bezierCurveTo(-13, -36, -13, -20, -7, -16)
        c.bezierCurveTo(-18, -10, -18, 14, 0, 14)
        c.bezierCurveTo(18, 14, 18, -10, 7, -16)
        c.bezierCurveTo(13, -20, 13, -36, 0, -36)
      }, '#c4382c', { color: '#7e1c1a', dx: -3, dy: -1.4 })
      stroke(c, [0, -34, 0, -92], 5.4, '#3a2418')
      c.beginPath()
      for (let y = -42; y > -90; y -= 6.4) {
        c.moveTo(-2.2, y)
        c.lineTo(2.2, y)
      }
      c.strokeStyle = '#d8d4cc'
      c.lineWidth = 0.8
      c.stroke()
      blob(c, () => c.roundRect(-4, -106, 8, 15, 2.6), '#2a1a12', { color: '#160c08', dx: -1.2, dy: 0 })
      for (const y of [-103, -98.6, -94.2]) {
        g0(c, -5.4, y, 1.4)
        g0(c, 5.4, y, 1.4)
      }
      stroke(c, [-1.6, -40, -1.8, -66, -1.6, -88], 1.1, 'rgba(255,255,255,0.4)', false)
      c.restore()
      return true
    }
    case 'kaykay': {
      // kaykay: sağ omzun arkasında dik; tekerlekleri dışa bakar
      c.save()
      c.translate(86, 96)
      c.rotate(0.16)
      blob(c, () => c.roundRect(-7, -46, 14, 84, 7), '#e2503e', { color: '#a8302a', dx: -2.6, dy: 0 })
      stroke(c, [0, -40, 0, 30], 2.4, '#f6d24a', false)
      stroke(c, [-4.4, -38, -4.6, 26], 1.2, 'rgba(255,230,210,0.55)', false)
      for (const d of [-6, 6]) blob(c, () => c.arc(9.6, -34 + d, 3.6, 0, TAU), '#f4e4b0', { color: '#c4b07a', dx: -1, dy: -0.8 })
      stroke(c, [7, -34, 9.6, -34], 2.4, '#8a8e9a', false)
      c.restore()
      return true
    }
    case 'balon': {
      // kalp balon: sol üst köşede, saçın üstünde boş kalan yerde (kadrajın içinde, sol kenarda kesilmez); ip omzun arkasına iner
      stroke(c, [24, 96, 21, 64, 19.5, 31], 1, '#f4ece0', false)
      c.save()
      c.translate(18.5, 21)
      c.rotate(-0.12)
      c.scale(0.72, 0.72)
      blob(c, () => {
        c.moveTo(0, 15)
        c.bezierCurveTo(-20, 2.4, -15, -15, 0, -6)
        c.bezierCurveTo(15, -15, 20, 2.4, 0, 15)
      }, '#ff4f7a', { color: '#c8305a', dx: -3, dy: -1.8 })
      c.beginPath()
      c.ellipse(-7.6, -4.4, 2.6, 4.2, -0.6, 0, TAU)
      c.fillStyle = 'rgba(255,255,255,0.7)'
      c.fill()
      c.restore()
      return true
    }
    case 'kamp': {
      // kamp çantası: sol omzun arkasında yeşil çanta, tepesinde enine turuncu rulo mat
      blob(c, () => {
        c.moveTo(-3, 124)
        c.lineTo(-2, 82)
        c.quadraticCurveTo(-1.6, 74, 8, 73.6)
        c.lineTo(22, 74)
        c.quadraticCurveTo(30, 74.6, 30, 84)
        c.lineTo(29, 124)
      }, '#5e8a4c', { color: '#3a5e2e', dx: -3.6, dy: -1.4 })
      stroke(c, [-1, 86, 14, 89, 29, 86.4], 1.2, '#3a5e2e', false)
      blob(c, () => c.roundRect(-6, 60, 38, 13, 6.5), '#ec8e3a', { color: '#b85e1c', dx: -2, dy: -1.2 })
      stroke(c, [5, 60, 5, 73], 1.4, '#8a4a1e', false)
      stroke(c, [21, 60, 21, 73], 1.4, '#8a4a1e', false)
      stroke(c, [-2, 63, 12, 62.4, 26, 63], 1.2, 'rgba(255,230,190,0.6)', false)
      return true
    }
    case 'kanat': {
      // iki kanat omuzların iki yanından yukarı açılır
      for (const side of [-1, 1]) {
        c.save()
        c.translate(side < 0 ? 27 : 77, 100)
        c.scale(side, 1)
        const wing = () => {
          c.moveTo(0, 0)
          c.bezierCurveTo(-2, -22, -8, -46, -18, -58)
          c.quadraticCurveTo(-17, -48, -21, -42)
          c.quadraticCurveTo(-22, -34, -26, -29)
          c.quadraticCurveTo(-24, -22, -28, -16)
          c.quadraticCurveTo(-22, -12, -22, -6)
          c.quadraticCurveTo(-12, -6, 0, 0)
        }
        blob(c, wing, side < 0 ? '#fdfbf4' : '#e7e3f0', { color: side < 0 ? '#cbd0e6' : '#b7bad2', dx: -3, dy: -1.4 })
        stroke(c, [-2, -6, -8, -26, -15, -50], 1.2, '#b7bad2', false)
        stroke(c, [-3, -4, -12, -14, -22, -22], 1, '#b7bad2', false)
        c.restore()
      }
      return true
    }
    case 'jet': {
      for (const x of [3, 15]) {
        blob(c, () => c.roundRect(x, 84, 11, 46, 5), '#c9d0dc', { color: '#8a94a8', dx: -3, dy: 0 })
        blob(c, () => c.roundRect(x - 0.4, 80, 11.8, 7, 3.2), '#d8403a', { color: '#a42a2a', dx: -2, dy: 0 })
        stroke(c, [x + 3, 90, x + 2.6, 118], 1.3, 'rgba(255,255,255,0.6)', false)
      }
      stroke(c, [8, 96, 22, 96], 1.8, '#4a4e60', false)
      return true
    }

    case 'sirtcanta': {
      const bag = () => {
        c.moveTo(-3, 124)
        c.lineTo(-2, 84)
        c.quadraticCurveTo(-1.6, 76, 8, 75.6)
        c.lineTo(22, 76)
        c.quadraticCurveTo(30, 76.6, 30, 86)
        c.lineTo(29, 124)
      }
      blob(c, bag, '#e8802e', { color: '#a8501c', dx: -3.6, dy: -1.4 })
      stroke(c, [10, 76, 10, 71.4, 21, 71.4, 21, 76.4], 2.2, '#7a3a14')
      stroke(c, [-1, 87, 14, 90, 29, 87.4], 1.2, '#a8501c', false)
      stroke(c, [0, 80, 0.6, 86, 0.2, 98], 1.4, 'rgba(255,215,170,0.55)', false)
      return true
    }
    case 'okluk': {
      c.save()
      c.translate(22, 118)
      c.rotate(-0.32)
      const arrows: [number, string][] = [[-4, '#d8403a'], [0.4, '#f4ead2'], [4.6, '#d8403a']]
      for (const [x, col] of arrows) {
        stroke(c, [x, -30, x * 1.2, -84], 1.4, '#9a7448')
        blob(c, () => c.ellipse(x * 1.25, -85, 2.6, 6.4, 0, 0, TAU), col, { color: col === '#f4ead2' ? '#cdbd9a' : '#a42a2a', dx: -1, dy: 0 })
      }
      blob(
        c,
        () => {
          c.moveTo(-8, -50)
          c.lineTo(9, -50)
          c.lineTo(10.4, 12)
          c.quadraticCurveTo(0, 16, -10.4, 12)
        },
        '#8a5a2e',
        { color: '#5e3a1c', dx: -3, dy: 0 },
      )
      stroke(c, [-8.6, -44, 9.6, -44], 1.8, '#c8a060')
      stroke(c, [-9.6, 2, 10.6, 2], 1.8, '#c8a060')
      c.restore()
      return true
    }
    case 'semsiye': {
      // portre: başın sol arkasında açık şemsiye kubbesi, sap omzun ardına iner
      stroke(c, [26, 124, 20, 40], 2.2, '#8a5a3a')
      const dome = () => {
        c.moveTo(-8, 44)
        c.bezierCurveTo(-6, 6, 46, 4, 50, 40)
        for (let i = 4; i > 0; i--) {
          const xa = -8 + (i * 58) / 4
          const xb = -8 + ((i - 1) * 58) / 4
          c.quadraticCurveTo((xa + xb) / 2, 36, xb, 42 - (i - 1) * 0.5)
        }
      }
      blob(c, dome, '#f4a6c0', { color: '#c86a8e', dx: -4, dy: -1.6 })
      c.save()
      c.beginPath()
      dome()
      c.closePath()
      c.clip()
      c.fillStyle = '#fbeee2'
      c.beginPath()
      c.moveTo(20, 12)
      c.quadraticCurveTo(10, 26, 6, 44)
      c.lineTo(16, 44)
      c.closePath()
      c.moveTo(20, 12)
      c.quadraticCurveTo(30, 24, 36, 44)
      c.lineTo(28, 44)
      c.closePath()
      c.fill()
      c.restore()
      blob(c, () => c.arc(20, 11, 2.2, 0, TAU), '#e0b84e')
      return true
    }
    case 'fener': {
      // portre: sol omzun üstünden yükselen sopa, ucunda pirinç fener
      stroke(c, [30, 124, 10, 52], 2.6, '#7a4e2a')
      stroke(c, [11, 53, 11, 60], 1, '#5a4a3a', false)
      blob(c, () => c.roundRect(5, 62, 12, 15, 2), 'rgba(255,214,120,0.6)', { color: '#c8902e', dx: 0, dy: 0 })
      c.beginPath()
      c.ellipse(11, 70, 2.2, 3.6, 0, 0, TAU)
      c.fillStyle = '#ffb030'
      c.fill()
      c.beginPath()
      c.ellipse(11, 70.6, 1.1, 2, 0, 0, TAU)
      c.fillStyle = '#fff2c0'
      c.fill()
      blob(c, () => {
        c.moveTo(4, 63)
        c.lineTo(11, 57)
        c.lineTo(18, 63)
      }, '#c8902e', { color: '#8e6118', dx: -0.8, dy: 0 })
      blob(c, () => c.roundRect(4, 76.6, 14, 3, 1), '#b07a22')
      return true
    }
    case 'can': {
      // portre: sol omzun ardında yarısı görünen can simidi
      c.save()
      c.translate(10, 102)
      ring(c, 26, 11)
      c.restore()
      return true
    }
    case 'kalkan': {
      blob(c, () => c.arc(6, 106, 30, 0, TAU), '#b9c2d0', { color: '#7f8aa0', dx: -4, dy: -2 })
      c.beginPath()
      c.arc(6, 106, 24, 0, TAU)
      c.strokeStyle = '#d8b04a'
      c.lineWidth = 1.8
      c.stroke()
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6 + 0.3
        stroke(c, [6 + Math.cos(a) * 9, 106 + Math.sin(a) * 9, 6 + Math.cos(a) * 23, 106 + Math.sin(a) * 23], 1, '#7f8aa0', false)
      }
      blob(c, () => c.arc(6, 106, 9, 0, TAU), '#e0b84e', { color: '#b0832a', dx: -2.4, dy: -1.8 })
      return true
    }
    case 'sepet': {
      const fl: [number, number, string][] = [[2, 80, '#ff7aa8'], [13, 74, '#f4c64e'], [24, 80, '#ffffff']]
      for (const [x, y, col] of fl) {
        stroke(c, [x, 96, x, y + 3], 1.2, '#4f8f3a', false)
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6 + x
          c.beginPath()
          c.ellipse(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.4, 2.8, a, 0, TAU)
          c.fillStyle = col
          c.fill()
          c.strokeStyle = 'rgba(80,40,40,0.35)'
          c.lineWidth = 0.7
          c.stroke()
        }
        c.beginPath()
        c.arc(x, y, 2.4, 0, TAU)
        c.fillStyle = col === '#f4c64e' ? '#d86a2a' : '#f2b33a'
        c.fill()
      }
      const basket = () => {
        c.moveTo(-2, 124)
        c.lineTo(-1, 92)
        c.lineTo(29, 92)
        c.lineTo(28, 124)
      }
      blob(c, basket, '#d8a652', { color: '#a87830', dx: -3.4, dy: -1.4 })
      c.save()
      c.beginPath()
      basket()
      c.closePath()
      c.clip()
      c.beginPath()
      for (let y = 96; y < 126; y += 5) {
        c.moveTo(-3, y)
        c.lineTo(30, y)
      }
      for (let x = 1; x < 30; x += 5) {
        c.moveTo(x, 92)
        c.lineTo(x, 126)
      }
      c.strokeStyle = '#a87830'
      c.lineWidth = 1.1
      c.stroke()
      c.restore()
      return true
    }
    case 'sal': {
      blob(
        c,
        () => {
          c.moveTo(30, 82)
          c.quadraticCurveTo(52, 70, 74, 82)
          c.quadraticCurveTo(84, 100, 88, 124)
          c.lineTo(14, 124)
          c.quadraticCurveTo(18, 100, 30, 82)
        },
        '#c8486e',
        { color: '#8c2c4e', dx: -4, dy: -1.4 },
      )
      stroke(c, [18, 116, 52, 108, 84, 116], 3.4, '#f2c45a', false)
      stroke(c, [18, 116, 52, 108, 84, 116], 1.2, '#2c4a7a', false)
      return true
    }
    case 'simit': {
      // simit sırığı: sol omzun arkasından başın yanına yükselen çubuk, üstünde dizili simitler
      c.save()
      c.translate(20, 130)
      c.rotate(-0.24)
      stroke(c, [0, 0, 0, -86], 2.6, '#9a6a3a')
      for (let i = 0; i < 4; i++) simitRing(c, 0, -80 + i * 10.4, 10, 4.6, 0)
      c.restore()
      return true
    }
    case 'ucurtma': {
      // uçurtma: sol omzun arkasında, başın yanında; kuyruğu fiyonklarla aşağı kıvrılır
      c.save()
      c.translate(13, 74)
      c.rotate(-0.3)
      const pts: number[] = []
      const bows: [number, number][] = []
      for (let i = 0; i <= 10; i++) {
        const u = i / 10
        const x = -u * 8 + Math.sin(u * 5) * 4
        const y = 22 + u * 40
        pts.push(x, y)
        if (i === 3 || i === 6 || i === 9) bows.push([x, y])
      }
      stroke(c, pts, 1, '#3a2a30', false)
      for (const [x, y] of bows) {
        blob(c, () => {
          c.moveTo(x, y)
          c.lineTo(x - 4, y - 2.6)
          c.lineTo(x - 4, y + 2.6)
          c.closePath()
          c.moveTo(x, y)
          c.lineTo(x + 4, y - 2.6)
          c.lineTo(x + 4, y + 2.6)
        }, '#4aa8d8')
      }
      kiteBody(c, 14, 22)
      c.restore()
      return true
    }
    case 'ayi': {
      const fur = '#b57a42'
      const shade = '#7e4c24'
      for (const ex of [4, 25]) {
        blob(c, () => c.arc(ex, 76, 8, 0, TAU), fur, { color: shade, dx: -2.4, dy: -1.6 })
        c.beginPath()
        c.arc(ex + 0.6, 77, 4, 0, TAU)
        c.fillStyle = '#f0a8a0'
        c.fill()
      }
      blob(
        c,
        () => {
          c.moveTo(-3, 124)
          c.lineTo(-2, 90)
          c.quadraticCurveTo(-2, 74, 14, 74)
          c.quadraticCurveTo(30, 74, 30, 90)
          c.lineTo(29, 124)
        },
        fur,
        { color: shade, dx: -3.6, dy: -1.4 },
      )
      blob(c, () => c.ellipse(2, 108, 8, 12, 0, 0, TAU), '#ecc890', { color: '#c49a5e', dx: -2, dy: -1 })
      return true
    }
  }
  return false
}

/** burgu: küçük krem düğme (gitar sapı) */
function g0(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = '#e8dcc0'
  c.fill()
}

/** can simidi halkası: (0, 0) merkez, R dış yarıçap, w kalınlık; dört kırmızı dört beyaz dilim, ortası boş, ışık sol üstten */
function ring(c: CanvasRenderingContext2D, R: number, w: number) {
  const path = () => {
    c.arc(0, 0, R, 0, TAU)
    c.moveTo(R - w, 0)
    c.arc(0, 0, R - w, 0, TAU, true)
  }
  blob(c, path, '#f4f0e6', { color: '#c8c0b0', dx: -2, dy: -1.2 })
  c.save()
  c.beginPath()
  path()
  c.clip('evenodd')
  c.fillStyle = '#e2443a'
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + 0.3
    c.beginPath()
    c.moveTo(0, 0)
    c.arc(0, 0, R + 1, a, a + TAU / 8)
    c.closePath()
    c.fill()
  }
  c.restore()
  c.beginPath()
  c.arc(0, 0, R - w * 0.45, Math.PI * 1.05, Math.PI * 1.45)
  c.strokeStyle = 'rgba(255,255,255,0.6)'
  c.lineWidth = w * 0.3
  c.lineCap = 'round'
  c.stroke()
}

/* ───────── 19 Aralık 2026: yılbaşı koleksiyonu ve defter temalı parçalar ───────── */

type G = ReturnType<typeof kit>

/** altı kollu kar tanesi: (a, b) merkez, r kol boyu */
function flake(g: G, a: number, b: number, r: number, w: number, color: string) {
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI) / 3 + 0.2
    const dx = Math.cos(ang) * r
    const dy = Math.sin(ang) * r
    g.fine(a - dx, b - dy, a, b, a + dx, b + dy, w, color)
  }
}

/**
 * Yün ponpon: dış hattı kısa kıvrık tutamlardan (köşeli çokgen değil), içinde merkezden dışa ışınsal iplikler.
 * Koordinat ve yarıçap çizici biriminde; oyundaki bere ve portredeki bere aynı ponponu çizer.
 */
export function yarnPom(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, shade: string) {
  const n = 13
  const tip = (i: number, k: number): [number, number] => {
    const a = (i / n) * TAU + 0.2
    return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]
  }
  blob(c, () => {
    const s = tip(0, 0.9)
    c.moveTo(s[0], s[1])
    for (let i = 0; i < n; i++) {
      const m = tip(i + 0.5, i % 3 ? 1.16 : 1.24)
      const e = tip(i + 1, 0.9)
      c.quadraticCurveTo(m[0], m[1], e[0], e[1])
    }
  }, fill, { color: shade, dx: -r * 0.26, dy: -r * 0.26 })
  c.beginPath()
  for (let i = 0; i < n; i++) {
    const a = tip(i + 0.3, i % 2 ? 0.32 : 0.5)
    const b = tip(i + 0.5, i % 2 ? 0.7 : 0.84)
    c.moveTo(a[0], a[1])
    c.lineTo(b[0], b[1])
  }
  c.strokeStyle = shade
  c.lineWidth = r * 0.1
  c.lineCap = 'round'
  c.stroke()
}

/** tüylü top (ponpon, manşon): küçük dairelerden yumuşak küme */
function fluff(c: CanvasRenderingContext2D, g: G, a: number, b: number, r: number, fill: string, shade: string) {
  blob(c, () => {
    for (let i = 0; i < 7; i++) {
      const ang = (i * TAU) / 7
      g.m(a + Math.cos(ang) * r * 0.62 + r * 0.45, b + Math.sin(ang) * r * 0.62)
      g.ell(a + Math.cos(ang) * r * 0.62, b + Math.sin(ang) * r * 0.62, r * 0.5, r * 0.5)
    }
    g.m(a + r * 0.7, b)
    g.ell(a, b, r * 0.7, r * 0.7)
  }, fill, { color: shade, dx: -r * 0.3, dy: -r * 0.25 })
  g.dot(a - r * 0.35, b - r * 0.4, r * 0.2, GLOSS)
}

const NEW_HEAD: ReadonlySet<AccessoryId> = new Set<AccessoryId>(['karbere', 'yilkulah', 'boynuz', 'manson', 'camtaci', 'piyango', 'kartac', 'gondolcu', 'bambu', 'sombrero'])

function headNew(c: CanvasRenderingContext2D, id: AccessoryId, H: HeadFrame, an: Anim): boolean {
  const g = kit(c, H)
  const sway = Math.sin(an.t * (an.moving ? 11 : 1.8) - 0.8) * (an.moving ? 1.2 : 0.5)
  const top = H.brim
  const P = H.f > 4
  const mid = P ? -1 : 0
  switch (id) {
    case 'karbere': {
      // kar taneli bere: lacivert örgü kubbe, kıvrık krem kenar, kar taneleri ve beyaz ponpon
      const cx = mid
      const by = top + 4.6
      const R = 13.2
      const H2 = 14 * (0.6 + 0.4 * H.crown)
      const dome = () => {
        g.m(cx - R, by)
        g.bz(cx - R - 0.6, by - H2 * 1.22, cx + R + 0.6, by - H2 * 1.22, cx + R, by)
        g.q(cx, by + 2.2, cx - R, by)
      }
      blob(c, dome, '#2f4a8c', { color: '#1c2f62', dx: -3, dy: -1.6 })
      c.save()
      c.beginPath()
      dome()
      c.closePath()
      c.clip()
      flake(g, cx - 5, by - H2 * 0.42, 2.1, 0.5, '#f4f8ff')
      flake(g, cx + 4.6, by - H2 * 0.62, 2.1, 0.5, '#f4f8ff')
      flake(g, cx + 1, by - H2 * 0.22, 1.5, 0.45, '#cfe0f8')
      c.restore()
      shine(c, g, cx, by, R, H2, 1.22, 1.8, 'rgba(255,255,255,0.4)')
      blob(c, () => {
        g.m(cx - R - 0.8, by - 2.4)
        g.l(cx + R + 0.8, by - 2.4)
        g.q(cx + R + 1.6, by + 2.2, cx + R + 0.4, by + 2.8)
        g.q(cx, by + 4.6, cx - R - 0.4, by + 2.8)
        g.q(cx - R - 1.6, by + 2.2, cx - R - 0.8, by - 2.4)
      }, '#eef2fa', { color: '#b4c0d8', dx: 0, dy: 1.2 })
      for (let i = -4; i <= 4; i++) g.fine(cx + i * 3.1, by - 2, cx + i * 3.1 + 0.2, by + 0.6, cx + i * 3.1, by + 3, 0.4, '#b4c0d8')
      fluff(c, g, cx + 0.6 - sway * 0.3, by - H2 * 1.04 - 0.8, 3.1, '#f8faff', '#c4d0e6')
      return true
    }
    case 'yilkulah': {
      // yılbaşı külahı: kırmızı kadife külah arkaya sarkar, beyaz tüy kenar, ucunda ponpon
      const cx = mid
      const by = top + 4.4
      const R = 13.4
      const H2 = 15 * (0.6 + 0.4 * H.crown)
      const tx = cx - 16.4 + sway * 0.3
      const ty = by - H2 * 0.1
      blob(c, () => {
        g.m(cx + R, by)
        g.bz(cx + R - 1, by - H2 * 1.1, cx - 2, by - H2 * 1.35, tx, ty)
        g.q(cx - 12.4, by - H2 * 0.6, cx - R, by)
        g.q(cx, by + 2, cx + R, by)
      }, '#d63a3e', { color: '#9a2230', dx: -3, dy: -1.6 })
      g.fine(cx - R + 3, by - H2 * 0.5, cx - 4, by - H2 * 1.0, cx + 4, by - H2 * 0.9, 1.5, 'rgba(255,255,255,0.35)')
      blob(c, () => {
        g.m(cx - R - 1.4, by - 0.4)
        g.l(cx + R + 1.4, by - 0.4)
        g.q(cx + R + 2.4, by + 3.4, cx + R + 0.6, by + 4)
        g.q(cx, by + 6, cx - R - 0.6, by + 4)
        g.q(cx - R - 2.4, by + 3.4, cx - R - 1.4, by - 0.4)
      }, '#f6f8fc', { color: '#c4cee0', dx: 0, dy: 1.4 })
      fluff(c, g, tx - 1, ty + 1.2, 3.2, '#f8faff', '#c4d0e6')
      return true
    }
    case 'boynuz': {
      // geyik boynuzu bandı: ince kahve bant, iki dallı boynuz, dibinde kırmızı kurdele ve altın çan
      const cx = mid
      const by = top + 3.6
      g.st([cx - 12, by + 3.4, cx - 6.4, by - 0.6, cx + 6, by - 0.6, cx + 12, by + 3.4], 2.2, '#5e3e24')
      const horn = (x: number, dir: number, s: number) => {
        const w = 1.9 * s
        g.st([x, by - 0.6, x + dir * 3 * s, by - 6 * s, x + dir * 2.4 * s, by - 13 * s], w, '#8e6238')
        g.st([x + dir * 2.7 * s, by - 7.4 * s, x + dir * 6.4 * s, by - 10 * s], w * 0.8, '#8e6238')
        g.st([x + dir * 2.5 * s, by - 11.6 * s, x + dir * 5.6 * s, by - 15.4 * s], w * 0.8, '#8e6238')
        g.st([x + dir * 2.4 * s, by - 13 * s, x + dir * 1.2 * s, by - 17 * s], w * 0.7, '#8e6238')
        g.fine(x + dir * 0.4, by - 1.2, x + dir * 2.6 * s, by - 6.4 * s, x + dir * 2.2 * s, by - 11 * s, 0.5, 'rgba(255,230,190,0.55)')
      }
      horn(cx + (P ? 5 : 6.6), 1, P ? 0.85 : 1)
      horn(cx - (P ? 6.6 : 6.6), -1, 1)
      if (H.rear) return true
      blob(c, () => {
        g.m(cx - 1.4, by - 2.6)
        g.l(cx + 3.2, by - 0.6)
        g.l(cx - 1.4, by + 1)
        g.l(cx + 3, by + 3.2)
        g.l(cx - 1.4, by + 1.8)
      }, '#d63a3e', { color: '#9a2230', dx: -0.6, dy: 0 })
      blob(c, () => g.ell(cx + 1.4 + sway * 0.15, by + 3.8, 1.5, 1.5), '#f2c24e', { color: '#b88a24', dx: -0.5, dy: -0.4 })
      return true
    }
    case 'manson': {
      // kar manşonu kulaklık: ince gümüş bant, kulakları saran iki beyaz tüylü manşon
      const cx = mid
      const ey = 2.2
      if (P) {
        g.st([cx - 3.4, ey + 0.4, cx - 8.6, -5, cx - 6, top + 1, cx + 3, top - 0.6, cx + 9.4, top + 3.6, cx + 11.6, -3], 1.9, '#8a96b0')
        fluff(c, g, cx - 3.4, ey + 1.2, 4.6, '#f6f8fc', '#bcc8e0')
      } else {
        g.st([-13.4, ey - 2, -14, -4, -11, top + 1.6, 0, top - 0.8, 11, top + 1.6, 14, -4, 13.4, ey - 2], 1.9, '#8a96b0')
        fluff(c, g, -13.8, ey, 5, '#f6f8fc', '#bcc8e0')
        fluff(c, g, 13.8, ey, 5, '#f6f8fc', '#bcc8e0')
      }
      return true
    }
    case 'camtaci': {
      // çam dalı tacı: çam yapraklarından örülü taç; kırmızı yemişler ve yanıp sönen sıcak ışıklar
      const a0 = P ? [mid - 11.4, top + 7.2] : [-12, top + 6.4]
      const a1 = P ? [mid + 0.4, top - 0.2] : [0, top - 0.4]
      const a2 = P ? [mid + 10.4, top + 4.6] : [12, top + 6.4]
      const at = (u: number): [number, number] => {
        const k = 1 - u
        return [k * k * a0[0] + 2 * k * u * a1[0] + u * u * a2[0], k * k * a0[1] + 2 * k * u * a1[1] + u * u * a2[1]]
      }
      g.st([...a0, ...at(0.25), ...at(0.5), ...at(0.75), ...a2], 1.6, '#3a5a2a')
      const n = 11
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1)
        const [x, y] = at(u)
        const up = i % 2 ? 1 : -1
        const lx = x + up * 0.4
        blob(c, () => {
          g.m(lx - 2.6, y)
          g.q(lx, y - 3.8 + up * 0.6, lx + 2.6, y - 0.4)
          g.q(lx, y + 1.8, lx - 2.6, y)
        }, i % 3 ? '#3f8a4a' : '#2e6a38', { color: '#1e4a28', dx: -0.6, dy: -0.4 })
      }
      for (const u of [0.16, 0.5, 0.84]) {
        const [x, y] = at(u)
        g.dot(x + 0.4, y - 1.6, 1.0, '#d63a3e')
        g.dot(x, y - 2, 0.3, GLOSS)
      }
      for (const [i, u] of [0.33, 0.67].entries()) {
        const [x, y] = at(u)
        const tw = 0.55 + 0.45 * Math.sin(an.t * 3 + i * 2.4)
        const a = c.globalAlpha
        c.globalAlpha = a * 0.35 * tw
        g.dot(x, y - 1.4, 2.4, '#ffd36a')
        c.globalAlpha = a
        g.dot(x, y - 1.4, 0.9, '#fff0b8')
      }
      return true
    }
    case 'piyango': {
      // şanslı piyango şapkası: yeşil keçe şapka, kırmızı şerit, şeride sıkıştırılmış krem bilet
      const cx = mid
      const by = top + 3
      const R = 11.4
      const H2 = 11 * (0.6 + 0.4 * H.crown)
      blob(c, () => {
        g.m(cx - R, by)
        g.bz(cx - R + 0.4, by - H2 * 1.25, cx + R - 0.4, by - H2 * 1.25, cx + R, by)
        g.q(cx, by + 1.6, cx - R, by)
      }, '#3f6a4e', { color: '#274a35', dx: -3, dy: -1.2 })
      shine(c, g, cx, by, R, H2, 1.25, 1.6, 'rgba(255,255,255,0.3)')
      blob(c, () => {
        g.m(cx - R - 3.2, by + 2.6)
        g.q(cx, by - 1.4, cx + R + 3.2 + (P ? 2 : 0), by + 2.6)
        g.q(cx, by + 4.4, cx - R - 3.2, by + 2.6)
      }, '#2f5640', { color: '#1c3a28', dx: 0, dy: 1 })
      g.st([cx - R + 0.4, by - 0.2, cx, by - 1.6, cx + R - 0.4, by - 0.2], 2.6, '#c8303a')
      if (H.rear) return true
      const tx = cx + (P ? 5.6 : 5)
      blob(c, () => {
        g.m(tx - 2.4, by - 7.4)
        g.l(tx + 2.8, by - 7.2)
        g.l(tx + 2.6, by + 0.4)
        g.l(tx - 2.6, by + 0.6)
      }, '#f6ecd0', { color: '#cdbd96', dx: -0.8, dy: 0 })
      g.st([tx - 1.4, by - 5.6, tx + 1.8, by - 5.5], 0.5, '#c8303a', false)
      g.st([tx - 1.4, by - 3.8, tx + 1.8, by - 3.7], 0.5, '#8e7a54', false)
      g.st([tx - 1.4, by - 2.2, tx + 0.6, by - 2.2], 0.5, '#8e7a54', false)
      return true
    }
    case 'kartac': {
      // altın kar tacı: üç sivri uçlu altın taç, uçlarda buz mavisi taş ve kar tanesi oyması
      const cx = mid
      const by = top + 4.4
      const R = 11.6
      const hh = 8.6 * (0.7 + 0.3 * H.crown)
      blob(c, () => {
        g.m(cx - R, by)
        g.l(cx - R + 0.6, by - hh * 0.9)
        g.l(cx - R * 0.5, by - hh * 0.34)
        g.l(cx, by - hh * 1.5)
        g.l(cx + R * 0.5, by - hh * 0.34)
        g.l(cx + R - 0.6, by - hh * 0.9)
        g.l(cx + R, by)
        g.q(cx, by + 2, cx - R, by)
      }, '#f0c548', { color: '#b48a1c', dx: -3, dy: -1.4 })
      g.fine(cx - R + 2, by - hh * 0.3, cx - R * 0.6, by - hh * 0.7, cx - R * 0.5, by - hh * 0.4, 0.8, 'rgba(255,255,255,0.55)')
      for (const [a, b] of [[cx - R + 0.6, by - hh * 0.9], [cx, by - hh * 1.5], [cx + R - 0.6, by - hh * 0.9]] as const) {
        blob(c, () => g.ell(a, b - 0.4, 1.5, 1.5), '#bfe6fa', { color: '#6aaed6', dx: -0.4, dy: -0.3 })
        g.dot(a - 0.4, b - 0.9, 0.4, GLOSS)
      }
      if (!H.rear) flake(g, cx, by - hh * 0.4, 2, 0.5, '#fff6d0')
      return true
    }
    case 'gondolcu': {
      // gondolcu şapkası: düz hasır boater, kırmızı-lacivert kurdele, arkada uçuşan iki kurdele ucu
      const cx = mid
      const by = top + 4.6
      const R = 10.6
      const H2 = 12.4 * (0.6 + 0.4 * H.crown)
      blob(c, () => {
        g.m(cx - R - 4, by + 1)
        g.q(cx - R - 4, by - 2.8, cx - 2, by - 2.8)
        g.q(cx + R + 4, by - 2.8, cx + R + 4.2, by + 1)
        g.q(cx + R + 4, by + 4.6, cx, by + 4.6)
        g.q(cx - R - 4, by + 4.6, cx - R - 4, by + 1)
      }, '#dcc888', { color: '#b09858', dx: 0, dy: 1.6 })
      blob(c, () => {
        g.m(cx - R, by)
        g.l(cx - R + 0.5, by - H2 * 0.92)
        g.q(cx, by - H2 * 1.08, cx + R - 0.5, by - H2 * 0.92)
        g.l(cx + R, by)
        g.q(cx, by + 1.8, cx - R, by)
      }, '#ecd9a0', { color: '#c0a868', dx: -3, dy: -1 })
      g.st([cx - R + 0.2, by - 1.2, cx, by - 0.2, cx + R - 0.2, by - 1.2], 2.6, '#c8303a')
      g.st([cx - R + 0.2, by - 3, cx, by - 2, cx + R - 0.2, by - 3], 0.8, '#2e3c74', false)
      for (let i = -3; i <= 3; i++) g.fine(cx + i * 3, by - H2 * 0.9, cx + i * 3, by - 5, cx + i * 3, by - 3.4, 0.35, 'rgba(160,130,70,0.45)')
      for (const [k, col] of [[0, '#c8303a'], [1, '#2e3c74']] as const) {
        const x0 = cx - R + 0.8
        g.st([x0, by - 0.4 + k, x0 - 5, by + 3 + k * 2 + sway * 0.5, x0 - 7.6, by + 7.4 + k * 2.2 + sway * 0.9], 1.5, col)
      }
      g.fine(cx - R + 2.4, by - H2 * 0.42, cx - R + 2.5, by - H2 * 0.7, cx - R + 2.8, by - H2 * 0.82, 1.5, 'rgba(255,255,255,0.45)')
      return true
    }
    case 'bambu': {
      // bambu şapka: geniş koni, örgü şeritleri, çenenin altından geçen kırmızı bağ
      const cx = mid
      const by = top + 5.2
      const R = 19
      const H2 = 15.6 * (0.6 + 0.4 * H.crown)
      const cone = () => {
        g.m(cx - R, by + 2)
        g.q(cx - R * 0.34, by - H2 * 0.26, cx, by - H2)
        g.q(cx + R * 0.34, by - H2 * 0.26, cx + R, by + 2)
        g.q(cx, by + 4.6, cx - R, by + 2)
      }
      g.st([cx - 11, by + 2.4, cx - 12, H.chin - 5], 0.8, '#c8303a', false)
      g.st([cx + 11, by + 2.4, cx + 11.6, H.chin - 5], 0.8, '#c8303a', false)
      blob(c, cone, '#dcc47e', { color: '#a88c48', dx: -4, dy: -1.6 })
      c.save()
      c.beginPath()
      cone()
      c.closePath()
      c.clip()
      for (let i = 1; i <= 4; i++) g.fine(cx - R, by + 2 - i * 0.2, cx, by - H2 * (0.1 + i * 0.2) - 4, cx + R, by + 2 - i * 0.2, 0.5, 'rgba(140,108,50,0.5)')
      for (let i = -3; i <= 3; i++) g.fine(cx, by - H2 + 0.6, cx + i * 3.2, by - H2 * 0.4, cx + i * 6.4, by + 2, 0.4, 'rgba(140,108,50,0.4)')
      g.fine(cx - R * 0.56, by - H2 * 0.12, cx - R * 0.3, by - H2 * 0.32, cx - 2, by - H2 * 0.8, 1.6, 'rgba(255,255,255,0.4)')
      c.restore()
      return true
    }
    case 'sombrero': {
      // sombrero: çok geniş kıvrık kenar, kırmızı-altın işlemeli yüksek tepe, kenarda ponponlar
      const cx = mid
      const by = top + 4.8
      const R = 11
      const BR = 21
      const H2 = 14 * (0.6 + 0.4 * H.crown)
      blob(c, () => {
        g.m(cx - BR, by - 2.4)
        g.q(cx - BR * 0.5, by + 3.8, cx, by + 3.4)
        g.q(cx + BR * 0.5, by + 3.8, cx + BR, by - 2.4)
        g.q(cx + BR * 0.6, by - 0.4, cx, by - 1.2)
        g.q(cx - BR * 0.6, by - 0.4, cx - BR, by - 2.4)
      }, '#d8b062', { color: '#a8803a', dx: 0, dy: 1.6 })
      for (let i = 0; i < 7; i++) {
        const u = i / 6
        const x = cx - BR + u * BR * 2
        const y = by - 2.4 + Math.sin(u * Math.PI) * 4.4
        g.dot(x, y + 0.6, 0.9, i % 2 ? '#f2c24e' : '#c8303a')
      }
      blob(c, () => {
        g.m(cx - R, by)
        g.bz(cx - R + 0.4, by - H2 * 1.1, cx + R - 0.4, by - H2 * 1.1, cx + R, by)
        g.q(cx, by + 1.2, cx - R, by)
      }, '#e2be72', { color: '#b08a42', dx: -3, dy: -1.4 })
      g.st([cx - R + 0.2, by - 1.4, cx, by - 0.4, cx + R - 0.2, by - 1.4], 2.4, '#c8303a')
      for (let i = -3; i <= 3; i++) g.dot(cx + i * 3, by - 1.2 + (3 - Math.abs(i)) * 0.18 - 0.6, 0.55, '#f2c24e')
      shine(c, g, cx, by, R, H2, 1.1, 1.6, 'rgba(255,255,255,0.4)')
      return true
    }
  }
  return false
}

const NEW_FACE: ReadonlySet<AccessoryId> = new Set<AccessoryId>(['yilgoz', 'geyikburun', 'karyanak', 'venedik', 'pekin', 'yarimcerceve'])

function faceNew(c: CanvasRenderingContext2D, id: AccessoryId, H: HeadFrame, an: Anim): boolean {
  const g = kit(c, H)
  const near = H.f - H.e
  const far = H.f + H.e
  const farR = (r: number) => r * H.fw
  const P = H.fw < 1
  switch (id) {
    case 'yilgoz': {
      // yeni yıl gözlüğü: altın çerçeveli iki yuvarlak cam, camlarda "2" ve "7"; cam pırıltılı
      const r1 = 4.8
      const r2 = Math.max(2.6, farR(4.8))
      // sola bakan yolcuda çizim aynalıdır: rakamlar geri çevrilir ve yer değiştirir, yıl hep düz okunur
      const m = c.getTransform?.()
      const dir = m && m.a * m.d - m.b * m.c < 0 ? -1 : 1
      const lens = (a: number, r: number, rx: number, digit: number[]) => {
        blob(c, () => g.ell(a, -0.4, rx, r), 'rgba(196,226,250,0.5)', { color: 'rgba(120,170,210,0.35)', dx: -1, dy: -0.8 })
        c.beginPath()
        g.m(a + rx, -0.4)
        g.ell(a, -0.4, rx, r)
        c.strokeStyle = '#e8b83a'
        c.lineWidth = 1.5 * g.k
        c.stroke()
        const sx = rx / r1
        g.st(digit.map((v, i) => (i % 2 ? -0.4 + v * 0.95 : a + dir * v * sx * 0.95)), 0.9, '#c8303a', false)
      }
      const two = [-2, -2.2, -0.6, -3, 1.2, -2, 1, -0.4, -2, 2, 2, 2]
      const seven = [-2, -2.4, 2, -2.4, 0.2, 2.6]
      g.st([near + r1, -0.6, (near + far) / 2, -1.6, far - r2, -0.6], 0.9, '#e8b83a')
      g.st([near - r1, -0.8, near - r1 - (P ? 7 : 3.4), -1.4], 1.1, '#e8b83a')
      if (!P) g.st([far + r2, -0.8, far + r2 + 3, -1.4], 1.1, '#e8b83a')
      lens(near, r1, r1, dir > 0 ? two : seven)
      lens(far, r2, r2, dir > 0 ? seven : two)
      const tw = 0.5 + 0.5 * Math.sin(an.t * 4)
      g.dot(near - 3.4, -3.6, 0.5 + tw * 0.3, '#fff6c8')
      g.dot(far + 2.6, 3, 0.4 + (1 - tw) * 0.3, '#fff6c8')
      return true
    }
    case 'geyikburun': {
      // parlayan geyik burnu: burnun ucunda kırmızı top, etrafında yumuşak kırmızı ışık halesi (saate bağlı nabız)
      const a = H.nx
      const b = H.ny
      const r = P ? 3 : 3.3
      const pulse = 0.7 + 0.3 * Math.sin(an.t * 3.2)
      const prev = c.globalAlpha
      c.globalAlpha = prev * 0.18 * pulse
      g.dot(a, b, r * 2.4, '#ff4a3a')
      c.globalAlpha = prev * 0.22 * pulse
      g.dot(a, b, r * 1.7, '#ff6a4a')
      c.globalAlpha = prev
      blob(c, () => g.ell(a, b, r, r), '#e8322e', { color: '#9a1a22', dx: -1, dy: -0.9 })
      g.dot(a - r * 0.35, b - r * 0.4, r * 0.3, GLOSS)
      g.dot(a + r * 0.4, b + r * 0.4, r * 0.14, 'rgba(255,200,180,0.7)')
      return true
    }
    case 'karyanak': {
      // kar tanesi yanak boyası: yanakta açık mavi kar tanesi, pembe allık ve minik beyaz noktalar
      const snow = (a: number, b: number, r: number) => {
        g.dot(a, b + 0.4, r * 1.5, 'rgba(240,130,150,0.28)')
        flake(g, a, b, r, 0.55, '#6ab8f0')
        g.dot(a, b, r * 0.22, '#f4faff')
        g.dot(a + r * 1.2, b - r * 0.9, 0.35, '#f4faff')
      }
      snow(P ? near - 2.4 : near - 3, 6.4, P ? 1.8 : 2.1)
      const farCheek = cheekSeen(H)
      if (farCheek) snow(P ? far + 0.4 : far + 3, 6.2, (P ? 1.2 : 2.0) * farCheek)
      return true
    }
    case 'venedik': {
      // karnaval maskesi: gözleri saran krem-altın yarım maske, kıvrık altın süs, köşede kırmızı tüy
      const x0 = near - 6.6
      const x1 = far + (P ? 3.4 : 6.4)
      const xm = (x0 + x1) / 2
      const mask = () => {
        g.m(x0, -4.2)
        g.q(xm, -7.8, x1, -4.2)
        g.q(x1 + 1.4, 0.4, x1 - 1.2, 3.6)
        g.q(xm + 2.4, 1.8, xm, 3.4)
        g.q(xm - 2.4, 1.8, x0 + 1.2, 3.6)
        g.q(x0 - 1.4, 0.4, x0, -4.2)
      }
      g.st([x0, -1.4, x0 - (P ? 7 : 3.6), -2.4], 1.1, '#8a2a3a')
      if (!P) g.st([x1, -1.4, x1 + 3.4, -2.4], 1.1, '#8a2a3a')
      // tüy
      const fx = x1 - 1.4
      blob(c, () => {
        g.m(fx, -5.6)
        g.q(fx + 4.4, -11, fx + 9 + sway(an) * 0.5, -10)
        g.q(fx + 5.4, -7, fx + 0.8, -4.4)
      }, '#d63a4e', { color: '#9a2234', dx: -0.6, dy: 0 })
      g.fine(fx + 0.6, -5.2, fx + 4.4, -8.6, fx + 8, -9.6, 0.4, '#f6c0c8')
      blob(c, mask, '#f4ecd6', { color: '#cdbd96', dx: -2, dy: -0.8 })
      const eye = (a: number, rx: number) => {
        blob(c, () => g.ell(a, -0.4, rx, 2.3), '#3a2a3e')
        g.dot(a - rx * 0.3, -1.2, 0.5, GLOSS)
      }
      eye(near, 2.7)
      eye(far, Math.max(1.6, farR(2.7)))
      g.fine(x0 + 1.2, -5.2, xm - 4, -6.6, xm - 0.6, -5.4, 0.6, '#d8a83a')
      g.fine(x1 - 1.2, -5.2, xm + 4, -6.6, xm + 0.6, -5.4, 0.6, '#d8a83a')
      g.fine(x0 + 1.4, 1.6, x0 + 3, 3, x0 + 5.4, 1.4, 0.55, '#d8a83a')
      g.dot(xm, -3.4, 0.8, '#d8a83a')
      return true
    }
    case 'pekin': {
      // Pekin operası boyası: gözlerden şakağa uzanan kırmızı kanat çizgileri, yanakta üç kısa çizgi
      for (const [a, k] of [[near, 1], [far, H.fw]] as const) {
        if (P && a === far) continue
        const out = a === near ? -1 : 1
        g.st([a - out * 3.2 * k, -3.4, a + out * 5.4 * k, -6.8, a + out * 8 * k, -9.4 * (P ? 0.8 : 1)], 1.3, '#d4283a', false)
        g.st([a - out * 3 * k, 2.6, a + out * 4.6 * k, 3.2], 0.8, '#d4283a', false)
      }
      g.dot((near + far) / 2, -6.6, 0.8, '#d4283a')
      g.fine(P ? near - 3.4 : near - 5, 7, P ? near - 2 : near - 3.4, 7.6, P ? near - 0.8 : near - 1.8, 7.2, 0.6, '#d4283a')
      return true
    }
    case 'yarimcerceve': {
      // yarım çerçeve gözlük: burnun ucuna inen yarım ay camlar, ince altın çerçeve, cam parıltısı
      const r1 = 4.6
      const r2 = Math.max(2.6, farR(4.6))
      const half = (a: number, r: number) => {
        c.beginPath()
        g.m(a - r, 0.4)
        g.l(a + r, 0.4)
        g.q(a + r, 5.8, a, 5.8)
        g.q(a - r, 5.8, a - r, 0.4)
        c.closePath()
        c.fillStyle = 'rgba(200,228,250,0.4)'
        c.fill()
        c.strokeStyle = INK
        c.lineWidth = 2.4 * g.k
        c.lineJoin = 'round'
        c.stroke()
        c.strokeStyle = '#d6a43a'
        c.lineWidth = 1 * g.k
        c.stroke()
      }
      g.st([near + r1, 0.4, (near + far) / 2, -0.4, far - r2, 0.4], 0.8, '#d6a43a')
      g.st([near - r1, 0.6, near - r1 - (P ? 7 : 3.2), -0.6], 0.9, '#d6a43a')
      if (!P) g.st([far + r2, 0.6, far + r2 + 3, -0.6], 0.9, '#d6a43a')
      half(near, r1)
      half(far, r2)
      g.fine(near - 2.8, 1.8, near - 2.4, 3.6, near - 0.8, 4.6, 0.9, GLOSS)
      return true
    }
  }
  return false
}

const sway = (an: Anim) => Math.sin(an.t * (an.moving ? 11 : 1.8) - 0.8) * (an.moving ? 1.2 : 0.5)

/**
 * Yeni sırt eşyaları: yerel koordinatta çizilir, (0, 0) omuzun arkasındaki bağlantı noktasıdır, eşya aşağı ve sola (x < 0) uzanır.
 * Oyun (heroDraw) olduğu gibi, portre ölçekle (`inPortrait`) kullanır: iki yerde tek yazım.
 */
const NEW_BACK: ReadonlySet<AccessoryId> = new Set<AccessoryId>(['camsirt', 'hediye', 'kizak', 'isik', 'narcanta', 'termos', 'sorf', 'bavul', 'trompet'])

/** sırt askılarının rengi (öne taşan ince şerit: oyunda ve portrede aynı) */
const BACK_STRAP: Partial<Record<AccessoryId, string>> = { camsirt: '#5a3a24', hediye: '#f2c24e', kizak: '#c8303a', isik: '#2a5a3a', narcanta: '#7a1426', termos: '#5a3a24', sorf: '#f4f0e6', bavul: '#5a3a24', trompet: '#6a4a20' }

function backNew(c: CanvasRenderingContext2D, id: AccessoryId, t: number, flow: number): boolean {
  const moving = flow > 0.5
  switch (id) {
    case 'camsirt': {
      // yılbaşı çamı: sırtta duran minik çam; üç kat dal, altın yıldız, kırmızı-altın süsler, yanıp sönen ışıklar
      blob(c, () => c.roundRect(-10.6, 22.6, 5.2, 5, 1), '#7a4e2a', { color: '#4e301a', dx: -1, dy: 0 })
      const tier = (cy: number, hw: number, h: number, fill: string) =>
        blob(c, () => {
          c.moveTo(-8, cy - h)
          c.quadraticCurveTo(-8 + hw * 0.4, cy - h * 0.4, -8 + hw, cy)
          c.quadraticCurveTo(-8, cy + 2.4, -8 - hw, cy)
          c.quadraticCurveTo(-8 - hw * 0.4, cy - h * 0.4, -8, cy - h)
        }, fill, { color: '#1e4a28', dx: -2.4, dy: -0.8 })
      tier(22.6, 13.4, 14, '#357a42')
      tier(13.2, 11, 13, '#3f8a4a')
      tier(4.6, 8.4, 12, '#4a9a52')
      g1(c, -8, -9.6, 3, '#f2c24e')
      // süsler
      for (const [x, y, col] of [[-12, 20, '#d63a3e'], [-3.6, 17.6, '#f2c24e'], [-9, 10.6, '#d63a3e'], [-13.6, 14, '#f2c24e'], [-4, 8.6, '#7ac8f0'], [-8, 2.6, '#d63a3e']] as const) {
        g1(c, x, y, 1.4, col)
        c.beginPath()
        c.arc(x - 0.4, y - 0.5, 0.4, 0, TAU)
        c.fillStyle = GLOSS
        c.fill()
      }
      for (let i = 0; i < 5; i++) {
        const x = [-6, -11, -8, -5, -12][i]
        const y = [22, 6, 15, 12, 17][i]
        const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 3.4 + i * 1.7))
        const prev = c.globalAlpha
        c.globalAlpha = prev * 0.3 * a
        c.beginPath()
        c.arc(x, y, 2.6, 0, TAU)
        c.fillStyle = '#ffd36a'
        c.fill()
        c.globalAlpha = prev
        c.beginPath()
        c.arc(x, y, 0.7, 0, TAU)
        c.fillStyle = a > 0.6 ? '#fff4c0' : '#d8b86a'
        c.fill()
      }
      return true
    }
    case 'hediye': {
      // hediye paketi: sırtta taşınan kırmızı kutu, altın kurdele ve kocaman fiyonk
      c.save()
      c.rotate(-0.1)
      blob(c, () => c.roundRect(-21, 1, 19, 20, 1.4), '#d8403a', { color: '#9a2430', dx: -3, dy: -1 })
      blob(c, () => c.roundRect(-22.4, -2.6, 22, 5.4, 1.2), '#e2524a', { color: '#a82a34', dx: -2, dy: -0.6 })
      stroke(c, [-11.6, 2.8, -11.6, 21], 3.2, '#f2c24e')
      stroke(c, [-22, 0.2, -1.6, 0.2], 2.6, '#f2c24e')
      stroke(c, [-12.6, 1, -12.6, 21], 0.7, 'rgba(255,248,210,0.65)', false)
      const bow = (k: number) =>
        blob(c, () => {
          c.moveTo(-11.6, -2.6)
          c.bezierCurveTo(-11.6 + k * 4, -11, -11.6 + k * 10, -8.4, -11.6 + k * 8, -3.6)
          c.bezierCurveTo(-11.6 + k * 6, -1.2, -11.6 + k * 2.4, -2, -11.6, -2.6)
        }, '#f6cc58', { color: '#c0902a', dx: -1, dy: -0.4 })
      bow(-1)
      bow(1)
      blob(c, () => c.arc(-11.6, -2.8, 1.8, 0, TAU), '#e8b434', { color: '#b0801c', dx: -0.5, dy: -0.4 })
      c.restore()
      return true
    }
    case 'kizak': {
      // ahşap kızak: sırtta dik duran, ucu kıvrık iki demir kızak teli ve kırmızı boyalı tahtalar
      c.save()
      c.rotate(-0.12)
      for (const x of [-16.6, -4.6]) {
        c.beginPath()
        c.moveTo(x, 26)
        c.lineTo(x, -8)
        c.quadraticCurveTo(x, -14, x + 3.4, -14.6)
        c.strokeStyle = INK
        c.lineWidth = 3
        c.lineCap = 'round'
        c.stroke()
        c.strokeStyle = '#8a96b0'
        c.lineWidth = 1.6
        c.stroke()
      }
      for (const [i, y] of [-5, 3, 11, 19].entries()) {
        blob(c, () => c.roundRect(-18.4, y, 15.6, 5.4, 1), i % 2 ? '#c8864a' : '#d8964e', { color: '#8e5a2a', dx: -1.6, dy: -0.5 })
      }
      stroke(c, [-17.6, 0.4, -4.6, 0], 0.7, 'rgba(255,230,190,0.5)', false)
      stroke(c, [-4.6, -14.4, -1, -19, 2, -20], 1.1, '#c8303a')
      c.restore()
      return true
    }
    case 'isik': {
      // ışık zinciri: omuzdan sırta dolanan yeşil kablo, renkli ampuller sırayla parlar
      const pts: [number, number][] = []
      for (let i = 0; i <= 28; i++) {
        const u = i / 28
        const ang = -1.2 + u * 5.4
        pts.push([-10.4 + Math.cos(ang) * 9.4, 10 + Math.sin(ang) * 15])
      }
      c.beginPath()
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.strokeStyle = INK
      c.lineWidth = 2.6
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.stroke()
      c.strokeStyle = '#2a5a3a'
      c.lineWidth = 1.2
      c.stroke()
      const cols = ['#ff5a4a', '#ffd04a', '#5ac8ff', '#6adc7a', '#ff8ad8']
      for (let i = 0; i < 10; i++) {
        const [x, y] = pts[2 + Math.round((i / 9) * 24)]
        const col = cols[i % 5]
        const a = 0.55 + 0.45 * Math.sin(t * (moving ? 6 : 2.6) + i * 1.3)
        const prev = c.globalAlpha
        c.globalAlpha = prev * 0.28 * a
        c.beginPath()
        c.arc(x, y + 1.6, 3.4, 0, TAU)
        c.fillStyle = col
        c.fill()
        c.globalAlpha = prev
        blob(c, () => c.ellipse(x, y + 1.4, 1.1, 1.6, 0, 0, TAU), col, { color: 'rgba(0,0,0,0.25)', dx: -0.3, dy: -0.3 })
        c.beginPath()
        c.arc(x - 0.3, y + 0.8, 0.35, 0, TAU)
        c.fillStyle = GLOSS
        c.fill()
      }
      return true
    }
    case 'narcanta': {
      // nar çantası: sırtta asılı iri nar; tepede kırmızı taç, yanında çatlak içinden yakut taneler
      blob(c, () => c.ellipse(-11, 13, 10.8, 11.4, 0, 0, TAU), '#c8263a', { color: '#8e1428', dx: -3.4, dy: -1.4 })
      blob(c, () => {
        c.moveTo(-14.6, 3.6)
        c.lineTo(-13.4, -1.6)
        c.lineTo(-11.6, 2.4)
        c.lineTo(-9.6, -2.6)
        c.lineTo(-8, 2.6)
        c.lineTo(-6.2, -0.6)
        c.lineTo(-5.6, 4.4)
        c.quadraticCurveTo(-10, 2, -14.6, 3.6)
      }, '#a81c30', { color: '#701020', dx: -0.8, dy: 0 })
      // çatlak ve taneler
      blob(c, () => {
        c.moveTo(-8.4, 11)
        c.quadraticCurveTo(-4.4, 12.6, -3.2, 17.6)
        c.quadraticCurveTo(-6.4, 18.6, -8.8, 16.4)
      }, '#f4d8c8', { color: '#d0a890', dx: -0.6, dy: 0 })
      for (const [x, y] of [[-6.8, 13.4], [-4.8, 15.2], [-7.2, 16.2], [-5.4, 17.2]] as const) {
        c.beginPath()
        c.arc(x, y, 1, 0, TAU)
        c.fillStyle = '#d4183a'
        c.fill()
        c.beginPath()
        c.arc(x - 0.3, y - 0.3, 0.3, 0, TAU)
        c.fillStyle = GLOSS
        c.fill()
      }
      stroke(c, [-15.6, 9, -15, 14, -13.4, 19], 1.2, 'rgba(255,200,200,0.5)', false)
      return true
    }
    case 'termos': {
      // sıcak çikolata termosu: çikolata kahvesi gövde, krem bardak kapak, kırmızı bant; kapaktan buhar tüter
      blob(c, () => c.roundRect(-16, 0, 11.6, 25, 3), '#6a3a24', { color: '#432216', dx: -2.6, dy: -0.6 })
      blob(c, () => c.roundRect(-16.4, -6.4, 12.4, 7.2, 2.2), '#f0e4cc', { color: '#c8b894', dx: -2, dy: -0.6 })
      stroke(c, [-16, 8, -4.4, 8], 2.6, '#d63a3e')
      stroke(c, [-16, 18.4, -4.4, 18.4], 1, '#e8c890', false)
      stroke(c, [-14.4, 11, -14.4, 23], 1, 'rgba(255,220,190,0.4)', false)
      for (let i = 0; i < 2; i++) {
        const ph = t * 1.6 + i * 2.2
        const rise = (ph % 3) / 3
        const x = -10.6 + i * 3.4 + Math.sin(ph * 2) * 1.2
        const prev = c.globalAlpha
        c.globalAlpha = prev * (1 - rise) * 0.65
        c.beginPath()
        c.moveTo(x, -8 - rise * 5)
        c.quadraticCurveTo(x + 2, -11 - rise * 5, x, -14 - rise * 5)
        c.strokeStyle = '#f4f0ec'
        c.lineWidth = 1.2
        c.lineCap = 'round'
        c.stroke()
        c.globalAlpha = prev
      }
      return true
    }
    case 'sorf': {
      // sörf tahtası: sırtta hafif eğik uzun turkuaz tahta, mercan şerit, ortada beyaz omurga, altta küçük kanat
      c.save()
      c.rotate(-0.26)
      const board = () => {
        c.moveTo(-10, -36)
        c.bezierCurveTo(-1.6, -30, -1.2, -2, -2.4, 24)
        c.quadraticCurveTo(-10, 29, -17.6, 24)
        c.bezierCurveTo(-18.8, -2, -18.4, -30, -10, -36)
      }
      blob(c, board, '#33b8c4', { color: '#1c7c88', dx: -3, dy: -1 })
      c.save()
      c.beginPath()
      board()
      c.closePath()
      c.clip()
      stroke(c, [-22, -12, 4, -15], 4, '#f08a5a', false)
      stroke(c, [-22, -5, 4, -8], 1.2, '#f6f0e0', false)
      c.restore()
      stroke(c, [-10, -33, -10, 24], 0.9, '#f4f8f8', false)
      stroke(c, [-15, -26, -14.4, -4], 1.3, 'rgba(255,255,255,0.4)', false)
      blob(c, () => {
        c.moveTo(-12.4, 25)
        c.lineTo(-10, 31)
        c.lineTo(-7.6, 25)
      }, '#2a3a56', { color: '#161e30', dx: -0.6, dy: 0 })
      c.restore()
      return true
    }
    case 'bavul': {
      // seyyah bavulu: kahverengi deri, pirinç köşe ve kilitler, üstte tutamak, kapakta damga etiketleri
      c.save()
      c.rotate(-0.08)
      stroke(c, [-16, 1, -15.4, -3, -7, -3, -6.4, 1], 1.4, '#3a2418')
      blob(c, () => c.roundRect(-22, 1, 21, 23, 2.2), '#9a5e34', { color: '#6a3a1c', dx: -3, dy: -1 })
      stroke(c, [-22, 12, -1, 12], 0.9, '#6a3a1c', false)
      for (const x of [-18.6, -4.4]) stroke(c, [x, 1, x, 24], 1.2, '#7a4a28', false)
      for (const [x, y] of [[-21.2, 2.2], [-1.8, 2.2], [-21.2, 22.8], [-1.8, 22.8]] as const) {
        blob(c, () => c.arc(x, y, 1.5, 0, TAU), '#d8a83a', { color: '#9a7418', dx: -0.4, dy: -0.4 })
      }
      blob(c, () => c.roundRect(-13.4, 9.6, 4.4, 4.6, 0.8), '#d8a83a', { color: '#9a7418', dx: -0.6, dy: 0 })
      // etiketler
      blob(c, () => c.roundRect(-19, 14.6, 5.6, 4.6, 0.8), '#f0e4cc')
      blob(c, () => c.arc(-6.6, 17.4, 2.5, 0, TAU), '#d63a3e', { color: '#9a2230', dx: -0.6, dy: -0.4 })
      blob(c, () => c.roundRect(-11.4, 17, 4.4, 4, 0.8), '#4a8fd0')
      stroke(c, [-18, 16.6, -14.8, 16.6], 0.5, '#9a7a5a', false)
      c.restore()
      return true
    }
    case 'trompet': {
      // caz trompeti: sırtta dik duran pirinç trompet; üstte açılan çan, ortada üç valf, altta iç içe halka borular
      const brass = '#e6b43a'
      c.save()
      c.rotate(-0.12)
      blob(c, () => {
        c.moveTo(-17, -22)
        c.quadraticCurveTo(-18, -9, -13.4, -4)
        c.lineTo(-8.6, -4)
        c.quadraticCurveTo(-4, -9, -5, -22)
        c.quadraticCurveTo(-11, -26, -17, -22)
      }, brass, { color: '#a87a1c', dx: -3, dy: -0.8 })
      blob(c, () => c.ellipse(-11, -22.4, 6, 1.9, 0, 0, TAU), '#f6d46a', { color: '#c8982a', dx: -1, dy: -0.4 })
      // borular
      c.beginPath()
      c.roundRect(-17, 6, 13, 16, 5)
      c.strokeStyle = INK
      c.lineWidth = 4.2
      c.stroke()
      c.strokeStyle = brass
      c.lineWidth = 2.4
      c.stroke()
      stroke(c, [-13.4, -4, -13.4, 14], 2.4, brass)
      stroke(c, [-8.6, -4, -8.6, 8], 2.4, brass)
      stroke(c, [-11, 22, -11, 27], 1.8, brass)
      stroke(c, [-12.6, 27.4, -9.4, 27.4], 2.2, '#c8982a')
      for (const x of [-15, -11, -7]) {
        stroke(c, [x, 3, x, 11], 1.3, '#cfd6e2')
        blob(c, () => c.arc(x, 2.2, 1.1, 0, TAU), '#f4f4ec')
      }
      stroke(c, [-16, -16, -15.6, -8], 1.2, 'rgba(255,248,200,0.7)', false)
      c.restore()
      return true
    }
  }
  return false
}

/** küçük süs topu (yılbaşı çamı) */
function g1(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  blob(c, () => c.arc(x, y, r, 0, TAU), fill, { color: 'rgba(0,0,0,0.22)', dx: -r * 0.4, dy: -r * 0.3 })
}

/** sırt eşyasını portre kadrajına yerleştirir: (ox, oy) omuz noktası, s ölçek; dış hat kalınlığı ve gölge kutusu ölçekle telafi edilir */
function inPortrait(c: CanvasRenderingContext2D, id: AccessoryId, ox: number, oy: number, s: number, rot: number): boolean {
  const ink = getInkWidth()
  c.save()
  c.translate(ox, oy)
  c.rotate(rot)
  c.scale(s, s)
  setInkWidth(ink / s)
  setShadeBox([-160, -160, 320, 320])
  const ok = backNew(c, id, 0.8, 0)
  setShadeBox([-60, -80, 220, 280])
  setInkWidth(ink)
  c.restore()
  return ok
}
