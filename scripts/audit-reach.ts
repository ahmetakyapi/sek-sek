/**
 * Toplanacak şeyler oyuncuya "buraya çıkılır" dedirtiyor mu: her hatıra, pul, nazar ve anahtar görünür bir
 * dayanağın zıplama menzilinde olmalı. Dayanak: üstünde durulan zemin ya da tahta, hareketli platformların
 * (iskele, kabin, halka, balon) geçtiği yol, yay (fırlattığı yükseklik), bambu yayının fırlatış yayı, uçurtma ipinin hattı,
 * itilen sandık, tırmanılan duvar.
 * Menzil: dayanağın 3 karo yanı içinde ve en çok 4 karo yukarısı (zıplama + gövde boyu).
 * Gökyüzünde dayanaksız asılı duran şey, çözücü bir yol bulsa bile oyuncuya "ulaşılmaz" görünür: FAIL.
 *
 *   node scripts/run.mjs scripts/audit-reach.ts [şehir]
 */
// Avrupa Defteri de doğrulanır (ALL_LEVELS: Türkiye + Avrupa)
import { ALL_LEVELS as LEVELS } from '../game/levels'
import { BAMBOO, BREATH_L, BREATH_R, CRUMBLE, DOOR, ICE, KITE, ONEWAY, PHYS, SOLID, TURRET, WET, World, BLOCK_A, BLOCK_B, REALM_SUN, REALM_SHADE, RHYTHM_A, RHYTHM_B, GUARD_A, GUARD_B, LEAF, MAGNET_BLUE, MAGNET_RED, MEM_REAL } from '../game/sim'
import { MAGNET } from '../game/states'
import { laceFits } from '../game/marvels'
import { T, emptyInput } from '../game/types'

