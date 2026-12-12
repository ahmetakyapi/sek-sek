const { chromium } = require('playwright')
const fs = require('fs')
const done = { timeMs: 90000, deaths: 0, items: [true, true, false] }
const TR = ['istanbul', 'edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya', 'nevsehir', 'kayseri', 'adana', 'hatay', 'gaziantep']
const ALL = [...TR, 'atina', 'roma', 'paris', 'newyork', 'meksiko', 'havana', 'tokyo', 'kyoto', 'seul']
const best = (ids) => Object.fromEntries(ids.map((id) => [id, done]))
const base = { character: 'uktun', skippedName: true, seenStory: true, mapVersion: 999, migrated: true, accountVersion: 2, sfx: false, music: false, keyHints: false, unlocked: 99, lang: 'tr' }
const VIEWS = [['masa', { viewport: { width: 1280, height: 720 } }], ['tel', { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }], ['dikey', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }]]
let cur = null
/** "Yolda Neler Değişti" kutusu açıksa kapat */
const kapat = async (pg, tap) => {
  const ok = pg.getByRole('button', { name: /Tamam, Menüye Dön/ })
  if (await ok.count()) { await tap(ok.first()); await pg.waitForTimeout(800) }
}
const step = async (n, f) => { try { await f() } catch (e) { console.log('HATA', n, e.message.split('\n')[0]); if (cur) await cur.screenshot({ path: `shots/hata-${n}.png` }).catch(() => {}) } }
;(async () => {
  const b = await chromium.launch()
  for (const [name, opt] of VIEWS) {
    for (const [tag, save] of [
      ['hepsi', { ...base, character: 'lale', heroSeen: { lina: true, teo: true, defne: true, ayaz: true, lale: true }, best: best(ALL) }],
      ['kilitli', { ...base, heroSeen: { lina: true, teo: true }, best: best(['istanbul', 'edirne', 'atina', 'newyork']) }],
    ]) {
      const pg = await (await b.newContext(opt)).newPage()
      pg.on('pageerror', (e) => console.log('SAYFA HATASI', e.message))
      cur = pg
      const tap = (l) => (opt.hasTouch ? l.tap({ timeout: 8000 }) : l.click({ timeout: 8000 }))
      await pg.addInitScript((s) => localStorage.setItem('seksek:v1', JSON.stringify(s)), save)
      await step(name + tag, async () => {
        await pg.goto('http://localhost:3100/')
        await pg.waitForTimeout(3000)
        await kapat(pg, tap)
        await tap(pg.getByRole('button', { name: /Devam|Başla|Yolculu/ }).first())
        await pg.waitForTimeout(2500)
        await pg.screenshot({ path: `shots/kart-${name}-${tag}.png` })
        const box = await pg.evaluate(() => {
          const r = (el) => el && el.getBoundingClientRect().toJSON()
          const go = [...document.querySelectorAll('button')].find((b) => /^\W*Başla$/.test(b.textContent.trim()))
          const pick = [...document.querySelectorAll('[role=radiogroup]')].map(r)
          const at = go ? document.elementFromPoint(r(go).x + r(go).width / 2, r(go).y + r(go).height / 2) : null
          return { go: r(go), pick, at: at && at.outerHTML.slice(0, 160), vw: innerWidth, sw: document.documentElement.scrollWidth }
        })
        console.log(name, tag, JSON.stringify(box))
      })
      if (tag === 'hepsi') {
        await step(name + 'magaza', async () => {
          await pg.goto('http://localhost:3100/')
          await pg.waitForTimeout(2500)
          await kapat(pg, tap)
          await tap(pg.getByRole('button', { name: /Mağaza/ }).first())
          await pg.waitForTimeout(2500)
          await pg.screenshot({ path: `shots/magaza-${name}.png` })
        })
      }
      await pg.context().close()
    }
  }
  // ilk açılış kutlaması: Lale yeni açılmış
  for (const [name, opt] of VIEWS.slice(0, 2)) {
    const pg = await (await b.newContext(opt)).newPage()
    await pg.addInitScript((s) => localStorage.setItem('seksek:v1', JSON.stringify(s)), { ...base, heroSeen: { lina: true, teo: true, defne: true, ayaz: true }, best: best(ALL) })
    await step('yeni', async () => {
      await pg.goto('http://localhost:3100/')
      await pg.waitForTimeout(4500)
      await pg.screenshot({ path: `shots/yeni-${name}.png` })
    })
    await pg.context().close()
  }
  await b.close()
})()
