import { SLOTS, forHero, hasAccessory, type Kit, type Hero, type AccessoryId, type Slot } from '../game/accessories'
import { CHARACTERS } from '../game/characters'
import { COLOR_PRESETS, CUSTOM_COLOR_AXES, CUSTOM_COLOR_PRICE, CUSTOM_KEY, LOOK_AXES, axisDef, hasLook, isCustomColor, lookKey, normalizeLook, optionsFor, type Axis, type ColorPreset, type CustomColorAxis, type LookPrefs } from '../game/looks'
import { setParts, setsFor, type OutfitSet, type SetPart } from '../game/sets'
import type { Deal } from './gorevler'

/** Günün Vitrini tek parça alırken her sekmede geçerli. Aynı ad farklı eksenlerde bulunabilir. */
export function offerIndex(deals: readonly Deal[], id: string, axis?: Axis) {
  return deals.findIndex((d) => d.id === id && (d.kind === 'acc' ? !axis : d.axis === axis))
}

/** Dolaptan deneme kombini kur. Yüzü, saçı ve hareketleri koru. Sepete ürün ya da kayda para yazma. */
export function suggestOutfit(hero: Hero, worn: Kit, preview: Kit, owned: Record<string, boolean>, seals: number, random = Math.random): Kit {
  const pick = <T,>(items: T[]) => items[Math.floor(random() * items.length)]
  const accessories = forHero(hero).filter((a) => hasAccessory(owned, hero, a.id) || (a.seals !== undefined && a.seals <= seals))
  const next = { ...worn }
  for (const slot of SLOTS) {
    const options: AccessoryId[] = ['yok', ...accessories.filter((a) => a.slot === slot.id).map((a) => a.id)]
    next[slot.id] = pick(options)
  }

  const look = { ...worn.look }
  for (const axis of ['oc', 'op'] as const) {
    const available = optionsFor(hero, axis).filter((o) => hasLook(owned, hero, axis, o))
    // Boş bir dolapta bile bir sonraki önerinin rengi hem giyilenden hem de son denemeden farklı olsun.
    const choices = axis === 'oc'
      ? available.filter((o) => o.id !== (worn.look?.oc ?? axisDef(axis).base) && o.id !== (preview.look?.oc ?? axisDef(axis).base))
      : available
    look[axis] = pick(choices.length ? choices : available).id
  }
  next.look = normalizeLook(hero, look)
  return next
}

/* ── Mağaza gezintisi: üst kategoriler ve alt sekmeler ───────────────────────────────── */

export type ShopTab = 'dolap' | 'setler' | 'vitrin' | 'yilbasi' | Slot | 'scarf' | 'hair' | 'skin' | 'colors' | 'expr' | 'stance' | 'dance'
export type ShopCategory = 'featured' | 'kilik' | 'gorunum' | 'dolap'
export const SHOP_CATEGORIES: readonly ShopCategory[] = ['featured', 'kilik', 'gorunum', 'dolap']
const CATEGORY_TABS: Record<ShopCategory, readonly ShopTab[]> = {
  featured: ['setler', 'vitrin'],
  kilik: ['head', 'face', 'back', 'scarf'],
  gorunum: ['hair', 'skin', 'colors', 'expr', 'stance', 'dance'],
  dolap: ['dolap'],
}

/** bir kategorinin alt sekmeleri; Yılbaşı sezonunda "yilbasi" Öne Çıkan'ın en üstündedir */
export const tabsOf = (cat: ShopCategory, festive: boolean): ShopTab[] => (cat === 'featured' && festive ? ['yilbasi', ...CATEGORY_TABS.featured] : [...CATEGORY_TABS[cat]])

export const categoryOf = (tab: ShopTab): ShopCategory => SHOP_CATEGORIES.find((c) => c === 'featured' ? tab === 'yilbasi' || CATEGORY_TABS[c].includes(tab) : CATEGORY_TABS[c].includes(tab)) ?? 'featured'

