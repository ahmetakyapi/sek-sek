/**
 * Şehir görselleri: oyunun kendi tuvalinden alınır (arayüz katmanı girmez).
 *   public/sehirler/<id>.webp  800x420  (şehir kartları, bölüm başlığı)
 *   assets/cities/<id>.png     720x590  (skor kartpostalı)
 * Önce `npm run dev -- -p 3100`, sonra: node scripts/art/banners.cjs [şehir ...] [--port=3100]
 */
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..', '..')
const args = process.argv.slice(2)
const ids = args.filter((a) => !a.startsWith('--'))
const port = (args.find((a) => a.startsWith('--port=')) || '--port=3100').split('=')[1]
// ayrı defterlerin şehirleri: kapaktan değil, defterin kartından açılır
const BOOKS = {
  'Avrupa Defteri': ['atina', 'roma', 'paris', 'amsterdam', 'prag', 'viyana', 'barselona', 'lizbon', 'londra', 'berlin', 'venedik', 'budapeste', 'reykjavik', 'edinburgh', 'kopenhag', 'dubrovnik', 'sevilla', 'krakov', 'floransa', 'salzburg', 'bergen', 'porto', 'stokholm', 'bruksel', 'zurih', 'pisa', 'nurnberg', 'cenevre', 'napoli', 'dublin', 'valensiya', 'oslo', 'valletta', 'bern', 'karlovyvary'],
  'Amerika Defteri': ['newyork', 'meksiko', 'havana', 'rio', 'buenosaires', 'cusco', 'sanfrancisco', 'chicago', 'neworleans', 'honolulu', 'quebec', 'cartagena', 'valparaiso', 'montevideo', 'oaxaca', 'vancouver', 'kito', 'toronto', 'lapaz', 'houston', 'uyuni', 'nazca', 'losangeles', 'panama', 'montreal', 'guanajuato', 'ushuaia', 'sanjose'],
  'Asya Defteri': ['tokyo', 'kyoto', 'seul', 'pekin', 'bangkok', 'semerkant', 'jaipur', 'hongkong', 'singapur', 'kathmandu', 'petra', 'hanoi', 'isfahan', 'dubai', 'sanghay', 'varanasi', 'taipei', 'osaka', 'ulanbator', 'manila', 'siemreap', 'baku', 'sian', 'kanazawa', 'dunhuang', 'chongqing', 'yogyakarta', 'tiflis', 'kualalumpur', 'agra', 'harbin', 'chiangmai'],
}
const bookOf = (id) => Object.keys(BOOKS).find((b) => BOOKS[b].includes(id))
const BOOK = new Set(Object.values(BOOKS).flat())
const save = { character: 'uktun', heroSeen: { lina: true, teo: true, defne: true, ayaz: true, lale: true }, skippedName: true, seenStory: true, mapVersion: 99, migrated: true, accountVersion: 2, sfx: false, music: false, keyHints: false, unlocked: 99, best: Object.fromEntries([...BOOK].map((id) => [id, { timeMs: 90000, deaths: 0, items: [false, false, false] }])), touch: 'off' }

;(async () => {
  const all = ids.length ? ids : fs.readdirSync(path.join(root, 'game', 'finales')).map((f) => f.replace('.ts', '')).filter((f) => f !== 'index' && f !== 'types')
  const b = await chromium.launch()
  for (const id of all) {
    for (const [w, h, out] of [[800, 420, `public/sehirler/${id}.png`], [720, 590, `assets/cities/${id}.png`]]) {
      const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
      // sıcak yenileme oyun açılınca kesilir: o sırada kaydedilen bir oyun dosyası tuvali boşaltıyordu (baştan kesilirse sayfa açılmaz)
      let hot = true
      await pg.routeWebSocket(/hmr/, (ws) => { const s = ws.connectToServer(); s.onMessage((m) => { if (hot) ws.send(m) }) })
      await pg.addInitScript((s) => localStorage.setItem('seksek:v1', JSON.stringify(s)), save)
      await pg.goto(`http://localhost:${port}/?debug&zengin&sehir=${id}`)
      await pg.waitForTimeout(2500)
      if (BOOK.has(id)) {
        // defter şehri: kapakta defterin kutucuğu, defterde şehrin kartı (li[data-city])
        await pg.getByRole('button', { name: new RegExp(bookOf(id)) }).first().click()
        await pg.waitForTimeout(400)
        await pg.locator(`li[data-city="${id}"] button`).evaluate((el) => el.click()) // dar kadrajda harita kartın üstüne binebilir
      } else await pg.getByRole('button', { name: /Devam|Başla|Yolculu/ }).first().click()
      await pg.waitForTimeout(600)
      await pg.getByRole('button', { name: /^(▶ )?Başla$/ }).click()
      hot = false
      // oyuncu biraz ilerlesin: kadraja şehrin ilk tezgâhı ve insanı girsin
      await pg.keyboard.down('ArrowRight')
      await pg.waitForTimeout(1500)
      await pg.keyboard.up('ArrowRight')
      await pg.waitForTimeout(900)
      // konuşma baloncuğu kadraja girmesin (şehir insanının yanında durulduysa çıkar): kapat, bir kare bekle
      await pg.evaluate(() => {
        const r = window.__mk.renderer()
        r.dialog = null
        r.drawEchoSelf = () => {} // kartta yolcunun yankısı kenarda yarım görünüyordu
      })
      await pg.waitForTimeout(120)
      const data = await pg.evaluate(() => document.querySelector('canvas').toDataURL('image/png'))
      fs.writeFileSync(path.join(root, out), Buffer.from(data.split(',')[1], 'base64'))
      await pg.close()
    }
    // kartlar webp olarak sunulur
    // sharp (already a dependency) instead of python PIL, which is not installed everywhere
    fs.writeFileSync(path.join(root, `public/sehirler/${id}.webp`), await require('sharp')(path.join(root, `public/sehirler/${id}.png`)).removeAlpha().webp({ quality: 86, effort: 6 }).toBuffer())
    fs.unlinkSync(path.join(root, `public/sehirler/${id}.png`))
    // kartpostal sahnesi skor kartı fonksiyonuyla Vercel'e gider: 256 renkli paletli PNG (piksel sanatında gözle fark yok, ~5 kat küçük)
    const card = path.join(root, `assets/cities/${id}.png`)
    fs.writeFileSync(card, await require('sharp')(card).removeAlpha().png({ palette: true, quality: 95, effort: 10, compressionLevel: 9, dither: 0.6 }).toBuffer())
    // yüklü makinede sahne çizilmeden çekilen kare tek renktir ve yüz bayta iner
    const small = [card, path.join(root, `public/sehirler/${id}.webp`)].filter((f) => fs.statSync(f).size < 5000)
    if (small.length) {
      process.exitCode = 1
      console.log('BOŞ KARE', id, small.join(' '), '(yeniden koş)')
    } else console.log('ok', id)
  }
  await b.close()
})()
