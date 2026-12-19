/**
 * Mağaza setleri ve kayıtlı kombinler (5 Aralık 2026). Saf veri ve mantık: çizim ve kayıt yok.
 *
 * Set: birlikte giyilmek üzere seçilmiş parçalar (baş, yüz, sırt aksesuarı ve görünüm seçenekleri: saç, renk, desen…).
 * Fiyatı yalnız eksik parçaların toplamıdır (indirim yok: `closetPrice` dengesi bozulmasın); "Eksikleri Al" hepsini tek
 * seferde alır (`planSetBuy`), alınan her parça olağan sahiplik anahtarıyla işaretlenir (`ownedKey`, `lookKey`), bu yüzden
 * cüzdan (`walletOf`) ve bulut birleşmesi hiçbir yeni alan istemez. `for` verilen set yalnız o yolcunun dükkânında görünür.
 *
 * Kayıtlı kombin: yolcu başına üç yuvada takılı kombinin (aksesuarlar + görünüm) kopyası (`save.outfits[yolcu]`),
 * Dolabım'dan tek dokunuşla giyilir. Bulutla yuva yuva birleşir (bu cihazınki önce), `cleanOutfits` bozuk girdiyi düşürür.
 */
import { ACCESSORIES, HEROES, forHero, hasAccessory, kitFor, ownedKey, poolOf, type AccessoryId, type Hero, type Kit, type Slot } from './accessories'
import { AXES, axisDef, hasLook, lookKey, normalizeLook, optionsFor, type Axis, type LookPrefs } from './looks'

export interface OutfitSet {
  id: string
  name: string
  nameEn: string
  /** yalnız bu yolcunun dükkânında (Uktun ya da Memo'ya özgü set, havuzunu paylaşan öbür yolcularda da görünür); yoksa hepsinde */
  for?: Hero
  head?: AccessoryId
  face?: AccessoryId
  back?: AccessoryId
  look?: LookPrefs
  /** koleksiyon işareti: 'yilbasi' setler Mağaza'da "Yılbaşı" koleksiyonunda da görünür */
  season?: 'yilbasi'
}

