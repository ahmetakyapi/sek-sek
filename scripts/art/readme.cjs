/**
 * README görselleri: oyunun kendisinden alınır, elle ekran görüntüsü yok. Görünüm değişince yeniden üret.
 *   npm run dev -- -p 3100      (ayrı uçbirimde; `npm run build && npx next start -p 3100` de olur)
 *   node scripts/art/readme.cjs [ad ...]     ad: title · mobile · mechanics · shop · portraits · hammers
 * Çıktı: docs/img/*.png ve hammers.gif (README'nin kullandığı her görsel; kullanılmayan görsel üretilmez). Skor tablosu
 * örnek veriyle doldurulur (ağ isteği yakalanır). `portraits` föyü portraits.cjs --buyuk ile basar (sunucu gerekmez).
 */
const { chromium, devices } = require('playwright')
const sharp = require('sharp')
const { execFileSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const root = path.join(__dirname, '..', '..')
const out = (f) => path.join(root, 'docs', 'img', f)
const BASE = process.env.BASE || 'http://localhost:3100'
const only = process.argv.slice(2)
const want = (n) => !only.length || only.includes(n)

const CITIES = ['istanbul', 'edirne', 'kocaeli', 'bursa', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya']
const best = {}
CITIES.forEach((id, i) => (best[id] = { timeMs: 82000 + i * 3100, deaths: i % 3, items: [true, i % 2 === 0, i < 4] }))
// world-book cities open once the book's first cities are finished (same as banners.cjs: every book city marked done)
for (const id of ['atina', 'roma', 'paris', 'amsterdam', 'prag', 'viyana', 'barselona', 'lizbon', 'londra', 'berlin', 'venedik', 'budapeste', 'reykjavik', 'edinburgh', 'kopenhag', 'dubrovnik', 'sevilla', 'krakov', 'floransa', 'salzburg', 'bergen', 'porto', 'newyork', 'meksiko', 'havana', 'rio', 'buenosaires', 'cusco', 'sanfrancisco', 'chicago', 'neworleans', 'honolulu', 'quebec', 'cartagena', 'valparaiso', 'montevideo', 'oaxaca', 'vancouver']) best[id] = { timeMs: 90000, deaths: 0, items: [false, false, false] }
const some = (n) => Object.fromEntries(CITIES.slice(0, n).map((id) => [id, true]))
const SAVE = { character: 'uktun', heroSeen: { lina: true, teo: true, defne: true, ayaz: true, lale: true }, skippedName: true, seenStory: true, mapVersion: 999, migrated: true, accountVersion: 2, sfx: false, music: false, keyHints: true, unlocked: 99, best, stamps: some(4), charms: some(5), bosses: some(6), scarf: 'al', daily: { last: '', count: 4 }, weekly: { last: '', count: 1 }, rush: null, timesReset: true }
const SCORES = ['Elif', 'Baran', 'Deniz', 'Zeynep', 'Kerem', 'Asya', 'Mert', 'Defne'].map((name, i) => ({ name, timeMs: 71500 + i * 2900, deaths: i % 4, items: 3 - (i % 3), cities: 25 - i * 2 }))

async function open(b, { phone = false, lang = 'tr', city = '', save = {}, height = 720 } = {}) {
  const ctx = await b.newContext(phone ? devices['iPhone 13 landscape'] : { viewport: { width: 1280, height }, deviceScaleFactor: 1 })
  const pg = await ctx.newPage()
  pg.on('pageerror', (e) => console.log('SAYFA HATASI:', e.message))
  await pg.route('**/api/scores**', (r) => (r.request().method() === 'GET' ? r.fulfill({ json: { scores: SCORES } }) : r.fulfill({ json: { ok: true, improved: true, rank: 3 } })))
  await pg.addInitScript((s) => localStorage.setItem('seksek:v1', JSON.stringify(s)), { ...SAVE, lang, ...save })
  await pg.goto(`${BASE}/?debug&zengin${city ? `&sehir=${city}` : ''}`)
  // geliştirme sunucusunun köşe rozeti görüntüye girmesin
  await pg.addStyleTag({ content: 'nextjs-portal{display:none!important}' })
  await pg.waitForTimeout(3500)
  pg.tap_ = (l) => (phone ? l.tap() : l.click())
  return pg
}

/** Bölümü açar, oyuncuyu (karo) koyar. where: [x, y] · 'npc:n' · 'boss' · 'arrival:+n' */
// world-book cities open from the book's tile and the city card, not from the cover's continue button (same as banners.cjs)
const BOOK_OF = { floransa: 'Avrupa Defteri', bergen: 'Avrupa Defteri', vancouver: 'Amerika Defteri' }
async function play(b, city, where, opt = {}) {
  const pg = await open(b, { ...opt, city })
  if (BOOK_OF[city]) {
    await pg.getByRole('button', { name: new RegExp(BOOK_OF[city]) }).first().click()
    await pg.waitForTimeout(400)
    await pg.locator(`li[data-city="${city}"] button`).evaluate((el) => el.click())
  } else await pg.tap_(pg.getByRole('button', { name: /Devam|Başla|Yolculu|Continue|Start/ }).first())
  await pg.waitForTimeout(800)
  if (opt.intro) return pg
  await pg.tap_(pg.getByRole('button', { name: /^(▶ )?(Başla|Start)$/ }).first())
  await pg.waitForTimeout(1100)
  await pg.evaluate((where) => {
    const w = window.__mk.world()
    const p = w.player
    const put = (x, y) => { p.x = x; p.y = y; w.spawn = { x, y } }
    if (Array.isArray(where)) put(where[0] * 16, where[1] * 16 - 14)
    else if (where.startsWith('npc')) { const n = w.npcs[Number(where.split(':')[1])]; put(n.x - 20, n.y + 2) }
    else if (where.startsWith('arrival')) put(w.arrival.x + Number(where.split(':')[1] || 0) * 16, w.arrival.y)
    else if (where === 'boss') { const f = [...w.checkpoints].sort((a, c) => c.x - a.x)[0]; put(f.x + 60, f.y + f.h - p.h) }
  }, where)
  await pg.waitForTimeout(opt.wait ?? 1500)
  return pg
}

const shot = async (pg, f) => { await pg.screenshot({ path: out(f) }); console.log('ok', f); await pg.context().close() }

/** Görselleri başlıklı bir ızgarada birleştirir (tarayıcıda dizilir: yazı tipi ve kenar yumuşatma oyunla aynı aileden). */
async function grid(b, f, cells, { cols, w, h, plate = false }) {
  const pg = await b.newPage({ viewport: { width: cols * (w + 12) + 12, height: 100 }, deviceScaleFactor: 1 })
  const html = cells.map((c) => `<figure><img src="data:image/png;base64,${c.png.toString('base64')}" width="${w}" height="${h}"><figcaption>${plate && c.plate ? `<b>${c.plate}</b>` : ''}${c.label}</figcaption></figure>`).join('')
  await pg.setContent(`<style>body{margin:0;background:#120f1a;padding:12px 0 0 12px;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:12px}figure{margin:0;background:#241e36}img{display:block}figcaption{font:700 ${plate ? 17 : 19}px 'IBM Plex Mono','DejaVu Sans Mono',monospace;color:${plate ? '#f4ead8' : '#f2c14e'};padding:9px 10px 11px;display:flex;gap:10px;align-items:center}b{background:#f4ead8;color:#120f1a;font-size:13px;padding:1px 6px}</style>${html}`)
  await pg.screenshot({ path: out(f), fullPage: true })
  console.log('ok', f)
  await pg.close()
}

;(async () => {
  const b = await chromium.launch()
  if (want('title')) await shot(await open(b, { save: { unlocked: 9 } }), 'title.png')
  if (want('mobile')) await shot(await play(b, 'mardin', 'npc:1', { phone: true }), 'mobile-dialog.png')
  if (want('mechanics')) {
    const cells = []
    for (const [label, city, where, wait] of [
      ['Sema Halkası · Konya', 'konya', [13, 17]], ['Balon · Nevşehir', 'nevsehir', [10, 18]], ['Bakırcı Tokmağı · Gaziantep', 'gaziantep', [21, 19]],
      ['İtilen Sandık · Edirne', 'edirne', [258, 19]], ['Gece ile Gündüz Taşları · Van', 'van', 'arrival:12'], ['Boss · Ankara', 'ankara', 'boss', 4200],
      ['Işık Huzmesi · Floransa', 'floransa', [30, 19]], ['Tahterevalli · Bergen', 'bergen', [41, 13]], ['Sarkaç Halat · Vancouver', 'vancouver', [264, 7]],
    ]) {
      const pg = await play(b, city, where, { wait, save: { keyHints: false } })
      if (where === 'boss') {
        // boss yorgun: nasıl yenileceği (ok ve laf) karede görünsün
        await pg.evaluate(() => { const w = window.__mk.world(); const k = w.boss; k.state = 'tired'; k.timer = 2; k.hidden = false; k.y = k.floor - k.h; k.vx = 0; k.vy = 0; k.x = w.player.x + 46 })
        await pg.waitForTimeout(500)
      }
      cells.push({ label, png: await pg.screenshot() })
      await pg.context().close()
    }
    await grid(b, 'mechanics.png', cells, { cols: 3, w: 480, h: 270 })
  }
  if (want('portraits')) {
    // the seven travellers and one townsperson, drawn by the portrait script (no server needed)
    execFileSync('node', [path.join(__dirname, 'portraits.cjs'), '--buyuk', out('portraits.png')], { cwd: root, stdio: 'inherit' })
    const f = out('portraits.png')
    fs.writeFileSync(f, await sharp(f).resize({ width: 2400 }).png({ palette: true, quality: 92, effort: 10 }).toBuffer())
    console.log('ok portraits.png')
  }
  if (want('shop')) {
    const pg = await open(b, { save: { unlocked: 9, seals: 40, coins: 40 } })
    await pg.getByRole('button', { name: /^Mağaza|Shop/ }).first().click()
    await pg.waitForTimeout(1200)
    const skip = pg.getByRole('button', { name: /^(Atla|Skip)$/ })
    if (await skip.count()) await skip.first().click() // first-visit tour
    // the colour tab: separate top and bottom colours, custom colour, ready-made colour sets
    await pg.getByRole('tab', { name: /Görünüm|Look/ }).first().click()
    await pg.waitForTimeout(500)
    await pg.getByRole('tab', { name: /Renk|Colou?r/ }).first().click()
    await pg.waitForTimeout(1200)
    await shot(pg, 'shop.png')
  }
  if (want('hammers')) {
    const pg = await play(b, 'gaziantep', [42, 19], { wait: 800, save: { keyHints: false } })
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'seksek-gif-'))
    for (let i = 0; i < 28; i++) { await pg.screenshot({ path: path.join(tmp, `${String(i).padStart(2, '0')}.png`) }); await pg.waitForTimeout(70) }
    await pg.context().close()
    const frames = fs.readdirSync(tmp).sort().map((f) => sharp(path.join(tmp, f)).resize(480, 270).png().toBuffer())
    const gif = await sharp(await Promise.all(frames), { join: { animated: true } }).gif({ delay: Array(frames.length).fill(100), loop: 0, colours: 96, effort: 10 }).toBuffer()
    fs.writeFileSync(out('hammers.gif'), gif)
    console.log('ok hammers.gif')
  }
  await b.close()
})()