/** kategoriye girince açılan sekme: son bakılan (kategoride hâlâ varsa), yoksa ilki */
export function landingTab(cat: ShopCategory, festive: boolean, last?: ShopTab): ShopTab {
  const tabs = tabsOf(cat, festive)
  return last && tabs.includes(last) ? last : tabs[0]
}

/* ── Yılbaşı sezonu ──────────────────────────────────────────────────────────────────── */

/** sezon penceresi (ay-gün, uçlar dahil): 20 Aralık - 6 Ocak */
export const YILBASI_START = '12-20'
export const YILBASI_END = '01-06'
/** `yyyy-aa-gg` günü Yılbaşı penceresinde mi (yıl sınırını aşar) */
export function isYilbasi(day: string): boolean {
  const m = /^\d{4}-(\d{2}-\d{2})$/.exec(day)
  if (!m) return false
  return m[1] >= YILBASI_START || m[1] <= YILBASI_END
}
export const isSeasonal = (x: object) => (x as { season?: string }).season === 'yilbasi'
/** `since` gününden bu yana en çok `span` gün geçtiyse "Yeni" */
export function isNewSince(since: string | undefined, day: string, span = 14): boolean {
  if (!since) return false
  const d = (Date.parse(day + 'T00:00:00Z') - Date.parse(since + 'T00:00:00Z')) / 864e5
  return d >= 0 && d <= span
}

/* ── Arama ───────────────────────────────────────────────────────────────────────────── */

