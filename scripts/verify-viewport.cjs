/**
 * Yatay telefonda oyun ekranı tam dolar (19 Aralık 2026, "altta kocaman boşluk var"): başlık ve oyun ekranında kök, oyun tuvali
 * ve başlık sahnesinin alt kenarı görünür alanın altına eşit olmalı (±1 px).
 *
 *   npm run dev -- -p 3101   (ya da npx next start)     ardından   node scripts/verify-viewport.cjs [--port=3101] [--goster klasör]
 *
 * Üç durum:
 * - iphone15pro: Playwright'ın `iPhone 15 Pro landscape` aygıtı (Safari benzeri; görünür alan = innerHeight)
 * - dondur: 390×844 dikey açılır, 844×390'a döndürülür
 * - ios-kisa: iOS ana ekran uygulamasındaki hatanın taklidi. Gerçek cihazda döndürmeden sonra sabit konumlu katmanların kutusu
 *   ekrandan ~56 px kısa kalıyordu (393 yerine 337). Burada görüntü alanı 852×337, ekran 393×852 (iOS gibi dikey), kip tam
 *   ekran (navigator.standalone) verilir: kök ekranın kısa kenarına (393) uzamalı. Chromium iOS'un kendi hatasını üretmez;
 *   bu durum düzeltmenin yolunu (lib/appHeight.ts + globals.css `.game-root`) sınar.
 * Bir ölçü tutmazsa çıkış kodu 1.
 */
const { chromium, devices } = require('playwright')

const args = process.argv.slice(2)
const PORT = (args.find((a) => a.startsWith('--port=')) || '').split('=')[1] || process.env.PORT || '3101'
const shotDir = args.includes('--goster') ? args[args.indexOf('--goster') + 1] : null
const SAVE = { character: 'uktun', heroSeen: { lina: true, teo: true, defne: true, ayaz: true, lale: true }, skippedName: true, seenStory: true, mapVersion: 999, migrated: true, accountVersion: 2, sfx: false, music: false, keyHints: false, unlocked: 99, best: {}, tutorial: false }
const IOS_UA = devices['iPhone 15 Pro landscape'].userAgent

const CASES = [
  { name: 'iphone15pro', ctx: devices['iPhone 15 Pro landscape'], expect: 'inner' },
  { name: 'dondur', ctx: { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }, rotate: { width: 844, height: 390 }, expect: 'inner' },
  { name: 'ios-kisa', ctx: { viewport: { width: 852, height: 337 }, screen: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: IOS_UA }, standalone: true, expect: 393 },
]

const measure = (pg) =>
  pg.evaluate(() => {
    const bottom = (s) => {
      const e = document.querySelector(s)
      return e ? Math.round(e.getBoundingClientRect().bottom) : null
    }
    return { inner: innerHeight, root: bottom('.game-root'), canvas: bottom('.game-root > canvas'), title: bottom('.title-scene'), touch: bottom('.touch-layer') }
  })

;(async () => {
  const b = await chromium.launch()
  let bad = 0
  const check = (label, m, want, keys) => {
    const target = want === 'inner' ? m.inner : want
    for (const k of keys) {
      const ok = m[k] !== null && Math.abs(m[k] - target) <= 1
      if (!ok) bad++
      console.log(`${ok ? 'TAMAM' : 'HATA '} ${label} ${k}: alt kenar ${m[k]} · beklenen ${target}`)
    }
  }
  for (const c of CASES) {
    for (const screen of ['baslik', 'oyun']) {
      const ctx = await b.newContext(c.ctx)
      const pg = await ctx.newPage()
      pg.on('pageerror', (e) => console.log('SAYFA HATASI:', e.message))
      await pg.addInitScript(([s, standalone]) => {
        localStorage.setItem('seksek:v1', JSON.stringify(s))
        if (standalone) Object.defineProperty(Navigator.prototype, 'standalone', { get: () => true })
      }, [SAVE, !!c.standalone])
      await pg.goto(`http://localhost:${PORT}/`)
      await pg.waitForSelector('.title-scene', { timeout: 60_000 })
      await pg.waitForTimeout(1500)
      if (c.rotate) {
        await pg.setViewportSize(c.rotate)
        await pg.waitForTimeout(900)
      }
      if (screen === 'oyun') {
        await pg.getByRole('button', { name: /Devam|Başla|Yolculu/ }).first().tap()
        await pg.waitForTimeout(800)
        await pg.getByRole('button', { name: /^Başla$/ }).tap()
        await pg.waitForSelector('.touch-layer', { timeout: 30_000 })
        await pg.waitForTimeout(1500)
      }
      const m = await measure(pg)
      check(`${c.name} ${screen === 'oyun' ? 'oyun' : 'başlık'}`, m, c.expect, screen === 'oyun' ? ['root', 'canvas', 'touch'] : ['root', 'canvas', 'title'])
      // ios-kisa'da kökün görüntü alanı dışına uzayan kısmı görüntüye girmez (Chromium görüntü alanında keser); kanıt ölçümdür
      if (shotDir) await pg.screenshot({ path: `${shotDir}/${c.name}-${screen}.png` })
      await ctx.close()
    }
  }
  await b.close()
  console.log(bad ? `verify-viewport: ${bad} ölçü tutmadı` : 'verify-viewport: hepsi tamam')
  process.exit(bad ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
