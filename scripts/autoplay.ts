/**
 * Şehri ekranda baştan sona oynar: çözücünün yolunu (verify-enemies'in önbelleğinden; yoksa kendisi çözer ve saklar) gerçek oyun döngüsünde,
 * gerçek kamera ve arayüzle tekrar oynatır, düzenli aralıkla kare alıp numaralı föylere dizer. "Oyuncu bu anda ne yapacağını görüyor mu?"
 * sorusu tek tek yerlere bakarak değil bu föylerle puanlanır (.claude/skills/ekran-turu, "Oyna ve puanla").
 *
 *   node scripts/run.mjs scripts/autoplay.ts <şehir> <çıktı dizini> [--ara=3] [--port=3101] [--masaustu | --dikey]
 *   … <şehir> <çıktı dizini> --anlar                 (tarayıcı açmaz: yolda hangi mekanik kaçıncı saniyede çalışıyor)
 *   "Yolda Neler Değişti" filmi: scripts/film.ts
 *
 * --ara: iki kare arası oyun süresi (sn). Yolcu ölmez (düşman ve ok görünür ama vurmaz); yoldan sapan yolcu kayıttaki yerine çekilir.
 */
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { ALL_LEVELS, WORLD_BOOKS } from '../game/levels'
import { T, type Input } from '../game/types'
import { record } from './play-path'

const require = createRequire(join(process.cwd(), 'scripts/'))
const args = process.argv.slice(2)
const val = (k: string, d: string) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d
const [id, out] = args.filter((a) => !a.startsWith('--'))
const EVERY = Number(val('ara', '3'))
const desk = args.includes('--masaustu')
const tall = args.includes('--dikey')
/** föyde bir satırdaki kare sayısı ve kare genişliği */
const COLS = tall ? 6 : 3
const WIDE = tall ? 330 : desk ? 640 : 700

