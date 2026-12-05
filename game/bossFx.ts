/**
 * Boss atışlarının ve işaretlerinin çizimi, ekran çözünürlüğünde (5 Aralık 2026, kullanıcı: atışlar çok daha iyi olsun).
 * Eskiden mermiler ön tamponda piksel top olarak çiziliyordu; artık boyalı vektör: arkasında hızından türeyen iz, yumuşak
 * hale, dönen küçük parıltı. Düşeceği yerde büyüyen gölge, işaret anında yerde okunur hedef halkası (atış, yağmur, üçlü
 * atış) ve yer dalgasından önce iki yana açılan oklar. Hepsi saate ve konuma bağlı (kare başına rastgelelik yok), mermi başına
 * birkaç dolgu: bütçe ön tampon topuyla aynı düzeyde. Kural ve temas değişmez; yalnız çizim.
 */
import { BOSS, type Boss } from './boss'
import { cbc } from './colorBlind'
import type { Projectile } from './sim'
import type { CityKey } from './types'

type Ctx = CanvasRenderingContext2D

/** şehre özgü mermi rengi [dolgu, ayrıntı]: yoksa şehrin vurgu rengi */
const SHOT: Partial<Record<CityKey, [string, string]>> = {
  zonguldak: ['#2a2630', '#f2a12e'],
  aksaray: ['#efe4cc', '#b8302e'],
  hakkari: ['#9fd8f2', '#e8f8ff'],
  // Su Çarkı kova suyu (mavi damla); Kanatlı Denizatı inci (sedef); Yaban Keçisi karlı kaya (gri, tepesi kar); Büryan Kuyusu köz
  sakarya: ['#9fd8f2', '#e8f8ff'],
  usak: ['#f8f2e6', '#c8b8a4'],
  nigde: ['#8a8494', '#f4f8ff'],
  siirt: ['#3a2420', '#ff7a2a'],
  // Raman Tulumbası: kara petrol damlası (parıltısı yağ yeşili)
  batman: ['#1e1a1c', '#8ac0a0'],
  ankara: ['#f4efe2', '#b8302e'],
  nevsehir: ['#c9a46a', '#7a5a34'],
  sivas: ['#d8f2ff', '#ffffff'],
  erzurum: ['#f4f8ff', '#bcd8f0'],
  kayseri: ['#f2d9a8', '#c8553d'],
  // Dupnisa Sarkıtı damlataş (kireç kremi, su mavisi)
  kirklareli: ['#e8dcc0', '#8ac8e0'],
  // Kerkenes Grifonu sur taşı (gri bej); Divle Obruğu volkan taşı (kızıl kahve); Raman Tulumbası ham petrol damlası (kara, mor iz)
  yozgat: ['#b8ad9c', '#6e6458'],
  karaman: ['#9a6a52', '#e0c09a'],
  // Söğüt Çınarı Osmaneli ayvası (ayva sarısı, yaprak yeşili)
  bilecik: ['#f2c94a', '#6e8e34'],
  // Ağrı Fırtınası buz kristali (buz mavisi, beyaz); Karatepe Aslanı bazalt (koyu gri, ılık taş)
  igdir: ['#c4e8ff', '#5a8ad0'],
  osmaniye: ['#57525f', '#c8b49a'],
  // Tuz Golemi tuz kristali (pembemsi tuz beyazı, parıltısı buz mavisi)
  cankiri: ['#f4e4e0', '#bfe4f2'],
  // Bozkır Hortumu toz topu (bozkır sarısı, koyu toprak); Murat Kartalı tüy (koyu kahve, altın); Ravanda Mancınığı kireç taşı gülle
  kirsehir: ['#dcb878', '#8a6236'],
  mus: ['#6a4428', '#f0c860'],
  kilis: ['#e2d6b8', '#8a7a5a'],
  // Termal Kurnası kaynar su damlası (sıcak su mavisi, buhar beyazı)
  yalova: ['#8fd4e8', '#fff8f0'],
  // Bartın Mavnası kereste takozu (çam sarısı, kabuk kahvesi)
  bartin: ['#d8a862', '#6a4626'],
  // Dökümhane Potası kıvılcımı (eriyik demir turuncusu, beyaz-sarı kor)
  kirikkale: ['#ff7a1e', '#fff0a8'],
  // Cudi Gemisi kalası ve tufan dalgası (eski meşe kahvesi, katran karası iz)
  sirnak: ['#8a5a32', '#2e221a'],
}

