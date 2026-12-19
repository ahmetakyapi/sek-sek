/**
 * Prop sheet: every ground prop, wall accent and surface accent of `game/terrainProps.ts` on a stone strip, in one PNG, so an artist
 * can judge shapes and colours without opening the game.
 *
 *   node scripts/art/props.cjs [out.png] [--snow] [--basic] [--hue=#c8743c] [--scale=6]
 *
 * --snow   the props wear snow caps (cap 'snow' cities)    --basic  the basic tier (no contact-shadow layers, glints or glows)
 */
const { chromium } = require('playwright')
const esbuild = require('esbuild')
const path = require('path')
const fs = require('fs')
const os = require('os')

const root = path.join(__dirname, '..', '..')
const args = process.argv.slice(2)
const flag = (f, d) => (args.find((a) => a.startsWith(`--${f}=`)) || `=${d}`).split('=')[1]
const out = args.find((a) => a.endsWith('.png')) || '/tmp/seksek-props.png'
const scale = Number(flag('scale', 6))
const snow = args.includes('--snow')
const rich = !args.includes('--basic')
const hue = flag('hue', '#c8743c')

;(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seksek-props-'))
  fs.writeFileSync(path.join(dir, 'entry.ts'), `export * from ${JSON.stringify(path.join(root, 'game/terrainProps'))}`)
  await esbuild.build({ entryPoints: [path.join(dir, 'entry.ts')], bundle: true, format: 'iife', globalName: 'P', outfile: path.join(dir, 'p.js'), logLevel: 'silent' })
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><body style="margin:0"><canvas id="c"></canvas><script src="p.js"></script><script>
const sc = ${scale}, snow = ${snow}, rich = ${rich}
const cv = document.getElementById('c'), c = cv.getContext('2d')
const kinds = P.PROP_KINDS, walls = P.WALL_KINDS, accents = P.ACCENTS
const cols = Math.max(kinds.length * 1.15, walls.length + accents.length + 2)
cv.width = Math.round(cols * 18 * sc); cv.height = Math.round(76 * sc)
const ink = { rich, hue: ${JSON.stringify(hue)}, hue2: '', tileLight: '#b8b0a4', tileDark: '#4a423c', snow }
const sky = c.createLinearGradient(0, 0, 0, cv.height); sky.addColorStop(0, '#6f9bc8'); sky.addColorStop(1, '#d8e4d4')
c.fillStyle = sky; c.fillRect(0, 0, cv.width, cv.height)
c.scale(sc, sc)
const stone = (y, h) => { c.fillStyle = '#7a7268'; c.fillRect(0, y, cv.width / sc, h); c.fillStyle = '#a89e92'; c.fillRect(0, y, cv.width / sc, 1.4); c.fillStyle = '#2a2018'; c.fillRect(0, y - 0.4, cv.width / sc, 0.7) }
stone(34, 12); stone(70, 10)
kinds.forEach((k, i) => P.drawProp(c, k, i * 18 + 9, 34, 0.5, k === 'railing' ? 'solo' : 'solo', ink))
accents.forEach((a, i) => P.drawAccent(c, a, 6 + i * 18, 70, 0.5, ink))
c.fillStyle = '#6a6258'; c.fillRect(0, 46, cv.width / sc, 24)
walls.forEach((w, i) => P.drawWall(c, w, 6 + i * 18 + 40, 48, 0.5, ink))
c.fillStyle = '#fff'; c.font = '3px sans-serif'
kinds.forEach((k, i) => c.fillText(k, i * 18 + 2, 4)); accents.forEach((a, i) => c.fillText(a, 6 + i * 18, 66)); walls.forEach((w, i) => c.fillText(w, 6 + i * 18 + 40, 47))
</script></body>`)
  const b = await chromium.launch()
  const pg = await b.newPage({ viewport: { width: 2400, height: 700 } })
  pg.on('pageerror', (e) => console.log('HATA:', e.message))
  await pg.goto('file://' + path.join(dir, 'index.html'))
  await (await pg.$('canvas')).screenshot({ path: out })
  console.log(out)
  await b.close()
})()
