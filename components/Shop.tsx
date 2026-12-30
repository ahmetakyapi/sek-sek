'use client'

import BtnIcon from '@/components/BtnIcon'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Portrait, { PortraitHead } from '@/components/Portrait'
import FigureThumb from '@/components/FigureThumb'
import { Overlay, SectionTitle, ic } from '@/components/ui'
import { HEROES, NO_KIT, SLOTS, forHero, hasAccessory, kitFor, kitKey, walletOf, ACCESSORIES, type Accessory, type AccessoryId, type Hero, type Kit, type Slot } from '@/game/accessories'
import { CHARACTERS, CHARACTER_IDS, heroOpen, unlockNeed, type CharacterId } from '@/game/characters'
import { LOOKS } from '@/game/heroDraw'
import HeroTurntable from '@/components/HeroTurntable'
import { COLOR_PRESETS, CUSTOM_COLOR_AXES, CUSTOM_COLOR_PRICE, LOOK_AXES, axisDef, hasLook, isCustomColor, normalizeLook, optionsFor, type Axis, type ColorPreset, type CustomColorAxis, type LookOption } from '@/game/looks'
import { isDance } from '@/game/dances'
import type { DemoMode } from '@/game/stance'
import { ALL_SCARVES, REWARD_SCARVES, SCARVES, type Scarf } from '@/lib/extras'
import { type Deal } from '@/lib/quests'
import { OUTFIT_SLOTS, bundleStatus, kitParts, outfitKit, outfitOwned, setKit, setParts, setStatus, setsFor, wearSet, wearingSet, type OutfitSet, type Outfits } from '@/game/sets'
import { useLang, useT } from '@/lib/i18n'
import { SHOP_CATEGORIES, applyPreset, categoryOf, customLocksNeeded, customLocksPrice, customOwned, festiveItems, hexToHsl, hslToHex, isNewSince, isSeasonal, isYilbasi, landingTab, memberSets, normalizeHex, offerIndex, presetActive, presetStatus, presetsFor, searchCloset, suggestOutfit, tabsOf, type Hit, type ShopCategory, type ShopTab } from '@/lib/wardrobe'
import Collectible from './Collectible'
import ShopBackdrop from './ShopBackdrop'
import styles from './Shop.module.css'

/** sekmeler: kategoriler `lib/wardrobe.ts` SHOP_CATEGORIES (Öne Çıkan, Kılık, Görünüm, Dolabım) altında */
type Tab = ShopTab
/** oturum içi hafıza: Mağaza yeniden açılınca son bakılan kategori ve sekme */
const lastTab: Partial<Record<ShopCategory, Tab>> = {}
let lastCategory: ShopCategory | undefined
/** ilk açılış rehberi bir kez gösterilir (tarayıcıda) */
const GUIDE_KEY = 'seksek:shopGuide'
const CATEGORY_NAME: Record<ShopCategory, [string, string]> = { featured: ['Öne Çıkan', 'Featured'], kilik: ['Kılık', 'Gear'], gorunum: ['Görünüm', 'Look'], dolap: ['Dolabım', 'Wardrobe'] }
const TAB_NAME: Record<Exclude<Tab, Slot>, [string, string]> = {
  dolap: ['Dolabım', 'Wardrobe'], setler: ['Setler', 'Sets'], vitrin: ['Vitrin', 'Deals'], yilbasi: ['Yılbaşı', 'New Year'], scarf: ['Atkı', 'Scarf'],
  hair: ['Saç', 'Hair'], skin: ['Ten ve Göz', 'Skin and Eyes'], colors: ['Renkler', 'Colours'], expr: ['İfade', 'Expression'], stance: ['Duruş', 'Stance'], dance: ['Dans', 'Dance'],
}
/** her sekmenin tek satır açıklaması */
const TAB_HINT: Record<Tab, string> = {
  dolap: 'Üstündekileri değiştir, kombinlerini kaydet.',
  setler: 'Hazır takımlar: yalnız eksik parçaların parasını ödersin.',
  vitrin: 'Bugüne özel indirimli iki öğe.',
  yilbasi: 'Kış şenliğine özel parçalar, setler ve renkler.',
  head: 'Şapka, taç ve saç süsleri.',
  face: 'Gözlük, maske ve yüz süsleri.',
  back: 'Pelerin, çanta ve sırt eşyaları.',
  scarf: 'Atkının rengi; nazar boncuğu buldukça açılır.',
  hair: 'Saç biçimi ve rengi.',
  skin: 'Ten ve göz rengi.',
  colors: 'Üst ve alt rengini ayrı seç, hazır kombin dene ya da kendi rengini yap.',
  expr: 'Yüzündeki ifade.',
  stance: 'Beklerken duruşun ve koşu tarzın.',
  dance: 'Dans tuşuna (M) ilk basışta ve bölüm bitince oynadığın dans. Her basış sıradaki dansa geçer.',
}
/** öğe listelerinin süzgeci: hepsi, cüzdanın yettiği (alınmamış), senin olanlar */
type Show = 'all' | 'afford' | 'mine'
const SHOWS: { id: Show; name: string }[] = [
  { id: 'all', name: 'Hepsi' },
  { id: 'afford', name: 'Alabileceklerin' },
  { id: 'mine', name: 'Senin' },
]
const LOOK_TABS: { id: Tab; axes: Axis[] }[] = [
  { id: 'hair', axes: ['hs', 'hc'] },
  { id: 'skin', axes: ['sk', 'ey'] },
  { id: 'colors', axes: ['oc', 'bc', 'op'] },
  { id: 'expr', axes: ['ex'] },
  { id: 'stance', axes: ['st', 'rs'] },
  { id: 'dance', axes: ['dn'] },
]
/** seçici türü: renk yuvarlağı, portreli kart ya da yazı kartı */
const AXIS_KIND: Record<Axis, 'swatch' | 'card' | 'text'> = { hs: 'card', hc: 'swatch', sk: 'swatch', oc: 'swatch', bc: 'swatch', op: 'card', ey: 'swatch', ex: 'card', st: 'text', rs: 'text', dn: 'text' }
const MODES: DemoMode[] = ['dongu', 'dur', 'dans', 'kos', 'zipla', 'dash', 'duvar', 'selam']
const MODE_NAME: Record<DemoMode, string> = { dongu: 'Döngü', dur: 'Dur', dans: 'Dans', kos: 'Koş', zipla: 'Zıpla', dash: 'Dash', duvar: 'Duvar', selam: 'Selam' }

/** odaktaki şey: bir aksesuar ya da bir görünüm seçeneği (fiyatı, sahipliği ve "Al" düğmesi buna göre) */
type Focus = { k: 'acc'; id: AccessoryId } | { k: 'look'; axis: Axis; id: string }

/** cüzdanın dökümü: parçanın nereden geldiği (game/accessories.ts `earned`) */
export interface WalletParts {
  found: number
  bosses: number
  seals: number
}

/** cüzdana ya da yetmeyen fiyata dokununca: Parça'nın geldiği yerler ve Görevler'e kısayol */
function HowToEarn({ onClose, onTasks }: { onClose: () => void; onTasks: () => void }) {
  const t = useT()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])
  const rows = [
    [t('Hatıra, pul ve nazar'), t('şehirlerde bul'), '1'],
    [t('Boss'), t('ilk kez yen'), '2'],
    [t('Usta Mührü'), t('ustaların sınavını geç'), '3'],
    [t('Görevler ve Sandık'), t('her gün yenilenir'), '★'],
  ]
  return (
    <div className={styles.how} onClick={onClose}>
      <div className="rise pixel-panel no-kilim w-full max-w-sm p-4" role="dialog" aria-modal="true" aria-label={t('Parça Nasıl Kazanılır')} onClick={(e) => e.stopPropagation()}>
        <h3 className="flex items-center gap-2 font-display text-[20px] leading-tight text-cream">
          <Collectible name="pouch" size={28} />
          {t('Parça Nasıl Kazanılır')}
        </h3>
        <ul className="mt-3 divide-y divide-line/50">
          {rows.map(([what, where, n]) => (
            <li key={what} className="flex items-center justify-between gap-3 py-2">
              <span className="min-w-0 text-[14px] font-semibold leading-snug text-cream">
                {what} <span className="block text-[13px] font-normal text-muted">{where}</span>
              </span>
              <b className="shrink-0 font-display text-[18px] font-normal tabular-nums text-gold">{n === '★' ? n : `+${n}`}</b>
            </li>
          ))}
        </ul>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button className="pixel-btn min-h-[44px] justify-center text-[14px]" onClick={onClose}><BtnIcon kind="close" />{t('Kapat')}</button>
          <button className="pixel-btn primary min-h-[44px] justify-center text-[14px]" autoFocus onClick={onTasks}><BtnIcon kind="check" />{t('Görevler')}</button>
        </div>
      </div>
    </div>
  )
}

/** CSS medya sorgusunu izler (dar ekran düzeni: DOM de buna göre kurulur). Mağaza yalnız tıklamadan sonra açıldığı için ilk değer doğrudan okunur. */
function useMedia(query: string) {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const sync = () => setOn(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [query])
  return on
}
/** telefon: dikey ve yatay (sahne üstüne simgeler, yuvarlak yolcu çipleri) */
const COMPACT_QUERY = '(max-width: 740px), (max-height: 500px)'
/** telefon dikey: sağ taraf tek kaydırma alanı, önizleme yapışık, Al ve Giy altta çubuk */
const PORTRAIT_QUERY = '(max-width: 740px) and (min-height: 501px)'

/** Ekran daralınca yalnız yatay şeridi kaydır. Dikey ürün listesi ve sayfa yerinde kalır. */
function revealSelection(rail: HTMLElement) {
  if (rail.scrollWidth <= rail.clientWidth) return
  const selected = rail.querySelector<HTMLElement>('[aria-selected=true], [aria-checked=true]')
  if (!selected) return
  const outer = rail.getBoundingClientRect()
  const inner = selected.getBoundingClientRect()
  const delta = Math.min(0, inner.left - outer.left - 5) || Math.max(0, inner.right - outer.right + 5)
  if (delta) rail.scrollLeft += delta * rail.offsetWidth / outer.width
}