/** setler: dükkânda bu sırayla görünür (yolcuya özgüler kendi dükkânında) */
export const OUTFIT_SETS: readonly OutfitSet[] = [
  { id: 'salda', name: 'Salda Yüzücüsü', nameEn: 'Salda Swimmer', head: 'yuzucu', face: 'dalis', back: 'can', look: { oc: 'turkuaz', op: 'dalga' } },
  { id: 'kervanci', name: 'Kervancı', nameEn: 'Caravaneer', for: 'memo', head: 'sarik', face: 'pece', back: 'fener', look: { oc: 'deve' } },
  { id: 'kervansaray', name: 'Kervansaray Gezgini', nameEn: 'Caravanserai Wanderer', for: 'uktun', head: 'hasir', face: 'gunes', back: 'semsiye', look: { oc: 'deve', hs: 'uzunduz' } },
  { id: 'hakkari', name: 'Hakkari Kilimi', nameEn: 'Hakkari Kilim', for: 'uktun', head: 'pullu', face: 'cicekboya', back: 'sal', look: { oc: 'nar', op: 'kilim' } },
  { id: 'cilo', name: 'Cilo Dağcısı', nameEn: 'Cilo Mountaineer', for: 'memo', head: 'kece', face: 'kayak', back: 'kamp', look: { oc: 'cam', op: 'kilim' } },
  { id: 'disko', name: 'Disko Gecesi', nameEn: 'Disco Night', face: 'gunes', look: { hs: 'afro', hc: 'ates', oc: 'safran', op: 'gokkusagi' } },
  { id: 'yaz', name: 'Yaz Tatili', nameEn: 'Summer Break', head: 'kova', face: 'gunes', back: 'ucurtma', look: { hs: 'kivirciat', op: 'baklava' } },
  { id: 'masal', name: 'Masal Perisi', nameEn: 'Storybook Fairy', for: 'uktun', head: 'tac', face: 'yildizgoz', back: 'kanat', look: { hs: 'orgutac', hc: 'pembe', oc: 'lila' } },
  { id: 'korsan', name: 'Korsan Kaptan', nameEn: 'Pirate Captain', for: 'memo', head: 'kaptan', face: 'bant', back: 'kalkan', look: { oc: 'lacivert', hs: 'daginikuzun' } },
  { id: 'muzisyen', name: 'Sokak Müzisyeni', nameEn: 'Street Musician', head: 'kulaklik', face: 'gunes', back: 'gitar', look: { op: 'cizgili', hc: 'erik' } },
  { id: 'gezgin', name: 'Anadolu Gezgini', nameEn: 'Anatolian Traveller', head: 'fes', face: 'gozluk', back: 'heybe', look: { op: 'cini', oc: 'gece' } },
  { id: 'ninja', name: 'Gece Koşucusu', nameEn: 'Night Runner', look: { hs: 'kazitopuz', oc: 'antrasit', rs: 'ninja', ex: 'kararli' } },
  // Avrupa Defteri yolcuları (11 Aralık 2026)
  { id: 'opera', name: 'Opera Gecesi', nameEn: 'Night at the Opera', for: 'lina', head: 'tac', face: 'kedi', back: 'pelerin', look: { oc: 'lacivert', hs: 'orgutac', ex: 'sevecen' } },
  { id: 'tramvay', name: 'Tramvay 28', nameEn: 'Tram 28', for: 'teo', head: 'kasket', face: 'gunes', back: 'sirtcanta', look: { oc: 'safran', op: 'cizgili' } },
  // misafir yolcular (12 Aralık 2026): sırt yuvası boş, kendi eşyaları (bakır tava, kemençe, boya çantası) görünsün
  { id: 'uzuncarsi', name: 'Uzun Çarşı', nameEn: 'Long Bazaar', for: 'defne', head: 'defne', face: 'cil', look: { oc: 'nar', op: 'kilim' } },
  { id: 'yayla', name: 'Yayla Şenliği', nameEn: 'Highland Festival', for: 'ayaz', head: 'kece', face: 'biyik', look: { oc: 'lacivert', op: 'dalga' } },
  { id: 'atolye', name: 'Balat Atölyesi', nameEn: 'Balat Studio', for: 'lale', head: 'ressam', face: 'cicekboya', look: { oc: 'lila', op: 'gokkusagi' } },  // 19 Aralık 2026: yılbaşı koleksiyonu (season) ve defter gezgini
  { id: 'yilbasi', name: 'Yılbaşı Gecesi', nameEn: 'New Year\'s Eve', season: 'yilbasi', head: 'yilkulah', face: 'yilgoz', back: 'hediye', look: { oc: 'kirmizi', bc: 'lacivert' } },
  { id: 'kisorman', name: 'Kış Ormanı', nameEn: 'Winter Forest', season: 'yilbasi', head: 'boynuz', face: 'geyikburun', back: 'camsirt', look: { oc: 'cam', bc: 'antrasit' } },
  { id: 'kizakkeyfi', name: 'Kızak Keyfi', nameEn: 'Sledding Day', season: 'yilbasi', head: 'karbere', face: 'kayak', back: 'kizak', look: { oc: 'gokmavi', bc: 'kot' } },
  { id: 'narcam', name: 'Nar ve Çam', nameEn: 'Pomegranate and Pine', for: 'uktun', season: 'yilbasi', head: 'camtaci', face: 'karyanak', back: 'narcanta', look: { oc: 'nar', bc: 'antrasit' } },
  { id: 'kakao', name: 'Sıcak Kakao Keyfi', nameEn: 'Hot Cocoa Break', for: 'memo', season: 'yilbasi', head: 'piyango', face: 'kalin', back: 'termos', look: { oc: 'bordo', bc: 'antrasit' } },
  { id: 'seyyah', name: 'Defter Gezgini', nameEn: 'Notebook Wanderer', head: 'gondolcu', face: 'yarimcerceve', back: 'bavul', look: { oc: 'krem', bc: 'kot' } },
]

/** yolcunun dükkânındaki setler */
export const setsFor = (hero: Hero) => OUTFIT_SETS.filter((s) => !s.for || s.for === hero || s.for === poolOf(hero))

/** setin bir parçası: aksesuar ya da görünüm seçeneği */
export type SetPart =
  | { kind: 'acc'; id: AccessoryId; slot: Slot; name: string; nameEn: string; price: number; seals?: number }
  | { kind: 'look'; axis: Axis; id: string; name: string; nameEn: string; price: number }

const SLOT_ORDER: readonly Slot[] = ['head', 'face', 'back']

