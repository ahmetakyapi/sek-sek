import { afterEach, describe, expect, it, vi } from 'vitest'
import { AXES, axisDef } from '../game/looks'
import { istanbulDay, shiftDay } from '../lib/extras'
import { DEVICE_KEYS, cleanIncoming, clearGhosts, clearProgress, cloudPart, defaultSave, kitOf, mergeSaves, normalizeSave, wornLook, type Save } from '../lib/storage'

const save = (p: Partial<Save>): Save => ({ ...defaultSave(), ...p })

/** Buluta giden ama ilerleme olmayan alanlar: kaydın biçim ve göç bilgisi */
const FORMAT_KEYS = ['mapVersion', 'migrated', 'timesReset', 'accountVersion', 'seen', 'wiped']
const DIRTY = { iz: 'önceki yolcu' } as never

afterEach(() => vi.unstubAllGlobals())

describe('hesaptan çıkınca sonraki yolcuya hiçbir şey kalmaz', () => {
  it("CLOUD_KEYS'teki her ilerleme alanı clearProgress'te sıfırlanır", () => {
    const keys = Object.keys(cloudPart(defaultSave())).filter((k) => !FORMAT_KEYS.includes(k)) as (keyof Save)[]
    expect(keys).toEqual(expect.arrayContaining(['ustalar', 'full', 'tur', 'aynaTur', 'friends', 'heroSeen', 'tips', 'dailyTry', 'character']))
    const dirty = { ...defaultSave(), ...Object.fromEntries(keys.map((k) => [k, DIRTY])) } as Save
    const clean = clearProgress(dirty)
    const fresh = defaultSave()
    for (const k of keys) expect(clean[k], k).toEqual(fresh[k])
  })

  it('buluta gitmeyen kişisel iz (bayrak süreleri) silinir, cihaz tercihleri ve oturum kalır', () => {
    const player = { id: 'a', name: 'Ada', token: 't' }
    const s = save({ player, owner: 'a', splitTimes: { istanbul: { v: 'x', t: [1] } }, lang: 'en', bigText: true, keys: { jump: ['KeyV'] }, tutorial: false })
    const c = clearProgress(s)
    expect(c.splitTimes).toBeUndefined()
    expect(c).toMatchObject({ player, owner: null, lang: 'en', bigText: true, keys: { jump: ['KeyV'] }, tutorial: false })
    // tercih listesi ilerleme taşımaz: buluta giden bir alan yalnız biçim bilgisiyse listede olabilir
    const cloud = Object.keys(cloudPart(defaultSave()))
    expect(DEVICE_KEYS.filter((k) => cloud.includes(k) && !FORMAT_KEYS.includes(k))).toEqual([])
  })

  it('hayalet koşular silinir, öbür anahtarlara dokunulmaz', () => {
    const data = new Map([['seksek:ghost:istanbul', '{}'], ['memleket:ghost:izmir', '{}'], ['seksek:taslaklar', '[]'], ['seksek:v1', '{}'], ['seksek:ghost:bursa', '{}']])
    vi.stubGlobal('localStorage', { get length() { return data.size }, key: (i: number) => [...data.keys()][i] ?? null, removeItem: (k: string) => void data.delete(k) })
    clearGhosts()
    expect([...data.keys()]).toEqual(['seksek:taslaklar', 'seksek:v1'])
  })
})

describe('günlük hak bulutla birleşir', () => {
  const today = istanbulDay(new Date())
  it('buluta gider, en son başlanan gün kalır', () => {
    expect(cloudPart(save({ dailyTry: today })).dailyTry).toBe(today)
    expect(mergeSaves(save({}), save({ dailyTry: today })).dailyTry).toBe(today)
    expect(mergeSaves(save({ dailyTry: '2026-12-01' }), save({ dailyTry: '2026-12-21~1' })).dailyTry).toBe('2026-12-21~1')
  })
  it('gelen veri doğrulanır: bozuk ya da ileri tarihli hak düşer', () => {
    expect(cleanIncoming({ dailyTry: today }).dailyTry).toBe(today)
    expect(cleanIncoming({ dailyTry: '2026-12-21~1' }).dailyTry).toBe('2026-12-21~1')
    for (const bad of [5, 'x', '9999-12-31', shiftDay(today, 2), `${today}'--`, null]) expect(cleanIncoming({ dailyTry: bad }).dailyTry, String(bad)).toBeUndefined()
  })
})

describe('rehber cihaz tercihidir', () => {
  const best = { istanbul: { timeMs: 90000, deaths: 0, items: [true, true, true] } }
  it('yeniden açılan rehberi eski bulut kaydı kapatmaz', () => {
    expect(cloudPart(save({}))).not.toHaveProperty('tutorial')
    const cloud = normalizeSave({ unlocked: 3, best, tutorial: false })
    expect(mergeSaves(save({ unlocked: 3, best, tutorial: true }), cloud).tutorial).toBe(true)
  })
  it('eski yolcunun yeni cihazdaki ilk girişinde açılmaz, yeni yolcuda açık kalır', () => {
    expect(mergeSaves(defaultSave(), normalizeSave({ unlocked: 3, best })).tutorial).toBe(false)
    expect(mergeSaves(defaultSave(), defaultSave()).tutorial).toBe(true)
  })
})

describe('Kendi Görünümüne Dön', () => {
  it('her ekseni taban değeriyle yazar: bulut birleşmesi eski görünümü geri getirmez', () => {
    const cloud = save({ looks: { uktun: { hs: 'at', hc: 'pembe', op: 'yildiz' }, memo: { hc: 'siyah' } } })
    const own = wornLook('uktun', undefined)
    for (const a of AXES) expect(own?.[a], a).toBe(axisDef(a).base)
    const m = mergeSaves(save({ looks: { ...cloud.looks, uktun: own } }), cloud)
    expect(m.looks?.uktun).toEqual(own)
    // boş görünüm imza vermez: portre ve kombin anahtarı çıplak yolcununkiyle aynı
    expect(kitOf(m, 'uktun')).toMatchObject({ head: 'yok', face: 'yok', back: 'yok' })
    expect(m.looks?.memo).toEqual({ hc: 'siyah' })
  })
  it('kısmi görünüm giyilince de çıkarılan eksen geri gelmez', () => {
    const cloud = save({ looks: { uktun: { hs: 'at', hc: 'pembe' } } })
    const m = mergeSaves(save({ looks: { uktun: wornLook('uktun', { hs: 'topuz' }) } }), cloud)
    expect(m.looks?.uktun).toMatchObject({ hs: 'topuz', hc: 'ozgun' })
  })
})
