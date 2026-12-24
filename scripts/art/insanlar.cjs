/**
 * Şehir insanları föyü: şehrin her kişisi boydan, yanında konuşma portresi, adı ve görünüş kodu (`game/folk.ts`).
 * Kişi eklenince ya da kod tablosu değişince buna bak: ad, iş ve ülke çizimle uyuşmalı, yan yana iki kişi karışmamalı.
 *
 *   node scripts/art/insanlar.cjs [çıktı.png] [şehir… | avrupa | amerika | asya | turkiye]     (boş: en yeni 24 şehir)
 *   node scripts/art/insanlar.cjs çıktı.png --kod=ko1erTg,eo2kgA                               (yalnız kodları dene)
 */
const { chromium } = require('playwright')
const esbuild = require('esbuild')
const path = require('path')
const fs = require('fs')
const os = require('os')

const root = path.join(__dirname, '..', '..')
const args = process.argv.slice(2)
const codes = args.find((a) => a.startsWith('--kod='))?.slice(6).split(',')
const [out = '/tmp/seksek-insanlar.png', ...only] = args.filter((a) => !a.startsWith('--'))

;(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seksek-insanlar-'))
  const entry = path.join(dir, 'entry.ts')
  const from = (f) => JSON.stringify(path.join(root, 'game', f))
  fs.writeFileSync(
    entry,
    `export { drawHero, POSES } from ${from('heroDraw')}\nexport { drawPortrait } from ${from('portraitDraw')}\nexport { ALL_LEVELS, WORLD_BOOKS } from ${from('levels')}\n`,
  )
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'iife', globalName: 'S', outfile: path.join(dir, 's.js'), logLevel: 'silent' })
  fs.writeFileSync(
    path.join(dir, 'index.html'),
    `<!doctype html><body style="margin:0;background:#4a3550"><canvas id="c"></canvas><script src="s.js"></script><script>
const only = ${JSON.stringify(only)}
const codes = ${JSON.stringify(codes ?? null)}
const all = [...S.ALL_LEVELS].reverse()
const inBook = (l) => only.includes(l.book ?? 'turkiye')
const rows = codes
  ? Array.from({ length: Math.ceil(codes.length / 8) }, (_, r) => ({ id: '', people: codes.slice(r * 8, r * 8 + 8).map((c) => ({ name: c, look: c })) }))
  : (only.length ? all.filter((l) => only.includes(l.id) || inBook(l)) : all.slice(0, 24)).map((l) => ({ id: l.id, people: l.npcs }))
const CW = 176, RH = 158, cols = Math.max(...rows.map((r) => r.people.length))
const cv = document.getElementById('c')
cv.width = 96 + cols * CW
cv.height = rows.length * RH
const c = cv.getContext('2d')
c.fillStyle = '#cfe0e6'
c.fillRect(0, 0, cv.width, cv.height)
rows.forEach((r, j) => {
  const y = j * RH
  c.fillStyle = j % 2 ? '#c2d3d8' : '#d3e2e6'
  c.fillRect(0, y, cv.width, RH)
  c.fillStyle = '#20313a'
  c.font = 'bold 13px sans-serif'
  c.textAlign = 'left'
  c.fillText(r.id, 6, y + 80)
  r.people.forEach((p, i) => {
    const x = 96 + i * CW
    c.fillStyle = '#7f8a74'
    c.fillRect(x + 6, y + 122, 84, 3)
    S.drawHero(c, p.look, S.POSES.idle, x + 48, y + 122, 112, false, 0.3 + i * 0.4, {})
    c.save()
    c.translate(x + 98, y + 34)
    S.drawPortrait(c, p.look, 70, 83, 0, { still: true })
    c.restore()
    c.fillStyle = '#20313a'
    c.font = '12px sans-serif'
    c.fillText(p.name.length > 26 ? p.name.slice(0, 25) + '…' : p.name, x + 4, y + 140)
    if (!codes) { c.font = '11px monospace'; c.fillText(p.look, x + 98, y + 28) }
  })
})
window.done = true
</script></body>`,
  )
  const b = await chromium.launch()
  const pg = await b.newPage({ deviceScaleFactor: 1 })
  pg.on('pageerror', (e) => { console.error('sayfa hatası:', e.message); process.exitCode = 1 })
  await pg.goto('file://' + path.join(dir, 'index.html'))
  await pg.waitForFunction(() => window.done, null, { timeout: 60000 })
  await (await pg.$('#c')).screenshot({ path: out })
  await b.close()
  fs.rmSync(dir, { recursive: true, force: true })
  console.log(out)
})()