const UP = 4 * T
const SIDE = 3 * T
const SPRING_UP = (PHYS.springV * PHYS.springV) / (2 * PHYS.gravity) + 2 * T
let failed = false
const only = process.argv[2]
for (const level of LEVELS.filter((l) => !only || l.id === only)) {
  const w = new World(level)
  const solid = (x: number, y: number) => {
    // boyalı taş: kendi rengindeki yolcu geçer, başkası üstünde durur
    if (w.harika?.walls.has(y * w.cols + x)) return true
    // yılan yolu ve vitray sırası gelince taşır
    if (['snake', 'sweep'].includes(w.marvel?.cells.get(y * w.cols + x)?.k ?? '')) return true
    const t = w.tile(x, y)
    return t === SOLID || t === ICE || t === WET || t === TURRET || t === CRUMBLE || t === DOOR || t === BLOCK_A || t === BLOCK_B || t === REALM_SUN || t === REALM_SHADE || t === BREATH_L || t === BREATH_R || t === MAGNET_RED || t === MAGNET_BLUE || t === MEM_REAL
  }
  // rhythm and guard stones are solid half the time: something above one is reached by timing the stone, like a moving platform
  const stand = (x: number, y: number) => (solid(x, y) || w.tile(x, y) === ONEWAY || w.tile(x, y) === RHYTHM_A || w.tile(x, y) === RHYTHM_B || w.tile(x, y) === GUARD_A || w.tile(x, y) === GUARD_B || w.raw(x, y) === LEAF) && !solid(x, y - 1)
  // hareketli platformların taradığı üst yüzeyler (dünya pikseli): bir süre boş girdiyle akıt, konumları topla
  const tops: { x0: number; x1: number; y: number }[] = []
  w.enemies.length = 0
  w.turrets.length = 0
  w.boss = null
  const p = w.player
  for (let i = 0; i < 120 * 14; i++) {
    p.x = -999
    p.y = -999
    w.step(1 / 120, emptyInput())
    if (i % 6 === 0) for (const q of w.platforms) tops.push({ x0: q.x, x1: q.x + q.w, y: q.y })
  }
  // balon ve iniş-çıkış platformları binilince, yelkenli taş (`Ŵ`) rüzgâr dönünce oynar: bütün yolları sayılır
  for (const q of w.platforms as unknown as { axis: string; x: number; w: number; min: number; max: number }[])
    if (q.axis === 'b' || q.axis === 'y' || q.axis === 't') for (let y = q.min; y <= q.max; y += 8) tops.push({ x0: q.x, x1: q.x + q.w, y })
    else if (q.axis === 'n') {
      const f = q as unknown as { x: number; w: number; home: number; hy: number; dir: number; rise: number; run: number }
      for (let d = 0; d <= f.run; d += 8) tops.push({ x0: f.home + f.dir * d, x1: f.home + f.dir * d + f.w, y: f.hy + f.rise * d })
    } else if (q.axis === 'v' || q.axis === 's') for (let x = q.min; x <= q.max; x += 8) tops.push({ x0: x, x1: x + q.w, y: (q as unknown as { y: number }).y })
  const springs = w.springs.map((s) => ({ x: s.x + s.w / 2, y: s.y }))
  // bambu yayı: en güçlü fırlatışın yayının altı (fırlatma yönüne; tepeye dek tepe yüksekliği, sonra iniş eğrisi)
  const bamboos = (w.platforms as unknown as { cx?: number; dir?: number; y: number }[])
    .filter((q) => q.cx !== undefined && q.dir !== undefined)
    .map((q) => ({ x: q.cx!, y: q.y, dir: q.dir! }))
  const flingVy = BAMBOO.upHi * BAMBOO.perfect
  const flingVx = BAMBOO.sideHi * BAMBOO.perfect
  const apexT = flingVy / PHYS.gravity
  const flingH = (d: number) => {
    const t = Math.max(apexT, d / flingVx)
    return flingVy * t - (PHYS.gravity * t * t) / 2
  }
  // uçurtma ipi: tutamağa asılan hat boyunca taşınır, yolun ortasında `swell` yükselir; asılıyken zıplayabilir
  for (const k of w.kites) tops.push({ x0: Math.min(k.home, k.end), x1: Math.max(k.home, k.end), y: k.y0 - KITE.swell + T })
  // swinging ropes: the hanging body's feet sweep the arc; samples along it count as standing places
  for (const s of w.swings) for (let a = -0.95; a <= 0.95; a += 0.1) tops.push({ x0: s.x + s.len * Math.sin(a) - 8, x1: s.x + s.len * Math.sin(a) + 8, y: s.y + s.len * Math.cos(a) + 15 })
  // mıknatıs taşı: aynı kutuplu yolcu taşın üstünde en çok MAGNET.range karo yukarıda asılı kalır, zıt kutuplu altına yapışır
  const flips = w.stateGates.filter((g) => g.kind === 'flip').map((g) => Math.floor(g.x / T))
  for (let y = 0; y < w.rows; y++)
    for (let x = 0; x < w.cols; x++) {
      const t = w.raw(x, y)
      if (t === MAGNET_RED || t === MAGNET_BLUE) for (let k = -1; k <= MAGNET.range; k++) tops.push({ x0: x * T, x1: x * T + T, y: (y - k) * T + (k < 0 ? T : 0) })
      // ters yerçekimi: kapının 60 sütun yakınındaki her tavan altı da zemindir
      if (solid(x, y) && !solid(x, y + 1) && flips.some((f) => Math.abs(f - x) <= 60)) for (let k = 2; k <= 4; k++) tops.push({ x0: x * T, x1: x * T + T, y: (y + k) * T })
    }
  // çözülen köprü, jimnastik çubuğu (tutunanın ayağı), havuzun iki seviyesi ve şamandıra, devrilen sütunun yattığı satır
  const d = w.duzenek
  if (d) {
    for (const b of d.bridges) tops.push({ x0: b.x0 * T, x1: (b.x1 + 1) * T, y: b.ty * T })
    for (const b of d.bars) tops.push({ x0: b.x - T, x1: b.x + T, y: b.y + 2 * T })
    for (const q of d.pools) for (let y = q.top; y <= q.bottom; y += T) tops.push({ x0: q.x0 * T, x1: (q.x1 + 1) * T, y })
    for (const q of d.pillars) tops.push({ x0: (q.tx - q.n) * T, x1: (q.tx + q.n + 1) * T, y: q.ty * T }, { x0: q.tx * T, x1: q.tx * T + T, y: (q.ty - q.n + 1) * T })
  }
  // tramvay rayı: yolcu telin üstünde kayar
  for (const r of w.harika?.rails ?? []) r.ys.forEach((y, i) => tops.push({ x0: r.x + i * T, x1: r.x + i * T + T, y }))
  if (w.marvel) {
    // yayın oku satırı boyunca taşır; dantel ipi iki makaranın arasında gerilir; balon ömrü boyunca her yere sürüklenir
    for (const b of w.marvel.bows) tops.push({ x0: Math.min(b.x0, b.x1), x1: Math.max(b.x0, b.x1) + 30, y: b.y })
    const { bobbins } = w.marvel
    bobbins.forEach((a, i) => bobbins.forEach((b, j) => {
      if (!laceFits(w, w.marvel!, i, j)) return
      for (let y = Math.min(a.y, b.y); y <= Math.max(a.y, b.y); y += T) tops.push({ x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x) + T, y })
    }))
    for (const b of w.marvel.balloons) for (let y = b.y - 10 * T; y <= b.y + 6 * T; y += 2 * T) tops.push({ x0: b.x - 14 * T, x1: b.x + 14 * T, y })
    // takas yıldızı yolcuyu dublörün durduğu yere koyar
    for (const d of w.marvel.stunts) for (const q of d.spots) tops.push({ x0: q.x - T, x1: q.x + 2 * T, y: q.y + 14 })
  }
  // sandık: itildiği sırada üstüne çıkılır (başladığı satırda birkaç karo öteye gidebilir)
  for (const k of w.crates) tops.push({ x0: k.x - 6 * T, x1: k.x + 7 * T, y: k.y })

  const items: [string, { x: number; y: number; w: number; h: number }][] = w.pickups.map((q) => ['C' + q.index, q])
  if (w.stampBox) items.push(['$', w.stampBox])
  if (w.charmBox) items.push(['!', w.charmBox])
  if (w.keyBox) items.push(['K', w.keyBox])
  const bad: string[] = []
  for (const [id, b] of items) {
    const cx = b.x + b.w / 2
    const cy = b.y + b.h / 2
    const tx = Math.floor(cx / T)
    const ty = Math.floor(cy / T)
    let ok = false
    // zemin ve tahta
    for (let x = tx - 3; x <= tx + 3 && !ok; x++) for (let y = ty; y <= ty + 4 && !ok; y++) if (stand(x, y) && y * T - cy <= UP && y * T >= cy - 2) ok = true
    // hareketli platform yolları
    if (!ok) ok = tops.some((t) => cx > t.x0 - SIDE && cx < t.x1 + SIDE && t.y - cy <= UP && t.y >= cy - 4)
    // yay: üstündeki sütunda fırlattığı yükseklik
    if (!ok) ok = springs.some((s) => Math.abs(s.x - cx) <= SIDE && s.y - cy <= SPRING_UP && s.y >= cy)
    if (!ok)
      ok = bamboos.some((b) => {
        const d = (cx - b.x) * b.dir
        return d >= -SIDE && cy <= b.y + UP && b.y - cy <= flingH(Math.max(0, d)) + T
      })
    // tırmanılan duvar: şeyin yanında (1-2 karo) yere kadar inen duvar yüzü (havada asılı duvar dayanak sayılmaz:
    // aradan sekerek çıkmayı oyunun başında kimse tahmin etmez; Diyarbakır'ın başlangıç burcu bu yüzden basamak aldı)
    if (!ok)
      for (const dx of [-2, -1, 1, 2]) {
        if (!solid(tx + dx, ty) || solid(tx + dx - Math.sign(dx), ty)) continue
        let y = ty
        while (y < w.rows && solid(tx + dx, y) && !solid(tx + dx - Math.sign(dx), y)) y++
        if (y < w.rows && solid(tx + dx - Math.sign(dx), y)) ok = true
      }
    if (!ok) bad.push(`${id} @${tx},${ty}`)
  }
  if (bad.length) failed = true
  console.log(`${bad.length ? 'FAIL' : 'OK  '} ${level.name.padEnd(10)} ${bad.length ? 'dayanaksız: ' + bad.join(' · ') : 'hepsi bir dayanağın menzilinde'}`)
}
process.exit(failed ? 1 : 0)
