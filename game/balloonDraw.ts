/** Balon taşıyıcı. Sepetin aydınlık kenarı fizik platformunun (x, y, w) üstüne oturur. */
export function drawBalloon(c: CanvasRenderingContext2D, width: number, up: boolean, t: number) {
  const half = width / 2
  c.save()
  c.lineCap = 'round'
  c.lineWidth = .7
  c.strokeStyle = '#412635'
  for (const s of [-1, 1]) {
    c.beginPath()
    c.moveTo(5 * s, -15)
    c.lineTo((half - 3) * s, 0)
    c.moveTo(3 * s, -15)
    c.lineTo(4 * s, 0)
    c.stroke()
  }
  c.save()
  c.translate(0, -15)
  c.rotate(Math.sin(t * 1.1) * .028)
  // Zarfın dikilmiş panelleri iki uçta birleşir, ışık kabartmayı izler.
  const colors = ['#aa3928', '#ffc96b', '#287c80', '#ffde9d', '#d34a25', '#efa84d', '#74402e']
  const seam = (i: number) => Math.sin((i / colors.length - .5) * Math.PI)
  for (let i = 0; i < colors.length; i++) {
    const l = seam(i), r = seam(i + 1)
    c.beginPath()
    c.moveTo(1.7 * l, -33)
    c.bezierCurveTo(18 * l, -33, 22.5 * l, -16, 4.8 * l, 0)
    c.lineTo(4.8 * r, 0)
    c.bezierCurveTo(22.5 * r, -16, 18 * r, -33, 1.7 * r, -33)
    c.closePath()
    c.fillStyle = colors[i]
    c.fill()
    c.lineWidth = .42
    c.strokeStyle = '#713526b0'
    c.stroke()
    const light = c.createLinearGradient(l * 15, -18, r * 15, -18)
    light.addColorStop(0, '#421c3b4a')
    light.addColorStop(.46, '#fff7af53')
    light.addColorStop(1, '#43122f38')
    c.fillStyle = light
    c.fill()
  }
  const shade = c.createRadialGradient(-6, -25, 2, 0, -19, 19)
  shade.addColorStop(0, '#fffbd0a3')
  shade.addColorStop(.48, '#ffe89515')
  shade.addColorStop(1, '#4016289e')
  c.fillStyle = shade
  c.beginPath()
  c.moveTo(-1.7, -33)
  c.bezierCurveTo(-18, -33, -22.5, -16, -4.8, 0)
  c.lineTo(4.8, 0)
  c.bezierCurveTo(22.5, -16, 18, -33, 1.7, -33)
  c.closePath()
  c.fill()
  c.lineWidth = .65
  c.strokeStyle = '#6d3136'
  c.stroke()
  c.fillStyle = '#7d3824'
  c.fillRect(-5.4, -1, 10.8, 1.8)
  c.fillStyle = '#f6bb66'
  c.fillRect(-5.2, -.8, 10.4, .5)
  c.restore()
  if (up) {
    const h = 4 + Math.sin(t * 28)
    const g = c.createRadialGradient(0, -14, 0, 0, -14, 9)
    g.addColorStop(0, '#ffe58d')
    g.addColorStop(1, '#ff752e00')
    c.fillStyle = g
    c.fillRect(-9, -23, 18, 18)
    c.fillStyle = '#fff9dc'
    c.beginPath()
    c.ellipse(0, -13.5, 1.2, h * .55, 0, 0, Math.PI * 2)
    c.fill()
  }
  const wood = c.createLinearGradient(0, 0, 0, 7)
  wood.addColorStop(0, '#ffdb86')
  wood.addColorStop(.28, '#c67c45')
  wood.addColorStop(1, '#563129')
  c.fillStyle = wood
  c.strokeStyle = '#492b2c'
  c.beginPath()
  c.roundRect(-half + .3, .3, width - .6, 6.4, 1.5)
  c.fill()
  c.stroke()
  c.fillStyle = '#723924'
  for (let x = -half + 2; x < half - 1; x += 3) c.fillRect(x, 2.3, .7, 3.6)
  c.fillStyle = '#ffe6a0'
  c.fillRect(1 - half, 0, width - 2, 1)
  c.restore()
}
