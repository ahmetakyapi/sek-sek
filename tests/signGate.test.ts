import { describe, expect, it } from 'vitest'
import { ALL_LEVELS } from '../game/levels'
import { SIGN_GATE, readSeconds, signGate, splitSentences, talkPages, turnPage } from '../game/signGate'

/** Tabela balonu gecikmeli açılır: koşarak geçene açılmaz, okunmuş tabela yalnız bekleyene, boss uyanıkken hiç (9 Aralık 2026). */
const run = (secs: number, s: Parameters<typeof signGate>[2], wait = 0) => {
  let open = false
  for (let i = 0; i < Math.round(secs * 60); i++) {
    const g = signGate(wait, 1 / 60, s)
    wait = g.wait
    open = open || g.open
  }
  return { wait, open }
}
const base = { seen: false, grounded: true, vx: 0, bossAwake: false }

describe('tabela kapısı', () => {
  it('ilk kez: yavaşlayana yarım saniye sonra açılır, hemen açılmaz', () => {
    expect(run(SIGN_GATE.first - 0.1, base).open).toBe(false)
    expect(run(SIGN_GATE.first + 0.05, { ...base, vx: 40 }).open).toBe(true)
  })
  it('koşarak geçene açılmaz (tabelanın yanında ~0,45 sn kalır)', () => {
    expect(run(2, { ...base, vx: 100 }).open).toBe(false)
  })
  it('okunmuş tabela: yürüyerek geçene ya da havadakine açılmaz, yerde durup bekleyene açılır', () => {
    expect(run(3, { ...base, seen: true, vx: 40 }).open).toBe(false)
    expect(run(3, { ...base, seen: true, grounded: false }).open).toBe(false)
    expect(run(SIGN_GATE.again - 0.1, { ...base, seen: true }).open).toBe(false)
    expect(run(SIGN_GATE.again + 0.05, { ...base, seen: true }).open).toBe(true)
  })
  it('boss uyanıkken açılmaz ve bekleme sıfırlanır', () => {
    const r = run(3, { ...base, bossAwake: true }, 0.4)
    expect(r.open).toBe(false)
    expect(r.wait).toBe(0)
  })
  it('acele edince bekleme geri sayar: kısa duraksamalar birikip kutuyu açmaz', () => {
    let wait = 0
    let open = false
    for (let k = 0; k < 10; k++) {
      for (const [secs, vx] of [[0.3, 0], [0.3, 100]] as const) {
        const r = run(secs, { ...base, vx }, wait)
        wait = r.wait
        open = open || r.open
      }
    }
    expect(open).toBe(false)
  })
})

/** Şehir insanının sözü sayfa sayfa gelir (26 Aralık 2026: yedi satırlık söz yürüyen oyuncuya yarıda kesiliyordu). */
describe('konuşma sayfaları', () => {
  it('her şehirde sayfa kısa, söz eksiksiz ve sırasında', () => {
    for (const l of ALL_LEVELS)
      for (const n of l.npcs) {
        const pages = talkPages(n.text)
        expect(pages.join(' '), `${l.id} ${n.name}`).toBe(n.text.replace(/\s+/g, ' ').trim())
        expect(Math.max(...pages.map((p) => p.length)), `${l.id} ${n.name}`).toBeLessThanOrEqual(130)
      }
  })
  it('"aşağı" sayfayı ilerletir, sonunda kapatır, kapalıyı baştan açar', () => {
    expect(turnPage(0, 3, false)).toEqual({ page: 1, shut: false })
    expect(turnPage(2, 3, false)).toEqual({ page: 0, shut: true })
    expect(turnPage(0, 1, false)).toEqual({ page: 0, shut: true })
    expect(turnPage(0, 3, true)).toEqual({ page: 0, shut: false })
  })
  it('ayrılanın ardından söz okunacak kadar durur, beş saniyeyi aşmaz', () => {
    expect(readSeconds('Hei!')).toBeLessThan(1.5)
    expect(readSeconds('x'.repeat(90))).toBeGreaterThan(4)
    expect(readSeconds('x'.repeat(400))).toBe(5)
  })
})

it('kısaltmanın noktası cümle bitirmez', () => {
  expect(splitSentences('St. Elmo: Plaka bir kapıyı açar. Önce hangisi?')).toEqual(['St. Elmo: Plaka bir kapıyı açar.', 'Önce hangisi?'])
  expect(splitSentences('21. Yüzyıl Müzesi: Bekle. Sonra 1985. Bitti.')).toEqual(['21. Yüzyıl Müzesi: Bekle.', 'Sonra 1985.', 'Bitti.'])
  expect(splitSentences('Dost. Sonra Mr. Lim gelir!')).toEqual(['Dost.', 'Sonra Mr. Lim gelir!'])
})

it('insan sözü noktalı virgülde bölünmez, tabela maddesi bölünür', () => {
  const say = 'Geyikler eğilir; sen de eğil. Sonra kraker ver, ellerini aç ve boş olduğunu göster ki rahat bıraksınlar seni.'
  expect(talkPages(say)[0]).toBe('Geyikler eğilir; sen de eğil.')
  expect(splitSentences('Taşı say; sonra zıpla.')).toEqual(['Taşı say;', 'sonra zıpla.'])
})
