import { describe, expect, it } from 'vitest'
import { cleanBossLog, markFall, markMeet, markWin, memoOf, mergeBossLog, type BossMemo } from '../lib/bossMemory'
import { cleanIncoming, defaultSave, mergeSaves } from '../lib/storage'
import { BOSS_LINES, memoBadge, memoryLine } from '../game/bossLines'

const memo = (o: Partial<BossMemo>): BossMemo => ({ meets: 0, falls: 0, wins: 0, now: 0, ...o })

describe('boss hafızası: kayıt', () => {
  it('dövüş, düşüş ve yeniş sayılır; son ve en iyi süre tutulur', () => {
    let log = markMeet(undefined, 'ankara')
    log = markFall(log, 'ankara')
    log = markWin(log, 'ankara', 24_000.4)
    log = markMeet(log, 'ankara')
    log = markWin(log, 'ankara', 31_000)
    expect(log.ankara).toEqual({ f: 2, d: 1, w: 2, l: 31_000, b: 24_000 })
    expect(memoOf(log, 'ankara')).toEqual({ meets: 2, falls: 1, wins: 2, lastMs: 31_000, now: 0 })
    expect(memoOf(log, 'sivas')).toEqual({ meets: 0, falls: 0, wins: 0, lastMs: undefined, now: 0 })
  })

  it('bulutla birleşince hiçbir şey kaybolmaz: sayaçların büyüğü, en iyi sürenin küçüğü, son süre çok yenenden', () => {
    const local = { ankara: { f: 3, d: 1, w: 1, l: 30_000, b: 30_000 }, van: { f: 1, d: 4, w: 0 } }
    const cloud = { ankara: { f: 2, d: 5, w: 2, l: 40_000, b: 20_000 }, sivas: { f: 1, d: 0, w: 1, l: 9_000, b: 9_000 } }
    expect(mergeBossLog(local, cloud)).toEqual({
      ankara: { f: 3, d: 5, w: 2, l: 40_000, b: 20_000 },
      van: { f: 1, d: 4, w: 0 },
      sivas: { f: 1, d: 0, w: 1, l: 9_000, b: 9_000 },
    })
    expect(mergeBossLog(undefined, undefined)).toBeUndefined()
    // kayıt birleşmesinde de (eski kayıt alansız)
    const a = { ...defaultSave(), bossLog: local }
    const b = defaultSave()
    expect(mergeSaves(a, b).bossLog).toEqual(local)
    expect(mergeSaves(b, a).bossLog).toEqual(local)
  })

  it('bulut gövdesindeki bozuk iz düşer', () => {
    expect(cleanBossLog([1, 2])).toBeUndefined()
    expect(cleanBossLog({ ankara: { f: 2, d: -1, w: 1.5, l: 'x', b: 12_000 }, __proto__x: { f: 1 }, 'a b': { f: 1 } })).toEqual({ ankara: { f: 2, d: 0, w: 0, b: 12_000 } })
    expect(cleanIncoming({ bossLog: { van: { f: 1, d: 2, w: 0 } } }).bossLog).toEqual({ van: { f: 1, d: 2, w: 0 } })
  })
})

describe('boss hafızası: laflar', () => {
  it('ilk karşılaşmada şehrin kendi lafı kalır; etiket "İlk Karşılaşma"', () => {
    expect(memoryLine('wake', memo({}), 'Ayaz Ata', false)).toBeNull()
    expect(memoryLine('wake', null, 'Ayaz Ata', false)).toBeNull()
    expect(memoBadge(memo({}), false)).toBe('İlk Karşılaşma')
    expect(memoBadge(memo({}), true)).toBe('First Encounter')
  })

  it('dövüşte düşüp dönen oyuncuya deneme sayısıyla konuşur', () => {
    expect(memoryLine('wake', memo({ now: 1 }), 'X', false)).toBe('Geri mi döndün?')
    expect(memoryLine('wake', memo({ now: 2 }), 'X', false)).toBe('3. deneme, ha?')
    expect(memoryLine('wake', memo({ now: 2 }), 'X', true)).toBe('Attempt 3, huh?')
    expect(memoryLine('wake', memo({ now: 5 }), 'X', false)).toBe('Pes etmiyorsun, helal!')
    expect(memoBadge(memo({ now: 2, wins: 4 }), false)).toBe('3. Deneme')
  })

  it('daha önce yenen oyuncuya rövanş: son süreyi, adını, yeniş sayısını hatırlar', () => {
    const seen = [0, 1, 2].map((meets) => memoryLine('wake', memo({ meets, wins: 3, lastMs: 23_400 }), 'Ayaz Ata', false))
    expect(seen).toEqual(['Rövanş zamanı!', 'Geçen sefer 23 sn. Bu sefer yok!', '3 kez yendin. Yeter!'])
    expect(memoryLine('wake', memo({ meets: 1, wins: 1, lastMs: 9_400 }), 'Father Frost', true)).toBe('Last time: 9.4s. Not again!')
    expect(memoryLine('wake', memo({ meets: 2, wins: 1 }), 'Ayaz Ata', false)).toBe('Ayaz Ata unutmaz!')
    expect(memoBadge(memo({ meets: 2, wins: 1 }), true)).toBe('Rematch · 1 Win')
    expect(memoBadge(memo({ meets: 2, wins: 2 }), false)).toBe('Rövanş · 2 Galibiyet')
  })

  it('yenemeyen oyuncuya düşüşlerini hatırlatır; ilk yorgunlukta cesaret verir', () => {
    expect(memoryLine('wake', memo({ meets: 1, falls: 2 }), 'X', false)).toBe('Yine mi sen?')
    expect(memoryLine('wake', memo({ meets: 3, falls: 7 }), 'X', false)).toBe('7 kez düştün burada!')
    expect(memoBadge(memo({ meets: 3 }), false)).toBe('4. Karşılaşma')
    expect(memoryLine('tired', memo({ now: 3 }), 'X', false)).toBe('Hadi, şimdi bas!')
    expect(memoryLine('tired', memo({ wins: 1 }), 'X', true)).toBe('Tired again?!')
    expect(memoryLine('tired', memo({ meets: 1 }), 'X', false)).toBeNull()
  })

  it('kalıplar balona sığar (en uzun boss adıyla da), TR ve EN ayrı', () => {
    const names = Object.keys(BOSS_LINES).length
    expect(names).toBeGreaterThan(60)
    for (const m of [memo({ now: 1 }), memo({ now: 3 }), memo({ now: 9 }), memo({ meets: 4, wins: 12, lastMs: 123_400 }), memo({ meets: 2, wins: 1 }), memo({ meets: 3, falls: 120 })])
      for (const en of [false, true]) {
        const s = memoryLine('wake', m, 'Sagalassos Taş Aslanı', en)!
        expect(s.length, s).toBeLessThanOrEqual(40)
      }
  })
})
