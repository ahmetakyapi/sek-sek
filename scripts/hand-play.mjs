/**
 * Oyunu elle oynama aracı: tarayıcı açık kalır, saat durur, oyun yalnız komut kadar ilerler. Çözücünün yolunu tekrarlayan `autoplay.ts`
 * taramadır; bu araç kareye bakıp tuşa basarak oynamak içindir (yolcu ölür, düşman, ok, diken ve boss açıktır).
 *
 *   node scripts/hand-play.mjs ac <dizin> [--sehir=oslo] [--ekran=promax|yatay|dikey|masaustu] [--kayit=yeni|gezgin|<dosya.json>] [--dil=tr] [--port=3101]
 *   node scripts/hand-play.mjs <dizin> "<komutlar>" [--gor="ne görüyorum"] [--yap="ne yapacağım"] [--resim]
 *   node scripts/hand-play.mjs oynat <gunluk.jsonl> <yeni dizin> [--port=]      (aynı tuşları aynı anlarda yeniden basar: düzeltme öncesi ve sonrası)
 *   node scripts/hand-play.mjs ozet <dizin>                                     (oynayana kapalı: ölümler, takılma yerleri)
 *   node scripts/hand-play.mjs kapat <dizin>
 *
 * Komutlar boşlukla ayrılır ve sırayla işler:
 *   +sag -sag +sol +yukari +asagi +zipla +dash   bas / bırak (telefonda iki başparmak, masaüstünde klavye)
 *   zipla  zipla:250  dash  asagi:100            bas, o kadar ms sonra kendiliğinden bırak (beklemez)
 *   200                                          200 ms ilerle          birak   bütün tuşları bırak
 *   tikla:Başla  tikla:410,220  tus:Escape       ekrandaki düğme, nokta ya da klavye tuşu
 *   parmak1:120,300  parmak1:kalk                ham dokunma (0-9)      yaz:metin
 *
 * Oyun tuşu içeren komut, son görülen kareden 200 ms sonra uygulanır (insan tepkisi). Bir komut en çok 1200 ms oyun ilerletir;
 * yalnız beklemek 5000 ms'ye dek sürer. Her komut 200 ms'de bir küçük kare ve sonda büyük kare içeren tek resim verir.
 * `--resim` yol yerine resmin kendisini basar (Claude Code'un Bash aracı onu doğrudan gösterir: kare için ikinci çağrı gerekmez).
 * Günlük: `gunluk.jsonl` (kare, sözler, tuş, süre). `gizli.jsonl` dünyanın verisidir, oynayan okumaz.
 */
import { spawn } from 'node:child_process'
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, request } from 'node:http'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCREENS = {
  promax: { size: [956, 440], touch: true, safe: { top: 0, left: 62, right: 62, bottom: 21 } },
  yatay: { size: [844, 390], touch: true, safe: { top: 0, left: 47, right: 47, bottom: 21 } },
  dikey: { size: [390, 664], touch: true, safe: { top: 0, left: 0, right: 0, bottom: 0 } },
  masaustu: { size: [1280, 720], touch: false, safe: { top: 0, left: 0, right: 0, bottom: 0 } },
}
const REACT_MS = 200
const FRAME_MS = 200
const MAX_PLAY = 1200
const MAX_WAIT = 5000
const TAP_MS = 110
const CHUNK = 50
const KEYS = { sag: 'ArrowRight', sol: 'ArrowLeft', yukari: 'ArrowUp', asagi: 'ArrowDown', zipla: 'ArrowUp', dash: 'Space' }
const STICK = { sag: [1, 0], sol: [-1, 0], yukari: [0, -1], asagi: [0, 1] }

const argv = process.argv.slice(2)
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => [a.slice(2).split('=')[0], a.includes('=') ? a.slice(a.indexOf('=') + 1) : '1']))
const words = argv.filter((a) => !a.startsWith('--'))
const lines = (file) => readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l))

function send(dir, body) {
  const port = Number(readFileSync(join(dir, 'kapi'), 'utf8'))
  return new Promise((ok, fail) => {
    const req = request({ port, method: 'POST', host: '127.0.0.1' }, (res) => {
      let out = ''
      res.on('data', (d) => (out += d))
      res.on('end', () => ok(JSON.parse(out)))
    })
    req.on('error', fail)
    req.end(JSON.stringify(body))
  })
}

