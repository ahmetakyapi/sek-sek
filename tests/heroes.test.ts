import { describe, expect, it } from 'vitest'
import { HEROES, closetPrice, forHero, kitFor, ownedKey, walletOf } from '../game/accessories'
import { CHARACTERS, CHARACTER_IDS, europeDone, heroOpen, isCharacterId, playableHero, unlockNeed } from '../game/characters'
import { CHARACTERS_EN } from '../game/content.en'
import { LOOKS, newPose } from '../game/heroDraw'
import { EUROPE } from '../game/levels'
import { OWN_HAIR, optionsFor } from '../game/looks'
import { OUTFIT_SETS, setsFor } from '../game/sets'
import { idlePose, signatureOf } from '../game/stance'
import { fill } from '../game/stories/types'
import { cleanIncoming, cloudPart, defaultSave, kitOf, mergeSaves, normalizeSave, type Save } from '../lib/storage'

const save = (p: Partial<Save>): Save => ({ ...defaultSave(), ...p })
const done = { timeMs: 90000, deaths: 0, items: [false, false, false] as [boolean, boolean, boolean] }

describe('Avrupa Defteri yolcuları (Lina, Teo)', () => {
  it('dört yolcu her kayıtta: ad, rol, biyografi TR + EN, çizim, kendi saçı', () => {
    expect(CHARACTER_IDS).toEqual(['uktun', 'memo', 'lina', 'teo'])
    expect(HEROES).toEqual(CHARACTER_IDS)
    for (const id of CHARACTER_IDS) {
      expect(CHARACTERS[id].name.length).toBeGreaterThan(1)
      expect(CHARACTERS[id].bio.length).toBeGreaterThan(40)
      expect(CHARACTERS_EN[id].bio.length).toBeGreaterThan(40)
      expect(LOOKS[id]).toBeDefined()
      expect(OWN_HAIR[id]).toBeDefined()
    }
  })

  it('Lina Atina bitince, Teo Avrupa’da üç şehir bitince açılır; Türkiye şehirleri sayılmaz', () => {
    expect(EUROPE[0].id).toBe('atina')
    expect(heroOpen('uktun', {}) && heroOpen('memo', undefined)).toBe(true)
    expect(heroOpen('lina', {})).toBe(false)
    expect(heroOpen('lina', { atina: done })).toBe(true)
    const three = Object.fromEntries(EUROPE.slice(0, 3).map((l) => [l.id, done]))
    expect(heroOpen('teo', { atina: done, istanbul: done, edirne: done, bursa: done })).toBe(false)
    expect(europeDone({ ...three, istanbul: done })).toBe(3)
    expect(heroOpen('teo', three)).toBe(true)
    expect(unlockNeed('lina', {}, false)?.text).toBe('Atina’yı Bitir')
    expect(unlockNeed('lina', {}, true)?.text).toBe('Finish Athens')
    expect(unlockNeed('teo', { atina: done }, false)).toEqual({ text: 'Avrupa’da 3 Şehir Bitir', progress: '1/3' })
    expect(unlockNeed('teo', three, false)).toBeNull()
  })

  it('kilitli yolcu seçili kalsa da oyuna Uktun girer; bilinmeyen kimlik düşer', () => {
    expect(playableHero('lina', {})).toBe('uktun')
    expect(playableHero('lina', { atina: done })).toBe('lina')
    expect(playableHero('ayla', {})).toBe('uktun')
    expect(isCharacterId('teo') && !isCharacterId('kerem')).toBe(true)
  })

  it('dolap havuzu: Lina Uktun’un, Teo Memo’nun parçalarını görür; sahiplik ve cüzdan yolcu başına', () => {
    expect(forHero('lina')).toEqual(forHero('uktun'))
    expect(forHero('teo')).toEqual(forHero('memo'))
    expect(closetPrice('lina')).toBe(closetPrice('uktun'))
    expect(optionsFor('lina', 'hs').some((o) => o.id === 'orgu')).toBe(true)
    expect(optionsFor('teo', 'hs').some((o) => o.id === 'orgu')).toBe(false)
    // Uktun'a alınan fiyonk Lina'nın cüzdanından düşmez
    const owned = { [ownedKey('uktun', 'fiyonk')]: true }
    expect(walletOf(100, owned, 'lina')).toBe(100)
    expect(walletOf(100, owned, 'uktun')).toBe(94)
    expect(kitFor('lina', { head: 'fiyonk' }).head).toBe('fiyonk')
    expect(kitFor('teo', { head: 'fiyonk' }).head).toBe('yok')
  })

  it('her Avrupa yolcusunun kendi seti var; havuzun setleri de görünür', () => {
    expect(OUTFIT_SETS.some((s) => s.for === 'lina')).toBe(true)
    expect(OUTFIT_SETS.some((s) => s.for === 'teo')).toBe(true)
    expect(setsFor('lina').some((s) => s.id === 'opera')).toBe(true)
    expect(setsFor('lina').some((s) => s.id === 'masal')).toBe(true)
    expect(setsFor('uktun').some((s) => s.id === 'opera')).toBe(false)
    expect(setsFor('teo').some((s) => s.id === 'tramvay')).toBe(true)
  })

  it('imza bekleme hareketi: Lina keman, Teo fotoğraf; başkasında yok, duruşun hareketleriyle sırayla', () => {
    expect(signatureOf('lina')).toBe('keman')
    expect(signatureOf('teo')).toBe('foto')
    expect(signatureOf('uktun')).toBeUndefined()
    const p = newPose()
    // ilk dilim imza hareketi (3 sn sonra), ortasında zarf dolu
    expect(idlePose(p, undefined, 5.2, 1, 'keman').play).toBeGreaterThan(0.9)
    expect(idlePose(p, undefined, 4.5, 1, 'foto').play).toBeGreaterThan(0.9)
    // hareketsiz kalmadan yok; imzasız yolcuda hiç yok
    expect(idlePose(p, undefined, 1, 1, 'keman').play).toBe(0)
    expect(idlePose(p, undefined, 5.2, 1).play).toBe(0)
    // ikinci dilim duruşun kendi hareketi
    expect(idlePose(p, undefined, 3 + 6.6 + 1, 1, 'keman').play).toBe(0)
  })

  it('Hikâye sözü: Avrupa yolcusu havuzundaki kardeşinin sözünü ve kendi rolünü alır', () => {
    const b = ['{rol} · «U||M»', '{rol} · «U||M»'] as const
    expect(fill(b, 'tr', 'lina')).toBe('Kemancı · U')
    expect(fill(b, 'tr', 'teo')).toBe('Kurye · M')
  })
})

