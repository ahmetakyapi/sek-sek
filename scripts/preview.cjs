/**
 * Oyun içi önizleme: bir şehri açar, istenen yere gider, ekran görüntüsü alır. Görsel bir değişiklikten
 * sonra "nasıl duruyor" sorusunun cevabı budur; ajanlar da kendi işine bununla bakar.
 *
 *   npm run dev -- -p 3100            (ayrı uçbirimde)
 *   node scripts/preview.cjs <şehir> [yer] [çıktı.png] [seçenekler]
 *
 * yer:  start (varsayılan) · arrival (meydan yolunun başı) · arrival:+20 (varıştan 20 karo ileri)
 *       boss (arena, boss uyanmış) · x,y (karo koordinatı) · npc:2 (üçüncü kişinin yanı, diyalog açık)
 * seçenekler: --telefon (iPhone yatay) · --dikey (telefon dikey) · --memo · --lina · --teo · --defne · --ayaz · --lale (kilitli yolcular:
 *             kayda açacak kadar şehir yazılır) · --en · --bekle=ms · --port=3100
 *             --temel (zayıf cihaz kademesi: düz karakter, keskin arka plan; varsayılan zengin kademe, `?zengin`)
 */
const { chromium, devices } = require('playwright')

const args = process.argv.slice(2)
const flags = args.filter((a) => a.startsWith('--'))
const [city = 'istanbul', where = 'start', out = `/tmp/seksek-${city}.png`] = args.filter((a) => !a.startsWith('--'))
const has = (f) => flags.includes(`--${f}`)
const val = (f, d) => (flags.find((x) => x.startsWith(`--${f}=`)) || `=${d}`).split('=')[1]
const port = val('port', '3100')
/** defterler ve şehirleri, defterdeki sırayla (game/levels.ts WORLD_BOOKS); önizlenen şehre kadarkiler kayda bitmiş yazılır */
const BOOKS = {
  'Avrupa Defteri': ['atina', 'roma', 'paris', 'amsterdam', 'prag', 'viyana', 'barselona', 'lizbon', 'londra', 'berlin', 'venedik', 'budapeste', 'reykjavik', 'edinburgh', 'kopenhag', 'dubrovnik', 'sevilla', 'krakov'],
  'Amerika Defteri': ['newyork', 'meksiko', 'havana', 'rio', 'buenosaires', 'cusco', 'sanfrancisco', 'chicago', 'neworleans', 'honolulu', 'quebec', 'cartagena', 'valparaiso'],
  'Asya Defteri': ['tokyo', 'kyoto', 'seul', 'pekin', 'bangkok', 'semerkant', 'jaipur', 'hongkong', 'singapur', 'kathmandu', 'petra', 'hanoi', 'isfahan', 'dubai'],
}
const BOOK_EN = { 'Avrupa Defteri': 'Europe Book', 'Amerika Defteri': 'Americas Book', 'Asya Defteri': 'Asia Book' }
const bookOf = (id) => Object.keys(BOOKS).find((b) => BOOKS[b].includes(id))
/** --lina/--teo kaydı açacak kadar Avrupa, defter şehrinde de defterdeki öncekiler */
const before = (id) => {
  const b = bookOf(id)
  const own = b ? BOOKS[b].slice(0, BOOKS[b].indexOf(id)) : []
  return [...new Set([...BOOKS['Avrupa Defteri'].slice(0, 5), ...own, ...GUEST[['defne', 'ayaz', 'lale'].find(has)] ?? []])]
}
/** misafir yolcuyu açan şehirler: Defne Amerika'da 3, Ayaz Asya'da 3, Lale Türkiye'de 15 şehir */
const GUEST = {
  defne: BOOKS['Amerika Defteri'].slice(0, 3),
  ayaz: BOOKS['Asya Defteri'].slice(0, 3),
  lale: ['istanbul', 'edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya', 'nevsehir', 'kayseri', 'adana', 'hatay', 'gaziantep'],
}

