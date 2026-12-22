/**
 * Başlık föyü: başı örten her Mağaza başlığı (game/accessories.ts `COVERS_HEAD`) her kılıkta; yan profil (bekle, koş,
 * zıpla) ve önden portre. Başlığın saça oturuşuna (topuz, at kuyruğu, uzun saç, kabarık tepe) bakmak için.
 *
 *   node scripts/art/hats.cjs [çıktı.png] [--yan|--portre] [--yakin] [--kilik=lina,defne] [--baslik=fes,bere]
 *
 * --yakin: yan profil üç kat büyük, yalnız baş kırpımı (bekle, koş, zıpla); portre 200 px.
 *
 * Varsayılan iki görüşü birden çizer (her satır bir başlık, her sütun bir kılık).
 */
const { chromium } = require('playwright')
const esbuild = require('esbuild')
const path = require('path')
const fs = require('fs')
const os = require('os')

const root = path.join(__dirname, '..', '..')
const args = process.argv.slice(2)
const out = args.find((a) => !a.startsWith('--')) || '/tmp/seksek-baslik.png'
const opt = (k) => (args.find((a) => a.startsWith(`--${k}=`)) || '').slice(k.length + 3).split(',').filter(Boolean)
const mode = args.includes('--yan') ? 'yan' : args.includes('--portre') ? 'portre' : 'ikisi'
const close = args.includes('--yakin')

;(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seksek-baslik-'))
  const entry = path.join(dir, 'entry.ts')
  fs.writeFileSync(
    entry,
    `export { drawHero, gait, POSES, LOOKS } from ${JSON.stringify(path.join(root, 'game/heroDraw'))}\n` +
      `export { drawPortrait } from ${JSON.stringify(path.join(root, 'game/portraitDraw'))}\n` +
      `export { COVERS_HEAD } from ${JSON.stringify(path.join(root, 'game/accessories'))}\n`,
  )
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'iife', globalName: 'S', outfile: path.join(dir, 's.js'), logLevel: 'silent' })
  fs.writeFileSync(
    path.join(dir, 'index.html'),
    `<!doctype html><body style="margin:0;background:#4a3550"><canvas id="c"></canvas><script src="s.js"></script><script>
const wantL = ${JSON.stringify(opt('kilik'))}, wantH = ${JSON.stringify(opt('baslik'))}, mode = ${JSON.stringify(mode)}, close = ${close}
const looks = Object.keys(S.LOOKS).filter((k) => !wantL.length || wantL.includes(k))
const hats = ['yok', ...S.COVERS_HEAD].filter((h) => !wantH.length || wantH.includes(h))
const side = mode !== 'portre', front = mode !== 'yan'
const sw = close ? 150 : 92
const pw = close ? 200 : 116, ph = Math.round(pw * 119 / 100)
const cellW = (side ? 3 * sw : 0) + (front ? pw + 4 : 0) + 12, rowH = close && front ? ph + 24 : close ? 190 : 168
const W = 90 + looks.length * cellW, H = 30 + hats.length * rowH
const cv = document.getElementById('c'); cv.width = W; cv.height = H
const c = cv.getContext('2d'); c.fillStyle = '#5a4660'; c.fillRect(0, 0, W, H)
const label = (t, x, y, a = 'left') => { c.fillStyle = '#fff'; c.font = '13px sans-serif'; c.textAlign = a; c.fillText(t, x, y) }
looks.forEach((k, i) => label(k, 90 + i * cellW + 6, 18))
hats.forEach((h, r) => {
  const y0 = 30 + r * rowH
  label(h, 8, y0 + 80)
  const acc = { head: h, face: 'yok', back: 'yok' }
  looks.forEach((k, i) => {
    let x = 90 + i * cellW + 6
    if (r % 2) { c.fillStyle = 'rgba(255,255,255,0.04)'; c.fillRect(x - 6, y0, cellW, rowH) }
    if (side) {
      const poses = [[S.POSES.idle, false], [S.gait(0.25), true], [S.POSES.jump, true]]
      poses.forEach(([p, mv], j) => {
        const fx = x + 46 + j * sw, fy = y0 + rowH - 8
        if (close) {
          // baş kırpımı: 148x182 kutuda, karakter 300 px boyunda
          c.save(); c.beginPath(); c.rect(x + j * sw, y0 + 4, sw - 2, rowH - 8); c.clip()
          S.drawHero(c, k, p, x + j * sw + 72, y0 + 372, 300, false, 0.3 + j * 0.37, { moving: mv, acc })
          c.restore()
          return
        }
        c.fillStyle = '#8a95a8'; c.fillRect(fx - 40, fy, 80, 3)
        S.drawHero(c, k, p, fx, fy, 150, false, 0.3 + j * 0.37, { moving: mv, acc })
      })
      x += 3 * sw
    }
    if (front) { c.save(); c.translate(x, y0 + 14); S.drawPortrait(c, k, pw, ph, 0, { still: true, acc }); c.restore() }
  })
})
</script></body>`,
  )
  const b = await chromium.launch()
  const pg = await b.newPage({ viewport: { width: 1800, height: 900 } })
  pg.on('pageerror', (e) => console.log('HATA:', e.message))
  await pg.goto('file://' + path.join(dir, 'index.html'))
  await pg.waitForTimeout(200)
  await (await pg.$('canvas')).screenshot({ path: out })
  await b.close()
  console.log(out)
})()
