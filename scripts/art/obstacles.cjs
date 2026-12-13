/**
 * Engel föyü: her şehirde haritadaki ilk diken, ok tuzağı, platform, çatlak taş, yay, buz, bant, tokmak ve açılır köprü
 * karosunun yanına oyuncuyu ışınlar ve oyunun içinden yakın çekim alır (ölüm kapalı). Hepsi tek PNG'de.
 *
 *   npm run build && npx next start -p 3200      (ya da npm run dev -- -p 3100)
 *   node scripts/art/obstacles.cjs <çıktı.png> <şehir ...> [--port=3200] [--ch=^v><MNXSI7Y,] [--temel]
 */
const { chromium } = require('playwright')
const fs = require('fs')
const args = process.argv.slice(2)
const val = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=').slice(1).join('=')
const [out, ...cities] = args.filter((a) => !a.startsWith('--'))
if (!out || !cities.length) {
  console.log('kullanım: node scripts/art/obstacles.cjs <çıktı.png> <şehir ...> [--port=3200] [--ch=^v><MNXSI7Y,] [--temel]')
  process.exit(1)
}
const port = val('port', '3200')
const CH = val('ch', '^v><MNXSI7Y,').split('')
const NAME = { '^': 'diken', v: 'tavan dikeni', '>': 'ok tuzağı', '<': 'ok tuzağı', M: 'platform', N: 'dikey platform', X: 'çatlak taş', S: 'yay', I: 'buz', 7: 'bant', Y: 'tokmak', ',': 'açılır köprü' }
const CELL = { w: 420, h: 294 }
const BOOKS = {
  'Avrupa Defteri': ['atina', 'roma', 'paris', 'amsterdam', 'prag', 'viyana', 'barselona', 'lizbon', 'londra', 'berlin', 'venedik', 'budapeste'],
  'Amerika Defteri': ['newyork', 'meksiko', 'havana', 'rio', 'buenosaires', 'cusco', 'sanfrancisco'],
  'Asya Defteri': ['tokyo', 'kyoto', 'seul', 'pekin', 'bangkok', 'semerkant', 'jaipur'],
}

;(async () => {
  const b = await chromium.launch()
  const shots = []
  for (const city of cities) {
    const pg = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage()
    pg.on('pageerror', (e) => console.log('HATA', city, e.message))
    const book = Object.keys(BOOKS).find((k) => BOOKS[k].includes(city))
    const done = { timeMs: 90000, deaths: 0, items: [false, false, false] }
    const before = book ? BOOKS[book].slice(0, BOOKS[book].indexOf(city)) : []
    const save = { character: 'uktun', skippedName: true, seenStory: true, tutorial: 99, mapVersion: 999, migrated: true, accountVersion: 2, sfx: false, music: false, keyHints: false, unlocked: 999, best: Object.fromEntries(before.map((c) => [c, done])), lang: 'tr' }
    await pg.addInitScript((s) => localStorage.setItem('seksek:v1', JSON.stringify(s)), save)
    await pg.goto(`http://localhost:${port}/?debug${args.includes('--temel') ? '' : '&zengin'}&sehir=${city}`)
    await pg.waitForTimeout(3000)
    // Defter şehri kapaktan değil defterinden açılır (preview.cjs ile aynı yol); menünün arka plan dünyası da __mk'den görünür
    const ok = await (async () => {
      if (book) {
        await pg.getByRole('button', { name: new RegExp(book) }).first().click()
        await pg.waitForTimeout(500)
        await pg.locator(`li[data-city="${city}"] button`).click()
      } else await pg.getByRole('button', { name: /Devam|Başla|Yolculu/ }).first().click()
      await pg.waitForTimeout(700)
      await pg.getByRole('button', { name: /^(Başla)$/ }).click({ timeout: 8000 })
    })().then(() => true, () => false)
    await pg.waitForTimeout(2000)
    if (!ok || !(await pg.evaluate(() => !!window.__mk?.world?.()))) {
      console.log('açılmadı', city)
      continue
    }
    for (const ch of CH) {
      const at = await pg.evaluate((ch) => {
        const m = window.__mk.world().level.map
        for (let y = 0; y < m.length; y++) {
          const x = m[y].indexOf(ch)
          if (x >= 0) return { x, y }
        }
        return null
      }, ch)
      if (!at) continue
      await pg.evaluate((at) => {
        const w = window.__mk.world()
        const p = w.player
        const m = w.level.map
        w.kill = () => {}
        // engelin beş karo solunda, üstünden aşağı ilk zemine
        const cx = Math.max(1, at.x - 5)
        let gy = at.y
        for (let r = Math.max(0, at.y - 4); r < m.length; r++)
          if ('#=IiX'.includes(m[r][cx] || ' ')) {
            gy = r
            break
          }
        p.x = cx * 16
        p.y = gy * 16 - p.h - 1
        p.vx = 0
        p.vy = 0
        w.spawn = { x: p.x, y: p.y }
      }, at)
      await pg.waitForTimeout(1600)
      const shot = await pg.evaluate(
        async ({ at, cell }) => {
          // Başsız tarayıcıda tuvalden doğrudan kopya boş düşer: önce toDataURL (preview.cjs gibi)
          const cv = new Image()
          cv.src = document.querySelector('canvas').toDataURL('image/png')
          await cv.decode()
          const R = window.__mk.renderer()
          const s = R.scale
          const x = (at.x * 16 + 8 - R.camX) * s
          const y = (at.y * 16 + 8 - R.camY) * s
          const k = document.createElement('canvas')
          k.width = cell.w
          k.height = cell.h
          k.getContext('2d').drawImage(cv, x - 70 * s, y - 49 * s, 140 * s, 98 * s, 0, 0, cell.w, cell.h)
          return k.toDataURL('image/png')
        },
        { at, cell: CELL },
      )
      shots.push({ label: `${city} · ${NAME[ch] ?? ch}`, d: shot })
    }
    await pg.close()
  }
  const pg = await b.newPage()
  const png = await pg.evaluate(
    async ({ shots, cell }) => {
      const cols = 3
      const cv = document.createElement('canvas')
      cv.width = cols * (cell.w + 10)
      cv.height = Math.ceil(shots.length / cols) * (cell.h + 26)
      const c = cv.getContext('2d')
      c.fillStyle = '#1e1928'
      c.fillRect(0, 0, cv.width, cv.height)
      for (let i = 0; i < shots.length; i++) {
        const img = new Image()
        img.src = shots[i].d
        await img.decode()
        const X = (i % cols) * (cell.w + 10)
        const Y = Math.floor(i / cols) * (cell.h + 26)
        c.drawImage(img, X, Y + 22)
        c.fillStyle = '#fff'
        c.font = '14px sans-serif'
        c.fillText(shots[i].label, X + 4, Y + 16)
      }
      return cv.toDataURL('image/png')
    },
    { shots, cell: CELL },
  )
  fs.writeFileSync(out, Buffer.from(png.split(',')[1], 'base64'))
  console.log(out, shots.length, 'kare')
  await b.close()
})()
