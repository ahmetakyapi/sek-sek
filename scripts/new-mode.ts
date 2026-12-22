/**
 * Yeni modun iskeleti: katalog kaydını, saf mantık dosyasını ve testini tek komutta yazar. Kalan yerleri (açık mı, nasıl başlar,
 * oyun akışı) tip denetimi kendisi gösterir: `ModeId` kayıtları eksik kaldığı sürece derlenmez, atlanan yer kalmaz.
 *
 *   npx tsx scripts/new-mode.ts <id> --ad="Rüzgâr Koşusu" --ad-en="Wind Run" --kutucuk=kural [--zorluk=1|2|3] [--siralama] [--kisi=2] [--kuru]
 *
 *   <id>        ASCII, harfle başlar (ruzgar); `lib/<id>.ts` ve `tests/<id>.test.ts` bu adla açılır
 *   --kutucuk   hangi kutucuğun çeşidi olacağı (lib/modeHints.ts TILES)
 *   --kuru      hiçbir şey yazmaz, dokunacağı dosyaları gösterir
 *
 * Bütün düzenlemeler önce bellekte yapılır; bir çapa bulunamazsa hiçbir dosya yazılmaz. Mod zaten varsa durur.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { MODES, TILES } from '../lib/modeHints'

const args = process.argv.slice(2)
const val = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=')
const stop = (m: string): never => {
  console.error(m)
  process.exit(1)
}

const id = args.find((a) => !a.startsWith('--')) ?? stop('kimlik gerek: npx tsx scripts/new-mode.ts <id> --ad=… --ad-en=… --kutucuk=…')
const name = val('ad') ?? stop('--ad gerek')
const nameEn = val('ad-en') ?? stop('--ad-en gerek')
const tile = TILES.find((t) => t.id === val('kutucuk')) ?? stop(`--kutucuk gerek: ${TILES.map((t) => t.id).join(' ')}`)
const heat = Number(val('zorluk') ?? 2)
const players = Number(val('kisi') ?? 1)
if (!/^[a-z][a-zA-Z0-9]*$/.test(id)) stop('kimlik ASCII olmalı ve küçük harfle başlamalı')
if (![1, 2, 3].includes(heat) || ![1, 2].includes(players)) stop('--zorluk 1-3, --kisi 1-2')
if (/['"\\]/.test(name + nameEn)) stop('adda düz tırnak olmasın: kesme için ’ kullan')
const logic = `lib/${id}.ts`
const test = `tests/${id}.test.ts`
if (id in MODES || existsSync(logic) || existsSync(test)) stop(`${id} zaten var`)

function edit(src: string, from: string, to: string): string {
  if (src.split(from).length !== 2) stop(`çapa bulunamadı ya da tek değil: ${from.slice(0, 60)}`)
  return src.replace(from, () => to)
}

let hints = readFileSync('lib/modeHints.ts', 'utf8')
hints = edit(hints, "  | 'community'\n", `  | 'community'\n  | '${id}'\n`)
hints = edit(hints, "  community: 'Topluluk Haritaları',\n", `  community: 'Topluluk Haritaları',\n  ${id}: '${name}',\n`)
const extra = players === 2 ? '{ players: 2, isNew: true }' : '{ isNew: true }'
const howto = [`${name}: TASLAK, ne yapılır.`, 'TASLAK, nasıl kazanılır.']
hints = edit(
  hints,
  "  community: m('community'",
  `  ${id}: m('${id}', ${heat}, ${args.includes('--siralama')}, '${name.toLocaleLowerCase('tr')} ${nameEn.toLowerCase()}', [${howto.map((h) => `'${h}'`).join(', ')}], ${extra}),\n  community: m('community'`,
)
const row = `{ id: '${tile.id}', name: '${tile.name}', family: '${tile.family}', variants: [`
const list = tile.variants.map((v) => `'${v}'`).join(', ')
hints = edit(hints, `${row}${list}]`, `${row}${list}, '${id}']`)

let en = readFileSync('lib/ui.en.ts', 'utf8').trimEnd()
if (!en.endsWith('}')) stop('lib/ui.en.ts beklenen biçimde bitmiyor')
const add = [[name, nameEn], [howto[0], `${nameEn}: DRAFT, what to do.`], [howto[1], 'DRAFT, how to win.']].filter(([k]) => !en.includes(`"${k}":`) && !en.includes(`'${k}':`))
en = `${en.slice(0, -1)}${add.map(([k, v]) => `  "${k}": "${v}",\n`).join('')}}\n`

const Cap = id[0].toUpperCase() + id.slice(1)
const files: Record<string, string> = {
  'lib/modeHints.ts': hints,
  'lib/ui.en.ts': en,
  [logic]: `/** ${name}: saf mantık (DOM'suz, testli). Seçim yalnız girdiden türer: aynı tohum her cihazda aynı koşuyu verir. */

export interface ${Cap}Run {
  /** koşulacak şehirler, sırayla */
  cities: string[]
}

/** tohumdan koşu (TASLAK: kendi kuralını yaz) */
export function ${id}Run(seed: number, pool: readonly string[], n = 3): ${Cap}Run {
  const left = [...pool]
  const cities: string[] = []
  let s = seed >>> 0
  while (cities.length < n && left.length) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    cities.push(left.splice(Math.floor((s / 4294967296) * left.length), 1)[0])
  }
  return { cities }
}

/** koşunun skoru (TASLAK): küçük olan iyi */
export const ${id}Score = (ms: number, deaths: number) => ms + deaths * 2000
`,
  [test]: `import { describe, expect, it } from 'vitest'
import { ${id}Run, ${id}Score } from '../lib/${id}'

describe('${name}', () => {
  const pool = ['a', 'b', 'c', 'd', 'e']
  it('aynı tohum aynı koşuyu verir, şehir tekrar etmez', () => {
    expect(${id}Run(7, pool)).toEqual(${id}Run(7, pool))
    expect(new Set(${id}Run(7, pool).cities).size).toBe(3)
    expect(${id}Run(7, ['a']).cities).toEqual(['a'])
  })
  it('düşüş skoru büyütür', () => {
    expect(${id}Score(60_000, 1)).toBeGreaterThan(${id}Score(60_000, 0))
  })
})
`,
}

const dry = args.includes('--kuru')
for (const [f, text] of Object.entries(files)) {
  if (!dry) writeFileSync(f, text)
  console.log(`${dry ? 'yazılacak' : 'yazıldı'}: ${f}`)
}
console.log(`
Sıradaki (tip denetimi 1 ve 2'yi kendisi gösterir: npx tsc --noEmit):
  1. components/Modes.tsx  open.${id} (kilidi) ve actions.${id} (başlatıcı), V kaydında açıklaması ve durumu
  2. components/Game.tsx   Screen türüne ekranı, start${Cap}, finish() dalı, modeLabel, menüye dönüşte sıfırlama
  3. ${logic}, ${test}  TASLAK mantığı kendi kuralınla değiştir; "TASLAK" ve "DRAFT" kalmasın: grep -rn "TASLAK\\|DRAFT" lib/modeHints.ts lib/ui.en.ts ${logic}
  4. scripts/audit-menus.cjs  SCREENS'e yeni ekran; .claude/rules/modlar.md'ye kısa kural
${args.includes('--siralama') ? '  5. lib/scoreKey.ts, lib/antiCheat.ts, app/api/scores/route.web.ts, components/ScoreBoard.tsx ve testleri (sıralama)\n' : ''}`)
