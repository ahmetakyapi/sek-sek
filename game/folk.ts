/**
 * Şehir insanlarının görünüşü. `levels.ts` ve `finales/` içindeki kişinin `look` alanı kısa bir koddur; kod kişiyi baştan sona
 * anlatır, böylece ad, iş ve ülke çizimle uyuşur (24 Aralık 2026: 166 şehrin bütün insanları sekiz ortak Anadolu kılığıyla
 * çiziliyordu; Dublin'in kadın fırıncısı pala bıyıklı, Kanazawa'nın tapınak bekçisi kalpaklı ve sazlıydı).
 *
 *   cins yaş ten iş saç renk [ek…]      'ko1arTg' = kadın, orta yaş, açık ten, aşçı, kızıl saç, çam yeşili, gözlüklü
 *
 * Oyuncu haritaları (düzenleyici) eski sekiz kalıbı kullanmayı sürdürür (`heroDraw.ts` LOOKS). Bütün kişilerin föyü:
 * `node scripts/art/insanlar.cjs [şehir…]`; kuralı `.claude/rules/cizim.md` "Şehir insanları".
 */
import type { AccessoryId, Kit } from './accessories'
import type { Skin } from './heroDraw'
import { SKIN_TONES, light, shade, type Back, type Front } from './looks'

/** ten: 1 en açık … 6 en koyu (Mağaza'nın ten tonları) */
const TEN = ['porselen', 'acik', 'bugday', 'bal', 'esmer', 'abanoz'] as const

/** saç rengi; g ve w yaşlıda kır ve ak */
export const FOLK_HAIR: Record<string, string> = {
  s: '#2a2226', c: '#4a2c22', k: '#6a3a24', u: '#96683e', b: '#b98a48', a: '#d9b662', r: '#b5532a', g: '#a19ca2', w: '#e6e1d8',
}

/** üst giysi rengi: gündelik, göz yormayan tonlar */
export const FOLK_COAT: Record<string, string> = {
  A: '#3a5078', B: '#2f7078', C: '#6f8a5a', D: '#86803f', E: '#d39a35', F: '#b9573a', G: '#8e3a48', H: '#c07a80', I: '#6a5490', J: '#a58cc4',
  K: '#5a92c4', L: '#3f9f94', M: '#e6dcc6', N: '#bfa37c', O: '#7a5440', P: '#565a6e', Q: '#dd7a3a', R: '#dc6858', S: '#f2eee4', T: '#3f6a4c',
}

interface Job {
  /** kılığın kendi şapkası ve rengi (boşsa giysinin koyusu) */
  hat?: Skin['hat']
  hatC?: string
  /** Mağaza'nın baş eşyası */
  head?: AccessoryId
  prop?: Skin['prop']
  leather?: boolean
  /** çantası: boya, çizim tüpü, keman kutusu, omuz çantası */
  role?: Skin['role']
  /** bileğe inen giysi */
  robe?: boolean
}
/**
 * İş kılığı. Beyaz aşçı külahı yalnız mutfakta çalışana; ulusal kostüm kimseye yakıştırılmaz, yalnız işinde ya da gündelik
 * hayatta gerçekten giyen kişiye verilir (Emirlikler'de kandura, La Paz'da cholita melonu).
 */