async function open(dir, opts) {
  mkdirSync(dir, { recursive: true })
  if (existsSync(join(dir, 'gunluk.jsonl'))) throw new Error(`${dir} dolu: her oturuma yeni dizin ver`)
  writeFileSync(join(dir, 'ayar.json'), JSON.stringify(opts))
  const log = openSync(join(dir, 'sunucu.log'), 'a')
  spawn(process.execPath, [fileURLToPath(import.meta.url), '__sunucu', dir], { detached: true, stdio: ['ignore', log, log] }).unref()
  closeSync(log)
  for (let i = 0; i < 300; i++) {
    if (existsSync(join(dir, 'kapi'))) return
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error(`açılmadı: ${readFileSync(join(dir, 'sunucu.log'), 'utf8').slice(-800)}`)
}

function report(r) {
  // hata resmin altındaki satırda da yazar
  if (r.kare && flags.resim) return process.stdout.write(`data:image/jpeg;base64,${readFileSync(r.kare).toString('base64')}`)
  if (r.hata) {
    console.log('HATA', r.hata)
    process.exitCode = 1
  }
  if (r.kare) console.log(`${r.kare}  (kare ${r.n}, oyun saati ${(r.saat / 1000).toFixed(1)} sn, basılı: ${r.basili.join(' ') || 'yok'})`)
}

/** Oturumun sonunda bulgu ararken: nerede kaç kez öldü, hangi komutta */
function summary(dir) {
  const rows = lines(join(dir, 'gizli.jsonl'))
  const log = lines(join(dir, 'gunluk.jsonl'))
  let prev = null
  for (const r of rows) {
    if (prev && r.sehir === prev.sehir && r.olum > prev.olum) console.log(`ölüm ${r.olum}: kare ${r.n}, sütun ${prev.x} satır ${prev.y}, bayrak ${r.bayrak}`)
    if (prev && r.bayrak !== prev.bayrak) console.log(`bayrak ${r.bayrak}: kare ${r.n}, saat ${(r.saat / 1000).toFixed(0)} sn`)
    if (prev && r.bitti && !prev.bitti) console.log(`BİTTİ: ${r.sehir}, kare ${r.n}, saat ${(r.saat / 1000).toFixed(0)} sn, süre ${r.sure} sn`)
    prev = r
  }
  console.log(`${log.length} komut · son: ${JSON.stringify(prev)}`)
}

/* ---------------------------------------------------------------- tarayıcı */

function loadTools() {
  const root = fileURLToPath(new URL('../', import.meta.url))
  const npx = join(homedir(), '.npm/_npx')
  const local = createRequire(join(root, 'scripts/'))
  const from = [root, ...(process.env.PLAYWRIGHT_DIR ? [process.env.PLAYWRIGHT_DIR] : [])]
  if (existsSync(npx)) for (const d of createRequire(import.meta.url)('node:fs').readdirSync(npx)) from.push(join(npx, d))
  const all = from.flatMap((d) => {
    try {
      const pw = createRequire(join(d, 'x.js'))('playwright')
      return existsSync(pw.chromium.executablePath()) ? [pw] : []
    } catch { return [] }
  })
  if (!all.length) throw new Error('playwright yok: npx playwright install chromium')
  return { chromium: all[0].chromium, sharp: local('sharp') }
}

async function serve(dir) {
  const opts = JSON.parse(readFileSync(join(dir, 'ayar.json'), 'utf8'))
  const { chromium, sharp } = loadTools()
  const scr = SCREENS[opts.ekran]
  const [W, H] = scr.size
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: scr.touch, isMobile: scr.touch, deviceScaleFactor: 1, serviceWorkers: 'block', locale: opts.dil === 'en' ? 'en-US' : 'tr-TR', timezoneId: 'Europe/Istanbul' })
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
  const s = scr.safe
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { ...s, topMax: s.top, leftMax: s.left, rightMax: s.right, bottomMax: s.bottom } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  let busy = 0
  const done = () => void busy--
  page.on('request', () => void busy++)
  page.on('requestfinished', done)
  page.on('requestfailed', done)
  // tohumlu rastgele: aynı tuş kaydı aynı oyunu verir
  await page.addInitScript(() => {
    let a = 20261226
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0
      let t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    // CSS animasyonları oyunun durdurulmuş saatiyle yürür: yoksa kart ve bildirim gerçek saatle geçip gider
    const seen = new WeakSet()
    window.__css = (ms) => {
      for (const an of document.getAnimations()) {
        if (an.timeline !== document.timeline) continue
        if (!seen.has(an)) {
          seen.add(an)
          an.pause()
          an.currentTime = 0
        }
        if (an.playState !== 'paused') continue
        const end = Number(an.effect?.getComputedTiming().endTime ?? 0)
        // kaydırmaya bağlı animasyonun saati yoktur; ona süre yazmak hata verip oyunun saatini de durduruyordu (bitiş ekranı 0:00.0 kaldı)
        if (!Number.isFinite(end)) continue
        const at = Number(an.currentTime ?? 0) + ms
        if (at >= end) an.finish()
        else an.currentTime = at
      }
    }
  })
  if (opts.save) await page.addInitScript((v) => localStorage.getItem('seksek:v1') ?? localStorage.setItem('seksek:v1', v), JSON.stringify(opts.save))
  await page.clock.install({ time: new Date('2026-12-26T12:00:00+03:00') })
  await page.goto(`http://localhost:${opts.port}/?debug${opts.sehir ? `&sehir=${opts.sehir}` : ''}`, { waitUntil: 'load' })
  await page.waitForTimeout(800)
  await page.clock.pauseAt(new Date('2026-12-26T12:00:10+03:00'))

  let clock = 0
  let n = 0
  const held = new Map()
  const releases = []
  const fingers = new Map()
  let stickAt = null

  const touch = async (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...fingers].map(([id, [x, y]]) => ({ id, x, y })) })
  const finger = async (id, at) => {
    const had = fingers.has(id)
    if (!at) {
      if (!had) return
      const [x, y] = fingers.get(id)
      fingers.delete(id)
      // touchEnd'de listelenen parmak kalkan parmaktır; boş liste hepsini kaldırır
      return cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id, x, y }] })
    }
    fingers.set(id, at)
    await touch(had ? 'touchMove' : 'touchStart')
  }
  const button = async (label) => {
    const box = await page.locator(`.touch-layer button[data-btn="${label}"]`).boundingBox({ timeout: 1500 })
    return [box.x + box.width / 2, box.y + box.height / 2]
  }
  const press = async (key) => {
    if (held.has(key)) return
    held.set(key, true)
    if (!scr.touch) return page.keyboard.down(KEYS[key])
    if (key === 'zipla' || key === 'dash') return finger(key === 'zipla' ? 2 : 3, await button(key === 'zipla' ? 'jump' : 'dash'))
    await stick()
  }
  const release = async (key) => {
    if (!held.delete(key)) return
    if (!scr.touch) return KEYS[key] && [...held.keys()].some((k) => KEYS[k] === KEYS[key]) ? undefined : page.keyboard.up(KEYS[key])
    if (key === 'zipla' || key === 'dash') return finger(key === 'zipla' ? 2 : 3, null)
    await stick()
  }
  const stick = async () => {
    const dirs = [...held.keys()].filter((k) => STICK[k])
    if (!dirs.length) {
      stickAt = null
      return finger(1, null)
    }
    if (!stickAt) {
      stickAt = [Math.round(s.left + W * 0.14), Math.round(H * 0.72)]
      await finger(1, stickAt)
    }
    const [x, y] = dirs.reduce(([a, b], k) => [a + STICK[k][0], b + STICK[k][1]], [0, 0])
    const len = Math.hypot(x, y) || 1
    await finger(1, [stickAt[0] + (x / len) * 26, stickAt[1] + (y / len) * 26])
  }

  const settle = async () => {
    const until = Date.now() + 6000
    while (busy > 0 && Date.now() < until) await page.waitForTimeout(30)
  }
  const shot = async () => {
    // başsız tarayıcı tuvali boş çekebiliyor: o anki kare görüntü olarak üstüne konur (autoplay.ts ile aynı)
    await page.evaluate(async () => {
      document.querySelectorAll('img[data-oyna]').forEach((x) => x.remove())
      for (const cv of document.querySelectorAll('canvas')) {
        if (!cv.clientWidth || cv.width < 200) continue
        const img = document.createElement('img')
        img.dataset.oyna = '1'
        try { img.src = cv.toDataURL('image/webp', 0.9) } catch { continue }
        img.className = cv.className
        img.style.cssText = `${cv.style.cssText};pointer-events:none`
        cv.after(img)
        await img.decode().catch(() => {})
      }
    })
    const png = await page.screenshot()
    await page.evaluate(() => document.querySelectorAll('img[data-oyna]').forEach((x) => x.remove()))
    return png
  }
  let thumbs = []
  let sinceThumb = 0
  const advance = async (ms) => {
    while (ms > 0) {
      const due = releases.length ? Math.min(...releases.map((r) => r.at)) - clock : Infinity
      const step = Math.max(1, Math.min(CHUNK, ms, due, FRAME_MS - sinceThumb))
      await settle()
      await page.clock.runFor(step)
      await page.evaluate((d) => window.__css(d), step)
      clock += step
      ms -= step
      sinceThumb += step
      for (const r of releases.filter((x) => x.at <= clock)) {
        releases.splice(releases.indexOf(r), 1)
        await release(r.key)
      }
      if (sinceThumb >= FRAME_MS) {
        sinceThumb = 0
        thumbs.push(await shot())
      }
    }
  }
  const compose = async (file, note) => {
    const last = await shot()
    const text = note.replace(/[<&]/g, ' ').slice(0, 150)
    const label = Buffer.from(`<svg width="${W}" height="16"><rect width="${Math.min(W, text.length * 6.4 + 10)}" height="16" fill="#000"/><text x="5" y="12" font-size="11" font-family="Menlo,monospace" fill="#fff">${text}</text></svg>`)
    const big = await sharp(last).composite([{ input: label, left: 0, top: H - 16 }]).png().toBuffer()
    const few = thumbs.slice(0, -1).filter((t, i, all) => !i || !t.equals(all[i - 1])).slice(-6)
    if (!few.length || (few.length === 1 && few[0].equals(last))) return sharp(big).jpeg({ quality: 82 }).toFile(file)
    const per = W > H ? 3 : 6
    const w = Math.floor(W / per)
    const h = Math.round((w * H) / W)
    const top = h * Math.ceil(few.length / per)
    const small = await Promise.all(few.map((b) => sharp(b).resize(w - 2, h - 2).toBuffer()))
    await sharp({ create: { width: W, height: top + H, channels: 3, background: '#f0f' } })
      .composite([...small.map((input, i) => ({ input, left: (i % per) * w, top: Math.floor(i / per) * h })), { input: big, left: 0, top }])
      .jpeg({ quality: 80 })
      .toFile(file)
  }
  const secret = () => page.evaluate(() => {
    const w = window.__mk?.world()
    if (!w) return {}
    return { sehir: w.level.id, x: Math.round(w.player.x / 16), y: Math.round(w.player.y / 16), olum: w.deaths, bayrak: w.checkpointIndex, sure: +(w.time ?? 0).toFixed(1), bitti: !!w.complete, hatira: w.pickups.filter((p) => p.taken).length, boss: w.boss?.hp ?? null }
  }).catch(() => ({}))

  const GAME = /^[+-]?(sag|sol|yukari|asagi|zipla|dash)(:\d+)?$/
  const run = async (text, { exact = false } = {}) => {
    const cmds = [...text.matchAll(/(?:tikla|yaz):(?:"[^"]*"|\S+)|\S+/g)].map((m) => m[0])
    const playing = cmds.some((c) => GAME.test(c) && !c.startsWith('-'))
    const total = cmds.reduce((a, c) => a + (/^\d+$/.test(c) ? Number(c) : 0), 0)
    const limit = playing || (held.size && cmds[0] !== 'birak') ? MAX_PLAY : MAX_WAIT
    if (!exact && total > limit) throw new Error(`bir komut en çok ${limit} ms ilerler (istenen ${total})`)
    thumbs = []
    sinceThumb = 0
    if (playing) await advance(REACT_MS)
    for (const c of cmds) {
      const game = c.match(/^([+-]?)(sag|sol|yukari|asagi|zipla|dash)(?::(\d+))?$/)
      if (/^\d+$/.test(c)) await advance(Number(c))
      else if (c === 'birak') for (const k of [...held.keys()]) await release(k)
      else if (game) {
        const [, sign, key, ms] = game
        const old = releases.findIndex((r) => r.key === key)
        if (old >= 0) releases.splice(old, 1)
        if (sign === '-') await release(key)
        else {
          if (sign !== '+') await release(key)
          await press(key)
          if (sign !== '+') releases.push({ key, at: clock + Number(ms ?? TAP_MS) })
        }
      } else if (c.startsWith('tikla:')) {
        const what = c.slice(6).replace(/^"|"$/g, '')
        const at = what.match(/^(\d+),(\d+)$/)
        if (at) await (scr.touch ? page.touchscreen.tap(+at[1], +at[2]) : page.mouse.click(+at[1], +at[2]))
        else {
          const b = page.locator('button, a, [role="tab"], [role="button"], label').filter({ hasText: what, visible: true }).or(page.locator(`[aria-label="${what}"]`).filter({ visible: true })).first()
          const box = await b.boundingBox({ timeout: 2500 }).catch(() => null)
          if (!box) throw new Error(`ekranda yok: ${what}`)
          const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
          await (scr.touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
        }
        await page.waitForTimeout(60)
        await advance(200)
      } else if (c.startsWith('tus:')) {
        await page.keyboard.press(c.slice(4))
        await advance(100)
      } else if (c.startsWith('yaz:')) await page.keyboard.type(c.slice(4).replace(/^"|"$/g, ''))
      else if (/^parmak\d:/.test(c)) {
        const at = c.slice(8).split(',').map(Number)
        await finger(10 + Number(c[6]), at.length === 2 ? at : null)
      } else throw new Error(`bilinmeyen komut: ${c}`)
    }
  }

  await advance(1500)
  const server = createServer((req, res) => {
    let body = ''
    req.on('data', (d) => (body += d))
    req.on('end', async () => {
      const q = JSON.parse(body)
      const out = {}
      try {
        if (q.kapat) {
          res.end('{}')
          await browser.close()
          rmSync(join(dir, 'kapi'))
          process.exit(0)
        }
        const from = clock
        await run(q.komut ?? '', q).catch((e) => void (out.hata = e.message.split('\n')[0]))
        n++
        out.kare = join(dir, `${String(n).padStart(4, '0')}.jpg`)
        Object.assign(out, { n, saat: clock, basili: [...held.keys()] })
        if (errors.length) out.hata = [out.hata, ...errors.splice(0).map((e) => `sayfa hatası: ${e}`)].filter(Boolean).join(' · ')
        if (q.sessiz) delete out.kare
        else await compose(out.kare, `kare ${n} · ${(clock / 1000).toFixed(1)} sn · basılı: ${out.basili.join(' ') || 'yok'}${out.hata ? ` · HATA ${out.hata}` : ''}`)
        appendFileSync(join(dir, 'gunluk.jsonl'), JSON.stringify({ n, kare: out.kare, gor: q.gor, yap: q.yap, komut: q.komut, ilerledi: clock - from, saat: clock, basili: out.basili, hata: out.hata }) + '\n')
        appendFileSync(join(dir, 'gizli.jsonl'), JSON.stringify({ n, saat: clock, ...(await secret()) }) + '\n')
      } catch (e) {
        out.hata = e.message
      }
      res.end(JSON.stringify(out))
    })
  })
  server.listen(0, '127.0.0.1', () => writeFileSync(join(dir, 'kapi'), String(server.address().port)))
}

/* ------------------------------------------------------------------ komut */

/** `gezgin`: dünya defterleri açık, öğretici bitmiş, kutlama ve notlar görülmüş kayıt */
async function saveFor(name) {
  if (!name || name === 'yeni') return null
  if (name !== 'gezgin') return JSON.parse(readFileSync(name, 'utf8'))
  return { character: 'lina', seenStory: true, tutorial: false, unlocked: 99, skippedName: true, mapVersion: 999, migrated: true, accountVersion: 2, heroSeen: { lina: true, teo: true, defne: true, ayaz: true, lale: true } }
}

const [cmd, a, b] = words
if (cmd === '__sunucu') await serve(a)
else if (cmd === 'ac') {
  const dir = resolve(a)
  const ekran = flags.ekran ?? 'promax'
  if (!SCREENS[ekran]) throw new Error(`ekran: ${Object.keys(SCREENS).join(', ')}`)
  await open(dir, { ekran, sehir: flags.sehir ?? '', dil: flags.dil ?? 'tr', port: Number(flags.port ?? 3101), save: await saveFor(flags.kayit) })
  report(await send(dir, { komut: '' }))
} else if (cmd === 'oynat') {
  const dir = resolve(b)
  const src = resolve(a)
  const old = JSON.parse(readFileSync(join(src, '..', 'ayar.json'), 'utf8'))
  await open(dir, { ...old, ...(flags.port ? { port: Number(flags.port) } : {}) })
  let last
  for (const r of lines(src)) last = await send(dir, { komut: r.komut, exact: true, sessiz: !flags.kareler && r.komut !== undefined && r.n % 10 !== 0 })
  report(await send(dir, { komut: '' }).then((r) => r ?? last))
  summary(dir)
} else if (cmd === 'ozet') summary(resolve(a))
else if (cmd === 'kapat') await send(resolve(a), { kapat: true })
else if (cmd && a !== undefined) report(await send(resolve(cmd), { komut: a, gor: flags.gor, yap: flags.yap }))
else console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0])
