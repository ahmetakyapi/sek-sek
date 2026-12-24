import { describe, expect, it } from 'vitest'
import { MASTER_COURSES, courseOpen } from '@/game/challenges'
import { CHAIN_LIVES, betterChain, chainBroken, chainCourses, chainDeath, chainDone, chainMark, chainNext, cleanChains, isChainRecord, mergeChains, startChain, tierCourses, tierOfCourse } from '@/lib/chain'
import { cleanIncoming, clearProgress, defaultSave, mergeSaves } from '@/lib/storage'

describe('Parkur Zinciri', () => {
  it('kademeler yalnız elle çizilmiş parkurlardan, listedeki sırayla', () => {
    const usta = tierCourses('usta', MASTER_COURSES)
    expect(usta.length).toBeGreaterThan(0)
    expect(usta.every((c) => !c.tier && c.id.startsWith('usta-'))).toBe(true)
    expect(tierCourses('efsane', MASTER_COURSES).every((c) => c.tier === 'efsane')).toBe(true)
    // sıra MASTER_COURSES sırasıdır
    const idx = usta.map((c) => MASTER_COURSES.indexOf(c))
    expect([...idx].sort((a, b) => a - b)).toEqual(idx)
    expect(tierOfCourse({ id: 'x', level: 'van', name: 'x', from: 0, to: 1, par: 1 })).toBeNull()
  })

  it('zincir yalnız açık parkurları alır', () => {
    const none = chainCourses('usta', MASTER_COURSES, (c) => courseOpen(c, new Set(), {}))
    expect(none).toEqual([])
    const usta = tierCourses('usta', MASTER_COURSES)
    const finished = new Set(usta.map((c) => c.level))
    expect(chainCourses('usta', MASTER_COURSES, (c) => courseOpen(c, finished, {})).map((c) => c.id)).toEqual(usta.map((c) => c.id))
    // Efsane, Usta Parkurları bitmeden kapalı
    const efsane = tierCourses('efsane', MASTER_COURSES)
    const all = new Set(MASTER_COURSES.map((c) => c.level))
    expect(chainCourses('efsane', MASTER_COURSES, (c) => courseOpen(c, all, {}))).toEqual([])
    const best = Object.fromEntries(usta.map((c) => [c.id, 10_000]))
    expect(chainCourses('efsane', MASTER_COURSES, (c) => courseOpen(c, all, best)).length).toBe(efsane.length)
  })

  it('her düşüş bir can yer, can bitince zincir kopar', () => {
    let r = startChain('usta', ['a', 'b', 'c'])
    expect(r.lives).toBe(CHAIN_LIVES)
    for (let i = 0; i < CHAIN_LIVES - 1; i++) r = chainDeath(r)
    expect(r.lives).toBe(1)
    expect(chainBroken(r)).toBe(false)
    r = chainDeath(r)
    expect(chainBroken(r)).toBe(true)
    expect(chainDone(r)).toBe(false)
    expect(chainMark(r)).toBeNull()
    expect(chainDeath(r).lives).toBe(0)
    expect(r.deaths).toBe(CHAIN_LIVES)
  })

  it('parkurlar sırayla biter, süre toplanır, ara süreler tutulur', () => {
    let r = startChain('efsane', ['a', 'b'])
    r = chainNext(r, 12_345.4)
    expect(r.i).toBe(1)
    expect(chainDone(r)).toBe(false)
    r = chainDeath(r)
    r = chainNext(r, 20_000)
    expect(chainDone(r)).toBe(true)
    expect(r.ms).toBe(32_345)
    expect(r.splits).toEqual([12_345, 20_000])
    expect(chainMark(r)).toEqual({ ms: 32_345, lives: CHAIN_LIVES - 1, n: 2 })
  })

  it('rekor: uzun zincir, sonra kısa süre, sonra çok can', () => {
    const a = { ms: 50_000, lives: 3, n: 4 }
    const b = { ms: 40_000, lives: 5, n: 3 }
    expect(betterChain(a, b)).toBe(a)
    expect(betterChain({ ms: 30_000, lives: 1, n: 4 }, a)).toEqual({ ms: 30_000, lives: 1, n: 4 })
    expect(betterChain({ ms: 50_000, lives: 4, n: 4 }, a)).toEqual({ ms: 50_000, lives: 4, n: 4 })
    expect(betterChain(null, a)).toBe(a)
    expect(isChainRecord(a, null)).toBe(true)
    expect(isChainRecord(a, a)).toBe(false)
    expect(isChainRecord(b, a)).toBe(false)
  })

  it('kayıt birleşmesi kademe başına en iyisini korur, bozuk değer düşer', () => {
    const m = mergeChains({ usta: { ms: 60_000, lives: 2, n: 5 }, kabus: { ms: 90_000, lives: 1, n: 1 } }, { usta: { ms: 55_000, lives: 1, n: 5 }, efsane: { ms: 80_000, lives: 3, n: 2 } })
    expect(m).toEqual({ usta: { ms: 55_000, lives: 1, n: 5 }, efsane: { ms: 80_000, lives: 3, n: 2 }, kabus: { ms: 90_000, lives: 1, n: 1 } })
    expect(cleanChains({ usta: { ms: -1, lives: 2, n: 3 }, efsane: { ms: 1000, lives: 9, n: 1 }, kabus: { ms: 1000, lives: 2, n: 2 }, sahte: { ms: 1, lives: 1, n: 1 } })).toEqual({ kabus: { ms: 1000, lives: 2, n: 2 } })
    expect(cleanChains('x')).toBeUndefined()

    const local = { ...defaultSave(), chains: { usta: { ms: 70_000, lives: 4, n: 5 } } }
    const cloud = { ...defaultSave(), chains: { usta: { ms: 65_000, lives: 2, n: 5 } } }
    expect(mergeSaves(local, cloud).chains?.usta).toEqual({ ms: 65_000, lives: 2, n: 5 })
    expect(cleanIncoming({ chains: { usta: { ms: 'x' } } }).chains).toEqual({})
    expect(clearProgress(local).chains).toBeUndefined()
  })
})