;(async () => {
  const b = await chromium.launch()
  const opt = has('telefon') ? devices['iPhone 13 landscape'] : has('dikey') ? devices['iPhone 13'] : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }
  const ctx = await b.newContext(opt)
  const pg = await ctx.newPage()
  pg.on('pageerror', (e) => console.log('SAYFA HATASI:', e.message))
  const hero = ['memo', 'lina', 'teo', 'defne', 'ayaz', 'lale'].find(has) ?? 'uktun'
  const done = { timeMs: 90000, deaths: 0, items: [false, false, false] }
  const save = { character: hero, heroSeen: { lina: true, teo: true, defne: true, ayaz: true, lale: true }, skippedName: true, seenStory: true, mapVersion: 999, migrated: true, accountVersion: 2, sfx: false, music: false, keyHints: false, unlocked: 99, best: Object.fromEntries(before(city).map((c) => [c, done])), lang: has('en') ? 'en' : 'tr' }
  // KAYIT='{"looks":{...}}': kayda ek alan (ör. Mağaza görünümü)
  Object.assign(save, JSON.parse(process.env.KAYIT || '{}'))
  await pg.addInitScript((s) => localStorage.setItem('seksek:v1', JSON.stringify(s)), save)
  await pg.goto(`http://localhost:${port}/?debug${has('temel') ? '' : '&zengin'}&sehir=${city}`)
  await pg.waitForTimeout(3000)
  const tap = (l) => (opt.hasTouch ? l.tap() : l.click())
  // Defter şehri kapaktan değil defterinden açılır (kapağın "Devam"ı Türkiye'nin sıradaki şehrine gider)
  const book = bookOf(city)
  if (book) {
    await tap(pg.getByRole('button', { name: new RegExp(`${book}|${BOOK_EN[book]}`) }).first())
    await pg.waitForTimeout(500)
    await tap(pg.locator(`li[data-city="${city}"] button`))
  } else await tap(pg.getByRole('button', { name: /Devam|Başla|Yolculu|Continue|Start/ }).first())
  await pg.waitForTimeout(700)
  await tap(pg.getByRole('button', { name: /^(Başla|Start)$/ }))
  await pg.waitForTimeout(1200)
  // ?debug ile window.__mk.world() oyunun dünyasını verir
  await pg.evaluate((where) => {
    const w = window.__mk.world()
    const p = w.player
    const put = (x, y) => { p.x = x; p.y = y; w.spawn = { x, y } }
    if (where.startsWith('arrival')) put(w.arrival.x + Number(where.split(':')[1] || 0) * 16, w.arrival.y)
    else if (where === 'boss') put(w.boss.min + 40, w.boss.floor - 14)
    else if (where.startsWith('npc')) { const n = w.npcs[Number(where.split(':')[1] || 0)]; put(n.x - 20, n.y + 2) }
    else if (where.includes(',')) { const [x, y] = where.split(',').map(Number); put(x * 16, y * 16 - 14) }
  }, where)
  await pg.waitForTimeout(Number(val('bekle', where === 'boss' ? 4200 : 1500)))
  // Başsız tarayıcıda zengin kademenin oyun tuvali ekran görüntüsüne boş (koyu) düşüyor, tuvalin içeriği ise sağlam
  // (5 Aralık 2026). Tuvalin o anki karesi aynı yere bir görüntü olarak konur; HUD ve balonlar DOM'da üstünde kalır.
  if (!has('temel'))
    await pg.evaluate(() => {
      const cv = document.querySelector('canvas')
      if (!cv) return
      const img = document.createElement('img')
      img.src = cv.toDataURL('image/png')
      img.className = cv.className
      img.style.cssText = cv.style.cssText
      img.style.pointerEvents = 'none'
      cv.after(img)
      return img.decode()
    })
  await pg.screenshot({ path: out })
  console.log(out)
  await b.close()
})()
