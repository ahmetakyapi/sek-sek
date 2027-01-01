/**
 * Oyun içi önizleme: bir şehri açar, istenen yere gider, ekran görüntüsü alır. Görsel bir değişiklikten
 * sonra "nasıl duruyor" sorusunun cevabı budur; ajanlar da kendi işine bununla bakar.
 *
 *   npm run dev -- -p 3101            (ayrı uçbirimde; ortak sunucu açıksa onu kullan)
 *   node scripts/preview.cjs <şehir> [yer] [çıktı.png] [seçenekler]
 *
 * yer:  start (varsayılan) · arrival (meydan yolunun başı) · arrival:+20 (varıştan 20 karo ileri)
 *       boss (arena, boss uyanmış) · x,y (karo koordinatı) · npc:2 (üçüncü kişinin yanı, diyalog açık)
 *       birden çok yer tek açılışta: '150,12;300,12;boss' → çıktı-1.png, çıktı-2.png… ve hepsi yan yana çıktı.png (her yer için tarayıcı
 *       yeniden açılmaz: çok daha hızlı, hep bunu kullan)
 * Kare boş kalırsa çıkış kodu 3. Tarayıcı sayısı makine genelinde sınırlıdır (scripts/slots.mjs).
 * seçenekler: --telefon (iPhone yatay) · --dikey (telefon dikey) · --memo · --lina · --teo · --defne · --ayaz · --lale (kilitli yolcular:
 *             kayda açacak kadar şehir yazılır) · --en · --bekle=ms · --port=3101 (verilmezse PORT, sonra 3101 ve 3100 denenir)
 *             --ters (yolcu baş aşağı, tavana basar; y tavanın altındaki ilk boş karo) · --temel (zayıf cihaz kademesi: düz karakter, keskin arka plan; varsayılan zengin kademe, `?zengin`)
 */
const { chromium, devices } = require('playwright')