/** setin kendi kombini (yalnız setin parçaları; öbür yuvalar boş), yolcuya göre doğrulanmış */
export const setKit = (hero: Hero, set: OutfitSet): Kit => kitFor(hero, { head: set.head ?? 'yok', face: set.face ?? 'yok', back: set.back ?? 'yok' }, undefined, set.look)

/** bir kombinin parçaları: takılı aksesuarlar (yuva sırasıyla) ve yolcunun kendi değerinden farklı görünüm seçenekleri */
export function kitParts(hero: Hero, kit: Kit): SetPart[] {
  const out: SetPart[] = []
  for (const slot of SLOT_ORDER) {
    const a = forHero(hero).find((x) => x.id === kit[slot] && x.slot === slot)
    if (a) out.push({ kind: 'acc', id: a.id, slot, name: a.name, nameEn: a.nameEn, price: a.price, seals: a.seals })
  }
  for (const axis of AXES) {
    const id = kit.look?.[axis]
    const o = id && id !== axisDef(axis).base ? optionsFor(hero, axis).find((x) => x.id === id) : undefined
    if (o) out.push({ kind: 'look', axis, id: o.id, name: o.name, nameEn: o.nameEn, price: o.price })
  }
  return out
}

/** setin parçaları (aksesuarlar yuva sırasıyla, sonra görünüm eksen sırasıyla); yolcunun dolabında olmayan parça atlanır */
export const setParts = (hero: Hero, set: OutfitSet) => kitParts(hero, setKit(hero, set))

/** parça yolcunun mu (mühürlü aksesuar mühür sayısıyla açılır; ücretsiz görünüm herkesin) */
export function partMine(hero: Hero, p: SetPart, owned: Record<string, boolean> | undefined, seals = 0): boolean {
  if (p.kind === 'acc') return hasAccessory(owned, hero, p.id) || (p.seals !== undefined && seals >= p.seals)
  const o = optionsFor(hero, p.axis).find((x) => x.id === p.id)
  return !!o && hasLook(owned, hero, p.axis, o)
}

/** parçanın sahiplik anahtarı (alınınca `owned`a yazılan) */
export const partKey = (hero: Hero, p: SetPart) => (p.kind === 'acc' ? ownedKey(hero, p.id) : lookKey(hero, p.axis, p.id))

export interface SetStatus {
  parts: SetPart[]
  /** alınmamış ve parayla alınabilen parçalar */
  missing: SetPart[]
  /** alınmamış ama parayla alınmayan (Usta Mührü bekleyen) parçalar */
  sealed: SetPart[]
  /** eksiklerin toplam fiyatı */
  price: number
  /** hepsi yolcunun */
  complete: boolean
}

/** parçaların durumu: eksikler, mühür bekleyenler, eksiklerin fiyatı */
export function bundleStatus(hero: Hero, parts: SetPart[], owned: Record<string, boolean> | undefined, seals = 0): SetStatus {
  const notMine = parts.filter((p) => !partMine(hero, p, owned, seals))
  const sealed = notMine.filter((p) => p.kind === 'acc' && p.seals !== undefined)
  const missing = notMine.filter((p) => !sealed.includes(p))
  return { parts, missing, sealed, price: missing.reduce((a, p) => a + p.price, 0), complete: notMine.length === 0 }
}
export const setStatus = (hero: Hero, set: OutfitSet, owned: Record<string, boolean> | undefined, seals = 0) => bundleStatus(hero, setParts(hero, set), owned, seals)

/**
 * Toplu alım planı: eksiklerin hepsi cüzdana yetiyorsa yeni `owned` ve harcanan parça; yetmiyorsa, alınacak bir şey
 * yoksa ya da mühür bekleyen parça varsa null (yarım alım yok: ya hepsi ya hiçbiri). Set de, Mağaza'da denenen kombin de
 * bununla alınır.
 */
export function planBundleBuy(hero: Hero, parts: SetPart[], owned: Record<string, boolean> | undefined, wallet: number, seals = 0): { owned: Record<string, boolean>; spent: number; bought: SetPart[] } | null {
  const st = bundleStatus(hero, parts, owned, seals)
  if (!st.missing.length || st.sealed.length || st.price > wallet) return null
  const next = { ...(owned ?? {}) }
  for (const p of st.missing) next[partKey(hero, p)] = true
  return { owned: next, spent: st.price, bought: st.missing }
}
export const planSetBuy = (hero: Hero, set: OutfitSet, owned: Record<string, boolean> | undefined, wallet: number, seals = 0) =>
  set.for && set.for !== hero ? null : planBundleBuy(hero, setParts(hero, set), owned, wallet, seals)

