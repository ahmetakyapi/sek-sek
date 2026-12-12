import { PHYS, type Player } from './sim'

/** Dash doğrusal, dolayısıyla başlangıç ve son gerçek konum yeterli. İki oyuncunun izleri bağımsız. */
export class DashTrail {
  private fromX = 0
  private fromY = 0
  private toX = 0
  private toY = 0
  private dx = 0
  private dy = 0
  private end = -Infinity
  active = false

  clear() {
    this.active = false
    this.end = -Infinity
  }

  /** Yalnız yeni bir hamlenin ilk çiziminde true. Duvara vuran iz orada kısalır. */
  sample(p: Pick<Player, 'x' | 'y' | 'w' | 'h' | 'dashTime' | 'dashDir'>, t: number) {
    if (p.dashTime <= 0) {
      this.active = false
      return false
    }
    const x = p.x + p.w * 0.5
    const y = p.y + p.h - 11
    const [dx, dy] = p.dashDir
    const max = PHYS.dashSpeed * PHYS.dashTime + 2
    const start = !this.active || dx !== this.dx || dy !== this.dy || Math.hypot(x - this.fromX, y - this.fromY) > max
    if (start) {
      this.fromX = x
      this.fromY = y
      this.dx = dx
      this.dy = dy
      this.active = true
    }
    this.toX = x
    this.toY = y
    this.end = t + 0.14
    return start
  }

  /** Daralan atkı izi, fırça sırtı ve hız çizgisi. Ek tuval ya da kopya poz ayrılmaz. */
  draw(c: CanvasRenderingContext2D, t: number, cx: number, cy: number, scale: number, color: string) {
    if (this.end <= t) return
    const fade = Math.min(1, (this.end - t) / 0.14)
    const dx = this.toX - this.fromX
    const dy = this.toY - this.fromY
    const len = Math.hypot(dx, dy)
    const l = len * fade
    if (l < 3) return
    const cos = dx / len * scale
    const sin = dy / len * scale
    // Ters yöne giderken de aydınlık kenar üstte kalsın.
    const sign = dx < 0 ? -1 : 1
    const r = Math.min(4.8, l * 0.26)
    c.save()
    c.setTransform(cos, sin, -sign * sin, sign * cos, (this.toX - cx) * scale, (this.toY - cy) * scale)
    c.globalAlpha = 0.73 * fade
    c.fillStyle = color
    c.beginPath()
    c.moveTo(-l, 0)
    c.bezierCurveTo(-0.55 * l, r * 0.36, -0.4 * l, -r * 1.38, 0, -r)
    c.lineTo(0, r)
    c.bezierCurveTo(-0.33 * l, r * 0.24, -0.63 * l, r, -l, 0)
    c.fill()
    c.fillStyle = '#fff4d6'
    c.globalAlpha = 0.84 * fade
    c.beginPath()
    c.moveTo(-l * 0.88, 0)
    c.bezierCurveTo(-l * 0.44, -r * 0.1, -l * 0.34, -r * 1.17, 0, -r)
    c.quadraticCurveTo(-l * 0.34, -r * 0.44, -l * 0.88, 0)
    if (l > 11) {
      c.moveTo(-l * 0.9, -r * 0.92)
      c.quadraticCurveTo(-l * 0.53, -r * 1.39, -l * 0.23, -r * 1.55)
      c.quadraticCurveTo(-l * 0.52, -r * 1.04, -l * 0.9, -r * 0.92)
    }
    c.fill()
    c.restore()
  }
}
