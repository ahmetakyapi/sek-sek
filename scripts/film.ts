/**
 * Yenilik filmi ("Yolda Neler Değişti", `public/images/news/<şehir>-clip.mp4` ve `<şehir>.webp`).
 * 28 Aralık 2026, kullanıcı: "görüntü kalitesi çok kötü, çok hızlı, kamera çok zayıf; net olsun, daha yavaş olsun, kamera daha tutarlı olsun".
 *
 *   node scripts/run.mjs scripts/film.ts <şehir> <çıktı dizini> [--sn=4.2-8.6] [--olcek=5] [--foy] [--port=3101]
 *
 * - Net: tuval filmin kendi boyundadır (1600×748), dünya pikseli tam sayı katıdır; hiçbir kare büyütülmez.
 * - Yavaş ve akıcı: oyunun saatini betik yürütür. Her kare arasında dünya tam `SPEED / 60` sn ilerler, ara değer oyundaki gibi hesaplanır.
 * - Kamera: yolun tamamı baştan bilindiği için kadraj önceden çizilir (`cameraPath`): eylem kadraja sığıyorsa hiç kıpırdamaz, sığmıyorsa
 *   tek yumuşak kayışla izler.
 * --foy: film yerine 16 karelik föy (`<şehir>-foy.jpg`), aralık seçerken hızlı bakış.
 */
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { ALL_LEVELS, WORLD_BOOKS } from '../game/levels'
import { T, type Input } from '../game/types'
import { act, record } from './play-path'

const require = createRequire(join(process.cwd(), 'scripts/'))
const args = process.argv.slice(2)
const val = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1]
const [id, out] = args.filter((a) => !a.startsWith('--'))
const SHEET = args.includes('--foy')

export const W = 1600
export const H = 748
const FPS = 60
/**
 * Bütün filmlerin tek hızı (oyunun gerçek hızına oranı) ve en kısa süresi (sn). Sahneye özel hız yoktur.
 * 28 Aralık 2026, kullanıcı: 0,6 "fazla yavaş … bir tık daha hızlı olmalı, bunları standart hale getir".
 */
const SPEED = 0.8
const SHORTEST = 5
/** baştaki ve sondaki kareler birbirine erir: döngüde sıçrama yok (sn) */
const MELT = 0.5

type Scene = ({ from: number; to: number } | { start: [number, number]; keys: string }) & { scale?: number }
/**
 * Mekaniği en açık gösteren sahne. `start` + `keys`: elle yazılmış oyun (`act`), acelesiz ve gösterişsiz; önce bunu dene.
 * `from`-`to`: çözücünün yolundan aralık (oyun saniyesi, `autoplay.ts --anlar`). `scale` dünya pikselinin katı.
 */
const SCENES: Record<string, Scene> = {
  selanik: { start: [25, 13], keys: '.0.4 R0.72 RJ0.35 R0.05 RJ1.75 R0.1 .0.6' },
  mostar: { start: [14, 2], keys: '.0.7 R0.7 .1.1 R0.5 .0.5', scale: 4 },
  brugge: { start: [22, 18], keys: '.0.4 R0.55 RJ0.25 RX0.15 .0.6 L0.6 .0.6' },
  merida: { start: [29, 7], keys: '.0.4 R1.5 .0.2 RJ0.3 R0.5 .0.4 RJ0.35 R1.05 .0.5' },
  bogota: { from: 5, to: 9.45 },
  albuquerque: { from: 4.5, to: 9.6 },
  paro: { start: [25, 17], keys: '.0.55 RJ0.2 R0.42 .1.6 RJ0.3 R0.3 .0.4' },
  siraz: { start: [9, 19], keys: '.0.3 R1.9 .0.5 L0.1 .0.4' },
  mumbai: { start: [3, 19], keys: '.0.4 R0.6 RJ0.4 R0.2 .0.6 R1.3 .0.4' },
  nara: { from: 5.3, to: 10 },
  oslo: { start: [145, 4], keys: '.0.3 R3.18 RJ0.35 RX0.14 R0.4 .0.3' },
  valletta: { start: [5, 11], keys: '.0.4 RJ0.09 R0.06 .1.7 J0.1 .1.5' },
  bern: { from: 0.5, to: 5 },
  karlovyvary: { start: [12, 19], keys: '.0.4 R0.3 .0.2 J0.3 .0.4 R1.2 RJ0.3 R0.3 .0.5' },
  guanajuato: { start: [6, 19], keys: '.0.4 R1.6 .0.3 R0.55 .0.8' },
  ushuaia: { start: [9, 19], keys: '.0.4 R0.8 RJ0.3 R0.2 .1.4 R0.3 .0.5' },
  sanjose: { start: [29, 19], keys: '.0.4 R0.45 RJ0.25 R0.05 RX0.2 R0.45 RX0.2 R0.7 .0.5' },
  agra: { start: [10, 13], keys: '.0.5 R0.3 .0.6 R0.33 .0.2 J0.4 .1.2' },
  harbin: { start: [10, 13], keys: '.0.5 R0.2 RX0.2 .0.6 R1.5 .0.4' },
  chiangmai: { start: [29, 16], keys: '.0.4 R0.7 RJ0.3 R0.15 .2.4 RJ0.3 R0.6 .0.6' },
}

