const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch()
  for (const [name, opt] of [['defter-masa', { viewport: { width: 1280, height: 720 } }], ['defter-tel', { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }], ['defter-dikey', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }]]) {
    const pg = await (await b.newContext(opt)).newPage()
    const done = { timeMs: 90000, deaths: 0, items: [true, true, false] }
    const save = { character: 'uktun', heroSeen: { lina: true, teo: true }, skippedName: true, seenStory: true, mapVersion: 999, migrated: true, accountVersion: 2, sfx: false, music: false, keyHints: false, unlocked: 99, best: { atina: done, roma: done, paris: done, newyork: done, meksiko: done, havana: done, tokyo: done, kyoto: done, seul: done }, lang: 'tr' }
    await pg.addInitScript((s) => localStorage.setItem('seksek:v1', JSON.stringify(s)), save)
    await pg.goto('http://localhost:3100/')
    await pg.waitForTimeout(3000)
    await pg.screenshot({ path: `shots/${name}-menu.png` })
    for (const bk of ['Asya']) {
      await pg.goto('http://localhost:3100/')
      await pg.waitForTimeout(2500)
      const btn = pg.getByRole('button', { name: new RegExp(bk + ' Defteri') }).first()
      await (opt.hasTouch ? btn.tap() : btn.click())
      await pg.waitForTimeout(1800)
      await pg.screenshot({ path: `shots/${name}-${bk}.png`, fullPage: true })
    }
  }
  await b.close()
})()