/** '#rrggbb' + saydamlık */
function rgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`
}

/** dört kollu küçük parıltı */
function sparkle(c: Ctx, x: number, y: number, r: number, rot: number, color: string) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    c.lineTo(Math.cos(a + Math.PI / 4) * r * 0.28, Math.sin(a + Math.PI / 4) * r * 0.28)
  }
  c.closePath()
  c.fill()
  c.restore()
}

/** yerde hedef halkası: nabızlı elips, iki ucunda işaret, üstünde aşağı bakan ok (renk körü için şekil de söyler) */
function target(c: Ctx, x: number, y: number, sc: number, t: number, k: number) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 14)
  const red = cbc('#e5484d')
  const r = (8 + 2 * pulse) * sc
  c.fillStyle = rgba(red, 0.16 + 0.12 * k)
  c.beginPath()
  c.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = rgba(red, 0.55 + 0.35 * k)
  c.lineWidth = Math.max(1, sc * 0.9)
  c.beginPath()
  c.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2)
  c.stroke()
  // aşağı bakan ok: yukarıdan iner gibi hafifçe oynar
  const ay = y - (9 + 2 * Math.sin(t * 9)) * sc
  c.fillStyle = rgba('#fff4dc', 0.85)
  c.strokeStyle = rgba('#3a1a20', 0.8)
  c.beginPath()
  c.moveTo(x, ay + 3 * sc)
  c.lineTo(x - 3 * sc, ay - 1 * sc)
  c.lineTo(x + 3 * sc, ay - 1 * sc)
  c.closePath()
  c.fill()
  c.stroke()
}

/**
 * İşaretin okunur hedefleri (`bossCues`): atışta düşeceği yer (oyuncuyla kayar), yağmurda sütun (yukarıdan inen soluk ışık
 * şeridi + yerde halka), üçlü atışta üç halka. Yer dalgasında boss'un iki yanında yere yayılan, dışa bakan oklar.
 * `cues` dünya pikseli x; (cx, cy) kamera, `sc` ölçek.
 */
export function drawBossCues(c: Ctx, b: Boss, cues: number[], cx: number, cy: number, sc: number, t: number) {
  if (b.state !== 'warn' || b.hidden) return
  const X = (x: number) => (x - cx) * sc
  const Y = (y: number) => (y - cy) * sc
  const fy = Y(b.floor - 0.5)
  // işaretin ilerleyişi: başta soluk, saldırıya yaklaştıkça koyulaşır (kalan süre bilinmez, saatten nabız yeter)
  const k = Math.min(1, Math.max(0, 1 - b.timer / 0.8))
  c.save()
  c.lineJoin = 'round'
  if (b.move === 'rain') {
    for (const x of cues) {
      // gökten inecek sütun: tepeden yere dek soluk sıcak şerit, kenarları ince
      const top = Y(b.floor - BOSS.rainDrop)
      c.fillStyle = rgba('#fff0c8', 0.1 + 0.1 * k)
      c.fillRect(X(x - 6), top, 12 * sc, fy - top)
      c.fillStyle = rgba(cbc('#e5484d'), 0.3 + 0.3 * k)
      c.fillRect(X(x - 6), top, 0.8 * sc, fy - top)
      c.fillRect(X(x + 5.2), top, 0.8 * sc, fy - top)
    }
  }
  for (const x of cues) target(c, X(x), fy, sc, t, k)
  if (b.move === 'sweep') {
    // yer dalgası gelecek: boss'un iki yanında yere yayılan üç ok, dışa doğru kayar
    const red = cbc('#e5484d')
    for (const d of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const u = (t * 1.6 + i / 3) % 1
        const ax = X(b.x + b.w / 2 + d * (b.w / 2 + 8 + u * 48))
        c.globalAlpha = Math.min(1, (1 - u) * 1.4) * (0.65 + 0.35 * k)
        c.fillStyle = rgba(red, 0.95)
        c.strokeStyle = rgba('#3a1a20', 0.8)
        c.lineWidth = Math.max(1, sc * 0.6)
        c.beginPath()
        c.moveTo(ax + d * 5.5 * sc, fy - 4 * sc)
        c.lineTo(ax - d * 2 * sc, fy - 8.5 * sc)
        c.lineTo(ax - d * 0.4 * sc, fy - 4 * sc)
        c.lineTo(ax - d * 2 * sc, fy + 0.5 * sc)
        c.closePath()
        c.fill()
        c.stroke()
      }
    }
    c.globalAlpha = 1
    // yerde iki yana uzanan çatlak ışığı: dalganın gideceği hat
    c.fillStyle = rgba('#fff0c8', 0.18 + 0.3 * k)
    c.fillRect(X(b.min), fy - 0.6 * sc, (b.max + b.w - b.min) * sc, 1.2 * sc)
    // gövdenin altında kabaran toz hattı
    c.fillStyle = rgba('#fff0d8', 0.25 + 0.25 * k)
    c.beginPath()
    c.ellipse(X(b.x + b.w / 2), fy, (b.w * 0.7 + 6 * k) * sc, 1.8 * sc, 0, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

/**
 * Boss mermileri: kavisli atış ve savrulan top, gökten düşen nesne (`kind: 'rain'`), yer dalgası ve şok dalgası (yerden
 * gidenler). Ok tuzağının oku ve havlu ön tamponda kalır (`render.ts`).
 */
export function drawBossShots(c: Ctx, shots: Projectile[], cx: number, cy: number, sc: number, t: number, city: CityKey, accent: string, snow: boolean) {
  const X = (x: number) => (x - cx) * sc
  const Y = (y: number) => (y - cy) * sc
  const [fill, detail] = SHOT[city] ?? [accent, '#fff4dc']
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  for (const q of shots) {
    if (q.towel || q.w <= 6) continue
    const px = q.x + q.w / 2
    const py = q.y + q.h / 2
    const vy = q.vy ?? 0
    const seed = (q.land ?? q.x) * 0.37
    if (q.land !== undefined && q.floor !== undefined) {
      // düşeceği yerde gölge: yaklaştıkça koyulaşır ve genişler; iki ucunda vurgu rengi
      const k = q.kind === 'rain' ? Math.max(0, Math.min(1, 1 - (q.floor - q.y - q.h) / BOSS.rainDrop)) : Math.max(0, Math.min(1, 1 - Math.abs(q.land - px) / 260))
      const hw = (7 + 4 * k) * sc
      c.fillStyle = `rgba(26,16,36,${(0.22 + 0.4 * k).toFixed(3)})`
      c.beginPath()
      c.ellipse(X(q.land), Y(q.floor - 0.6), hw, (1.3 + 0.8 * k) * sc, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = rgba(accent, 0.5 + 0.5 * k)
      c.fillRect(X(q.land) - hw - 0.6 * sc, Y(q.floor - 2.4), 1.2 * sc, 2 * sc)
      c.fillRect(X(q.land) + hw - 0.6 * sc, Y(q.floor - 2.4), 1.2 * sc, 2 * sc)
    }
    if (q.kind === 'wave' || (q.g !== undefined && q.g < 60 && !q.land) || (q.g === undefined && q.h <= 7)) {
      // yerden giden dalga: zeminden kabaran tepe, önünde köpük, ardında savrulan toz; gömüldükçe alçalır
      const ground = q.y + q.h + (q.kind === 'wave' ? 0 : 2)
      const fl = Math.round(ground / 16) * 16
      const hgt = Math.max(1.5, fl - q.y)
      const d = Math.sign(q.vx) || 1
      const base = Y(fl)
      const col = snow ? '#f4f8ff' : '#efe0c4'
      const body = snow ? '#bcd4ee' : '#c9a77a'
      const wob = Math.sin(t * 22 + seed) * 0.6
      // ardındaki toz: üç soluk top, geride küçülür
      for (let i = 1; i <= 3; i++) {
        c.fillStyle = rgba(col, 0.28 / i)
        c.beginPath()
        c.arc(X(px - d * (q.w * 0.5 + i * 4)), base - (hgt * 0.45 + i) * sc, (hgt * 0.5 - i * 0.6 + 1.5) * sc, 0, Math.PI * 2)
        c.fill()
      }
      c.fillStyle = body
      c.strokeStyle = rgba(snow ? '#5a7090' : '#6a4a2a', 0.9)
      c.lineWidth = Math.max(1, sc * 0.7)
      c.beginPath()
      c.moveTo(X(q.x - 1), base)
      c.quadraticCurveTo(X(px - d * 2), base - (hgt * 1.25 + wob) * sc, X(q.x + q.w + 1), base)
      c.closePath()
      c.fill()
      c.stroke()
      // ışıklı sırt ve önde köpük ucu
      c.fillStyle = rgba(col, 0.9)
      c.beginPath()
      c.ellipse(X(px - d * 1.5), base - hgt * 0.7 * sc, q.w * 0.28 * sc, hgt * 0.22 * sc, -d * 0.4, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = rgba('#ffffff', 0.8)
      c.beginPath()
      c.arc(X(px + d * q.w * 0.35), base - hgt * 0.55 * sc, 1.1 * sc, 0, Math.PI * 2)
      c.fill()
      continue
    }
    // havadan gelen: hızından türeyen iz (geçmiş konumlar), yumuşak hale, gövde, dönen parıltı
    const r = q.kind === 'rain' ? 5 : 4
    for (let i = 4; i >= 1; i--) {
      const dt = i * 0.022
      c.fillStyle = rgba(detail === '#ffffff' ? fill : detail, 0.22 * (1 - i / 5))
      c.beginPath()
      c.arc(X(px - q.vx * dt), Y(py - vy * dt), (r - i * 0.55) * sc, 0, Math.PI * 2)
      c.fill()
    }
    c.fillStyle = rgba(fill, 0.22)
    c.beginPath()
    c.arc(X(px), Y(py), (r + 3) * sc, 0, Math.PI * 2)
    c.fill()
    if (q.kind === 'rain') {
      // düşen nesne: aşağı sivrilen damla/torba biçimi, üstünde hız çizgileri
      c.strokeStyle = rgba('#ffffff', 0.45)
      c.lineWidth = Math.max(1, sc * 0.6)
      for (const o of [-2.5, 0, 2.5]) {
        c.beginPath()
        c.moveTo(X(px + o), Y(py - r - 2))
        c.lineTo(X(px + o), Y(py - r - 2 - Math.min(10, vy * 0.03)))
        c.stroke()
      }
      c.fillStyle = fill
      c.strokeStyle = '#1e1626'
      c.lineWidth = Math.max(1, sc * 0.8)
      c.beginPath()
      c.moveTo(X(px), Y(py + r + 1))
      c.quadraticCurveTo(X(px + r + 1), Y(py), X(px), Y(py - r))
      c.quadraticCurveTo(X(px - r - 1), Y(py), X(px), Y(py + r + 1))
      c.closePath()
      c.fill()
      c.stroke()
      c.fillStyle = detail
      c.fillRect(X(px - 2), Y(py - 0.5), 4 * sc, 1 * sc)
    } else {
      c.fillStyle = fill
      c.strokeStyle = '#1e1626'
      c.lineWidth = Math.max(1, sc * 0.8)
      c.beginPath()
      c.arc(X(px), Y(py), r * sc, 0, Math.PI * 2)
      c.fill()
      c.stroke()
      // gölgede serin yarım ay, ayrıntı şeridi
      c.fillStyle = 'rgba(40,24,60,0.25)'
      c.beginPath()
      c.arc(X(px + 0.8), Y(py + 0.8), (r - 1) * sc, 0, Math.PI)
      c.fill()
      c.fillStyle = detail
      c.fillRect(X(px - 1.5), Y(py + 0.6), 3 * sc, 0.9 * sc)
    }
    c.fillStyle = 'rgba(255,255,255,0.75)'
    c.beginPath()
    c.arc(X(px - 1.4), Y(py - 1.6), 1.1 * sc, 0, Math.PI * 2)
    c.fill()
    sparkle(c, X(px - r * 0.6), Y(py - r * 0.8), 2.4 * sc, t * 5 + seed, 'rgba(255,248,226,0.9)')
  }
  c.restore()
}
