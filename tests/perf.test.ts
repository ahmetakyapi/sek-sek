/**
 * Performans (kalıcı kural): tuval her ekranda piksel bütçesini aşmaz. Tam ekran yoğunluğunda çizmek Retina, 4K ve
 * DPR 3 telefonlarda kare kaçırtıyordu. Kare kaçırmanın tarayıcıdaki kanıtı scripts/verify-perf.cjs.
 */
import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PIXEL_BUDGET, backingDpr, surfaceLayout } from '../game/render'
import { BLUNT_BUDGET, bluntHelps, budgetFor, Coverage, fitSurface, FramePace, FramePressure, ScreenBeat, SHARP_BUDGET, SlowTwice } from '../game/graphics'
import { cloudPart, normalizeSave } from '../lib/storage'
import { driftAt, moodOf, warmTint } from '../game/atmosphere'
import { CITY } from '../game/art'
import { DashTrail } from '../game/dashTrail'
import { drawEnemy } from '../game/enemyDraw'
import { TerrainHD } from '../game/terrainDraw'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { IndoorWalls, wallRuns } from '../game/interiors'
import { Renderer } from '../game/render'
import { World } from '../game/sim'
import { Sound } from '../game/audio'

const SCREENS: [string, number, number, number][] = [
  ['MacBook Retina', 1512, 860, 2],
  ['MacBook Pro 16"', 1728, 1117, 2],
  ['4K masaüstü (150%)', 2560, 1440, 1.5],
  ['4K masaüstü (100%)', 3840, 2160, 1],
  ['1080p masaüstü', 1920, 1080, 1],
  ['iPhone dikey', 390, 844, 3],
  ['iPhone yatay', 844, 390, 3],
  ['Android tablet', 1280, 800, 2],
]

it('esinti bir saat sonra bile hızlanmaz ve yapraklar düşmeye devam eder', () => {
  const m = { phase: 0.36, speed: 1.4 }
  for (const kind of ['leaf', 'petal', 'snow', 'mote'] as const) {
    for (const t of [0, 60, 300, 3600]) {
      const a = driftAt(kind, t, m)
      const b = driftAt(kind, t + 1 / 60, m)
      expect(Math.hypot(b.dx - a.dx, b.dy - a.dy)).toBeLessThan(0.8)
      if (kind !== 'mote') expect(b.dy).toBeGreaterThan(a.dy)
    }
  }
})