/** Türkçe büyük/küçük harf ve aksan duyarsız karşılaştırma biçimi: İSTANBUL = istanbul, Kaşık = kasik */
export function foldTr(s: string): string {
  return s
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
/** her sözcük adın (TR ya da EN) bir yerinde geçiyor mu */
export function matchesQuery(query: string, ...names: string[]): boolean {
  const words = foldTr(query).split(' ').filter(Boolean)
  if (!words.length) return false
  const hay = names.map(foldTr)
  return words.every((w) => hay.some((h) => h.includes(w)))
}

export type Hit =
  | { kind: 'acc'; id: AccessoryId }
  | { kind: 'look'; axis: Axis; id: string }
  | { kind: 'set'; id: string }
  | { kind: 'preset'; id: string }

/** yolcunun görebildiği hazır renk kombinleri */
export const presetsFor = (hero: Hero): ColorPreset[] => COLOR_PRESETS.filter((p) => !p.for || p.for === CHARACTERS[hero].pool)

/** adı (TR/EN) sorguya uyan her şey: aksesuar, görünüm seçeneği, set, hazır renk kombini */
export function searchCloset(hero: Hero, query: string, limit = 60): Hit[] {
  const out: Hit[] = []
  if (!foldTr(query)) return out
  for (const a of forHero(hero)) if (matchesQuery(query, a.name, a.nameEn)) out.push({ kind: 'acc', id: a.id })
  for (const ax of LOOK_AXES) for (const o of optionsFor(hero, ax.id)) if (matchesQuery(query, o.name, o.nameEn)) out.push({ kind: 'look', axis: ax.id, id: o.id })
  for (const s of setsFor(hero)) if (matchesQuery(query, s.name, s.nameEn)) out.push({ kind: 'set', id: s.id })
  for (const p of presetsFor(hero)) if (matchesQuery(query, p.name, p.en)) out.push({ kind: 'preset', id: p.id })
  return out.slice(0, limit)
}

/** Yılbaşı koleksiyonu: sezon işaretli aksesuarlar, setler ve renk kombinleri */
export function festiveItems(hero: Hero) {
  return {
    accessories: forHero(hero).filter(isSeasonal),
    sets: setsFor(hero).filter((s) => isSeasonal(s) || s.id === 'yilbasi'),
    presets: presetsFor(hero).filter(isSeasonal),
  }
}

/** parçanın (aksesuar ya da görünüm seçeneği) geçtiği setler */
export function memberSets(hero: Hero, part: { kind: 'acc'; id: string } | { kind: 'look'; axis: Axis; id: string }): OutfitSet[] {
  return setsFor(hero).filter((s) => setParts(hero, s).some((p: SetPart) => p.kind === part.kind && p.id === part.id && (p.kind === 'acc' || (part.kind === 'look' && p.axis === part.axis))))
}

/* ── Özel renk ve hazır kombinler ────────────────────────────────────────────────────── */

export const customOwned = (owned: Record<string, boolean> | undefined, hero: Hero, axis: CustomColorAxis) => !!owned?.[lookKey(hero, axis, CUSTOM_KEY)]

/** kombindeki serbest renk eksenlerinden kilidi henüz alınmamış olanlar (her biri CUSTOM_COLOR_PRICE) */
export function customLocksNeeded(hero: Hero, look: LookPrefs | undefined, owned: Record<string, boolean> | undefined): CustomColorAxis[] {
  return CUSTOM_COLOR_AXES.filter((ax) => {
    const v = look?.[ax]
    return !!v && isCustomColor(v) && !customOwned(owned, hero, ax)
  })
}
export const customLocksPrice = (axes: readonly CustomColorAxis[]) => axes.length * CUSTOM_COLOR_PRICE

export interface PresetStatus {
  /** alınması gereken ücretli seçenekler ve özel renk kilitleri sayısı */
  missing: number
  price: number
  complete: boolean
}
/** hazır kombin ayrı satılmaz: içindeki ücretli seçenekler ve (varsa) özel renk kilidi olağan fiyatla */
export function presetStatus(hero: Hero, p: ColorPreset, owned: Record<string, boolean> | undefined): PresetStatus {
  let missing = 0
  let price = 0
  for (const ax of ['oc', 'bc', 'op'] as const) {
    const id = ax === 'op' ? p.op : p[ax]
    if (!id) continue
    if (isCustomColor(id)) {
      if (ax !== 'op' && !customOwned(owned, hero, ax)) (missing++, (price += CUSTOM_COLOR_PRICE))
      continue
    }
    const o = optionsFor(hero, ax).find((x) => x.id === id)
    if (o && !hasLook(owned, hero, ax, o)) (missing++, (price += o.price))
  }
  return { missing, price, complete: missing === 0 }
}
/** kombini mevcut görünümün üstüne uygular (desen belirtilmediyse mevcut desen kalır) */
export function applyPreset(hero: Hero, base: LookPrefs | undefined, p: ColorPreset): LookPrefs | undefined {
  return normalizeLook(hero, { ...base, oc: p.oc, bc: p.bc, ...(p.op ? { op: p.op } : {}) })
}
/** kombin şu an giyili/denenen görünümle aynı mı */
export const presetActive = (look: LookPrefs | undefined, p: ColorPreset) => (look?.oc ?? axisDef('oc').base) === p.oc && (look?.bc ?? axisDef('bc').base) === p.bc && (!p.op || (look?.op ?? axisDef('op').base) === p.op)

/* ── renk dönüşümleri (özel renk seçici) ─────────────────────────────────────────────── */

/** `#abc`, `ABCDEF`, `#AABBCC` → `#aabbcc`; geçersizse null */
export function normalizeHex(input: string): string | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim())
  if (!m) return null
  const h = m[1].toLowerCase()
  return '#' + (h.length === 3 ? [...h].map((c) => c + c).join('') : h)
}
/** h 0-359, s ve l 0-100 → `#rrggbb` */
export function hslToHex(h: number, s: number, l: number): string {
  const S = Math.max(0, Math.min(100, s)) / 100
  const L = Math.max(0, Math.min(100, l)) / 100
  const k = (n: number) => (n + (((h % 360) + 360) % 360) / 30) % 12
  const a = S * Math.min(L, 1 - L)
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return '#' + [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')
}
export function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (!d) return [0, 0, Math.round(l * 100)]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) * 60 : max === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60
  return [Math.round(h) % 360, Math.round(s * 100), Math.round(l * 100)]
}