/**
 * Film boyunca kameranın sol üst köşesi (dünya pikseli). Yolcunun gezdiği alan kadrajın yarısına sığıyorsa sabit durur; sığmıyorsa yolu
 * geniş bir çan eğrisiyle yumuşatılıp izlenir ve yolcu hiçbir karede kadrajın orta %68'inden çıkmaz.
 */
export function cameraPath(at: number[], view: number, size: number, still = 0.5): number[] {
  const clamp = (v: number) => Math.max(0, Math.min(Math.max(0, size - view), v))
  const lo = Math.min(...at)
  const hi = Math.max(...at)
  if (hi - lo <= view * still) return at.map(() => clamp((lo + hi) / 2 - view / 2))
  const blur = (v: number[], sigma: number) => {
    const r = Math.ceil(sigma * 3)
    const k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-(((i - r) / sigma) ** 2) / 2))
    const sum = k.reduce((a, b) => a + b, 0)
    return v.map((_, i) => k.reduce((a, g, j) => a + g * v[Math.max(0, Math.min(v.length - 1, i + j - r))], 0) / sum)
  }
  let cam = blur(at.map((v) => clamp(v - view / 2)), FPS * 1.1)
  for (let n = 0; n < 6; n++) {
    const held = cam.map((c, i) => clamp(Math.max(at[i] - view * 0.8, Math.min(at[i] - view * 0.2, c))))
    if (held.every((c, i) => Math.abs(c - cam[i]) < 0.5)) break
    cam = blur(held, FPS * 0.45)
  }
  return cam
}