describe('tuval piksel bütçesi', () => {
  it.each(SCREENS)('%s: kare başına bütçe kadar ya da altında piksel', (_n, w, h, dpr) => {
    const d = backingDpr(w, h, dpr)
    expect(d).toBeGreaterThanOrEqual(1)
    expect(d).toBeLessThanOrEqual(dpr)
    // DPR 1'e inmiş büyük ekran (4K %100) zaten ekranın kendi pikseli: daha azı bulanıklaşır
    if (d > 1) expect(Math.round(w * d) * Math.round(h * d)).toBeLessThanOrEqual(PIXEL_BUDGET * 1.01)
  })

  it('4K, bölünmüş ekran ve Akıcı seçimi görünür dünya boyutunu korur', () => {
    for (const [, w, h, dpr] of SCREENS) {
      const d = backingDpr(w, h, dpr)
      const width = Math.round(w * d)
      const height = Math.round(h * d)
      const scale = Math.max(1, Math.round(Math.min(width, height) / 208))
      for (const light of [true, false]) for (const split of [true, false]) {
        const s = fitSurface(width, height, scale, light, split)
        expect(s.width * s.height * (split ? 2 : 1)).toBeLessThanOrEqual((light ? 1_250_000 : PIXEL_BUDGET) * 1.001)
        expect(Math.abs(s.width / s.scale - width / scale)).toBeLessThanOrEqual(0.5)
        expect(Math.abs(s.height / s.scale - height / scale)).toBeLessThanOrEqual(0.5)
      }
    }
    expect(fitSurface(2040, 1275, 6, false, false).scale).toBe(6)
  })

  it('tek duraklama kaliteyi düşürmez, sürekli gecikme ve 120 Hz içinde yinelenen uzun kareler düşürür', () => {
    const pressure = new FramePressure()
    const trial = (frames: number, dt: (i: number) => number) => {
      pressure.reset()
      for (let i = 0; i < frames; i++) if (pressure.add(dt(i))) return true
      return false
    }
    expect(trial(300, (i) => i === 60 ? 0.05 : 1 / 60)).toBe(false)
    expect(trial(300, () => 1 / 120)).toBe(false)
    expect(trial(50, () => 1 / 30)).toBe(false)
    expect(trial(80, () => 1 / 30)).toBe(true)
    expect(trial(300, (i) => i % 10 ? 1 / 120 : 1 / 30)).toBe(true)
  })

  it('Düşük Güç Modu (30 kare) yavaş cihaz sayılmaz, aynı tempoda 60 karelik ekran sayılır', () => {
    const screen = new ScreenBeat()
    for (let i = 0; i < 40; i++) screen.add(33.3)
    expect(screen.beat).toBeCloseTo(1 / 30, 3)
    const runs = (beat: number, dt: number) => {
      const p = new FramePressure()
      for (let i = 0; i < 300; i++) if (p.add(dt, beat)) return true
      return false
    }
    expect(runs(screen.beat, 1 / 30)).toBe(false)
    expect(runs(screen.beat, 0.05)).toBe(true)
    // menüden ara sıra gelen uzun kare tempoyu düşürmez
    for (let i = 0; i < 40; i++) screen.add(i % 4 ? 16.7 : 50)
    expect(screen.beat).toBeCloseTo(1 / 60, 3)
    expect(runs(screen.beat, 1 / 30)).toBe(true)
  })
  it('Düşük Güç Modu oyun sırasında açılınca düşen kalite, tempo anlaşılınca geri gelir', () => {
    const r = Object.assign(Object.create(Renderer.prototype), { beat: 1 / 60, drops: 2, graphics: 'auto', light: true, tier: 1, t: 9 })
    r.setBeat(1 / 60)
    expect(r.light).toBe(true)
    r.setBeat(1 / 30)
    expect([r.light, r.resizeNextFrame, r.drops, r.beat]).toEqual([false, true, 0, 1 / 30])
    // temel kademede başlayan cihaz tek düşüşte hafife iner: o da geri gelir
    const low = Object.assign(Object.create(Renderer.prototype), { beat: 1 / 60, drops: 1, graphics: 'auto', light: true, tier: 1, t: 9 })
    low.setBeat(1 / 30)
    expect(low.light).toBe(false)
    // gerçekten yavaşlayıp yeniden düşen cihaz her ölçümde yükselip inmez
    Object.assign(r, { drops: 2, light: true })
    r.setBeat(1 / 30)
    expect(r.light).toBe(true)
  })

  it('120 Hz ekranda tek takılma yarı hıza kilitlemez; süren düzensizlik indirir, düzelince tam hız geri gelir', () => {
    // [saniye, kare düzensiz mi] dilimleri; her saniye sonunda çizilen kare oranı
    const run = (secs: number, rough: (s: number) => boolean) => {
      const pace = new FramePace()
      const rate: number[] = []
      let now = 1
      for (let s = 0; s < secs; s++) {
        let drawn = 0
        for (let i = 0; i < 120; i++) {
          now += rough(s) && !pace.half && i % 8 === 0 ? 16.6 : 8.33
          if (pace.draw(now)) drawn++
        }
        rate.push(drawn)
      }
      return rate
    }
    // bölüm başında iki saniyelik düzensizlik: eskiden oturum boyunca 60 kare
    expect(run(20, (s) => s < 2).every((n) => n === 120)).toBe(true)
    // yirmi saniye süren düzensizlik: iner, bitince geri döner
    const long = run(60, (s) => s < 20)
    expect(Math.min(...long.slice(4, 20))).toBe(60)
    expect(long.slice(-10).every((n) => n === 120)).toBe(true)
    // hiç düzelmeyen cihaz çoğunlukla sabit yarı hızda kalır (denemeler seyrekleşir)
    const never = run(240, () => true)
    expect(never.slice(60).filter((n) => n <= 61).length / 180).toBeGreaterThan(0.9)
  })

  it('dakikalar arayla iki kısa yavaşlama çözünürlüğü düşürmez, art arda gelen düşürür', () => {
    const slow = new SlowTwice()
    expect(slow.hit(10)).toBe(false)
    expect(slow.hit(120)).toBe(false)
    expect(slow.hit(122)).toBe(true)
  })

  it('grafik tercihi cihazda kalır, bozuk değerde otomatik ayara dönülür', () => {
    const s = normalizeSave({ graphics: 'smooth' })
    expect(s.graphics).toBe('smooth')
    expect(cloudPart(s)).not.toHaveProperty('graphics')
    expect(normalizeSave(JSON.parse('{"graphics":"ultra"}')).graphics).toBeUndefined()
  })

  it('bilgisayarda tuval ekranın kendi pikselidir; yetişemeyen cihaz eski netlikten aşağı inmez, görüş alanı değişmez', () => {
    for (const [w, h] of [[1280, 720], [1440, 900], [1512, 860], [1728, 1117]]) {
      const full = budgetFor(w, h, true)
      expect(full).toBe(SHARP_BUDGET)
      const l = surfaceLayout(w, h, 2, 1, full)
      const sharp = fitSurface(l.w, l.h, l.base, false, false, full)
      expect([sharp.width, sharp.height], `${w}x${h}`).toEqual([w * 2, h * 2])
      const blunt = fitSurface(l.w, l.h, l.base, false, false, BLUNT_BUDGET)
      expect(blunt.width * blunt.height, `${w}x${h}`).toBeGreaterThan(PIXEL_BUDGET * 0.75)
      expect(Math.abs(blunt.width / blunt.scale - l.w / l.base), `${w}x${h}`).toBeLessThan(1)
    }
    // telefon da kendi pikselinde çizer: kesirli büyütme karakteri puslu gösteriyordu
    for (const [w, h] of [[390, 664], [844, 390], [852, 393], [932, 430], [956, 440]]) {
      const full = budgetFor(w, h, true)
      const l = surfaceLayout(w, h, 3, 1, full)
      const sharp = fitSurface(l.w, l.h, l.base, false, false, full)
      expect([sharp.width, sharp.height], `${w}x${h}`).toEqual([w * 3, h * 3])
      expect(budgetFor(w, h, false)).toBe(PIXEL_BUDGET)
      // önü daralmaz, yolcu da belirgin küçülmez
      const old = surfaceLayout(w, h, 3)
      const view = l.w / l.base / (old.w / old.base)
      expect(view, `${w}x${h} görüş`).toBeGreaterThan(0.97)
      expect(view, `${w}x${h} görüş`).toBeLessThan(1.09)
      // çözünürlük basamağı ya gerçekten küçültür ya atlanır; eski netliğin çok altına inmez
      if (!bluntHelps(l.w * l.h)) continue
      const blunt = fitSurface(l.w, l.h, l.base, false, false, BLUNT_BUDGET)
      expect(blunt.width * blunt.height, `${w}x${h} basamak`).toBeLessThan(l.w * l.h * 0.9)
      expect(blunt.width * blunt.height, `${w}x${h} basamak`).toBeGreaterThan(PIXEL_BUDGET * 0.75)
    }
  })

  it('oyun tuvali boyutunu surfaceLayout ile kurar, ekran yoğunluğunu doğrudan kullanmaz', () => {
    const src = readFileSync('game/render.ts', 'utf8')
    expect(src).toMatch(/surfaceLayout\(cssW, cssH, deviceDpr, /)
    expect(src).not.toMatch(/canvas\.width = Math\.round\(cssW \* deviceDpr\)/)
  })

  it('tam sayı tuval oranı görüş alanını değiştirmez (Retina dizüstü, iPad), bütçeyi aşmaz', () => {
    const fitView = (w: number, h: number, dpr: number) => {
      const d = Math.max(1, Math.min(dpr, Math.sqrt(PIXEL_BUDGET / (w * h))))
      const l = surfaceLayout(w, h, d)
      return [l.w / l.base, l.h / l.base]
    }
    for (const [w, h, dpr] of [[1440, 900, 2], [1470, 956, 2], [1512, 982, 2], [1024, 1366, 2], [1366, 1024, 2], [1280, 800, 2], [1920, 1080, 1.5]]) {
      const l = surfaceLayout(w, h, dpr)
      expect(l.w * l.h).toBeLessThanOrEqual(PIXEL_BUDGET * 1.01)
      const [fw, fh] = fitView(w, h, dpr)
      expect(Math.abs(l.w / l.base / fw - 1), `${w}×${h}`).toBeLessThanOrEqual(0.03)
      expect(Math.abs(l.h / l.base / fh - 1), `${w}×${h}`).toBeLessThanOrEqual(0.03)
    }
    // telefonda tam sayı oran korunur
    expect(surfaceLayout(390, 664, 3).dpr).toBe(3)
  })
})

describe('hareket ve tehlike çizimi', () => {
  it('hareket azaltılınca düşman titreşmez, saldırı süresi ve dalış yönü hâlâ okunur', () => {
    const commands = (state: 'windup' | 'charge', timer: number, clock: number, still: boolean) => {
      // Sonuçları bir resim kodlayıcısına veya tarayıcının kenar yumuşatmasına bağlamadan tuval işlemlerini karşılaştır.
      const calls: unknown[][] = []
      const c = new Proxy({ globalAlpha: 1 } as CanvasRenderingContext2D, {
        get: (obj, key) => Reflect.get(obj, key) ?? ((...args: unknown[]) => { calls.push([key, ...args]) }),
        set(obj, key, value) {
          calls.push([key, value])
          return Reflect.set(obj, key, value)
        },
      })
      drawEnemy(c, 'magpie', { kind: 'magpie', w: 12, h: 9, state, timer, phase: clock, vy: 64 }, 60, 90, 2, 1, clock, still)
      return calls
    }
    const waiting = commands('windup', 0.45, 0.3, true)
    expect(commands('windup', 0.45, 0.8, true)).toEqual(waiting)
    expect(commands('windup', 0.1, 0.3, true)).not.toEqual(waiting)
    expect(commands('windup', 0.45, 0.3, false)).not.toEqual(commands('windup', 0.45, 0.8, false))
    const tilt = (k: number) => commands('charge', k, 0.3, true).find(([op]) => op === 'rotate')?.[1]
    expect(tilt(0.25)).toBeGreaterThan(0)
    expect(tilt(0.75)).toBeLessThan(0)
  })

  it('iki ayrı dash izi duvarda biter, yeni yönü ve ışınlanmayı eski yola bağlamaz', () => {
    const a = new DashTrail()
    const b = new DashTrail()
    const p = { x: 15, y: 60, w: 10, h: 14, dashTime: 0.12, dashDir: [1, 0] as [number, number] }
    expect(a.sample(p, 0)).toBe(true)
    expect(b.active).toBe(false)
    expect(a.sample({ ...p, x: 24 }, 0.03)).toBe(false)
    expect(a.sample({ ...p, x: 24, dashDir: [0, -1] }, 0.04)).toBe(true)
    expect(a.sample({ ...p, x: 900, dashDir: [0, -1] }, 0.05)).toBe(true)
    expect(a.sample({ ...p, dashTime: 0 }, 0.06)).toBe(false)
    expect(a.active).toBe(false)
    expect(b.sample(p, 0.07)).toBe(true)
    b.clear()
    expect(b.active).toBe(false)
  })

  it('çukurun iki dudağı kendi yüksekliğinde kalır ve gizli diken kendini ele vermez', () => {
    const w = new World({ ...LEVELS[0], map: ['      ', '##    ', '##  ##', '##^^##', '######'] })
    const before = w.level.map.slice()
    expect(new TerrainHD(w, 'istanbul', 2, false).pitRuns).toEqual([
      { a: 2, b: 3, top: 1, h: 3, leftTop: 1, rightTop: 2 },
    ])
    expect(new TerrainHD(w, 'istanbul', 2, true).pitRuns).toEqual([])
    expect(w.level.map).toEqual(before)
  })

  it('Ağrı’da Meteor Çukuru ve zirve tellerinin altı, Tomara’da dibi açık iki şelale tehlikelidir', () => {
    const widths = (id: string, symbol: string) => {
      const level = LEVELS.find((l) => l.id === id)!
      const w = new World(level)
      return new TerrainHD(w, level.city, 2).pitRuns
        .filter(({ a, b, h }) => h === w.rows && level.map.some((row) => row.slice(a, b + 1).includes(symbol)))
        .map(({ a, b }) => b - a + 1)
    }
    // İlk iki tel Meteor Çukuru’nda, üçüncüsü zirve kampından önceki sekiz karoluk yarığın üstünde.
    expect(widths('agri', 'R')).toEqual([9, 9, 8])
    expect(widths('gumushane', ';')).toEqual([2, 3])
  })

  it('ağızdaki suyu, köprüyü, platformu ve portalı dışarıda bırakıp bitişik uçurumu işaretler', () => {
    for (const symbol of ['#', 'W', 'A', 'Z', 'V', '=', 'X', ',', '6', '1', '2', '3', '0', '@']) {
      const w = new World({ ...LEVELS[0], map: ['       ', '##' + symbol + '  ##', '##   ##', '##   ##'] })
      expect(new TerrainHD(w, 'istanbul', 2).pitRuns, symbol).toMatchObject([{ a: 3, b: 4, top: 1, h: 4, rightTop: 1 }])
    }
  })
})

describe('kapalı mekân duvarı (game/interiors.ts)', () => {
  afterEach(() => vi.unstubAllGlobals())
  const level = (id: string) => ALL_LEVELS.find((l) => l.id === id)!

  it('pano bir kez boyanır, sonraki kareler yalnız birkaç resim basar', () => {
    let canvases = 0
    let painted = 0
    vi.stubGlobal('document', { createElement: () => {
      canvases++
      return { getContext: () => new Proxy({}, { get: () => () => { painted++ }, set: () => true }) }
    } })
    for (const id of ['bruksel', 'stokholm', 'zurih', 'toronto', 'lapaz', 'ulanbator', 'manila', 'siemreap']) {
      const w = new World(level(id))
      const walls = new IndoorWalls()
      const runs = walls.runsOf(w, w.level.city)
      const kinds = new Set(runs.map((r) => r.kind)).size
      let ops = 0
      const c = new Proxy({} as CanvasRenderingContext2D, { get: () => () => { ops++ }, set: () => true })
      canvases = 0
      for (let x = 0; x < w.cols * 16; x += 64) walls.draw(c, w, w.level.city, x, 480)
      expect(canvases, id).toBe(kinds)
      const once = painted
      let worst = 0
      for (let x = 0; x < w.cols * 16; x += 16) {
        ops = 0
        walls.draw(c, w, w.level.city, x, 480)
        worst = Math.max(worst, ops)
      }
      expect(painted, id).toBe(once)
      expect(worst, id).toBeGreaterThan(0)
      expect(worst, id).toBeLessThanOrEqual(24)
    }
  })

  it('duvar tavanı izler: Stokholm’ün asılı bacasında gök açık kalır, metronun dışına taşmaz', () => {
    const w = new World(level('stokholm'))
    const runs = wallRuns(w, 'stokholm')
    for (const r of runs.filter((q) => q.kind === 'metro')) for (let x = r.a; x <= r.b; x++) expect(w.isSolid(x, 0), `${x}`).toBe(true)
    expect(runs.some((r) => r.kind === 'museum' && r.top > 6)).toBe(true)
  })
})

describe('şehir başlangıcı donmaz (ilk kare önbellekleri parça parça kurulur)', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  // The first tap used to generate ~1.1M noise/impulse samples inside the click handler (measured 80-126 ms at 1x CPU,
  // 4x slower on a phone). Big buffers now come from their own tasks right after the tap.
  it('ses kilidi ilk dokunuşta büyük gürültü ve yankı tamponlarını eş zamanlı üretmez', () => {
    vi.useFakeTimers()
    const rate = 48000
    const sizes: number[] = []
    const node = (): unknown => new Proxy(function () {}, { get: (_t, k) => (k === 'connect' ? () => node() : node()), set: () => true, apply: () => node() })
    class FakeContext {
      sampleRate = rate
      currentTime = 0
      state = 'running'
      destination = node()
      createBuffer(ch: number, len: number) {
        sizes.push(ch * len)
        return { getChannelData: () => new Float32Array(len) }
      }
      createBufferSource = () => node()
      createConvolver = () => ({ buffer: null as unknown, connect: () => node() })
      constructor() {
        return new Proxy(this, { get: (t, k) => (k in t ? (t as never)[k] : () => node()) })
      }
    }
    vi.stubGlobal('window', { AudioContext: FakeContext })
    vi.stubGlobal('navigator', {})
    new Sound().unlock()
    const sync = sizes.reduce((a, b) => a + b, 0)
    expect(sync).toBeLessThan(150_000)
    vi.runAllTimers()
    // the deferred work still happens: 3.6 s reverb impulse + two 4 s noise loops
    expect(sizes.reduce((a, b) => a + b, 0) - sync).toBeGreaterThan(1_000_000)
  })

  it('oyun döngüsü başlık ekranında ısınır, yeni bölümü ısınma bitene dek çizmez; setLevel aynı şehrin katmanlarını korur', () => {
    const game = readFileSync('components/Game.tsx', 'utf8')
    expect(game).toMatch(/if \(sc === 'title'\) renderer\.warmStep\(\)/)
    expect(game).toMatch(/sc !== 'play' && sc !== 'photo' && !renderer\.warmStep\(\)\) return/)
    const render = readFileSync('game/render.ts', 'utf8')
    expect(render).toMatch(/warmStep\(\): boolean/)
    expect(render).toMatch(/prevCity === this\.city && prevArt === /)
  })
})

