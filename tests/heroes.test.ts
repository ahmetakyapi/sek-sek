import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { HEROES, closetPrice, forHero, kitFor, ownedKey, walletOf } from '../game/accessories'
import { CHARACTERS, CHARACTER_IDS, europeDone, heroOpen, isCharacterId, playableHero, unlockNeed } from '../game/characters'
import { NPC_LOOKS } from '../lib/customLevel'
import { CHARACTERS_EN } from '../game/content.en'
import { LOOKS, PLATE, brushAt, forkAt, newPose, withOwnHead } from '../game/heroDraw'
import { bossArt, keepsakeArt } from '../game/paintings'
import { ALL_LEVELS, AMERICA, ASIA, EUROPE, LEVELS } from '../game/levels'
import { OWN_HAIR, optionsFor } from '../game/looks'
import { OUTFIT_SETS, setsFor } from '../game/sets'
import { SIG_DUR, idlePose, signatureOf } from '../game/stance'
import { fill } from '../game/stories/types'
import { cleanIncoming, cloudPart, defaultSave, kitOf, mergeSaves, normalizeSave, type Save } from '../lib/storage'

const save = (p: Partial<Save>): Save => ({ ...defaultSave(), ...p })
const done = { timeMs: 90000, deaths: 0, items: [false, false, false] as [boolean, boolean, boolean] }

it('galeride her kılığın portresi ve tam boyu, her yolcunun İstanbul kapağı var', () => {
  for (const id of [...CHARACTER_IDS, ...NPC_LOOKS]) {
    expect(LOOKS[id], id).toBeDefined()
    for (const folder of ['figur', 'yolcu']) {
      const file = `public/resimler/${folder}/${id}.webp`
      expect(existsSync(file), file).toBe(true)
    }
  }
  for (const id of CHARACTER_IDS) expect(existsSync(`public/resimler/${id}.webp`), id).toBe(true)
})

it('her şehrin boss portresi ve hatırası var', () => {
  for (const l of ALL_LEVELS) {
    for (const asset of [bossArt(l.city), keepsakeArt(l.city)]) {
      const file = `public/resimler/${asset}.webp`
      expect(existsSync(file), file).toBe(true)
    }
  }
})