/** Özel renk seçici: ton / doygunluk / açıklık kaydırıcıları, hex alanı ve sistem renk tekeri. Değişim kısa aralıkla (70 ms) yukarı iletilir. */
function CustomColorEditor({ value, onChange, locked, label, t }: { value: string; onChange: (hex: string) => void; locked: boolean; label: string; t: ReturnType<typeof useT> }) {
  const [hsl, setHsl] = useState(() => hexToHsl(value))
  const [hex, setHex] = useState(value)
  const [bad, setBad] = useState(false)
  const timer = useRef(0)
  const latest = useRef(value)
  const root = useRef<HTMLDivElement>(null)
  // seçici açılınca listede görünür yere kaydır
  useEffect(() => {
    root.current?.scrollIntoView({ block: 'nearest' })
  }, [])
  useEffect(() => {
    if (value !== hslToHex(hsl[0], hsl[1], hsl[2])) setHsl(hexToHsl(value))
    setHex(value)
    setBad(false)
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const push = (c: string) => {
    latest.current = c
    if (timer.current) return
    timer.current = window.setTimeout(() => {
      timer.current = 0
      onChange(latest.current)
    }, 70)
  }
  const set = (i: 0 | 1 | 2, v: number) => {
    const next: [number, number, number] = [hsl[0], hsl[1], hsl[2]]
    next[i] = v
    setHsl(next)
    const c = hslToHex(next[0], next[1], next[2])
    setHex(c)
    setBad(false)
    push(c)
  }
  const commit = (raw: string) => {
    const c = normalizeHex(raw)
    setBad(!c)
    if (c) {
      setHsl(hexToHsl(c))
      setHex(c)
      onChange(c)
    }
  }
  const [h, sat, lig] = hsl
  const rows: { i: 0 | 1 | 2; name: string; max: number; track: string }[] = [
    { i: 0, name: t('Ton'), max: 359, track: 'linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)' },
    { i: 1, name: t('Doygunluk'), max: 100, track: `linear-gradient(90deg,hsl(${h} 0% ${lig}%),hsl(${h} 100% ${lig}%))` },
    { i: 2, name: t('Açıklık'), max: 100, track: `linear-gradient(90deg,#000,hsl(${h} ${sat}% 50%),#fff)` },
  ]
  return (
    <div ref={root} className={styles.custom} role="group" aria-label={t('Özel Renk: {name}', { name: label })}>
      <div className={styles.customHead}>
        <span className={styles.customChip} style={{ background: value }} aria-hidden />
        <strong>{t('Özel Renk')}</strong>
        <span className={styles.customNote}>{locked ? t('Kilit açık: istediğin rengi giy.') : t('Dene parasız; giymek için kilidi bir kez {n} Parça.', { n: CUSTOM_COLOR_PRICE })}</span>
      </div>
      {rows.map((r) => (
        <label key={r.i} className={styles.sliderRow}>
          <span>{r.name}</span>
          <input type="range" className={styles.range} min={0} max={r.max} value={hsl[r.i]} style={{ background: r.track }} onChange={(e) => set(r.i, Number(e.target.value))} />
          <output>{hsl[r.i]}</output>
        </label>
      ))}
      <div className={styles.hexRow}>
        <label>
          <span>{t('Renk Kodu')}</span>
          <input type="text" className={styles.hex} value={hex} maxLength={7} spellCheck={false} aria-invalid={bad} onChange={(e) => (setHex(e.target.value), normalizeHex(e.target.value) ? commit(e.target.value) : setBad(false))} onBlur={() => commit(hex)} onKeyDown={(e) => e.key === 'Enter' && commit(hex)} />
        </label>
        <label className={styles.wheel}>
          <span>{t('Renk Tekeri')}</span>
          <input type="color" value={value} onChange={(e) => commit(e.target.value)} />
        </label>
      </div>
    </div>
  )
}

/**
 * Mağaza: karakterin bütün görünümü tek yerde. Kılık: baş, yüz ve sırtta birer parça (kombin) ve atkı rengi. Görünüm: saç
 * stili ve rengi, ten ve göz, kıyafet rengi ve deseni, yüz ifadesi, bekleme duruşu ve koşu tarzı. Her şey yolcu başına.
 * Bir seçeneğe dokunmak onu deneme kombinine koyar (önizleme hemen giyer); sahip olunanlar "Giy" ile takılır,
 * olmayan "Al" ile alınıp takılır. Para birimi parçadır: hatıra, pul, nazar 1 · boss 2 · Usta Mührü 3.
 */
export default function Shop({
  hero,
  onHero,
  best,
  scarfIds,
  charms,
  onScarf,
  owned,
  seals,
  kits,
  earnedTotal,
  parts,
  deals,
  refunds,
  rewardScarves,
  today,
  onBuyDeal,
  onBuy,
  onBuyLook,
  onBuyBundle,
  outfits,
  onSaveOutfit,
  onWear,
  onBack,
  onTasks,
  onDance,
}: {
  /** kılığı kurulan yolcu: sekmeyi değiştirmek oyundaki yolcuyu da değiştirir */
  hero: CharacterId
  onHero: (id: CharacterId) => void
  /** kaydın en iyi süreleri: Avrupa yolcularının kilidi (seçicide silüet) */
  best: Record<string, unknown>
  /** her yolcunun atkı rengi kimliği */
  scarfIds: Record<Hero, string>
  /** bulunan nazar boncuğu: atkı renkleri bununla açılır */
  charms: number
  onScarf: (hero: Hero, id: string) => void
  owned: Record<string, boolean>
  seals: number
  /** her yolcunun takılı kombini (görünümü `look` ile birlikte) */
  kits: Record<Hero, Kit>
  /** kazanılan toplam parça (cüzdan yolcu başına: kazanç eksi o yolcunun aldıkları) */
  earnedTotal: number
  parts: WalletParts
  /** Günün Vitrini: her yolcunun bugünkü indirimli öğeleri (lib/quests.ts vitrinFor) */
  deals: Record<Hero, Deal[]>
  /** vitrinden indirimli alınanların farkı: cüzdana geri eklenir (walletOf tam fiyatı düşer) */
  refunds: Record<Hero, number>
  /** kazanılmış ödül atkıları (Haftalık Sandık, Sezon Yolu) */
  rewardScarves: Set<string>
  /** bugünün günü (yyyy-aa-gg, İstanbul): Yılbaşı sezonu ve "Yeni" rozeti */
  today: string
  onBuyDeal: (hero: Hero, i: number) => void
  onBuy: (hero: Hero, id: AccessoryId) => void
  onBuyLook: (hero: Hero, axis: Axis, id: string) => void
  /** toplu alım: kombinin (set ya da deneme) eksik parçalarının hepsi; `wear` ise giydirir */
  onBuyBundle: (hero: Hero, k: Kit, wear: boolean) => void
  /** kayıtlı kombinler (yolcu başına üç yuva) */
  outfits: Outfits | undefined
  onSaveOutfit: (hero: Hero, i: number, k: Kit | null) => void
  onWear: (hero: Hero, k: Kit) => void
  onBack: () => void
  /** "Parça Nasıl Kazanılır" kutusundan Görevler'e */
  onTasks: () => void
  /** sahne dans ediyor: dans müziği çalar */
  onDance: (on: boolean) => void
}) {
  const t = useT()
  const lng = useLang()
  const festive = isYilbasi(today)
  const [tab, setTabRaw] = useState<Tab>(() => landingTab(lastCategory ?? 'featured', festive, lastTab[lastCategory ?? 'featured']))
  const cat = categoryOf(tab)
  const [query, setQuery] = useState('')
  const [zoom, setZoom] = useState(false)
  const compactUi = useMedia(COMPACT_QUERY)
  const portrait = useMedia(PORTRAIT_QUERY)
  const [searchOpen, setSearchOpen] = useState(false)
  // yatay telefon: alt sekmeler tek açılır seçicide (yarım kelimeyle kesilen şerit yok)
  const [menuOpen, setMenuOpen] = useState(false)
  // dikeyde önizleme kaydırınca küçülür (yalnız eşik geçilince durum değişir)
  const [shrunk, setShrunk] = useState(false)
  const [guide, setGuide] = useState(0)
  const setTab = (next: Tab) => {
    setTabRaw(next)
    lastTab[categoryOf(next)] = next
    lastCategory = categoryOf(next)
    setQuery('')
    // Dans sekmesinde sahne dans eder, çıkınca döngüye döner
    setMode((m) => (next === 'dance' ? 'dans' : m === 'dans' ? 'dongu' : m))
  }
  useEffect(() => {
    try {
      if (!localStorage.getItem(GUIDE_KEY)) setGuide(1)
    } catch {}
  }, [])
  const endGuide = () => {
    setGuide(0)
    try {
      localStorage.setItem(GUIDE_KEY, '1')
    } catch {}
  }
  const [show, setShow] = useState<Show>('all')
  // fiyata göre sırala (ucuzdan pahalıya); kapalıyken dükkânın kendi sırası
  const [cheap, setCheap] = useState(false)
  // toplu alım onayı: 'draft' (denenen kombin) ya da setin kimliği
  const [how, setHow] = useState(false)
  const [confirm, setConfirm] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<Hero, Kit>>(kits)
  const [mode, setMode] = useState<DemoMode>(tab === 'dance' ? 'dans' : 'dongu')
  const danceRef = useRef(onDance)
  useEffect(() => {
    const play = danceRef.current
    play(mode === 'dans')
    return () => play(false)
  }, [mode])
  const [compare, setCompare] = useState(false)
  const [collection, setCollection] = useState<OutfitSet | ColorPreset | 'mix' | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const layoutRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  // döner sahne kendiliğinden dönsün mü (sürükleme ve ←/→ her zaman çalışır)
  const [spin, setSpin] = useState(false)
  const [note, setNote] = useState('')
  const kit = kits[hero]
  const draft = drafts[hero]
  const wallet = walletOf(earnedTotal + refunds[hero], owned, hero)
  const scarfId = scarfIds[hero]
  const [focus, setFocus] = useState<Focus>({ k: 'acc', id: kit.head })
  const scarf = ALL_SCARVES.find((x) => x.id === scarfId) ?? SCARVES[0]
  // Kopyalama ve alım yalnız etkilenen yolcunun denemesini sıfırlar.
  const worn = kitKey(kit)
  const wornAll = HEROES.map((h) => kitKey(kits[h])).join('|')
  const previous = useRef(kits)
  useEffect(() => {
    const updated = HEROES.filter((h) => kitKey(kits[h]) !== kitKey(previous.current[h]))
    previous.current = kits
    if (updated.length) setDrafts((d) => ({ ...d, ...Object.fromEntries(updated.map((h) => [h, kits[h]])) }))
  }, [wornAll]) // eslint-disable-line react-hooks/exhaustive-deps
  const clearPreview = () => {
    setFocus({ k: 'acc', id: 'yok' })
    setCompare(false)
    setCollection(null)
    setConfirm(null)
  }
  useEffect(clearPreview, [hero, worn])
  useEffect(() => {
    listRef.current?.scrollTo(0, 0)
    // dar ekranda bütün sağ taraf tek kaydırma alanıdır: sekme değişince başa dön
    layoutRef.current?.scrollTo(0, 0)
    setConfirm(null)
  }, [hero, tab, show, cheap])
  useLayoutEffect(() => {
    const tabs = tabsRef.current
    if (!tabs) return
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) revealSelection(entry.target as HTMLElement)
    })
    observer.observe(tabs)
    return () => observer.disconnect()
  }, [])
  useLayoutEffect(() => {
    // aktif alt sekme her zaman görünür alanda (hareket azaltmada anlık)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    tabsRef.current?.querySelector<HTMLElement>('[aria-selected=true]')?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
    setMenuOpen(false)
  }, [hero, tab, lng])
  useEffect(() => {
    if (searchOpen) searchRef.current?.focus()
  }, [searchOpen])
  useEffect(() => {
    if (!note) return
    const id = window.setTimeout(() => setNote(''), 3200)
    return () => window.clearTimeout(id)
  }, [note])

  const isMine = (a: Accessory) => hasAccessory(owned, hero, a.id) || (a.seals !== undefined && seals >= a.seals)
  const nameOf = (a: { name: string; nameEn: string }) => (lng === 'en' ? a.nameEn : a.name)
  const priceOf = (o: Accessory | LookOption, axis?: Axis) => deals[hero][offerIndex(deals[hero], o.id, axis)]?.sale ?? o.price
  const priceLabel = (a: Accessory) => (a.seals !== undefined ? t('{n} Usta Mührü', { n: a.seals }) : t('{n} Parça', { n: priceOf(a) }))
  const lookMine = (axis: Axis, o: LookOption) => hasLook(owned, hero, axis, o)
  const sel = (axis: Axis) => draft.look?.[axis] ?? axisDef(axis).base
  const opt = (axis: Axis, id: string) => optionsFor(hero, axis).find((o) => o.id === id)
  const item = focus.k === 'acc' ? ACCESSORIES.find((a) => a.id === focus.id) : undefined
  const lookItem = focus.k === 'look' ? opt(focus.axis, focus.id) : undefined
  // deneme kombinindeki alınmamış her şey (aksesuarlar ve ücretli görünüm seçenekleri): ikiden çoksa tek düğmeyle alınır
  const draftStat = bundleStatus(hero, kitParts(hero, draft), owned, seals)
  // serbest renk kilitleri (eksen başına bir kez) denenen kombinin alım sepetine girer
  const locks = customLocksNeeded(hero, draft.look, owned)
  const need = { missing: { length: draftStat.missing.length + locks.length }, price: draftStat.price + customLocksPrice(locks) }
  const missingName = draftStat.missing.length ? nameOf(draftStat.missing[0]) : draftStat.sealed.length ? nameOf(draftStat.sealed[0]) : ''
  const changed = kitKey(draft) !== worn
  const pick = (slot: Slot, id: AccessoryId) => {
    clearPreview()
    setDrafts((d) => ({ ...d, [hero]: { ...d[hero], [slot]: id } }))
    setFocus({ k: 'acc', id })
    setNote('')
  }
  /** Her seti takılı kombinin üzerinde dene. Önceki kartın fazladan parçaları fiyata karışmasın. */
  const trySet = (set: OutfitSet) => {
    clearPreview()
    setDrafts((d) => ({ ...d, [hero]: wearSet(hero, set, kit) }))
    setCollection(set)
    setNote('')
  }
  const mix = () => {
    const suggestion = suggestOutfit(hero, kit, draft, owned, seals)
    clearPreview()
    setDrafts((d) => ({ ...d, [hero]: suggestion }))
    setCollection('mix')
    setNote('')
  }
  const pickLook = (axis: Axis, id: string) => {
    clearPreview()
    if (axis === 'st' || axis === 'rs' || axis === 'dn') setMode(axis === 'st' ? 'dur' : axis === 'rs' ? 'kos' : 'dans')
    setDrafts((d) => ({ ...d, [hero]: { ...d[hero], look: normalizeLook(hero, { ...d[hero].look, [axis]: id }) } }))
    setFocus({ k: 'look', axis, id })
    setNote('')
  }
  const closet = forHero(hero)
  const colSet = collection && collection !== 'mix' && !('oc' in collection) ? collection : null
  const colPreset = collection && collection !== 'mix' && 'oc' in collection ? collection : null
  // set üyeliği dizini: kartlardaki "Set Parçası" rozeti
  const setIndex = useMemo(() => {
    const m = new Set<string>()
    for (const st of setsFor(hero)) for (const p of setParts(hero, st)) m.add(p.kind === 'acc' ? `a:${p.id}` : `l:${p.axis}:${p.id}`)
    return m
  }, [hero])
  /** nadirlik ve koleksiyon rozetleri (en çok iki, önem sırasıyla) */
  const badgesOf = (x: object, setKey: string, sealed = false): string[] => {
    const out: string[] = []
    if (sealed) out.push(t('Mühürlü'))
    if (isSeasonal(x) && tab !== 'yilbasi') out.push(t('Yılbaşı'))
    if (isNewSince((x as { since?: string }).since, today)) out.push(t('Yeni'))
    if (setIndex.has(setKey)) out.push(t('Set Parçası'))
    return out.slice(0, 2)
  }
  const badgeRow = (b: string[]) => (b.length ? <span className={styles.badges}>{b.map((x) => <span key={x}>{x}</span>)}</span> : null)
  const mineCount = closet.filter(isMine).length
  const lookCount = LOOK_AXES.reduce((a, ax) => a + optionsFor(hero, ax.id).filter((o) => lookMine(ax.id, o)).length, 0)
  const lookTotal = LOOK_AXES.reduce((a, ax) => a + optionsFor(hero, ax.id).length, 0)
  // kopyanın gideceği yolcu: Uktun ile Memo, Lina ile Teo, Defne ile Ayaz birbirine; Lale'den Uktun'a
  const other: Hero = ({ uktun: 'memo', memo: 'uktun', lina: 'teo', teo: 'lina', defne: 'ayaz', ayaz: 'defne', lale: 'uktun' } as const)[hero]
  // öbür yolcuya kopya: yalnız onun dolabında olan ve ona uyan parçalar geçer; görünüm (saç, ten…) kopyalanmaz: herkes kendi yüzüyle
  const copyOver = () => {
    const mineFor = (a: Accessory) => hasAccessory(owned, other, a.id) || (a.seals !== undefined && seals >= a.seals)
    const fit = kitFor(other, kit)
    const next: Kit = { ...fit, look: kits[other].look }
    let skipped = 0
    for (const sl of SLOTS) {
      const a = ACCESSORIES.find((x) => x.id === kit[sl.id])
      if (!a) continue
      if (fit[sl.id] === 'yok' || !mineFor(a)) {
        next[sl.id] = 'yok'
        skipped++
      }
    }
    onWear(other, next)
    setNote(skipped ? t('{name} için kopyalandı; {n} parça onun dolabında yok.', { name: CHARACTERS[other].name, n: skipped }) : t('{name} için kopyalandı.', { name: CHARACTERS[other].name }))
  }
  const scarfOf = (sc: Scarf) => (sc.id === 'al' ? { color: LOOKS[hero].scarf, shade: LOOKS[hero].scarfS } : sc)
  const scarfFor = (h: Hero) => {
    const sc = ALL_SCARVES.find((x) => x.id === scarfIds[h]) ?? SCARVES[0]
    return sc.id === 'al' ? null : sc
  }

  // eylem: odaktaki şey alınmamışsa "Al"; deneme kombini farklı ve hepsi seninse "Giy"
  const lockedFocus = item && !isMine(item) ? item : undefined
  const lockedLook = lookItem && focus.k === 'look' && !lookMine(focus.axis, lookItem) ? lookItem : undefined
  const buyBtn = (price: number, onClick: () => void) => (
    <button className={`pixel-btn w-full justify-center ${wallet < price ? '' : 'primary'}`} onClick={wallet < price ? () => setHow(true) : onClick}>
      <BtnIcon kind="bag" />
      {wallet < price ? t('{n} Parça Daha Bul', { n: price - wallet }) : t('Al ve Giy · {n} Parça', { n: price })}
    </button>
  )
  // odaktaki şey bugünün vitrinindeyse indirimli fiyatla alınır
  const dealAt = offerIndex(deals[hero], focus.id, focus.k === 'look' ? focus.axis : undefined)
  const deal = dealAt >= 0 ? deals[hero][dealAt] : undefined
  /** toplu alımın onay kutusu: kaç parça, ne kadar düşer; Onayla / Vazgeç */
  const confirmBox = (n: number, price: number, go: () => void) => (
    <div className={styles.confirm} role="group" aria-label={t('Toplu Alımı Onayla')}>
      <p className="text-center text-[13px] leading-snug text-cream">{t('{n} öğe alınacak, cüzdandan {p} Parça düşer.', { n, p: price })}</p>
      <div className="flex gap-1.5">
        <button className="pixel-btn primary flex-1 justify-center py-1.5 text-[13px]" onClick={() => (setConfirm(null), go())}>
          <BtnIcon kind="check" />
          {t('Onayla')}
        </button>
        <button className="pixel-btn flex-1 justify-center py-1.5 text-[13px]" onClick={() => setConfirm(null)}>
          <BtnIcon kind="close" />
          {t('Vazgeç')}
        </button>
      </div>
    </div>
  )
  /** toplu alım düğmesi (onay kutusu üstüne biner, düzeni itmez): yetiyorsa onaya götürür, yetmiyorsa kapalı ve ne kadar eksik olduğunu söyler */
  const bundleBtn = (key: string, st: { missing: { length: number }; price: number }, label: string, go: () => void, small = false) =>
    <div className={styles.buy}>
      <button
        className={`pixel-btn ${small ? styles.bundle : wallet < st.price ? '' : 'primary'} w-full justify-center`}
        aria-expanded={confirm === key}
        onClick={() => (wallet < st.price ? setHow(true) : setConfirm(key))}
      >
        <BtnIcon kind="bag" />
        {wallet < st.price ? t('{n} Parça Daha Bul · {k} Eksik', { n: st.price - wallet, k: st.missing.length }) : label}
      </button>
      {confirm === key && confirmBox(st.missing.length, st.price, go)}
    </div>
  // denenen kombinde eksik parça varsa (set denemek, birkaç yuvayı değiştirmek) hepsi tek düğmeyle alınır; tek eksik odaktaki parçaysa onun "Al ve Giy"i yeter
  const one = draftStat.missing[0]
  const onlyFocus = draftStat.missing.length === 1 && !locks.length && (one.kind === 'acc' ? one.id === lockedFocus?.id : focus.k === 'look' && one.axis === focus.axis && one.id === lockedLook?.id)
  const singlePrice = deal?.sale ?? lockedFocus?.price ?? lockedLook?.price ?? 0
  const bulk = changed && need.missing.length >= 1 && !onlyFocus && !draftStat.sealed.length
  const action = bulk ? (
    <>
      {bundleBtn('draft', need, need.missing.length > 1 ? t('Hepsini Al ve Giy · {k} Öğe · {n} Parça', { k: need.missing.length, n: need.price }) : t('Al ve Giy · {n} Parça', { n: need.price }), () => onBuyBundle(hero, draft, true))}
      {(lockedFocus || lockedLook) && (lockedFocus ? lockedFocus.seals === undefined : true) && (
        <button
          className="pixel-btn w-full justify-center py-1 text-[12px]"
          disabled={wallet < singlePrice}
          onClick={() => (deal ? onBuyDeal(hero, dealAt) : lockedFocus ? onBuy(hero, lockedFocus.id) : focus.k === 'look' && onBuyLook(hero, focus.axis, lockedLook!.id))}
        >
          <BtnIcon kind="bag" />
          {t('Yalnız {name} · {n} Parça', { name: nameOf(lockedFocus ?? lockedLook!), n: singlePrice })}
        </button>
      )}
    </>
  ) : deal && (lockedFocus || lockedLook) ? (
    buyBtn(deal.sale, () => onBuyDeal(hero, dealAt))
  ) : lockedFocus ? (
    lockedFocus.seals !== undefined ? (
      <p className="border-2 border-dashed border-line px-2 py-1.5 text-center text-[13px] leading-snug text-cream/85">{t('Şehir ustalarının görevlerini yap: {n} mühür daha.', { n: lockedFocus.seals - seals })}</p>
    ) : (
      buyBtn(lockedFocus.price, () => onBuy(hero, lockedFocus.id))
    )
  ) : lockedLook && focus.k === 'look' ? (
    buyBtn(lockedLook.price, () => onBuyLook(hero, focus.axis, lockedLook.id))
  ) : changed ? (
    <button className={`pixel-btn ${styles.wear} w-full justify-center`} disabled={!!missingName} onClick={() => onWear(hero, draft)}>
      <BtnIcon kind="shirt" />
      {missingName ? t('Önce {name} Al', { name: missingName }) : t('Kombini Giy')}
    </button>
  ) : (
    <span className={styles.equipped}>✓ {t('Üstünde')}</span>
  )

  // önizlemenin üstündeki etiket: odaktaki parçanın yeri, adı ve durumu
  const focusPlace = focus.k === 'acc' ? SLOTS.find((x) => x.id === (item ? item.slot : tab)) : axisDef(focus.axis)
  const presetName = (p: ColorPreset) => (lng === 'en' ? p.en : p.name)
  const focusName = collection === 'mix' ? t('Dolaptan Öneri') : colPreset ? presetName(colPreset) : colSet ? nameOf(colSet) : focus.k === 'acc' ? (item ? nameOf(item) : '') : lookItem ? nameOf(lookItem) : ''
  const focusWearing = focus.k === 'acc' ? !!item && kit[item.slot] === item.id : (kit.look?.[focus.axis] ?? axisDef(focus.axis).base) === focus.id
  const focusMine = focus.k === 'acc' ? !item || isMine(item) : !lookItem || lookMine(focus.axis, lookItem)
  const focusPrice = lockedFocus ? priceLabel(lockedFocus) : lockedLook ? t('{n} Parça', { n: singlePrice }) : ''
  const focusReach = lockedFocus?.seals === undefined && wallet >= singlePrice
  const focusSets = focus.k === 'acc' ? (item ? memberSets(hero, { kind: 'acc', id: item.id }) : []) : lookItem ? memberSets(hero, { kind: 'look', axis: focus.axis, id: focus.id }) : []

  /** Dolu turkuaz takılı parçayı, ince turkuaz dolaptaki diğer parçaları gösterir. */
  const pill = (wearing: boolean, mine: boolean, reach: boolean, price: string, free: string) =>
    wearing ? (
      <span className={`shop-pill ${styles.onBody}`}>{t('Takılı')}</span>
    ) : mine ? (
      free ? <span className="shop-pill text-teal">{free}</span> : null
    ) : (
      <span className={`shop-pill ${reach ? styles.price : styles.required}`}>
        {reach ? '' : '🔒 '}
        {price}
      </span>
    )
  /** Yetersiz bakiye denemeyi engellemez. Fiyat kilidi ve önizleme durumu bağımsızdır. */
  const cardCls = (on: boolean, mine: boolean, reach: boolean, equipped: boolean) =>
    `shop-card relative flex flex-col items-center gap-1 border p-2 max-sm:p-1.5 ${!mine && !reach ? styles.locked : ''} ${equipped ? styles.worn : on ? styles.preview : ''}`
  const tick = (wearing: boolean) =>
    wearing ? (
      <span className="absolute -right-1.5 -top-1.5 z-[1] grid h-5 w-5 place-items-center rounded-full border-2 border-ink bg-teal text-[11px] font-bold leading-none text-ink" aria-hidden>
        ✓
      </span>
    ) : null

  /** süzgeç: senin olan ya da cüzdanın yettiği (alınmamış) öğeler */
  const keep = (mine: boolean, reach: boolean) => show === 'all' || (show === 'mine' ? mine : !mine && reach)
  /** "Ucuzdan" seçiliyse fiyata göre (eşitlikte dükkânın sırası) */
  const sortBy = <T,>(xs: T[], price: (x: T) => number) => (cheap ? xs.map((x, i) => [x, i] as const).sort((a, b) => price(a[0]) - price(b[0]) || a[1] - b[1]).map((x) => x[0]) : xs)
  // cüzdanın yettiği, alınmamış öğeler (sekme başına; başlıktaki sayaç ve sekmedeki nokta)
  const affordAcc = (slot: Slot) => closet.filter((a) => a.slot === slot && !isMine(a) && a.seals === undefined && wallet >= priceOf(a)).length
  const affordAxis = (axis: Axis) => optionsFor(hero, axis).filter((o) => !lookMine(axis, o) && wallet >= priceOf(o, axis)).length
  const heroSets = setsFor(hero)
  const setReach = (st: ReturnType<typeof setStatus>) => !st.complete && !st.sealed.length && wallet >= st.price
  const affordOf = (id: Tab): number =>
    id === 'head' || id === 'face' || id === 'back' ? affordAcc(id) : id === 'setler' ? heroSets.filter((x) => setReach(setStatus(hero, x, owned, seals))).length : (LOOK_TABS.find((x) => x.id === id)?.axes ?? []).reduce((a, ax) => a + affordAxis(ax), 0)
  const affordTotal = SLOTS.reduce((a, sl) => a + affordAcc(sl.id), 0) + LOOK_AXES.reduce((a, ax) => a + affordAxis(ax.id), 0)
  const filtered = tab === 'head' || tab === 'face' || tab === 'back' || tab === 'setler' || !!LOOK_TABS.find((x) => x.id === tab)
  /** başlıktaki "N öğeye yetiyor": süzgeci açar, gerekirse alınabilir öğesi olan ilk sekmeye geçer */
  const showAfford = () => {
    setShow('afford')
    if (!filtered || !affordOf(tab)) {
      const first = (['setler', 'head', 'face', 'back', 'hair', 'skin', 'colors', 'expr', 'stance', 'dance'] as Tab[]).find((x) => affordOf(x) > 0)
      if (first) setTab(first)
    }
  }

  /** set kartı: setle giyinmiş portre, parçalar (✓ senin · fiyat), eksikleri toplu alma ya da seti giyme */
  const setCard = (set: OutfitSet) => {
    const st = setStatus(hero, set, owned, seals)
    const preview = wearSet(hero, set, kit)
    const on = colSet ? set.id === colSet.id : false
    const wearingIt = wearingSet(hero, set, kit)
    const mineN = st.parts.length - st.missing.length - st.sealed.length
    return (
      <div key={set.id} className={`${cardCls(on, st.complete, setReach(st), wearingIt)} ${styles.set}`}>
        {tick(wearingIt)}
        <button className={styles.poster} aria-pressed={on} onClick={() => trySet(set)} title={t('Önizlemede Dene')}>
          <ShopBackdrop id={set.id} />
          {isSeasonal(set) && <span className={styles.badges}><span>{t('Yılbaşı')}</span></span>}
          <Portrait transparent id={hero} scarf={scarf.id === 'al' ? null : scarf} accessory={preview} className={styles.setPortrait} />
          <span className={styles.caption}>
            <span className="font-display text-[17px] leading-tight text-cream">{nameOf(set)}</span>
            <span className="text-[12px] text-muted">{t('{a}/{b} Senin', { a: mineN, b: st.parts.length })}</span>
            <span className={styles.progress} aria-hidden>
              {st.parts.map((pt) => (
                <i key={pt.kind === 'acc' ? pt.id : `${pt.axis}:${pt.id}`} data-owned={!st.missing.includes(pt) && !st.sealed.includes(pt)} />
              ))}
            </span>
            {/* parçalar her kartta hep görünür: seçince kart uzayıp listeyi kaydırmaz */}
            <span className={styles.parts}>
              {st.parts.map((pt) => {
                const mine = !st.missing.includes(pt) && !st.sealed.includes(pt)
                return (
                  <span key={pt.kind === 'acc' ? pt.id : `${pt.axis}:${pt.id}`} data-owned={mine}>
                    {mine ? '✓ ' : ''}{nameOf(pt)}{!mine && pt.kind === 'acc' && pt.seals !== undefined ? ` (${t('{n} Usta Mührü', { n: pt.seals })})` : !mine && pt.price ? ` ${pt.price}` : ''}
                  </span>
                )
              })}
            </span>
          </span>
        </button>
        <div className={styles.setAct}>
          {st.complete ? (
            wearingIt ? (
              <p className="flex min-h-[36px] items-center justify-center border-2 border-teal/40 bg-teal/10 text-[13px] font-semibold text-teal">✓ {t('Üstünde')}</p>
            ) : (
              <button className={`pixel-btn ${styles.wear} w-full justify-center py-1.5 text-[13px]`} onClick={() => (onWear(hero, wearSet(hero, set, kit)), trySet(set), setNote(t('{name} giyildi.', { name: nameOf(set) })))}>
                <BtnIcon kind="shirt" />
                {t('Seti Giy')}
              </button>
            )
          ) : st.sealed.length ? (
            <p className="border-2 border-dashed border-line px-2 py-1 text-center text-[12px] leading-snug text-muted">{t('Bir parçası Usta Mührüyle açılır.')}</p>
          ) : (
            bundleBtn(set.id, st, t('Eksikleri Al · {k} Öğe · {n} Parça', { k: st.missing.length, n: st.price }), () => (onBuyBundle(hero, setKit(hero, set), false), setNote(t('{name} alındı: giymek için Seti Giy.', { name: nameOf(set) }))), true)
          )}
        </div>
      </div>
    )
  }

  /** Dolabım: üstündekiler (tek dokunuşla çıkar), kayıtlı kombinler, setlerin ve dolabındaki parçalar (dokun: giy / çıkar) */
  const closetView = () => {
    const mineSets = heroSets.filter((x) => setStatus(hero, x, owned, seals).complete)
    const saved = Array.from({ length: OUTFIT_SLOTS }, (_, i) => outfits?.[hero]?.[i] ?? null)
    const wear = (k: Kit) => onWear(hero, k)
    const lookOn = !!kit.look && kitParts(hero, { ...NO_KIT, look: kit.look }).length > 0
    return (
      <>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
          <SectionTitle title={t('Üstündekiler')} />
          <button className={styles.copy} onClick={copyOver} title={t('Takılı kombini öbür yolcuya giydirir')}>
            {t('Kopyala · {name}', { name: CHARACTERS[other].name })}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {SLOTS.map((sl) => {
            const a = ACCESSORIES.find((x) => x.id === kit[sl.id])
            return (
              <button key={sl.id} disabled={!a} onClick={() => a && wear({ ...kit, [sl.id]: 'yok' })} className={`${styles.slot} flex min-h-[48px] flex-col items-start justify-center px-2 py-1 text-left`} aria-label={a ? t('{name} Çıkar', { name: nameOf(a) }) : nameOf(sl)}>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">{nameOf(sl)}</span>
                <span className="flex w-full items-center justify-between gap-1 text-[13px] font-semibold text-cream">
                  <span className="leading-tight">{a ? nameOf(a) : t('Boş')}</span>
                  {a && <span className="shrink-0 text-[12px] text-muted" aria-hidden>✕</span>}
                </span>
              </button>
            )
          })}
          <button disabled={!lookOn} onClick={() => wear({ head: kit.head, face: kit.face, back: kit.back })} className={`${styles.slot} flex min-h-[48px] flex-col items-start justify-center px-2 py-1 text-left`}>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t('Görünüm')}</span>
            <span className="flex w-full items-center justify-between gap-1 text-[13px] font-semibold text-cream">
              <span className="leading-tight">{lookOn ? t('Kendi Görünümüne Dön') : t('Kendi Görünümü')}</span>
              {lookOn && <span className="shrink-0 text-[12px] text-muted" aria-hidden>↺</span>}
            </span>
          </button>
        </div>

        {/* cüzdan: nereden kazanıldığı açıkça */}
        <dl className="mt-3 grid shrink-0 grid-cols-4 gap-[2px] rounded-xl overflow-hidden border border-line bg-line/70 text-center">
          {(
            [
              [parts.found, t('Hatıra · Pul · Nazar'), '×1'],
              [parts.bosses, t('Boss'), '×2'],
              [parts.seals, t('Usta Mührü'), '×3'],
              [`${mineCount + lookCount}/${closet.length + lookTotal}`, t('Kılık'), ''],
            ] as const
          ).map(([v, k, m]) => (
            <div key={k} className="bg-panel px-1 py-1.5">
              <dd className="font-display text-lg leading-none tabular-nums text-cream">
                {v}
                {m && <span className="ml-0.5 text-[12px] text-gold">{m}</span>}
              </dd>
              <dt className="mt-0.5 text-[11px] leading-tight text-muted">{k}</dt>
            </div>
          ))}
        </dl>

        <SectionTitle title={t('Kayıtlı Kombinler')} className="mb-2 mt-4" />
        <div className="grid grid-cols-3 gap-2 max-sm:gap-1.5">
          {saved.map((o, i) => {
            const k = o ? outfitKit(hero, o) : null
            const ok = !!k && outfitOwned(hero, k, owned, seals)
            const on = !!k && kitKey(k) === worn
            return (
              <div key={i} className={`${cardCls(on, !k || ok, false, on)} !gap-1`}>
                {tick(on)}
                {k ? (
                  <button onClick={() => ok && !on && wear(k)} disabled={!ok || on} className={`flex flex-col items-center gap-1 ${styles.savedWear}`} aria-label={`${t('Kombin {n}', { n: i + 1 })} · ${on ? t('Üstünde') : ok ? t('Giy') : t('Eksik Parça')}`}>
                    <Portrait transparent id={hero} scarf={scarf.id === 'al' ? null : scarf} accessory={k} className="w-[64px] max-sm:w-[52px] short:w-[46px]" />
                    <span className="text-[12px] font-semibold text-cream">{on ? t('Üstünde') : ok ? t('Giy') : `🔒 ${t('Eksik Parça')}`}</span>
                  </button>
                ) : (
                  <span className="grid h-[64px] w-[64px] place-items-center border-2 border-dashed border-line text-[22px] text-muted max-sm:h-[52px] max-sm:w-[52px]" aria-hidden>
                    +
                  </span>
                )}
                <div className="flex w-full gap-1">
                  <button className={`${styles.save} flex-1 px-1 text-[11px] font-semibold`} disabled={on} onClick={() => (onSaveOutfit(hero, i, kit), setNote(t('Kombin {n} kaydedildi.', { n: i + 1 })))}>
                    {k ? t('Üstüne Yaz') : t('Kaydet')}
                  </button>
                  {k && (
                    <button className={styles.remove} aria-label={t('Kombin {n} Sil', { n: i + 1 })} onClick={() => onSaveOutfit(hero, i, null)}>
                      ✕
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {mineSets.length > 0 && (
          <>
            <SectionTitle title={t('Setlerin')} note={t('{a}/{b} Tamam', { a: mineSets.length, b: heroSets.length })} className="mb-2 mt-4" />
            <div className="flex flex-wrap gap-1.5">
              {mineSets.map((x) => {
                const on = wearingSet(hero, x, kit)
                return (
                  <button key={x.id} aria-pressed={on} onClick={() => !on && wear(wearSet(hero, x, kit))} className="seg-opt px-2.5 py-1 text-[13px] font-semibold [--tone:var(--color-teal)]">
                    {on ? '✓ ' : ''}
                    {nameOf(x)}
                  </button>
                )
              })}
            </div>
          </>
        )}

        {SLOTS.map((sl) => {
          const mine = closet.filter((a) => a.slot === sl.id && isMine(a))
          return (
            <div key={sl.id}>
              <SectionTitle title={t('Dolabında: {slot}', { slot: nameOf(sl) })} note={t('{a}/{b} Senin', { a: mine.length, b: closet.filter((a) => a.slot === sl.id).length })} className="mb-2 mt-4" />
              {mine.length ? (
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-5 wide:grid-cols-6">
                  {mine.map((a) => {
                    const on = kit[sl.id] === a.id
                    return (
                      <button key={a.id} aria-pressed={on} onClick={() => wear({ ...kit, [sl.id]: on ? 'yok' : a.id })} className={`${cardCls(on, true, false, on)} !gap-0.5 !p-1`} title={on ? t('Çıkar') : t('Giy')}>
                        {tick(on)}
                        <Portrait transparent id={hero} scarf={scarf.id === 'al' ? null : scarf} accessory={{ ...kit, [sl.id]: a.id }} className="w-[52px] max-sm:w-[46px] short:w-[40px]" />
                        <span className="text-center text-[11px] font-semibold leading-tight text-cream">{nameOf(a)}</span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p className="text-[13px] text-muted">{t('Henüz bu yuvada bir parçan yok.')}</p>
              )}
            </div>
          )
        })}
      </>
    )
  }

  /** bir görünüm seçeneğinin kartı (portreli kart, yazı kartı ya da renk yuvarlağı) */
  const lookCard = (axis: Axis, o: LookOption) => {
    const def = axisDef(axis)
    const kind = AXIS_KIND[axis]
    const mine = lookMine(axis, o)
    const reach = o.price > 0 && wallet >= priceOf(o, axis)
    const on = sel(axis) === o.id
    const wearing = (kit.look?.[axis] ?? def.base) === o.id
    const price = t('{n} Parça', { n: priceOf(o, axis) })
    const badges = badgeRow(badgesOf(o, `l:${axis}:${o.id}`))
    if (kind === 'card') {
      return (
        <button key={o.id} aria-pressed={on} onClick={() => pickLook(axis, o.id)} className={cardCls(on, mine, reach, wearing)}>
          {tick(wearing)}
          {badges}
          <Portrait transparent id={hero} scarf={scarf.id === 'al' ? null : scarf} accessory={{ ...draft, look: normalizeLook(hero, { ...draft.look, [axis]: o.id }) }} face={axis !== 'oc' && axis !== 'op'} className={`${axis !== 'oc' && axis !== 'op' ? 'w-[86px]' : 'w-[72px]'} max-sm:w-[58px] short:w-[50px] ${mine ? '' : 'opacity-80'}`} />
          <span className="text-center text-[13px] font-semibold leading-tight text-cream">{nameOf(o)}</span>
          {pill(wearing, mine, reach, price, t('Senin'))}
        </button>
      )
    }
    if (kind === 'text') {
      return (
        <button key={o.id} aria-pressed={on} onClick={() => pickLook(axis, o.id)} className={`${cardCls(on, mine, reach, wearing)} min-h-[56px] justify-center`}>
          {tick(wearing)}
          {badges}
          {(axis === 'st' || axis === 'rs' || axis === 'dn') && <FigureThumb id={hero} scarf={scarf.id === 'al' ? null : scarf} kit={draft} stance={axis === 'st' ? o.id : undefined} run={axis === 'rs' ? o.id : undefined} dance={axis === 'dn' && isDance(o.id) ? o.id : undefined} className={`${styles.figure} ${styles.stance} ${mine ? '' : 'opacity-80'}`} />}
          <span className="text-center text-[13px] font-semibold leading-tight text-cream">{nameOf(o)}</span>
          {pill(wearing, mine, reach, price, t('Senin'))}
        </button>
      )
    }
    return (
      <button key={o.id} aria-pressed={on} aria-label={nameOf(o)} onClick={() => pickLook(axis, o.id)} className={`${cardCls(on, mine, reach, wearing)} !gap-0.5 !p-1.5`}>
        {tick(wearing)}
        <span className="relative block h-7 w-7 rounded-full border-2 border-ink shadow-[inset_-3px_-3px_0_rgba(0,0,0,0.18),inset_2px_2px_0_rgba(255,255,255,0.25)]" style={{ background: o.swatch ?? 'conic-gradient(#efb440, #2fb3c0, #d83c36, #efb440)' }}>
          {!mine && !reach && <span className="absolute -right-1.5 -top-1.5 text-[11px]">🔒</span>}
        </span>
        <span className="text-center text-[12px] font-semibold leading-tight text-cream">{nameOf(o)}</span>
        <span className={`text-[11px] leading-none ${reach ? 'text-gold' : 'text-muted'}`}>{wearing || mine ? '\u00a0' : price}</span>
      </button>
    )
  }

  /** bir görünüm ekseninin seçicisi; kıyafet renklerinde "Özel Renk" kutucuğu ve seçici eklenir */
  const axisPicker = (axis: Axis) => {
    const def = axisDef(axis)
    const kind = AXIS_KIND[axis]
    const all = optionsFor(hero, axis)
    const mineN = all.filter((o) => lookMine(axis, o)).length
    const list = sortBy(all.filter((o) => keep(lookMine(axis, o), o.price > 0 && wallet >= priceOf(o, axis))), (o) => priceOf(o, axis))
    const customAxis = (CUSTOM_COLOR_AXES as readonly string[]).includes(axis) && show === 'all'
    if (!list.length && !customAxis) return null
    const current = sel(axis)
    const customOn = isCustomColor(current)
    const lockOpen = customAxis && customOwned(owned, hero, axis as CustomColorAxis)
    const customWorn = isCustomColor(kit.look?.[axis] ?? '')
    const seed = normalizeHex(opt(axis, current)?.swatch ?? '') ?? '#c8553d'
    return (
      <div key={axis} className={`mb-3 ${styles.axis}`} data-axis={axis}>
        <SectionTitle title={nameOf(def)} note={t('{a}/{b} Senin', { a: mineN, b: all.length })} className="mb-2" />
        <div className={kind === 'swatch' ? 'grid grid-cols-4 gap-1.5 sm:grid-cols-5' : kind === 'text' ? 'grid grid-cols-3 gap-1.5 wide:grid-cols-4' : 'grid grid-cols-3 gap-2 max-sm:gap-1.5 wide:grid-cols-4'}>
          {list.map((o) => lookCard(axis, o))}
          {customAxis && (
            <button aria-pressed={customOn} onClick={() => pickLook(axis, customOn ? current : seed)} className={`${cardCls(customOn, lockOpen, true, customWorn)} !gap-0.5 !p-1.5`} title={t('Kendi rengini yap')}>
              {tick(customWorn)}
              <span className="relative block h-7 w-7 rounded-full border-2 border-ink shadow-[inset_-3px_-3px_0_rgba(0,0,0,0.18),inset_2px_2px_0_rgba(255,255,255,0.25)]" style={{ background: customOn ? current : 'conic-gradient(#d83c36, #efb440, #7bc043, #2fb3c0, #7a5cc8, #d83c36)' }}>
                {!lockOpen && <span className="absolute -right-1.5 -top-1.5 text-[11px]">🔒</span>}
              </span>
              <span className="text-center text-[12px] font-semibold leading-tight text-cream">{t('Özel Renk')}</span>
              {!lockOpen && <span className={`text-[11px] leading-none ${wallet >= CUSTOM_COLOR_PRICE ? 'text-gold' : 'text-muted'}`}>{t('{n} Parça', { n: CUSTOM_COLOR_PRICE })}</span>}
            </button>
          )}
        </div>
        {customAxis && customOn && <CustomColorEditor value={current} locked={lockOpen} label={nameOf(def)} t={t} onChange={(c) => pickLook(axis, c)} />}
      </div>
    )
  }

  /** hazır renk kombini: üst + alt (+ desen) uygulanmış canlı portre, iki renk şeridi, durum rozeti */
  const colorOf = (axis: 'oc' | 'bc', id: string) => (isCustomColor(id) ? id : opt(axis, id)?.swatch ?? '#888')
  const tryPreset = (p: ColorPreset) => {
    clearPreview()
    setDrafts((d) => ({ ...d, [hero]: { ...d[hero], look: applyPreset(hero, d[hero].look, p) } }))
    setCollection(p)
    setNote('')
  }
  const presetCard = (p: ColorPreset) => {
    const st = presetStatus(hero, p, owned)
    const on = presetActive(draft.look, p)
    const wearing = presetActive(kit.look, p)
    const reach = !st.complete && wallet >= st.price
    return (
      <button key={p.id} aria-pressed={on} onClick={() => tryPreset(p)} className={cardCls(on, st.complete, reach, wearing)} aria-label={`${presetName(p)}${st.complete ? '' : ` · ${t('{n} Parça', { n: st.price })}`}`}>
        {tick(wearing)}
        {isSeasonal(p) && <span className={styles.badges}><span>{t('Yılbaşı')}</span></span>}
        <FigureThumb id={hero} scarf={scarf.id === 'al' ? null : scarf} kit={{ ...draft, look: applyPreset(hero, draft.look, p) }} className={`${styles.figure} ${st.complete ? '' : 'opacity-80'}`} />
        <span className={styles.duo} aria-hidden>
          <i style={{ background: colorOf('oc', p.oc) }} />
          <i style={{ background: colorOf('bc', p.bc) }} />
        </span>
        <span className="text-center text-[13px] font-semibold leading-tight text-cream">{presetName(p)}</span>
        {pill(wearing, st.complete, reach, t('{n} Parça', { n: st.price }), t('Senin'))}
      </button>
    )
  }
  /** aksesuar kartı (yuva sekmeleri, Yılbaşı ve arama sonuçları ortak) */
  const accCard = (a: Accessory | null, slot: Slot) => {
    const id: AccessoryId = a ? a.id : 'yok'
    const mine = !a || isMine(a)
    const reach = !!a && a.seals === undefined && wallet >= priceOf(a)
    const on = draft[slot] === id
    const wearing = kit[slot] === id
    return (
      <button key={`${slot}:${id}`} aria-pressed={on} onClick={() => pick(slot, id)} className={cardCls(on, mine, reach, wearing)}>
        {tick(wearing)}
        {a && badgeRow(badgesOf(a, `a:${a.id}`, a.seals !== undefined))}
        <Portrait transparent id={hero} scarf={scarf.id === 'al' ? null : scarf} accessory={{ ...draft, [slot]: id }} face={slot !== 'back'} className={`${slot === 'back' ? 'w-[72px]' : 'w-[86px]'} max-sm:w-[58px] short:w-[50px] ${mine ? '' : 'opacity-80'}`} />
        <span className="text-center text-[13px] font-semibold leading-tight text-cream">{a ? nameOf(a) : t('Yok')}</span>
        {pill(wearing, mine, reach, a ? (a.seals !== undefined ? t('{n} Mühür', { n: a.seals }) : priceLabel(a)) : '', a ? t('Senin') : t('Boş'))}
      </button>
    )
  }

  const lookTab = LOOK_TABS.find((x) => x.id === tab)
  const catName = (c: ShopCategory) => CATEGORY_NAME[c][lng === 'en' ? 1 : 0]
  const tabName = (id: Tab) => (id === 'head' || id === 'face' || id === 'back' ? nameOf(SLOTS.find((x) => x.id === id)!) : TAB_NAME[id][lng === 'en' ? 1 : 0])
  const subTabs = tabsOf(cat, festive)
  const focusTab = (list: HTMLElement | null, i: number) => list?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[i]?.focus()
  /** ←/→/Home/End: aynı sıradaki sekmeler arasında gezinir (alt sekmeler ve kategoriler) */
  const navigate = (event: React.KeyboardEvent, ids: readonly string[], current: string, go: (id: string) => void) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    const at = ids.indexOf(current)
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? ids.length - 1 : (at + step + ids.length) % ids.length
    if (next === at) return
    event.preventDefault()
    event.stopPropagation()
    go(ids[next])
    focusTab(event.currentTarget as HTMLElement, next)
  }
  const searching = query.trim().length > 0
  const hits = useMemo(() => (query.trim() ? searchCloset(hero, query) : []), [hero, query])
  /** vitrin kartı: öğe deneme kombininde, eski fiyat çizili, indirimli fiyat altın */
  const dealCard = (d: Deal, i: number) => {
    const a = d.kind === 'acc' ? ACCESSORIES.find((x) => x.id === d.id) : undefined
    const o = d.kind === 'look' ? opt(d.axis, d.id) : undefined
    const mine = a ? isMine(a) : d.kind === 'look' && o ? lookMine(d.axis, o) : false
    const on = dealAt === i
    const wearing = a ? kit[a.slot] === a.id : d.kind === 'look' && (kit.look?.[d.axis] ?? axisDef(d.axis).base) === d.id
    const preview: Kit = d.kind === 'acc' && a ? { ...draft, [a.slot]: a.id } : d.kind === 'look' ? { ...draft, look: normalizeLook(hero, { ...draft.look, [d.axis]: d.id }) } : draft
    const name = a ? nameOf(a) : o ? nameOf(o) : ''
    const place = a ? SLOTS.find((x) => x.id === a.slot) : d.kind === 'look' ? axisDef(d.axis) : undefined
    return (
      <button key={`${d.kind}:${d.id}`} aria-pressed={on} onClick={() => (a ? pick(a.slot, a.id) : d.kind === 'look' && pickLook(d.axis, d.id))} className={`${cardCls(on, mine, wallet >= d.sale, wearing)} ${styles.offer}`}>
        {tick(wearing)}
        <span className={styles.offerArt}>
          <ShopBackdrop id={i ? 'kervanci' : 'salda'} />
          <Portrait transparent id={hero} scarf={scarf.id === 'al' ? null : scarf} accessory={preview} className={styles.offerPortrait} />
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          {place && <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">{nameOf(place)}</span>}
          <span className="font-display text-[17px] leading-tight text-cream">{name}</span>
          {mine ? (
            pill(wearing, true, false, '', t('Senin'))
          ) : (
            <span className="flex items-baseline gap-2">
              <s className="text-[13px] text-muted">{t('{n} Parça', { n: d.price })}</s>
              <strong className={`text-[15px] ${wallet >= d.sale ? 'text-gold' : 'text-muted'}`}>{t('{n} Parça', { n: d.sale })}</strong>
            </span>
          )}
        </span>
      </button>
    )
  }
  // süzülmüş listeler: yuvanın parçaları ("Yok" yalnız Hepsi ve Senin'de) ve setler
  const slotItems = tab === 'head' || tab === 'face' || tab === 'back' ? closet.filter((a) => a.slot === tab && keep(isMine(a), a.seals === undefined && wallet >= priceOf(a))) : []
  const slotList: (Accessory | null)[] = [...(show === 'afford' ? [] : [null]), ...sortBy(slotItems, (a) => (a.seals !== undefined ? 999 : priceOf(a)))]
  const setList = sortBy(
    heroSets.filter((x) => {
      const st = setStatus(hero, x, owned, seals)
      return keep(st.complete, setReach(st))
    }),
    (x) => setStatus(hero, x, owned, seals).price,
  )
  /** süzgeçte bir şey kalmayınca: neden ve ne yapılır */
  const empty = (
    <p className="border-2 border-dashed border-line px-3 py-4 text-center text-[13px] leading-snug text-muted">
      {show === 'afford' ? t('Bu sekmede bütçene uygun ürün yok.') : t('Bu sekmeden henüz bir ürün almadın.')}
    </p>
  )
  /** arama sonucu kartı: aksesuar, görünüm seçeneği, set ya da hazır renk kombini */
  const hitCard = (h: Hit) => {
    if (h.kind === 'acc') {
      const a = ACCESSORIES.find((x) => x.id === h.id)
      return a ? accCard(a, a.slot) : null
    }
    if (h.kind === 'look') {
      const o = opt(h.axis, h.id)
      return o ? <div key={`${h.axis}:${h.id}`} className={styles.hit}><span>{nameOf(axisDef(h.axis))}</span>{lookCard(h.axis, o)}</div> : null
    }
    if (h.kind === 'set') {
      const set = heroSets.find((x) => x.id === h.id)
      return set ? setCard(set) : null
    }
    const p = COLOR_PRESETS.find((x) => x.id === h.id)
    return p ? presetCard(p) : null
  }
  /** Renkler: hazır kombinler, üst ve alt renk yan yana, desen */
  const colorsView = () => {
    const presets = presetsFor(hero).filter((p) => show === 'all' || (show === 'mine' ? presetStatus(hero, p, owned).complete : !presetStatus(hero, p, owned).complete && wallet >= presetStatus(hero, p, owned).price))
    const sorted = sortBy(presets, (p) => presetStatus(hero, p, owned).price)
    return (
      <>
        {sorted.length > 0 && (
          <div className="mb-3">
            <SectionTitle title={t('Hazır Kombinler')} note={t('Dokun, dene, al')} className="mb-2" />
            <div className="grid grid-cols-3 gap-2 max-sm:gap-1.5 wide:grid-cols-4">{sorted.map(presetCard)}</div>
          </div>
        )}
        <div className={styles.pair}>{(['oc', 'bc'] as const).map(axisPicker)}</div>
        {axisPicker('op')}
        {!sorted.length && show !== 'all' && !optionsFor(hero, 'oc').length ? empty : null}
      </>
    )
  }
  /** Yılbaşı koleksiyonu: sezon işaretli parçalar, setler ve renk kombinleri */
  const festiveView = () => {
    const f = festiveItems(hero)
    return (
      <>
        <SectionTitle title={t('Yılbaşı Koleksiyonu')} note={t('20 Aralık - 6 Ocak')} className="mb-2" />
        {f.accessories.length + f.sets.length + f.presets.length === 0 && <p className="border-2 border-dashed border-line px-3 py-4 text-center text-[13px] leading-snug text-muted">{t('Yılbaşı parçaları kış boyunca buraya gelir. Şimdilik Setler ve Vitrin\'e göz at.')}</p>}
        {f.accessories.length > 0 && <div className="mb-3 grid grid-cols-3 gap-2 max-sm:gap-1.5 wide:grid-cols-4">{f.accessories.map((a) => accCard(a, a.slot))}</div>}
        {f.sets.length > 0 && <div className={`mb-3 ${styles.sets}`}>{f.sets.map(setCard)}</div>}
        {f.presets.length > 0 && (
          <>
            <SectionTitle title={t('Yılbaşı Renkleri')} className="mb-2" />
            <div className="grid grid-cols-3 gap-2 max-sm:gap-1.5 wide:grid-cols-4">{f.presets.map(presetCard)}</div>
          </>
        )}
      </>
    )
  }
  /** Kombin Öner, Karşılaştır, Denemeyi Bırak: masaüstünde yazılı düğmeler, telefonda sahne üstünde simgeler */
  const trialButtons = (
    <>
      <button onClick={mix} aria-label={t('Kombin Öner')} title={t('Sadece dolabındaki parçalarla yeni bir kombin dene.')}>
                  <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M2 5h2c5 0 6 10 11 10h3m-3-3 3 3-3 3M2 15h2c2 0 3-1 4-2.5m4-5C13 6 14 5 16 5h2m-3-3 3 3-3 3" />
                  </svg>
                  <span className={styles.mixLabel}>{t('Kombin Öner')}</span>
                </button>
                {changed && (
                  <>
                    <button aria-pressed={compare} onClick={() => (setCompare((v) => !v), setConfirm(null))} aria-label={t('Üstündekiyle Karşılaştır')} title={t('Üstündekiyle Karşılaştır')}>
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                        <path d="M10 1v18M7 4H3v12h4M13 4h4v12h-4" />
                      </svg>
                      <span>{t('Karşılaştır')}</span>
                    </button>
                    <button aria-label={t('Denemeyi Bırak')} title={t('Denediklerini bırakır, takılı kombine döner')} onClick={() => {
                      clearPreview()
                      setDrafts((d) => ({ ...d, [hero]: kit }))
                      setNote('')
                    }}>
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M3 3v5h5M3 8a7.3 7.3 0 1 1 .6 5" />
                      </svg>
                    </button>
                  </>
                )}
    </>
  )
  /** yolcu seçimi: yalnız yuvarlak portre çipleri (ad yok; ad ve kilit koşulu etiket ve ipucunda) */
  const pickHero = (id: CharacterId) => {
    const need = unlockNeed(id, best, lng === 'en')
    if (need) return setNote(`${CHARACTERS[id].name} · ${need.text}${need.progress ? ` · ${need.progress}` : ''}`)
    if (id !== hero) (setNote(''), onHero(id))
  }
  const chipKey = (e: React.KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const open = CHARACTER_IDS.filter((id) => heroOpen(id, best))
    const at = Math.max(0, open.indexOf(hero))
    const next = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? open[(at + open.length - 1) % open.length] : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? open[(at + 1) % open.length] : /^[1-7]$/.test(e.key) ? CHARACTER_IDS[Number(e.key) - 1] : null
    if (!next) return
    e.preventDefault()
    e.stopPropagation()
    pickHero(next)
    ;(e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-hero="${next}"]`)?.focus()
  }
  const chips = (
    <div className={styles.chips} role="radiogroup" aria-label={t('Karakter')} onKeyDown={chipKey}>
      {CHARACTER_IDS.map((id) => {
        const need = unlockNeed(id, best, lng === 'en')
        const label = need ? `${CHARACTERS[id].name}, ${t('Kilitli')}: ${need.text}${need.progress ? ` (${need.progress})` : ''}` : CHARACTERS[id].name
        return (
          <button key={id} type="button" role="radio" aria-checked={hero === id} aria-disabled={need ? true : undefined} aria-label={label} title={label} data-hero={id} tabIndex={hero === id ? 0 : -1} onClick={() => pickHero(id)} className={`${styles.chip} ${need ? styles.chipLocked : ''}`}>
            <PortraitHead id={id} scarf={scarfFor(id)} accessory={drafts[id]} />
            {need && (
              <svg aria-hidden className={styles.chipLock} width="14" height="16" viewBox="0 0 16 18" fill="none">
                <path d="M4 8V6a4 4 0 0 1 8 0v2" stroke="currentColor" strokeWidth="2" />
                <rect x="1" y="7" width="14" height="10" rx="3" fill="currentColor" />
              </svg>
            )}
          </button>
        )
      })}
    </div>
  )
  const actionNode = changed && compare ? <button className="pixel-btn w-full justify-center" onClick={() => setCompare(false)}><BtnIcon kind="shirt" />{t('Denemeye Dön')}</button> : action
  const nextMode = () => setMode((m) => MODES[(MODES.indexOf(m) + 1) % MODES.length])

  return (
    <Overlay>
      <div className={`rise pixel-panel no-kilim ${styles.shop}`}>
        {how && <HowToEarn onClose={() => setHow(false)} onTasks={onTasks} />}
        <header className={styles.head}>
          <h2 className="font-display">{t('Mağaza')}</h2>
          <button type="button" className={styles.wallet} onClick={() => setHow(true)} title={t('Parça Nasıl Kazanılır')} aria-label={`${t('{n} Parça', { n: wallet })} · ${t('Parça Nasıl Kazanılır')}`}>
            <Collectible name="pouch" size={24} />
            {t('{n} Parça', { n: wallet })}
          </button>
          {affordTotal > 0 && (
            <button onClick={showAfford} className={styles.afford} title={t('Alabileceklerini göster')} aria-label={t('{n} Öğeye Yetiyor', { n: affordTotal })}>
              <span>{t('{n} Öğeye Yetiyor', { n: affordTotal })}</span>
              <span aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                  <path d="M3 4h9l9 9-8 8-10-10Z"/><circle cx="8" cy="9" r="1.2"/>
                </svg>
                {affordTotal}
              </span>
            </button>
          )}
          <button data-back className="pixel-btn back-btn ml-auto shrink-0 whitespace-nowrap" onClick={onBack}>
            {ic(t('← Geri'))}
          </button>
        </header>

        <div ref={layoutRef} className={styles.layout} data-shrunk={portrait && shrunk ? '' : undefined} onScroll={portrait ? (e) => { const y = e.currentTarget.scrollTop; setShrunk((c) => (c ? y > 4 : y > 40)) } : undefined}>
          <section className={styles.studio} aria-label={t('Önizlemede Dene')}>
            <div className={styles.stage}>
              <ShopBackdrop id={compare || !colSet ? undefined : colSet.id} festive={festive} />
              <span className={styles.spot} aria-hidden />
              <span className={styles.floor} aria-hidden />
              <span key={kitKey(draft)} className={styles.spark} aria-hidden />
              <div className={styles.stageTitle} aria-live="polite">
                <div>
                  <span>{compare ? t('Önce · Sonra') : collection ? CHARACTERS[hero].name : (focusName && focusPlace ? nameOf(focusPlace) : t('Karakter'))}</span>
                  <strong>{compare || !focusName ? CHARACTERS[hero].name : focusName}</strong>
                  {!compare && !collection && focusSets.length > 0 && <small className={styles.member}>{t('Set: {names}', { names: focusSets.map(nameOf).join(', ') })}</small>}
                </div>
                {!compare && !collection && focusName && pill(focusWearing, focusMine, focusReach, focusPrice, t('Senin'))}
              </div>
              <div className={`${styles.turnWrap} ${zoom ? styles.zoomed : ''}`}>
                <HeroTurntable hero={hero} kit={draft} scarf={scarf.id === 'al' ? null : scarf} mode={mode} spin={spin} onStopSpin={() => setSpin(false)} label={t('Karakteri Döndür')} className={styles.turn} />
              </div>
              {compare && (
                <div className={styles.versus} role="group" aria-label={t('Önce · Sonra')}>
                  {([[kit, t('Üstünde')], [draft, t('Deneme')]] as const).map(([k, label]) => (
                    <figure key={label}>
                      <Portrait transparent id={hero} scarf={scarf.id === 'al' ? null : scarf} accessory={k} className={styles.versusPortrait} />
                      <figcaption>{label}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
              <div className={styles.motion}>
                <div role="group" aria-label={t('Önizleme Pozu')}>
                  {MODES.map((m) => (
                    <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{t(MODE_NAME[m])}</button>
                  ))}
                </div>
                <button onClick={nextMode} title={t('Önizleme Pozu')}>{t(MODE_NAME[mode])}</button>
                <button aria-pressed={spin} aria-label={t('Döndür')} onClick={() => setSpin((v) => !v)} title={t('Sürükle ya da ←/→ ile döndür')}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M10 17c-5-.4-8-2.2-8-5 0-7 20-7 20 0 0 2-2 3.7-5.5 4.5M7 13.5l3.5 3.6-4 2.9" />
                  </svg>
                  <span>{t('Döndür')}</span>
                </button>
                <button aria-pressed={zoom} onClick={() => setZoom((v) => !v)} title={t('Portre ile tam boy arasında yakınlaştır')}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                    <circle cx="10.5" cy="10.5" r="6.5" />
                    <path d="M15.5 15.5 21 21M10.5 8v5M8 10.5h5" />
                  </svg>
                  <span>{zoom ? t('Tam Boy') : t('Yakın')}</span>
                </button>
              </div>
              {compactUi && <div className={styles.stageIcons}>{trialButtons}</div>}
              {compactUi && chips}
            </div>
            {!compactUi ? (
              <div className={styles.tools}>
                {chips}
                <div className={styles.trial}>
                  {trialButtons}
                </div>
                <div className={styles.action}>{actionNode}</div>
              </div>
            ) : !portrait ? (
              <div className={styles.tools}>
                <div className={styles.action}>{actionNode}</div>
              </div>
            ) : null}
            {note && <p className={styles.note} role="status">{note}</p>}
          </section>

          <div className={styles.catalog}>
            <div className={styles.nav}>
            <div className={styles.cats} role="tablist" aria-label={t('Kategoriler')} onKeyDown={(e) => navigate(e, SHOP_CATEGORIES, cat, (id) => setTab(landingTab(id as ShopCategory, festive, lastTab[id as ShopCategory])))}>
              {SHOP_CATEGORIES.map((c) => (
                <button key={c} role="tab" id={`cat-${c}`} tabIndex={cat === c ? 0 : -1} aria-selected={cat === c} onClick={() => (setTab(landingTab(c, festive, lastTab[c])), setConfirm(null))}>
                  {catName(c)}
                  {festive && c === 'featured' && <span className={styles.festiveDot} aria-hidden />}
                </button>
              ))}
            </div>
            <div className={styles.subRow}>
            {subTabs.length > 1 && compactUi && !portrait && (
              <div className={styles.tabMenu} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMenuOpen(false) }} onKeyDown={(e) => { if (e.key === 'Escape' && menuOpen) { e.preventDefault(); e.stopPropagation(); setMenuOpen(false) } }}>
                <button className={styles.tabMenuBtn} aria-haspopup="true" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
                  {tabName(tab)} <span aria-hidden>▾</span>
                </button>
                {menuOpen && (
                  <div className={styles.tabMenuList} role="group" aria-label={catName(cat)}>
                    {subTabs.map((id) => (
                      <button key={id} aria-pressed={tab === id} onClick={() => (setTab(id), setConfirm(null), setMenuOpen(false))}>
                        {tabName(id)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {subTabs.length > 1 && !(compactUi && !portrait) && (
              <div ref={tabsRef} className={styles.tabs} role="tablist" aria-label={catName(cat)} onKeyDown={(e) => navigate(e, subTabs, tab, (id) => setTab(id as Tab))}>
                {subTabs.map((id) => (
                  <button key={id} role="tab" id={`shop-${id}`} aria-controls="shop-list" tabIndex={tab === id ? 0 : -1} aria-selected={tab === id} onClick={() => (setTab(id), setConfirm(null))}>
                    {tabName(id)}
                    {id === 'yilbasi' && <span className={styles.festiveDot} aria-hidden />}
                  </button>
                ))}
              </div>
            )}
            {portrait && (
              <button className={styles.searchToggle} aria-pressed={searchOpen || searching} aria-label={t('Mağazada Ara')} title={t('Mağazada Ara')} onClick={() => (searching ? setQuery('') : null, setSearchOpen((v) => !v))}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m16 16 5 5" />
                </svg>
              </button>
            )}
            </div>
            {(!portrait || searchOpen || searching) && <div className={styles.searchRow}>
              <label className={styles.search}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m16 16 5 5" />
                </svg>
                <input
                  ref={searchRef}
                  type="text"
                  inputMode="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  spellCheck={false}
                  value={query}
                  placeholder={t('Ara: ad, renk, set…')}
                  aria-label={t('Mağazada Ara')}
                  onChange={(e) => (setQuery(e.target.value), setConfirm(null))}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && query) {
                      e.preventDefault()
                      e.stopPropagation()
                      setQuery('')
                    }
                  }}
                />
                {query && (
                  <button type="button" aria-label={t('Aramayı Temizle')} onClick={() => setQuery('')}>
                    ✕
                  </button>
                )}
              </label>
              {filtered && !searching && (
                <div className={styles.filters}>
                  <div className="seg !m-0 min-w-0 flex-1" role="group" aria-label={t('Süzgeç')}>
                    {SHOWS.map((x) => (
                      <button key={x.id} aria-pressed={show === x.id} onClick={() => setShow(x.id)} className="!min-h-[30px] flex-1 !px-1.5 text-[12px]">
                        {t(x.name)}
                        {x.id === 'afford' ? ` · ${affordOf(tab)}` : ''}
                      </button>
                    ))}
                  </div>
                  <button aria-pressed={cheap} onClick={() => setCheap((v) => !v)} className="min-h-[30px] shrink-0 px-2 text-[12px] font-semibold" title={t('Fiyata göre sırala')}>
                    {t('Ucuzdan')} ↑
                  </button>
                </div>
              )}
            </div>}
            <div className={styles.crumbs}>
              <nav aria-label={t('Konum')}>
                <ol>
                  {(searching ? [t('Arama'), `“${query.trim()}”`] : [catName(cat), ...(subTabs.length > 1 ? [tabName(tab)] : [])]).map((c, i, all) => (
                    <li key={i} aria-current={i === all.length - 1 ? 'location' : undefined}>
                      {c}
                    </li>
                  ))}
                </ol>
              </nav>
              {!searching && <p>{t(TAB_HINT[tab])}</p>}
            </div>
            </div>
            <div ref={listRef} role="tabpanel" id="shop-list" aria-labelledby={`shop-${tab}`} className={`overlay-scroll ${styles.list}`}>
              {searching ? (
                hits.length ? (
                  <div className={styles.results}>{hits.map(hitCard)}</div>
                ) : (
                  <p className="border-2 border-dashed border-line px-3 py-4 text-center text-[13px] leading-snug text-muted">{t('“{q}” için sonuç yok. Başka bir ad ya da renk dene.', { q: query.trim() })}</p>
                )
              ) : lookTab ? (
                lookTab.id === 'colors' ? (
                  colorsView()
                ) : lookTab.axes.some((ax) => optionsFor(hero, ax).some((o) => keep(lookMine(ax, o), o.price > 0 && wallet >= priceOf(o, ax)))) ? (
                  lookTab.axes.map(axisPicker)
                ) : (
                  empty
                )
              ) : tab === 'yilbasi' ? (
                festiveView()
              ) : tab === 'dolap' ? (
                closetView()
              ) : tab === 'setler' ? (
                <>
                  {setList.length ? <div className={styles.sets}>{setList.map(setCard)}</div> : empty}
                  <p className="mt-2 text-[12px] leading-snug text-muted">{t('Yalnızca eksik parçalar için ödeme yaparsın.')}</p>
                </>
              ) : tab === 'vitrin' ? (
                <div className={styles.dealPage}>
                  <SectionTitle title={t('Günün Vitrini')} note={t('%{n} indirim · gece yarısı yenilenir', { n: 35 })} className="mb-2" />
                  <div className={styles.deals}>{deals[hero].map(dealCard)}</div>
                </div>
              ) : tab === 'scarf' ? (
                <>
                  <SectionTitle title={t('Atkı Rengi')} note={t('Nazar boncuğu buldukça açılır')} className="mb-2" />
                  <div className="grid grid-cols-3 gap-2 max-sm:gap-1.5 wide:grid-cols-4">
                    {SCARVES.map((sc) => {
                      const open = charms >= sc.need
                      const on = scarfId === sc.id
                      const col = scarfOf(sc)
                      return (
                        <button key={sc.id} disabled={!open} aria-pressed={on} onClick={() => onScarf(hero, sc.id)} className={cardCls(on, open, false, on)}>
                          {tick(on)}
                          <Portrait transparent id={hero} scarf={sc.id === 'al' ? null : col} accessory={draft} className="w-[64px] max-sm:w-[54px] short:w-[48px]" />
                          <span className="text-center text-[13px] font-semibold leading-tight text-cream">{nameOf(sc)}</span>
                          {on ? <span className={`shop-pill ${styles.onBody}`}>{t('Takılı')}</span> : open ? <span className="shop-pill text-teal">{t('Açık')}</span> : <span className="shop-pill text-muted">🔒 {t('{n} nazar', { n: sc.need })}</span>}
                        </button>
                      )
                    })}
                  </div>
                  {/* ödül atkıları: Haftalık Sandık ve Sezon Yolu; kazanılan kalıcı, kilitli olan nereden geldiğini söyler */}
                  <SectionTitle title={t('Ödül Atkıları')} note={t('{a}/{b} Kazanıldı', { a: REWARD_SCARVES.filter((sc) => rewardScarves.has(sc.id)).length, b: REWARD_SCARVES.length })} className="mb-2 mt-4" />
                  <div className="grid grid-cols-3 gap-2 max-sm:gap-1.5 wide:grid-cols-4">
                    {REWARD_SCARVES.filter((sc) => rewardScarves.has(sc.id)).map((sc) => {
                      const on = scarfId === sc.id
                      return (
                        <button key={sc.id} aria-pressed={on} onClick={() => onScarf(hero, sc.id)} className={cardCls(on, true, false, on)}>
                          {tick(on)}
                          <Portrait transparent id={hero} scarf={sc} accessory={draft} className="w-[64px] max-sm:w-[54px] short:w-[48px]" />
                          <span className="text-center text-[13px] font-semibold leading-tight text-cream">{nameOf(sc)}</span>
                          {on ? <span className={`shop-pill ${styles.onBody}`}>{t('Takılı')}</span> : <span className="shop-pill text-teal">{t('Açık')}</span>}
                        </button>
                      )
                    })}
                  </div>
                  <p className="mt-2 text-[12px] leading-snug text-muted">{t('Haftalık Sandık ve Sezon Yolu ile yeni renkler aç.')}</p>
                </>
              ) : (
                <>
                  <SectionTitle title={nameOf(SLOTS.find((x) => x.id === tab)!)} note={t('{a}/{b} Senin', { a: closet.filter((a) => a.slot === tab && isMine(a)).length, b: closet.filter((a) => a.slot === tab).length })} className="mb-2" />
                  {slotList.length ? <div className="grid grid-cols-3 gap-2 max-sm:gap-1.5 wide:grid-cols-4">
                    {slotList.map((a) => accCard(a, tab as Slot))}
                  </div> : empty}
                </>
              )}
            </div>
            {guide > 0 && (
              <aside className={styles.guide} role="dialog" aria-label={t('Mağaza Rehberi')}>
                <p className={styles.guideStep}>{t('İpucu {a}/{b}', { a: guide, b: 3 })}</p>
                <p>{[t('Üstteki kategorilerden ve alttaki sekmelerden gez; arama kutusu adı ya da rengi bulur.'), t('Bir öğeye dokun: solda hemen üstünde görürsün. Denemek parasızdır.'), t('Beğendin mi Al ve Giy; Karşılaştır önce ve sonrayı yan yana gösterir.')][guide - 1]}</p>
                <div>
                  <button className="pixel-btn" onClick={endGuide}><BtnIcon kind="next" />{t('Atla')}</button>
                  <button className="pixel-btn primary" onClick={() => (guide < 3 ? setGuide(guide + 1) : endGuide())} autoFocus><BtnIcon kind="check" />{guide < 3 ? t('Sonraki') : t('Tamam')}</button>
                </div>
              </aside>
            )}
          </div>
        </div>
        {portrait && <div className={styles.actionBar}>{actionNode}</div>}
      </div>
    </Overlay>
  )
}