async function main() {
  const cut = val('sn')?.split('-').map(Number)
  const scene: Scene | undefined = cut ? { from: cut[0], to: cut[1] } : SCENES[id]
  if (!scene) throw new Error(`${id}: SCENES'te sahnesi yok; --sn=<baş>-<son> ver ya da sahne yaz`)
  const scale = Number(val('olcek') ?? scene.scale ?? 5)
  const least = (SHORTEST + MELT) * SPEED
  // kısa kalan sahnenin sonunda yolcu durup bekler
  const played = 'keys' in scene ? [...scene.keys.matchAll(/(\d*\.?\d+)(?=\s|$)/g)].reduce((a, m) => a + Number(m[1]), 0) : 0
  const rest = Math.max(0, least - played) + 0.02
  const { inputs, at, start } = 'keys' in scene ? act(id, scene.start, `${scene.keys} .${rest.toFixed(2)}`) : { ...record(id), start: null }
  const [from, to] = 'keys' in scene ? [0, inputs.length / 120] : [scene.from, scene.to]
  const level = ALL_LEVELS.find((l) => l.id === id)!
  if (to - from < least) throw new Error(`${id}: sahne kısa, en az ${least.toFixed(1)} oyun saniyesi gerekir`)
  const first = Math.round(from * 120)
  const count = Math.floor(((to - from) / SPEED) * FPS)
  const spot = (n: number, axis: 0 | 1) => {
    const f = first + (n * SPEED * 120) / FPS
    const i = Math.min(at.length - 2, Math.floor(f))
    return at[i][axis] + (at[i + 1][axis] - at[i][axis]) * (f - i) + 6
  }
  const range = Array.from({ length: count }, (_, n) => n)
  const cx = cameraPath(range.map((n) => spot(n, 0)), W / scale, level.map[0].length * T)
  const cy = cameraPath(range.map((n) => spot(n, 1) - (H / scale) * 0.06), H / scale, level.map.length * T, 0.62)

  mkdirSync(out, { recursive: true })
  const { chromium } = require('playwright')
  const sharp = require('sharp')
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  let hot = true
  await ctx.routeWebSocket(/hmr/, (ws: any) => {
    const s = ws.connectToServer()
    s.onMessage((m: string) => hot && ws.send(m))
  })
  const page = await ctx.newPage()
  page.on('pageerror', (e: Error) => console.log('SAYFA HATASI', e.stack?.split('\n').slice(0, 5).join('\n')))
  const best = Object.fromEntries(ALL_LEVELS.map((l) => [l.id, { timeMs: 9e5, deaths: 9, items: [false, false, false] }]))
  await page.addInitScript((s: unknown) => localStorage.setItem('seksek:v1', JSON.stringify(s)), { character: 'uktun', seenStory: true, tutorial: false, unlocked: 99, best, skippedName: true, keyHints: false, mapVersion: 999, migrated: true, accountVersion: 2, sfx: false, music: false, heroSeen: { lina: true, teo: true, defne: true, ayaz: true, lale: true } })
  const book = WORLD_BOOKS.findIndex((b) => b.levels.some((l) => l.id === id))
  await page.goto(`http://localhost:${val('port') ?? '3101'}/?debug&zengin&sehir=${id}`, { waitUntil: 'load', timeout: 90000 })
  await page.waitForTimeout(3000)
  await page.getByRole('button', { name: new RegExp(`^${['Avrupa', 'Amerika', 'Asya'][book]} Defteri`) }).first().click()
  await page.waitForTimeout(500)
  await page.locator(`li[data-city="${id}"] button`).click()
  await page.waitForTimeout(700)
  await page.getByRole('button', { name: /^Başla$/ }).click()
  await page.waitForFunction(() => !!(window as any).__mk?.world(), null, { timeout: 15000 })
  await page.waitForTimeout(1500)
  hot = false
  // oyunun kendi döngüsü durur; dünya ve çizim yalnız `__kare` ile ilerler. `size` ekranın bütün önbelleklerini bir kez kurar.
  await page.evaluate(([inputs, at, first, scale, cam, start]: [Input[], number[][], number, number, number[], object | null]) => {
    const g = window as any
    const w = g.__mk.world()
    const r = g.__mk.renderer()
    // dünya ilk anına döner: oklar, ışıklar ve gelgit kayıttakiyle aynı saatte işlesin
    Object.assign(w, new w.constructor(w.level))
    r.setLevel(w)
    const step = Object.getPrototypeOf(w).step.bind(w)
    const render = r.render.bind(r)
    let i = 0
    g.__sapma = 0
    w.step = () => {}
    r.render = () => {}
    w.kill = () => {}
    w.enemies.length = 0
    w.turrets.length = 0
    r.drawDialog = () => {}
    r.drawEchoSelf = () => {}
    r.pop = () => {}
    if (start) Object.assign(w.player, start)
    const go = (fx: boolean) => {
      if (fx) r.capture(w)
      step(1 / 120, inputs[i])
      const [x, y, vx, vy] = at[i++]
      if (Math.abs(w.player.x - x) + Math.abs(w.player.y - y) > 6) {
        g.__sapma++
        Object.assign(w.player, { x, y, vx, vy })
      }
      if (fx) for (const e of w.events) r.handle(e, w)
      w.events.length = 0
    }
    const aim = (x: number, y: number) => {
      r.photo = { x, y }
      r.camX = x
      r.camY = y
    }
    r.photo = { x: cam[0], y: cam[1] }
    r.userZoom = scale / Math.min(innerWidth / (21 * 16), innerHeight / (13 * 16)) / r.zoom
    r.resize(...r.surface)
    while (i < first - 60) go(false)
    while (i < first) {
      go(true)
      aim(cam[0], cam[1])
      if (i % 2 === 0) render(w, 1 / 60, 1, false)
    }
    let owed = 0
    g.__kare = (dt: number, x: number, y: number) => {
      owed += dt * 120
      while (owed >= 1 && i < inputs.length) {
        go(true)
        owed--
      }
      aim(x, y)
      render(w, dt, owed, false)
      return document.querySelector('canvas')!.toDataURL('image/jpeg', 0.98)
    }
    if (r.scale !== scale || r.canvas.width !== innerWidth) throw new Error(`tuval ${r.canvas.width}×${r.canvas.height}, ölçek ${r.scale}`)
  }, [inputs, at, first, scale, [cx[0], cy[0]], start])
  /** kayıttan sapan adım: yolcu görünmeyen bir şeyin üstünde duruyor demektir, film atılır */
  const check = async () => {
    const n: number = await page.evaluate(() => (window as any).__sapma)
    if (n) throw new Error(`${id}: ${n} adımda kayıttan sapıldı`)
  }
  const shoot = async (n: number) => Buffer.from(((await page.evaluate(([dt, x, y]: number[]) => (window as any).__kare(dt, x, y), [SPEED / FPS, cx[n], cy[n]])) as string).split(',')[1], 'base64')

  if (SHEET) {
    const pick = new Set(Array.from({ length: 16 }, (_, k) => Math.round((k / 15) * (count - 1))))
    const tiles: Buffer[] = []
    for (let n = 0; n < count; n++) {
      const [dt, x, y] = [SPEED / FPS, cx[n], cy[n]]
      if (pick.has(n)) tiles.push(await sharp(await shoot(n)).resize(480).toBuffer())
      else await page.evaluate(([dt, x, y]: number[]) => {
        const c = HTMLCanvasElement.prototype as any
        const keep = c.toDataURL
        c.toDataURL = () => ''
        ;(window as any).__kare(dt, x, y)
        c.toDataURL = keep
      }, [dt, x, y])
    }
    await check()
    await browser.close()
    const h = Math.round((480 * H) / W)
    await sharp({ create: { width: 480 * 4, height: h * 4, channels: 3, background: '#222' } }).composite(tiles.map((input, k) => ({ input, left: (k % 4) * 480, top: Math.floor(k / 4) * h }))).jpeg({ quality: 86 }).toFile(join(out, `${id}-foy.jpg`))
    return console.log(`OK   ${id} · föy · film ${(count / FPS).toFixed(1)} sn`)
  }

  const melt = Math.round(MELT * FPS)
  const film = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-filter_complex',
    // son yarım saniye baştaki yarım saniyeye erir: film kendi başına döner
    `[0]split=3[a][b][c];[a]trim=start_frame=${melt}:end_frame=${count - melt},setpts=PTS-STARTPTS[mid];[b]trim=start_frame=${count - melt},setpts=PTS-STARTPTS[end];[c]trim=end_frame=${melt},setpts=PTS-STARTPTS[head];[end][head]xfade=transition=fade:duration=${MELT}:offset=0[x];[mid][x]concat=n=2,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', val('crf') ?? '23', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', join(out, `${id}-clip.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let n = 0; n < count; n++) {
    const jpg = await shoot(n)
    if (n === Math.round(count * 0.55)) await sharp(jpg).resize(800).webp({ quality: 82 }).toFile(join(out, `${id}.webp`))
    if (!film.stdin.write(jpg)) await once(film.stdin, 'drain')
  }
  film.stdin.end()
  const [code] = await once(film, 'close')
  await check()
  await browser.close()
  if (code) throw new Error(`ffmpeg ${code}`)
  // tuval boş okununca simsiyah film "OK" diye geçiyordu (Mérida, 29 Aralık 2026)
  if (statSync(`${out}/${id}-clip.mp4`).size < 150_000) throw new Error(`${id}: film boş çıktı (kareler siyah), yeniden çek`)
  console.log(`OK   ${id} · ${((count - melt) / FPS).toFixed(1)} sn film`)
}

void main().catch((e) => {
  console.log('HATA', (e as Error).message)
  process.exit(1)
})