describe('kayıt: yeni yolcular eski kaydı bozmaz', () => {
  it('eski kayıt (iki yolcu) aynen okunur; kombin ve atkı yeni yolcuya boş başlar', () => {
    const s = normalizeSave({ ...defaultSave(), character: 'memo', kits: { memo: { head: 'kaptan' } }, scarfs: { memo: 'gece' } })
    expect(s.character).toBe('memo')
    expect(kitOf(s, 'memo').head).toBe('kaptan')
    expect(kitOf(s, 'teo').head).toBe('yok')
  })

  it('bulut: bilinmeyen yolcu kimliği düşer, eski "ayla" göçe kalır; açılış kutlaması birleşir', () => {
    expect(cleanIncoming({ character: 'kotu' }).character).toBeNull()
    expect(cleanIncoming({ character: 'lina' }).character).toBe('lina')
    expect(cleanIncoming({ character: 'ayla' }).character).toBe('ayla')
    expect(cleanIncoming({ heroSeen: { lina: true, kotu: true, teo: 'x' } }).heroSeen).toEqual({ lina: true })
    const m = mergeSaves(save({ heroSeen: { lina: true } }), save({ heroSeen: { teo: true } }))
    expect(m.heroSeen).toEqual({ lina: true, teo: true })
    expect(cloudPart(save({ heroSeen: { lina: true } })).heroSeen).toEqual({ lina: true })
  })
})
