/**
 * Yakın bayrakları seyreltir (21 Aralık 2026, kullanıcı: "yan yana 2 bayrak var"). Meydan kapısının aynı yanında iki bayrak
 * arası en az 12 karo (`tasarim-denetim` `bayrak-yakin`, `tests/sim.test.ts` her defterde bekler). Her yakın çiftte soldaki
 * bayrak kalkar (sağdaki çoğunlukla yeni parçanın tabelalı başlangıç bayrağıdır); bu, bayraklar arası 75 karo sınırını
 * aşırıyorsa sağdaki. Kendiliğinden konan bayraklar (meydan varışı `& F`, arena önü ` F ? |l`) dosyada yoktur: o çiftte eşi kalkar.
 *
 * Şehir haritası parçaların birleşimidir, haritadaki bir karonun dosyadaki yeri bilinemez (bağlamla aramak yanlış bayrağı
 * kaldırdı): aday her `F` sırayla boşaltılır, harita ayrı süreçte yeniden kurulur (`--liste`) ve yalnız hedef bayrak
 * kaybolduysa değişiklik kalır. İkisi de gerekliyse (75 karo) yazdırır: bayrağı elle birkaç karo kaydır.
 *
 *   npx tsx scripts/bayrak-seyrelt.ts <şehir ...> [--yaz]
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_LEVELS } from '../game/levels'
import { World } from '../game/sim'
import { ROOT } from './kosucu'

const MIN = 12
const MAX = 75
const SELF = fileURLToPath(import.meta.url)

interface Info {
  f: string[]
  start: number
  door: number
  land: number
  exit: number
}

/** alt süreç: şehrin bayrakları (x,y) ve yolun uçları */
function list(id: string): Info {
  const l = ALL_LEVELS.find((v) => v.id === id)!
  const f: string[] = []
  l.map.forEach((row, y) => [...row].forEach((c, x) => c === 'F' && f.push(`${x},${y}`)))
  const w = new World(l)
  return { f, start: w.start.x / 16, door: w.warp ? w.warp.x / 16 : 1e9, land: w.arrival ? w.arrival.x / 16 : -1e9, exit: w.exit.x / 16 }
}

const fresh = (id: string): Info => JSON.parse(execFileSync('node', ['--import', 'tsx', SELF, '--liste', id], { cwd: ROOT }).toString())

/** kalkacak bayraklar (eşiyle: dosyada bulunamazsa eşi kalkar) */
function plan(h: Info): { s: string; alt?: string }[] {
  const xs = h.f.map((s) => ({ s, x: +s.split(',')[0] })).sort((a, b) => a.x - b.x)
  const drop: { s: string; alt?: string }[] = []
  const legs = [
    [h.start, h.door, xs.filter((a) => a.x < h.door)],
    [h.land, h.exit, xs.filter((a) => a.x > h.land && h.land > -1e8)],
  ] as const
  for (const [from, to, list0] of legs) {
    const g = [...list0]
    for (let i = 1; i < g.length; ) {
      if (g[i].x - g[i - 1].x >= MIN) {
        i++
        continue
      }
      const prev = i >= 2 ? g[i - 2].x : from
      const next = i + 1 < g.length ? g[i + 1].x : to
      const k = g[i].x - prev <= MAX ? i - 1 : next - g[i - 1].x <= MAX ? i : -1
      if (k < 0) {
        console.log(`${g[i - 1].s} ve ${g[i].s}: ikisi de gerekli (75 karo); birini elle kaydır`)
        i++
        continue
      }
      const other = k === i - 1 ? g[i] : g[i - 1]
      const okAlt = (k === i - 1 ? next - g[i - 1].x : g[i].x - prev) <= MAX
      drop.push({ s: g[k].s, alt: okAlt ? other.s : undefined })
      g.splice(k, 1)
      i = Math.max(1, k)
    }
  }
  return drop
}

function main() {
  const args = process.argv.slice(2)
  if (args[0] === '--liste') {
    console.log(JSON.stringify(list(args[1])))
    return
  }
  const write = args.includes('--yaz')
  for (const id of args.filter((a) => !a.startsWith('--'))) {
    const files = [`game/cities/${id}.ts`, `game/finales/${id}.ts`].filter((f) => existsSync(join(ROOT, f)))
    const orig = files.map((f) => readFileSync(join(ROOT, f), 'utf8'))
    const txt = [...orig]
    const flush = () => files.forEach((f, i) => writeFileSync(join(ROOT, f), txt[i]))
    const h = fresh(id)
    const want = plan(h)
    const gone: string[] = []
    const tryRemove = (target: string): boolean => {
      for (let fi = 0; fi < files.length; fi++)
        for (let off = 0; off < txt[fi].length; off++) {
          if (txt[fi][off] !== 'F' || /[A-Za-z]/.test(txt[fi][off - 1] + txt[fi][off + 1])) continue
          const keep = txt[fi]
          txt[fi] = keep.slice(0, off) + ' ' + keep.slice(off + 1)
          flush()
          let r: string[] = []
          try {
            r = fresh(id).f
          } catch {
            // bozulan harita: geri al
          }
          const lost = h.f.filter((s) => !r.includes(s) && !gone.includes(s))
          if (lost.length === 1 && lost[0] === target) return true
          txt[fi] = keep
        }
      flush()
      return false
    }
    try {
      for (const w of want) {
        let t = w.s
        let ok = tryRemove(t)
        if (!ok && w.alt) ok = tryRemove((t = w.alt))
        if (ok) gone.push(t)
        console.log(`${id}: ${ok ? `${t} kalkıyor` : `${w.s} dosyada bulunamadı${w.alt ? ` (eşi ${w.alt} de)` : ''}: elle kaldır`}`)
      }
    } finally {
      if (!write) files.forEach((f, i) => writeFileSync(join(ROOT, f), orig[i]))
      else flush()
    }
    console.log(`${id}: ${gone.length}/${want.length} bayrak${write ? ' kaldırıldı' : ' (deneme; yazmak için --yaz)'}`)
  }
}

main()