describe('tam ekran geçişleri (22 Aralık 2026)', () => {
  it('arka tamponun dolu yeri: her çizimi kenar payıyla örter, dikdörtgenler örtüşmez, boş kare hiç basmaz', () => {
    const c = new Coverage()
    const rects = () => {
      const out: [number, number, number, number][] = []
      c.each((x, y, w, h) => out.push([x, y, w, h]))
      return out
    }
    c.reset(358, 204)
    expect(rects()).toEqual([])
    const drawn = [[20.4, 100, 40, 60], [50, 90, 30, 20], [300, 150, 90, 80], [-30, 10, 40, 12]]
    for (const [x, y, w, h] of drawn) c.add(x, y, w, h)
    const got = rects()
    for (const [x, y, w, h] of drawn)
      for (const px of [Math.max(0, x - 1), Math.min(357, x + w + 0.9)])
        for (const py of [Math.max(0, y - 1), Math.min(203, y + h + 0.9)])
          expect(got.filter(([a, b, W, H]) => px >= a && px < a + W && py >= b && py < b + H)).toHaveLength(1)
    // yatayda ayrık: saydam çizim iki kez binmez
    for (let i = 1; i < got.length; i++) expect(got[i][0]).toBeGreaterThan(got[i - 1][0] + got[i - 1][2])
    for (const [x, y, w, h] of got) expect(x >= 0 && y >= 0 && x + w <= 358 && y + h <= 204).toBe(true)
    c.all()
    expect(rects()).toEqual([[0, 0, 358, 204]])
    c.reset(358, 204)
    expect(rects()).toEqual([])
  })

  it('ılık ton her şehirde soft-light eğrisine yakın kalır (ek tam ekran karışım yok)', () => {
    const bent = (d: number, s: number) => (s <= 0.5 ? (1 - 2 * s) * d * (d - 1) : (2 * s - 1) * ((d <= 0.25 ? ((16 * d - 12) * d + 4) * d : Math.sqrt(d)) - d))
    for (const [city, style] of Object.entries(CITY)) {
      const m = moodOf(style)
      const [r, g, b, a] = warmTint(m).match(/[\d.]+/g)!.map(Number)
      const power = 0.12 * (0.6 + 0.4 * m.power)
      let worst = 0
      for (let i = 0; i <= 50; i++)
        for (const [k, c] of [r, g, b].entries()) worst = Math.max(worst, Math.abs(a * (c / 255 - i / 50) - power * bent(i / 50, m.key[k] / 255)) * 255)
      expect(worst, city).toBeLessThan(6)
    }
  })
})