export const FOLK_JOBS: Record<string, Job> = {
  a: { hat: 'toque', hatC: '#f6f2ea', prop: 'apron' },
  b: {},
  c: { head: 'kaptan' },
  d: { head: 'bandana', prop: 'apron' },
  e: { prop: 'apron' },
  f: { head: 'kask' },
  g: { hat: 'kasket', prop: 'apron', leather: true },
  h: { head: 'hasir' },
  i: { hat: 'yazma', prop: 'apron', robe: true },
  j: { head: 'gondolcu' },
  k: { hat: 'kasket' },
  l: { hat: 'kalpak', hatC: '#2e2824', prop: 'saz', robe: true },
  m: { hat: 'kasket', prop: 'saz' },
  n: { hat: 'kalpak', hatC: '#6a5238', prop: 'staff', robe: true },
  o: { prop: 'apron', leather: true },
  p: { head: 'kova', prop: 'staff' },
  q: { head: 'melon' },
  r: { hat: 'beret' },
  s: { head: 'kep' },
  t: { head: 'takke' },
  u: { robe: true },
  v: { head: 'kova' },
  w: { head: 'bere' },
  x: { hat: 'kasket', prop: 'staff' },
  y: { hat: 'yazma', robe: true },
  z: { head: 'sarik', robe: true },
  B: { head: 'kep', role: 'courier' },
  C: { role: 'satchel' },
  H: { head: 'hasir', role: 'satchel' },
  K: { hat: 'kasket', role: 'kemence' },
  P: { hat: 'beret', role: 'paint' },
  S: { head: 'kece', robe: true },
  T: { role: 'tube' },
  V: { role: 'violin' },
}

/** ek: gözlük (g yuvarlak, y yarım çerçeve), bıyık (m), kısa sakal (t), uzun sakal (w), uzun giysi (u), tıraşlı baş (b) */
const EXTRAS = 'gymtwub'
const CODE = /^([ke])([goy])([1-6])([a-zA-Z])([a-z])([A-T])([a-z]*)$/

export const isFolkCode = (look: string) => {
  const m = CODE.exec(look)
  return !!m && !!FOLK_JOBS[m[4]] && !!FOLK_HAIR[m[5]] && [...m[7]].every((x) => EXTRAS.includes(x))
}

/** koddan türeyen sabit sayı: saç biçimi, burun ve pantolon kişiden kişiye değişir, aynı kişide hep aynıdır */
const seedOf = (code: string) => {
  let h = 2166136261
  for (let i = 0; i < code.length; i++) h = Math.imul(h ^ code.charCodeAt(i), 16777619)
  return h >>> 0
}
const pick = <A>(list: readonly A[], seed: number, turn: number): A => list[Math.floor(seed / 7 ** turn) % list.length]

type Hair = readonly [Front, Back]
const HAIR: Record<string, readonly Hair[]> = {
  kg: [['side', 'tail'], ['fringe', 'bob'], ['side', 'wavy'], ['fringe', 'long'], ['side', 'braid'], ['wave', 'hightail'], ['side', 'bun']],
  ko: [['side', 'bun'], ['side', 'bob'], ['wave', 'wavy'], ['side', 'tail'], ['fringe', 'bob']],
  ky: [['side', 'bun'], ['curly', 'none'], ['wave', 'bob'], ['side', 'bob']],
  eg: [['quiff', 'none'], ['messy', 'none'], ['side', 'none'], ['curly', 'none'], ['wave', 'none'], ['short', 'none']],
  eo: [['short', 'none'], ['side', 'none'], ['wave', 'none'], ['quiff', 'none']],
  ey: [['short', 'none'], ['side', 'none'], ['buzz', 'none']],
  // çok koyu tende saç kıvırcıktır
  k6: [['curly', 'afro'], ['curly', 'bun'], ['curly', 'tail']],
  e6: [['buzz', 'none'], ['curly', 'none'], ['short', 'none']],
}
const NOSE = ['duz', 'kalkik', 'yuvarlak', 'kemerli'] as const
const PANTS = ['#3e4963', '#4a4452', '#454566', '#5c4a3e', '#3a4a48', '#6a5a4a'] as const

const made = new Map<string, Skin>()

