/**
 * Oyun Hakkında sözlüğünün simge şeridi: her terimin sahnesi (`lib/glossary.ts`) oyunun kendi çizicisiyle basılır, `at` çevresi
 * kesilir, 5 × 4 tek resme dizilir. Sahne ya da çizim değişince yeniden çalıştır; sunucu gerekmez.
 *
 *   node scripts/art/glossary.cjs [çıktı]      (varsayılan public/images/glossary.webp)
 */
const { chromium } = require('playwright')
const esbuild = require('esbuild')
const sharp = require('sharp')
const path = require('path')
const fs = require('fs')
const os = require('os')

const root = path.join(__dirname, '..', '..')
const out = process.argv[2] || path.join(root, 'public', 'images', 'glossary.webp')

;(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seksek-sozluk-'))
  const g = (f) => JSON.stringify(path.join(root, f))
  fs.writeFileSync(path.join(dir, 'e.ts'), `export { Renderer } from ${g('game/render')}\nexport { World } from ${g('game/sim')}\nexport * from ${g('lib/glossary')}\n`)
  await esbuild.build({ entryPoints: [path.join(dir, 'e.ts')], bundle: true, format: 'iife', globalName: 'S', outfile: path.join(dir, 's.js'), logLevel: 'error', alias: { '@': root }, define: { 'process.env.NODE_ENV': '"production"' } })
  const b = await chromium.launch()
  const pg = await b.newPage()
  pg.on('pageerror', (e) => console.log('HATA', e.message))
  await pg.route('http://x.local/**', (r) => {
    const p = new URL(r.request().url()).pathname
    if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf-8><script src="/s.js"></script>' })
    if (p === '/s.js') return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: fs.readFileSync(path.join(dir, 's.js')) })
    const f = path.join(root, 'public', p)
    return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' })
  })
  await pg.goto('http://x.local/')
  const url = await pg.evaluate(async () => {
    const T = 16
    const [CW, CH, WIDE] = [240, 156, 62] // hücre (px) ve kesilen genişlik (dünya pikseli)
    const sheet = document.createElement('canvas')
    sheet.width = S.ICON_COLS * CW
    sheet.height = (S.TERMS.length / S.ICON_COLS) * CH
    const c = sheet.getContext('2d')
    for (const [i, term] of S.TERMS.entries()) {
      const w = new S.World(S.termLevel(term))
      w.player.x -= 8 * T // yolcu kadrajda durmaz
      w.player.canDash = false // dash halkası canlı hâliyle görünsün (hak eldeyken soluktur)
      const cv = document.createElement('canvas')
      const r = new S.Renderer(cv, 'rich')
      r.resize(960, 640, 1)
      r.setLevel(w)
      const cx = (S.LEFT + term.at[0]) * T
      const cy = (S.GROUND - term.at[1]) * T
      for (let k = 0; k < 24; k++) {
        r.photo = { x: cx - r.viewW / 2, y: cy - r.viewH / 2 }
        r.camX = r.photo.x
        r.camY = r.photo.y
        r.render(w, 1 / 20, 1, false)
        if (k % 4 === 3) await new Promise((s) => setTimeout(s, 25))
      }
      const s = r.scale
      const tall = (WIDE * CH) / CW
      c.imageSmoothingQuality = 'high'
      c.drawImage(cv, (cx - r.camX - WIDE / 2) * s, (cy - r.camY - tall / 2) * s, WIDE * s, tall * s, (i % S.ICON_COLS) * CW, Math.floor(i / S.ICON_COLS) * CH, CW, CH)
    }
    return sheet.toDataURL('image/png')
  })
  await sharp(Buffer.from(url.split(',')[1], 'base64')).webp({ quality: 84 }).toFile(out)
  await b.close()
  fs.rmSync(dir, { recursive: true })
  console.log(out, fs.statSync(out).size)
})()
