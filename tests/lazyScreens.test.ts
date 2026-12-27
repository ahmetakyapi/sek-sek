/**
 * İlk sayfa yükü (22 Aralık 2026): İngilizce metinler, diyaloglar ve menü ekranları sayfa açıldıktan sonra iner. Tek bir
 * doğrudan içe aktarma parçayı sessizce ilk yüke geri sokar; bu yüzden ilk sayfanın durağan içe aktarmaları izlenir.
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { expect, it, vi } from 'vitest'
import { warmParts } from '../lib/warm'

const ROOT = join(__dirname, '..')
const LATE = ['Modes', 'Shop', 'StoryMode', 'Coop', 'Race', 'Tournament', 'WeeklyEvent', 'Quests', 'Hourglass', 'RegionCup', 'Wheel', 'Quiz', 'About', 'Bestiary', 'Editor', 'MapGallery', 'Notebook', 'BookMap', 'BookEnding', 'Challenges']
  .map((n) => `components/${n}.tsx`)
  .concat('game/content.en.ts', 'lib/ui.en.ts', 'game/stories/index.ts')

const resolve = (from: string, spec: string) => {
  const base = spec.startsWith('@/') ? join(ROOT, spec.slice(2)) : spec.startsWith('.') ? join(dirname(from), spec) : null
  return base && [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((f) => existsSync(f))
}

it('geç ekranlar, diyaloglar ve İngilizce metin ilk sayfanın yüküne girmez', () => {
  const from = new Map<string, string>()
  const walk = (file: string) => {
    for (const m of readFileSync(file, 'utf8').matchAll(/^(?:import|export)\s+(?!type\b)[^'"\n;]*?(?:from\s+)?'([^']+)'/gm)) {
      const next = resolve(file, m[1])
      if (!next || from.has(next)) continue
      from.set(next, file)
      walk(next)
    }
  }
  walk(join(ROOT, 'components/Game.tsx'))
  // adı değişen dosya listede eski adıyla kalırsa ekran sessizce korumasız kalır (27 Aralık 2026'da altısı öyle kalmıştı)
  expect(LATE.filter((f) => !existsSync(join(ROOT, f)))).toEqual([])
  expect(from.size).toBeGreaterThan(100)
  const early = LATE.filter((f) => from.has(join(ROOT, f))).map((f) => `${f} ← ${relative(ROOT, from.get(join(ROOT, f))!)}`)
  expect(early).toEqual([])
})

it('geç parçalar boşta iner, koşu sürerken bekler, inemeyen yeniden denenir', async () => {
  vi.useFakeTimers()
  const seen: string[] = []
  vi.stubGlobal('window', { setTimeout, clearTimeout, dispatchEvent: () => seen.push('bitti') })
  vi.stubGlobal('navigator', { onLine: true })
  vi.stubGlobal('Event', class {})
  let busy = true
  let fail = true
  warmParts(
    [
      () => (fail ? ((fail = false), Promise.reject(new Error('ağ'))) : (seen.push('a'), Promise.resolve())),
      () => (seen.push('b'), Promise.resolve()),
    ],
    () => busy,
  )
  await vi.advanceTimersByTimeAsync(20_000)
  expect(seen).toEqual([])
  busy = false
  await vi.advanceTimersByTimeAsync(30_000)
  expect(seen).toEqual(['b', 'a', 'bitti'])
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('bekleme ekranının her zaman çıkışı vardır: çıkış proplu ya da kartın içine gömülü', () => {
  const src = readFileSync(join(ROOT, 'components/lazyScreens.tsx'), 'utf8')
  const pages = ['Game', 'Notebook'].map((f) => readFileSync(join(ROOT, `components/${f}.tsx`), 'utf8')).join('\n')
  const stuck: string[] = []
  for (const m of src.matchAll(/^export const (\w+) = screen\((.*)\)$/gm)) {
    if (m[2].endsWith(', true')) continue
    for (const use of pages.split(new RegExp(`<${m[1]}\\s`)).slice(1)) if (!/^[\s\S]{0,6000}?\bon(Back|Quit|Close|Modes|Menu|Title|List)=/.test(use)) stuck.push(m[1])
  }
  expect(stuck).toEqual([])
})
