type Ctx = CanvasRenderingContext2D
const PI = Math.PI
const TAU = 2 * PI
const PEARL = '#fff8dd'

/** Çiftin rengi, kenarı ve halesi. Renkten bağımsız işaret, merkezdeki sabit nokta sayısı. */
export const PORTAL_COLORS: Record<number, [string, string, string]> = {
  1: ['#4fd6cc', '#1f8a84', 'rgba(79,214,204,0.22)'],
  2: ['#ff8a6a', '#b84a32', 'rgba(255,138,106,0.22)'],
  3: ['#f6c651', '#a87a1c', 'rgba(246,198,81,0.22)'],
}

function ring(c: Ctx, rx: number, ry: number, color: string, width: number, from = 0, sweep = TAU) {
  c.beginPath()
  c.ellipse(0, 0, rx, ry, 0, from, from + sweep)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

function stone(c: Ctx, x: number, y: number, size: number) {
  c.moveTo(x, y - size)
  c.lineTo(x + size * 0.75, y)
  c.lineTo(x, y + size)
  c.lineTo(x - size * 0.75, y)
  c.closePath()
}

/** Karşılıklı iki ışık aynı çiftte aynı fazda döner. Meydan kemerinde de aynı motif kullanılır. */
function runners(c: Ctx, rx: number, ry: number, phase: number, color: string, rich: boolean) {
  for (let i = 0; i < 2; i++) {
    const a = phase + PI * i
    if (rich) {
      c.globalAlpha = 0.5
      ring(c, rx, ry, color, 0.75, a - 1.25, 0.7)
      c.globalAlpha = 1
    }
    ring(c, rx, ry, PEARL, 1.1, a - 0.55, 0.55)
  }
  if (!rich) return
  const x = Math.cos(phase) * rx
  const y = Math.sin(phase) * ry
  c.beginPath()
  stone(c, x, y, 1.2)
  stone(c, -x, -y, 1.2)
  c.fillStyle = PEARL
  c.fill()
}

/** Girişte içe toplanır, çıkışta dışa açılır. Alt yay boş bırakılır, zemin çizgisi kapanmaz. */
function crossing(c: Ctx, power: number, outward: boolean, color: string, rich: boolean) {
  const fade = power * power
  const u = outward ? 1 - fade : fade
  const r = 6 + u * 9
  c.globalAlpha = power * 0.85
  ring(c, r, r * 1.08, color, 0.35 + power, PI - 0.35, PI + 0.7)
  if (rich) {
    c.globalAlpha = fade
    ring(c, r + 1.3, r * 1.08 + 1.3, PEARL, 0.55, PI, PI)
    c.globalAlpha = power
    c.beginPath()
    for (let i = 0; i < 7; i++) {
      const a = PI * (1 + i / 6) + (u - 0.5) * 0.3
      const distance = r + (i % 2 ? 4 : 1.8)
      stone(c, Math.cos(a) * distance, Math.sin(a) * distance, 0.55 + power * 0.9)
    }
    c.fillStyle = PEARL
    c.fill()
  }
  c.globalAlpha = 1
}

/**
 * Çift yönlü kapı, oyun ve düzenleyici. Merkez (x, y) ekran pikseli. Geçiş işareti girişte
 * -1’den, çıkışta +1’den sıfıra iner. İç yüzey hareket ederken çerçeve karoya bağlı kalır.
 */
export function drawPortal(c: Ctx, pair: number, x: number, y: number, sc: number, t: number, transfer = 0, rich = true, linked = true) {
  const [color, edge, haze] = PORTAL_COLORS[pair] ?? PORTAL_COLORS[1]
  const phase = (pair * 2.1 + t * 1.95) % TAU
  c.save()
  c.translate(x, y)
  c.scale(sc, sc)
  c.lineCap = 'round'
  // Çifti olmayan kapı hareketsiz ve sönüktür.
  if (!linked) {
    c.globalAlpha = 0.65
    ring(c, 6.3, 7, '#414560', 1.7)
    ring(c, 6.3, 7, '#d1d5e0', 0.75, PI * 0.73, PI * 1.54)
    c.fillStyle = PEARL
    c.fillRect(-2.4, -0.55, 4.8, 1.1)
    c.restore()
    return
  }
  // Aydınlık, kapının tabanındaki oynanabilir kenarın altında en çok bir birim sürer.
  c.beginPath()
  c.ellipse(0, -1, 9.1 + 0.45 * Math.sin(phase), 9.8, 0, 0, TAU)
  c.fillStyle = haze
  c.fill()
  c.beginPath()
  c.ellipse(0, 0, 6.25, 7, 0, 0, TAU)
  c.fillStyle = '#102039'
  c.fill()
  c.fillStyle = haze
  c.fill()
  const pulse = Math.abs(transfer)
  if (transfer) crossing(c, pulse, transfer > 0, color, rich)
  // İçe bükülen karşılıklı yaylar. Merkez karanlık kalır, sabit noktalar her fazda seçilir.
  const aperture = 1 + 0.24 * transfer
  if (rich) {
    c.globalAlpha = 0.59
    ring(c, 4.6 * aperture, 5.3 * aperture, color, 0.7, -phase, 2.15)
    ring(c, 4.6 * aperture, 5.3 * aperture, color, 0.7, PI - phase, 2.15)
    c.globalAlpha = 1
  }
  ring(c, 6.25, 7, edge, 2.5)
  ring(c, 6.25, 7, color, 1.55)
  ring(c, 6.65, 7.4, PEARL, 0.55, PI * 1.04, 1.5)
  runners(c, 6.1, 6.85, phase, PEARL, rich)
  c.fillStyle = PEARL
  c.beginPath()
  for (let i = 0; i < pair; i++) {
    const dx = (i - (pair - 1) / 2) * 2.65
    c.moveTo(dx + 0.92, 0)
    c.arc(dx, 0, 0.92, 0, TAU)
  }
  c.fill()
  c.restore()
}

/** Meydanın tek yönlü kilim kapısı. x ve y taş kemerin açıklık merkezidir. */
export function drawSquareGate(c: Ctx, x: number, y: number, sc: number, t: number, rich: boolean) {
  c.save()
  c.translate(x, y)
  c.scale(sc, sc)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.beginPath()
  c.ellipse(0, 0, 7.6, 14.8, 0, 0, TAU)
  c.fillStyle = '#902f42'
  c.fill()
  ring(c, 6.6, 13.4, '#d55347', 1.55)
  ring(c, 5.2, 10.6, '#ffb967', 0.8)
  const phase = (t * 1.95) % TAU
  runners(c, 6.6, 13.4, phase, '#ffd08b', rich)
  // Tek yönü gösteren altın oklar. Hareket azaltıldığında zaman sıfırda tutulur.
  const shift = 0.65 * Math.sin(phase)
  c.beginPath()
  for (let i = 0; i < 2; i++) {
    const dx = shift + i * 3.55
    c.moveTo(dx - 3.4, -3)
    c.lineTo(dx - 0.6, 0)
    c.lineTo(dx - 3.4, 3)
  }
  c.strokeStyle = PEARL
  c.lineWidth = 1.35
  c.stroke()
  c.restore()
}

/** Meydana varınca aynı renkteki dalga oyuncunun gerisinde söner. */
export function drawSquareArrival(c: Ctx, x: number, y: number, sc: number, power: number, rich: boolean) {
  c.save()
  c.translate(x, y)
  c.scale(sc, sc)
  crossing(c, power, true, '#ffb967', rich)
  c.restore()
}