/** seti kombinin üstüne giydirir: setin yuvaları değişir, öbürleri kalır; görünüm eksen eksen setinkiyle ezilir */
export function wearSet(hero: Hero, set: OutfitSet, kit: Kit): Kit {
  const next: Kit = { ...kit }
  for (const p of setParts(hero, set)) if (p.kind === 'acc') next[p.slot] = p.id
  const look = set.look ? normalizeLook(hero, { ...kit.look, ...set.look }) : kit.look
  return look ? { ...next, look } : { head: next.head, face: next.face, back: next.back }
}

/** kombin setin bütün parçalarını taşıyor mu (setin üstünde olduğunu göstermek için) */
export function wearingSet(hero: Hero, set: OutfitSet, kit: Kit): boolean {
  return setParts(hero, set).every((p) => (p.kind === 'acc' ? kit[p.slot] === p.id : (kit.look?.[p.axis] ?? axisDef(p.axis).base) === p.id))
}

/* ── kayıtlı kombinler ───────────────────────────────────────────────────── */

/** yolcu başına kayıtlı kombin yuvası */
export const OUTFIT_SLOTS = 3

/** kayıttaki kombin: aksesuar kimlikleri ve görünüm (kitFor ile doğrulanır) */
export interface SavedOutfit {
  head: string
  face: string
  back: string
  look?: LookPrefs
}
export type Outfits = Partial<Record<Hero, (SavedOutfit | null)[]>>

/** kayıttaki kombini doğrulanmış `Kit`e çevirir (bilinmeyen parça boş, bilinmeyen görünüm düşer) */
export const outfitKit = (hero: Hero, o: SavedOutfit): Kit => kitFor(hero, o, undefined, o.look)

/** takılı kombini kayda yazılacak biçime çevirir */
export const toOutfit = (k: Kit): SavedOutfit => (k.look ? { head: k.head, face: k.face, back: k.back, look: k.look } : { head: k.head, face: k.face, back: k.back })

/** kombindeki her şey yolcunun mu (yalnız tamamı sahip olunan kombin giyilir) */
export function outfitOwned(hero: Hero, k: Kit, owned: Record<string, boolean> | undefined, seals = 0): boolean {
  for (const slot of SLOT_ORDER) {
    const a = ACCESSORIES.find((x) => x.id === k[slot])
    if (a && !(hasAccessory(owned, hero, a.id) || (a.seals !== undefined && seals >= a.seals))) return false
  }
  for (const axis of AXES) {
    const id = k.look?.[axis]
    const o = id && optionsFor(hero, axis).find((x) => x.id === id)
    if (o && !hasLook(owned, hero, axis, o)) return false
  }
  return true
}

/** yuvaya kombin yazar (null: yuvayı boşaltır); öbür yolcunun ve öbür yuvaların kaydına dokunmaz */
export function setOutfit(all: Outfits | undefined, hero: Hero, i: number, o: SavedOutfit | null): Outfits {
  const list = Array.from({ length: OUTFIT_SLOTS }, (_, j) => all?.[hero]?.[j] ?? null)
  list[i] = o
  return { ...all, [hero]: list }
}

/** dışarıdan (bulut) gelen kayıtlı kombinler: yalnız bilinen yolcular, en çok üç yuva, doğrulanmış parçalar */
export function cleanOutfits(x: unknown): Outfits | undefined {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return undefined
  const out: Outfits = {}
  for (const h of HEROES) {
    const raw = (x as Record<string, unknown>)[h]
    if (!Array.isArray(raw)) continue
    out[h] = Array.from({ length: OUTFIT_SLOTS }, (_, i) => {
      const v = raw[i]
      if (!v || typeof v !== 'object') return null
      const k = outfitKit(h, v as SavedOutfit)
      return toOutfit(k)
    })
  }
  return Object.keys(out).length ? out : undefined
}

/** bulut birleşmesi: yolcu başına bu cihazın listesi önce gelir (boşaltılan yuva buluttan geri gelmesin), yoksa bulutunki */
export function mergeOutfits(local: Outfits | undefined, cloud: Outfits | undefined): Outfits | undefined {
  if (!local && !cloud) return undefined
  return { ...cloud, ...local }
}
