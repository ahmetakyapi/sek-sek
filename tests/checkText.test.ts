import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { BOSSES } from '../game/boss'
import { LEVELS_EN } from '../game/content.en'
import { localize } from '../lib/i18n'
import { loadEnglish } from '../lib/english'
import type { LevelDef } from '../game/types'
import { MECHS, live, textProblems } from '../scripts/check-text'

await loadEnglish()

/** küçük sahte bölüm: istenen satır 19'a yazılır */
const lv = (row: string, over: Partial<LevelDef> = {}): LevelDef =>
  ({
    ...LEVELS[0],
    id: 'deneme',
    map: [...Array.from({ length: 19 }, () => ' '.repeat(row.length)), row, '#'.repeat(row.length)],
    hints: [],
    npcs: [],
    intro: 'Sakin bir yol.',
    note: 'Not.',
    quips: [],
    wind: undefined,
    ...over,
  }) as LevelDef

describe('check-text: metin ve harita uyumu', () => {
  it('menüdeki şehir lakapları dil değiştirince şehirle birlikte çevrilir', () => {
    for (const level of LEVELS.filter(l => l.nickname)) {
      const nickname = LEVELS_EN[level.id].nickname
      expect(nickname, level.id).toBeTruthy()
      expect(localize(level, 'en').nickname, level.id).toBe(nickname)
      expect(localize(level, 'tr').nickname, level.id).toBe(level.nickname)
    }
  })

  it('sayılar: tabela ve kişi metni haritayla aynı sayıda', () => {
    const p = textProblems(lv('  ?   n  ', { hints: [] }), { features: '' })
    expect(p.join('\n')).toMatch(/tabela: haritada 1 \?, metinde 0/)
    expect(p.join('\n')).toMatch(/kişi: haritada 1 n, metinde 0/)
  })

  it('rüzgâr diyen tabela rüzgârsız bölümde uyarır, rüzgârlıda susar', () => {
    const row = '  ?        '
    const hints = ['Rüzgâr karşından eser, atlayış kısalır.']
    expect(textProblems(lv(row, { hints }), { features: '' })).toHaveLength(1)
    expect(textProblems(lv(row, { hints, wind: -120 }), { features: '' })).toEqual([])
  })

  it('tabelanın mekaniği o parçada aranır: uzaktaki karo sayılmaz', () => {
    const far = '  ?' + ' '.repeat(80) + '?' + ' '.repeat(40) + 'A'
    const near = '  ?   A' + ' '.repeat(76) + '?' + ' '.repeat(41)
    const hints = ['Gelgit: su yükselince yüz.', 'Devam et.']
    expect(textProblems(lv(far, { hints }), { features: '' }).some((x) => x.includes('gelgit'))).toBe(true)
    expect(textProblems(lv(near, { hints }), { features: '' })).toEqual([])
  })

  it('boss tabelası (arenadan önceki son tabela) atlanır; kişi sözleri yalnız --hepsi ile', () => {
    const row = '  ?     Q   '
    expect(textProblems(lv(row, { hints: ['Tokmağı düşünce üstüne bas!'] }), { features: '' })).toEqual([])
    const npc = lv('  n      ', { npcs: [{ name: 'Deneme', look: 'amca', text: 'Tepede rüzgâr eser.' }] })
    expect(textProblems(npc, { features: '' })).toEqual([])
    expect(textProblems(npc, { features: '', all: true })).toHaveLength(1)
  })

  it('Türkçe sözcük sınırı: "yayla" yay sayılmaz, "yayıyla" sayılır; "termal otel" termal değildir', () => {
    const yay = MECHS.find((m) => m.name === 'yay')!
    expect(yay.re.test('yaylaya çık')).toBe(false)
    expect(yay.re.test('kasa yayıyla uzan')).toBe(true)
    // bambu yayı ayrı mekaniktir (ı ğ)
    expect(yay.re.test('bambu yayı seni fırlatır')).toBe(false)
    expect(MECHS.find((m) => m.name === 'bambu yayı')!.re.test('bambu yayı seni fırlatır')).toBe(true)
    const lift = MECHS.find((m) => m.name === 'yükselen hava')!
    expect(lift.re.test('termal otel: döner kapı')).toBe(false)
    expect(lift.re.test('termalin tepesinde asılı kal')).toBe(true)
  })

  it('nöbet taşı ve çan sırası sözü haritada karosunu arar; başka çan ve nöbet sözleri aramaz', () => {
    const hints = ['Nöbet taşları her zıplayışta değişir.']
    expect(textProblems(lv('  ?      ', { hints }), { features: '' })).toHaveLength(1)
    expect(textProblems(lv('  ?   éÉ ', { hints }), { features: '' })).toEqual([])
    const bells = ['Panoyu oku, çanlara o sırayla dokun.']
    expect(textProblems(lv('  ?      ', { hints: bells }), { features: '' })).toHaveLength(1)
    expect(textProblems(lv('  ? ø ß  ', { hints: bells }), { features: '' })).toEqual([])
    const chime = MECHS.find((m) => m.name === 'çan sırası')!
    expect(chime.re.test('zil çalınca bekle, kulenin çanı on ikiyi vurur')).toBe(false)
  })

  it('oyunda olmayan mekaniğin kuralı çalışmaz (karosu sim.ts\'te yoksa)', () => {
    expect(live({ name: 'yok', re: /x/, chars: '\u0001' })).toBe(false)
    expect(live(MECHS.find((m) => m.name === 'gelgit')!)).toBe(true)
  })
})

describe('tabela uzunluğu', () => {
  it('tabela koşarken okunur: en çok iki cümle ve 22 söz, boss tabelası üç cümle ve 28 söz (İngilizcesi artikellerle uzar: 38 ve 40)', () => {
    const words = (t: string) => t.trim().split(/\s+/).length
    const sentences = (t: string) => (t.match(/[.!?…]+(\s|$)/g) ?? []).length
    const long = ALL_LEVELS.flatMap((l) => {
      const en = localize(l, 'en').hints
      return l.hints.flatMap((t, i) => {
        const [w, s, e] = t === BOSSES[l.city].taunt ? [28, 3, 40] : [22, 2, 38]
        return words(t) > w || sentences(t) > s || words(en[i]) > e || sentences(en[i]) > s ? [`${l.id} ${i}: ${words(t)} söz, EN ${words(en[i])}/${sentences(en[i])}`] : []
      })
    })
    expect(long).toEqual([])
  })
})