const args = process.argv.slice(2)
const flags = args.filter((a) => a.startsWith('--'))
const [city = 'istanbul', where = 'start', out = `/tmp/seksek-${city}.png`] = args.filter((a) => !a.startsWith('--'))
const has = (f) => flags.includes(`--${f}`)
const val = (f, d) => (flags.find((x) => x.startsWith(`--${f}=`)) || `=${d}`).split('=')[1]
/** port: --port=…, then PORT / SEKSEK_PORT, else the first live dev server among 3101 (shared server) and 3100 */
const portArg = flags.find((x) => x.startsWith('--port='))?.split('=')[1] || process.env.PORT || process.env.SEKSEK_PORT
const findPort = async () => {
  if (portArg) return portArg
  for (const p of ['3101', '3100']) {
    try {
      await fetch(`http://localhost:${p}/`, { signal: AbortSignal.timeout(4000) })
      return p
    } catch {
      /* next */
    }
  }
  console.log('HATA: geliştirme sunucusu yok (3101 ya da 3100); npm run dev -- -p 3101 ya da --port=…')
  process.exit(1)
}
/** defterler ve şehirleri, defterdeki sırayla (game/levels.ts WORLD_BOOKS); önizlenen şehre kadarkiler kayda bitmiş yazılır */
const BOOKS = {
  'Avrupa Defteri': ['atina', 'roma', 'paris', 'amsterdam', 'prag', 'viyana', 'barselona', 'lizbon', 'londra', 'berlin', 'venedik', 'budapeste', 'reykjavik', 'edinburgh', 'kopenhag', 'dubrovnik', 'sevilla', 'krakov', 'floransa', 'salzburg', 'bergen', 'porto', 'stokholm', 'bruksel', 'zurih', 'pisa', 'nurnberg', 'cenevre', 'napoli', 'dublin', 'valensiya', 'oslo', 'valletta', 'bern', 'karlovyvary', 'selanik', 'mostar', 'brugge'],
  'Amerika Defteri': ['newyork', 'meksiko', 'havana', 'rio', 'buenosaires', 'cusco', 'sanfrancisco', 'chicago', 'neworleans', 'honolulu', 'quebec', 'cartagena', 'valparaiso', 'montevideo', 'oaxaca', 'vancouver', 'kito', 'toronto', 'lapaz', 'houston', 'uyuni', 'nazca', 'losangeles', 'panama', 'montreal', 'guanajuato', 'ushuaia', 'sanjose', 'merida', 'bogota', 'albuquerque'],
  'Asya Defteri': ['tokyo', 'kyoto', 'seul', 'pekin', 'bangkok', 'semerkant', 'jaipur', 'hongkong', 'singapur', 'kathmandu', 'petra', 'hanoi', 'isfahan', 'dubai', 'sanghay', 'varanasi', 'taipei', 'osaka', 'ulanbator', 'manila', 'siemreap', 'baku', 'sian', 'kanazawa', 'dunhuang', 'chongqing', 'yogyakarta', 'tiflis', 'kualalumpur', 'agra', 'harbin', 'chiangmai', 'paro', 'siraz', 'mumbai', 'nara'],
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
  const port = await findPort()
  const { takeSlot } = await import('./slots.mjs')
  await takeSlot('tarayici')
  const b = await chromium.launch()
  const opt = has('telefon') ? devices['iPhone 13 landscape'] : has('dikey') ? devices['iPhone 13'] : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }
  const ctx = await b.newContext(opt)
  // sıcak yenileme oyun açılınca kesilir: o sırada kaydedilen bir oyun dosyası tuvali boşaltıyordu (baştan kesilirse sayfa açılmaz)
  let hot = true
  await ctx.routeWebSocket(/hmr/, (ws) => { const s = ws.connectToServer(); s.onMessage((m) => { if (hot) ws.send(m) }) })
  const pg = await ctx.newPage()
  pg.on('pageerror', (e) => console.log('SAYFA HATASI:', e.message))
  const hero = ['memo', 'lina', 'teo', 'defne', 'ayaz', 'lale'].find(has) ?? 'uktun'
  const done = { timeMs: 90000, deaths: 0, items: [false, false, false] }
  const save = { character: hero, heroSeen: { lina: true, teo: true, defne: true, ayaz: true, lale: true }, skippedName: true, seenStory: true, mapVersion: 999, migrated: true, wiped: ['chicago', 'hongkong'], accountVersion: 2, sfx: false, music: false, keyHints: false, unlocked: 99, best: Object.fromEntries(before(city).map((c) => [c, done])), lang: has('en') ? 'en' : 'tr' }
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
  hot = false
  // Başsız tarayıcıda zengin kademenin oyun tuvali ekran görüntüsüne boş (koyu) düşüyor, tuvalin içeriği ise sağlam
  // (5 Aralık 2026). Tuvalin o anki karesi aynı yere bir görüntü olarak konur; HUD ve balonlar DOM'da üstünde kalır.
  // The copy is sometimes blank although the canvas is fine (18 Dec 2026): check the copied image's pixels, retry if flat.
  // In --temel the canvas itself is screenshotted, so the canvas is checked instead.
  const copy = () =>
    pg.evaluate(async (rich) => {
      const cv = document.querySelector('canvas')
      if (!cv) return true
      document.querySelectorAll('img[data-onizleme]').forEach((x) => x.remove())
      let src = cv
      if (rich) {
        const img = document.createElement('img')
        img.dataset.onizleme = '1'
        img.src = cv.toDataURL('image/png')
        img.className = cv.className
        img.style.cssText = cv.style.cssText
        img.style.pointerEvents = 'none'
        cv.after(img)
        await img.decode()
        src = img
      }
      const probe = document.createElement('canvas')
      probe.width = 48
      probe.height = 27
      const g = probe.getContext('2d')
      g.drawImage(src, 0, 0, 48, 27)
      const d = g.getImageData(0, 0, 48, 27).data
      let min = 765
      let max = 0
      for (let i = 0; i < d.length; i += 4) {
        const v = d[i] + d[i + 1] + d[i + 2]
        min = Math.min(min, v)
        max = Math.max(max, v)
      }
      return max - min > 30
    }, !has('temel'))
  // ?debug ile window.__mk.world() oyunun dünyasını verir
  const go = (where) => pg.evaluate(([where, ters]) => {
    const w = window.__mk.world()
    const p = w.player
    const put = (x, y) => { p.x = x; p.y = y; w.spawn = { x, y } }
    if (where.startsWith('arrival')) put(w.arrival.x + Number(where.split(':')[1] || 0) * 16, w.arrival.y)
    else if (where === 'boss') put(w.boss.min + 40, w.boss.floor - 14)
    else if (where.startsWith('npc')) { const n = w.npcs[Number(where.split(':')[1] || 0)]; put(n.x - 20, n.y + 2) }
    else if (where.includes(',')) { const [x, y] = where.split(',').map(Number); put(x * 16, ters ? y * 16 : y * 16 - 14); p.inv = ters }
    // kamera yerine kesilir; yoksa uzun şehirde kare, kamera yoldayken çekilir (Houston)
    const r = window.__mk.renderer()
    if (where !== 'start') r.cutCamera(w, 0)
    r.cutFade = 0
  }, [where, has('ters')])
  const places = where.split(';').map((x) => x.trim()).filter(Boolean)
  const files = places.map((_, i) => (places.length > 1 ? out.replace(/\.png$/, '') + `-${i + 1}.png` : out))
  let blank = 0
  for (const [i, place] of places.entries()) {
    // yoğun makinede oyun geç çizer: ilk yerde uzun beklenir; kare boşsa yer yeniden verilir
    await go(place)
    await pg.waitForTimeout(Number(val('bekle', place === 'boss' ? 4200 : 1500)))
    let ok = await copy()
    for (const until = Date.now() + 40000; !ok && Date.now() < until; ) {
      await pg.waitForTimeout(1500)
      ok = await copy()
    }
    if (!ok) blank++, console.log(`UYARI: kare boş kaldı (${place})`)
    await pg.screenshot({ path: files[i] })
    console.log(files[i])
  }
  if (places.length > 1) {
    const { readFileSync } = require('node:fs')
    const { width, height } = opt.viewport
    const cols = places.length > 4 ? 3 : 2
    const cell = Math.round(1680 / cols)
    const sheet = await ctx.browser().newPage({ viewport: { width: cell * cols, height: Math.round((cell * height) / width) * Math.ceil(places.length / cols) } })
    await sheet.setContent(`<style>*{margin:0}body{display:grid;grid-template-columns:repeat(${cols},1fr)}img{width:100%;display:block}</style>` + files.map((f) => `<img src="data:image/png;base64,${readFileSync(f, 'base64')}">`).join(''))
    await sheet.screenshot({ path: out })
    console.log(out)
  }
  if (blank) process.exitCode = 3
  await b.close()
})()