/** Kodun kılığı; geçersiz kodda sade giyimli bir komşu (oyun kişisiz kalmaz, testi `tests/folk.test.ts` düşürür) */
export function folkSkin(code: string): Skin {
  const had = made.get(code)
  if (had) return had
  const [, sex, age, ten, jobId, hairId, coatId, extra] = CODE.exec(isFolkCode(code) ? code : 'eo2bkA')!
  const seed = seedOf(code)
  const fem = sex === 'k'
  const old = age === 'y'
  const job = FOLK_JOBS[jobId]
  const tone = SKIN_TONES[TEN[+ten - 1]]
  const hair = FOLK_HAIR[hairId]
  const coat = FOLK_COAT[coatId]
  const robe = !!job.robe || extra.includes('u')
  const [front, back] = extra.includes('b') ? (['buzz', 'none'] as const) : pick(HAIR[+ten >= 6 ? `${sex}6` : sex + age], seed, 0)
  const pants = robe ? shade(coat, 0.8) : pick(PANTS, seed, 1)
  const brow = old ? light(shade(hair, 0.8), 0.1) : shade(hair, 0.55)
  const hatC = job.hatC ?? shade(coat, 0.72)
  const face: AccessoryId = extra.includes('g') ? 'gozluk' : extra.includes('y') ? 'yarimcerceve' : 'yok'
  const kit: Kit | undefined = job.head || face !== 'yok' ? { head: job.head ?? 'yok', face, back: 'yok' } : undefined
  const skin: Skin = {
    skin: tone.skin, skinS: tone.skinS, blush: tone.blush,
    hair, hairS: shade(hair, 0.66), hairL: light(hair, 0.3),
    // açık saçta açık göz de olur; koyu saçta kahverengi
    iris: 'uabr'.includes(hairId) ? pick(['#4f6e8e', '#4f6b46', '#6a4a2a'], seed, 2) : '#4a2e1c',
    coat, coatS: shade(coat, 0.68), coatL: light(coat, 0.3), shirt: '#f6f0e4',
    scarf: coat, scarfS: shade(coat, 0.68), bare: true,
    pants, pantsS: shade(pants, 0.7),
    boot: pick(['#5a3a2a', '#3a2a26', '#6a4a34'], seed, 3), bootS: '#2a1c18', brow,
    fem, front, back, curly: front === 'curly', fringe: front === 'fringe',
    nose: fem ? pick(NOSE.slice(0, 3), seed, 4) : pick(NOSE, seed, 4),
    jaw: fem ? (old ? 0.35 : 0) : pick([-0.5, 0, 0.5, 0.9], seed, 5),
    browK: [fem ? 1 : 1.25, pick([-0.4, 0, 0.4], seed, 6)],
    aged: old || undefined,
    kit,
  }
  if (job.hat) Object.assign(skin, { hat: job.hat, hatC, hatS: shade(hatC, job.hat === 'toque' ? 0.86 : 0.68) })
  if (job.prop) skin.prop = job.prop
  if (job.leather) skin.leatherApron = true
  if (job.role) skin.role = job.role
  if (robe) skin.robe = true
  // ince ak bıyık koyu tende sırıtan diş gibi okunuyordu: yaşlıda hep dolgun
  if (extra.includes('m')) Object.assign(skin, { mustache: old ? hair : shade(hair, 0.85), tache: old ? pick(['pala', 'burma'] as const, seed, 2) : pick(['ince', 'pala', 'burma'] as const, seed, 2) })
  if (extra.includes('t')) Object.assign(skin, { trim: shade(hair, 0.86), trimS: shade(hair, 0.6) })
  if (extra.includes('w')) Object.assign(skin, { beard: light(hair, 0.2), beardS: shade(hair, 0.82) })
  made.set(code, skin)
  return skin
}

/** portrenin fonu: giysiyle karışmayan sakin tek ton */
const BACK: ReadonlyArray<readonly [string, string]> = [['#cfe6d6', '#8fbfa8'], ['#f8dcaa', '#e6a672'], ['#e4dcf6', '#a89ad6'], ['#d2e6ee', '#92bcd2'], ['#f3cdba', '#c89a94'], ['#f4dc9e', '#d8a45c']]
const WARM = 'EFGHQRON'
export const folkBackdrop = (code: string): readonly [string, string] => {
  const cool = [BACK[0], BACK[2], BACK[3]]
  const warm = [BACK[1], BACK[4], BACK[5]]
  return pick(WARM.includes(CODE.exec(code)?.[6] ?? 'A') ? cool : warm, seedOf(code), 1)
}