describe('Avrupa Defteri yolcuları (Lina, Teo)', () => {
  it('yedi yolcu her kayıtta: ad, rol, biyografi TR + EN, çizim, kendi saçı', () => {
    expect(CHARACTER_IDS).toEqual(['uktun', 'memo', 'lina', 'teo', 'defne', 'ayaz', 'lale'])
    expect(HEROES).toEqual(CHARACTER_IDS)
    for (const id of CHARACTER_IDS) {
      expect(CHARACTERS[id].name.length).toBeGreaterThan(1)
      expect(CHARACTERS[id].bio.length).toBeGreaterThan(40)
      expect(CHARACTERS_EN[id].bio.length).toBeGreaterThan(40)
      expect(LOOKS[id]).toBeDefined()
      expect(OWN_HAIR[id]).toBeDefined()
      expect(CHARACTERS_EN[id].role.length).toBeGreaterThan(3)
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
    expect(unlockNeed('teo', { atina: done }, false)).toEqual({ text: 'Avrupa’da 3 Şehir Bitir', short: 'Avrupa’da 3 Şehir', progress: '1/3' })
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

  it('imza bekleme hareketleri duruşun hareketleriyle sırayla oynar', () => {
    expect(signatureOf('lina')).toBe('keman')
    expect(signatureOf('teo')).toBe('foto')
    expect(signatureOf('uktun')).toBe('harita')
    expect(signatureOf('memo')).toBe('telefon')
    expect(signatureOf('genc')).toBeUndefined()
    const p = newPose()
    // ilk dilim imza hareketi (3 sn sonra), ortasında zarf dolu
    expect(idlePose(p, undefined, 5.2, 1, 'keman').play).toBeGreaterThan(0.9)
    expect(idlePose(p, undefined, 4.5, 1, 'foto').play).toBeGreaterThan(0.9)
    expect(idlePose(p, undefined, 4.5, 1, 'harita').play).toBeGreaterThan(0.9)
    expect(idlePose(p, undefined, 4.5, 1, 'telefon').play).toBeGreaterThan(0.9)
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

describe('misafir yolcular (Defne, Ayaz, Lale)', () => {
  const all = (list: readonly { id: string }[], n: number) => Object.fromEntries(list.slice(0, n).map((l) => [l.id, done]))

  it('Defne Amerika’da, Ayaz Asya’da üç şehir, Lale Türkiye’de on beş şehir bitince açılır; başka bölge sayılmaz', () => {
    const eu = all(EUROPE, 8)
    for (const id of ['defne', 'ayaz', 'lale'] as const) expect(heroOpen(id, eu)).toBe(false)
    expect(heroOpen('defne', all(AMERICA, 2))).toBe(false)
    expect(heroOpen('defne', all(AMERICA, 3))).toBe(true)
    expect(heroOpen('ayaz', all(ASIA, 3))).toBe(true)
    expect(heroOpen('ayaz', all(AMERICA, 3))).toBe(false)
    expect(LEVELS.length).toBeGreaterThanOrEqual(15)
    expect(heroOpen('lale', all(LEVELS, 14))).toBe(false)
    expect(heroOpen('lale', all(LEVELS, 15))).toBe(true)
    expect(unlockNeed('defne', all(AMERICA, 1), false)).toMatchObject({ text: 'Amerika’da 3 Şehir Bitir', progress: '1/3' })
    expect(unlockNeed('ayaz', {}, true)?.text).toBe('Finish 3 Asian Cities')
    expect(unlockNeed('lale', all(LEVELS, 4), false)).toEqual({ text: 'Türkiye’de 15 Şehir Bitir', short: 'Türkiye’de 15 Şehir', progress: '4/15' })
    expect(playableHero('ayaz', {})).toBe('uktun')
  })

  it('dolap havuzu ve kendi setleri: Defne ve Lale Uktun’un, Ayaz Memo’nun parçalarını görür', () => {
    expect(forHero('defne')).toEqual(forHero('uktun'))
    expect(forHero('lale')).toEqual(forHero('uktun'))
    expect(forHero('ayaz')).toEqual(forHero('memo'))
    for (const id of ['defne', 'ayaz', 'lale'] as const) {
      const own = OUTFIT_SETS.filter((s) => s.for === id)
      expect(own.length).toBe(1)
      // sırt yuvası boş kalır: kendi eşyası (tava, kemençe, boya çantası) görünsün
      expect(own[0].back).toBeUndefined()
      expect(setsFor(id).some((s) => s.id === own[0].id)).toBe(true)
      expect(setsFor('memo').some((s) => s.id === own[0].id)).toBe(false)
    }
  })

  it('kendi başlığı: başı boşken Defne bandana, Lale lale tokası takar; takılan başlık öne geçer', () => {
    const bare = kitFor('defne', {})
    expect(withOwnHead('defne', bare).head).toBe('bandana')
    expect(withOwnHead('lale', kitFor('lale', {})).head).toBe('lale')
    expect(withOwnHead('ayaz', kitFor('ayaz', {})).head).toBe('yok')
    expect(withOwnHead('defne', kitFor('defne', { head: 'tac' })).head).toBe('tac')
    // aynı kombin aynı nesne: çizim her karede yeni nesne üretmez
    expect(withOwnHead('defne', bare)).toBe(withOwnHead('defne', bare))
  })

  it('imzalar: Defne künefe yer, Ayaz horon oynar, Lale lale çizer; zarf dolar, süre sınırlı', () => {
    expect(signatureOf('defne')).toBe('kunefe')
    expect(signatureOf('ayaz')).toBe('horon')
    expect(signatureOf('lale')).toBe('resim')
    for (const sig of ['kunefe', 'horon', 'resim'] as const) {
      expect(SIG_DUR[sig]).toBeGreaterThan(3)
      expect(SIG_DUR[sig]).toBeLessThan(6)
      expect(idlePose(newPose(), undefined, 3 + SIG_DUR[sig] / 2, 1, sig).play).toBeGreaterThan(0.9)
    }
  })

  it('çatal tabaktan ağza gider gelir, fırça duvarda kalır: anahtar kareler sürekli', () => {
    const [gx0, gy0] = forkAt(0)
    expect(Math.hypot(gx0 - PLATE[0], gy0 - PLATE[1])).toBeLessThan(8)
    expect(forkAt(1.9)[3]).toBeGreaterThan(0.9)
    expect(forkAt(0.2)[3]).toBe(0)
    for (const f of [forkAt, brushAt]) {
      let prev = [...f(0)]
      for (let t = 0.05; t < 4.8; t += 0.05) {
        const cur = [...f(t)]
        // en hızlı savuruş (fırça duvara kalkarken) bile 1/20 saniyede birkaç birim
        expect(Math.hypot(cur[0] - prev[0], cur[1] - prev[1])).toBeLessThan(7)
        prev = cur
      }
    }
  })

  it('Hikâye sözü: misafir yolcu havuzundaki kardeşinin sözünü ve kendi rolünü alır', () => {
    const b = ['{rol} · «U||M»', '{rol} · «U||M»'] as const
    expect(fill(b, 'tr', 'defne')).toBe('Aşçı Çırağı · U')
    expect(fill(b, 'tr', 'ayaz')).toBe('Kemençeci · M')
    expect(fill(b, 'en', 'lale')).toBe('Street Painter · U')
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