async function main() {
  const { inputs, at, moments } = record(id)
  if (args.includes('--anlar')) return console.log(`${id} (${(inputs.length / 120).toFixed(0)} sn): ${moments.join(' · ')}`)
  mkdirSync(out, { recursive: true })
  const { chromium, devices } = require('playwright')
  const sharp = require('sharp')
  const browser = await chromium.launch()
  const ctx = await browser.newContext(desk ? { viewport: { width: 1280, height: 720 } } : { ...devices[tall ? 'iPhone 13' : 'iPhone 13 landscape'], deviceScaleFactor: 1.5 })
  // sıcak yenileme oyun açılınca kesilir: koşu sırasında kaydedilen bir oyun dosyası sayfayı baştan açmasın
  let hot = true
  await ctx.routeWebSocket(/hmr/, (ws: any) => {
    const s = ws.connectToServer()
    s.onMessage((m: string) => hot && ws.send(m))
  })
  const page = await ctx.newPage()
  page.on('pageerror', (e: Error) => console.log('SAYFA HATASI', e.stack?.split('\n').slice(0, 5).join('\n')))
  const best = Object.fromEntries(ALL_LEVELS.map((l) => [l.id, { timeMs: 9e5, deaths: 9, items: [false, false, false] }]))
  await page.addInitScript((s: unknown) => localStorage.setItem('seksek:v1', JSON.stringify(s)), { character: 'lina', seenStory: true, tutorial: false, unlocked: 99, best, skippedName: true, keyHints: false, mapVersion: 999, migrated: true, accountVersion: 2, heroSeen: { lina: true, teo: true, defne: true, ayaz: true, lale: true } })
  const book = WORLD_BOOKS.findIndex((b) => b.levels.some((l) => l.id === id))
  await page.goto(`http://localhost:${val('port', '3101')}/?debug&zengin&sehir=${id}`, { waitUntil: 'load' })
  await page.waitForTimeout(3000)
  if (book >= 0) {
    await page.getByRole('button', { name: new RegExp(`^${['Avrupa', 'Amerika', 'Asya'][book]} Defteri`) }).first().click()
    await page.waitForTimeout(500)
    await page.locator(`li[data-city="${id}"] button`).click()
  } else await page.getByRole('button', { name: /Devam|Yeniden Oyna|Başla/ }).first().click()
  await page.waitForTimeout(700)
  await page.getByRole('button', { name: /^Başla$/ }).click()
  await page.waitForFunction(() => !!(window as any).__mk?.world(), null, { timeout: 15000 })
  hot = false
  await page.evaluate(([inputs, at]: [Input[], number[][]]) => {
    const g = window as any
    const w = g.__mk.world()
    const step = w.step.bind(w)
    Object.assign(g, { __i: 0, __until: 0, __drift: 0, __die: 0 })
    w.kill = () => void g.__die++
    w.step = (dt: number) => {
      // çekime yaklaşınca gerçek hız: kamera oyundaki gibi yerleşir
      for (let k = g.__until - g.__i > 110 ? 4 : 1; k > 0 && g.__i < g.__until; k--) {
        step(dt, inputs[g.__i])
        const [x, y, vx, vy] = at[g.__i++]
        if (Math.abs(w.player.x - x) + Math.abs(w.player.y - y) > 6) {
          g.__drift++
          Object.assign(w.player, { x, y, vx, vy })
        }
      }
    }
  }, [inputs, at])
  const shots: Buffer[] = []
  for (let i = 60; i < inputs.length; i += Math.round(EVERY * 120)) {
    await page.evaluate((n: number) => ((window as any).__until = n), i)
    await page.waitForFunction(() => (window as any).__i >= (window as any).__until, null, { timeout: 30000, polling: 30 })
    // başsız tarayıcı zengin kademenin tuvalini boş çekiyor: o anki kare görüntü olarak üstüne konur (preview.cjs ile aynı)
    await page.evaluate(async () => {
      const cv = document.querySelector('canvas')!
      document.querySelectorAll('img[data-oyna]').forEach((x) => x.remove())
      const img = document.createElement('img')
      img.dataset.oyna = '1'
      img.src = cv.toDataURL('image/jpeg', 0.9)
      img.className = cv.className
      img.style.cssText = `${cv.style.cssText};pointer-events:none`
      cv.after(img)
      await img.decode()
    })
    const tile = at[Math.min(i, at.length - 1)]
    const label = `${shots.length + 1} · ${(i / 120).toFixed(0)} sn · ${Math.round(tile[0] / T)},${Math.round(tile[1] / T)}`
    const png = await sharp(await page.screenshot()).resize(WIDE).toBuffer({ resolveWithObject: true })
    shots.push(await sharp(png.data).composite([{ input: Buffer.from(`<svg width="190" height="20"><rect width="190" height="20" fill="#000c"/><text x="5" y="15" font-size="13" font-family="sans-serif" fill="#fff">${label}</text></svg>`), left: 0, top: png.info.height - 20 }]).png().toBuffer())
  }
  const { drift, die } = await page.evaluate(() => ({ drift: (window as any).__drift, die: (window as any).__die }))
  await browser.close()
  const { width: w, height: h } = await sharp(shots[0]).metadata()
  const PER = 12
  for (let n = 0; n * PER < shots.length; n++) {
    const part = shots.slice(n * PER, n * PER + PER)
    const file = join(out, `${id}-${n + 1}.jpg`)
    await sharp({ create: { width: w * COLS, height: h * Math.ceil(part.length / COLS), channels: 3, background: '#222' } })
      .composite(part.map((input: Buffer, k: number) => ({ input, left: (k % COLS) * w, top: Math.floor(k / COLS) * h }))).jpeg({ quality: 82 }).toFile(file)
    console.log(file)
  }
  console.log(`OK   ${id} · ${(inputs.length / 120).toFixed(0)} sn oynandı, ${shots.length} kare · yola çekilen adım ${drift} · düşmana değen adım ${die}`)
}
void main().catch((e) => {
  console.log('HATA', (e as Error).message)
  process.exit(1)
})
