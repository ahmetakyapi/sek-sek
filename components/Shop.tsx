'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Portrait from '@/components/Portrait'
import { Overlay, SectionTitle, ic } from '@/components/ui'
import { HEROES, NO_KIT, SLOTS, forHero, hasAccessory, kitFor, kitKey, walletOf, ACCESSORIES, type Accessory, type AccessoryId, type Hero, type Kit, type Slot } from '@/game/accessories'
import { CHARACTERS, type CharacterId } from '@/game/characters'
import HeroPicker from '@/components/HeroPicker'
import { LOOKS } from '@/game/heroDraw'
import HeroTurntable from '@/components/HeroTurntable'
import { LOOK_AXES, axisDef, hasLook, normalizeLook, optionsFor, type Axis, type LookOption } from '@/game/looks'
import type { DemoMode } from '@/game/stance'
import { ALL_SCARVES, REWARD_SCARVES, SCARVES, type Scarf } from '@/lib/extras'
import { type Deal } from '@/lib/gorevler'
import { OUTFIT_SLOTS, bundleStatus, kitParts, outfitKit, outfitOwned, setKit, setStatus, setsFor, wearSet, wearingSet, type OutfitSet, type Outfits, type SetPart } from '@/game/sets'
import { useLang, useT } from '@/lib/i18n'
import { offerIndex, suggestOutfit } from '@/lib/wardrobe'
import Collectible from './Collectible'
import ShopBackdrop from './ShopBackdrop'
import styles from './Shop.module.css'

/** sekmeler: aksesuar yuvaları ve atkı (Kılık), görünüm eksenleri (saç, ten, kıyafet, ifade, duruş) */
type Tab = 'dolap' | 'setler' | 'vitrin' | Slot | 'scarf' | 'hair' | 'skin' | 'outfit' | 'expr' | 'stance'
/** öğe listelerinin süzgeci: hepsi, cüzdanın yettiği (alınmamış), senin olanlar */
type Show = 'all' | 'afford' | 'mine'
const SHOWS: { id: Show; name: string }[] = [
  { id: 'all', name: 'Hepsi' },
  { id: 'afford', name: 'Alabileceklerin' },
  { id: 'mine', name: 'Senin' },
]
const LOOK_TABS: { id: Tab; name: string; nameEn: string; axes: Axis[] }[] = [
  { id: 'hair', name: 'Saç', nameEn: 'Hair', axes: ['hs', 'hc'] },
  { id: 'skin', name: 'Ten ve Göz', nameEn: 'Skin and Eyes', axes: ['sk', 'ey'] },
  { id: 'outfit', name: 'Kıyafet', nameEn: 'Outfit', axes: ['oc', 'op'] },
  { id: 'expr', name: 'İfade', nameEn: 'Expression', axes: ['ex'] },
  { id: 'stance', name: 'Duruş', nameEn: 'Stance', axes: ['st', 'rs'] },
]
/** seçici türü: renk yuvarlağı, portreli kart ya da yazı kartı */
const AXIS_KIND: Record<Axis, 'swatch' | 'card' | 'text'> = { hs: 'card', hc: 'swatch', sk: 'swatch', oc: 'swatch', op: 'card', ey: 'swatch', ex: 'card', st: 'text', rs: 'text' }
const MODES: DemoMode[] = ['dongu', 'dur', 'kos', 'zipla']
const MODE_NAME: Record<DemoMode, string> = { dongu: 'Döngü', dur: 'Dur', kos: 'Koş', zipla: 'Zıpla' }

/** odaktaki şey: bir aksesuar ya da bir görünüm seçeneği (fiyatı, sahipliği ve "Al" düğmesi buna göre) */
type Focus = { k: 'acc'; id: AccessoryId } | { k: 'look'; axis: Axis; id: string }

/** cüzdanın dökümü: parçanın nereden geldiği (game/accessories.ts `earned`) */
export interface WalletParts {
  found: number
  bosses: number
  seals: number
}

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
  onBuyDeal,
  onBuy,
  onBuyLook,
  onBuyBundle,
  outfits,
  onSaveOutfit,
  onWear,
  onBack,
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
  /** Günün Vitrini: her yolcunun bugünkü indirimli öğeleri (lib/gorevler.ts vitrinFor) */
  deals: Record<Hero, Deal[]>
  /** vitrinden indirimli alınanların farkı: cüzdana geri eklenir (walletOf tam fiyatı düşer) */
  refunds: Record<Hero, number>
  /** kazanılmış ödül atkıları (Haftalık Sandık, Sezon Yolu) */
  rewardScarves: Set<string>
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
}) {
  const t = useT()
  const lng = useLang()
  const [tab, setTab] = useState<Tab>('setler')
  const [show, setShow] = useState<Show>('all')
  // fiyata göre sırala (ucuzdan pahalıya); kapalıyken dükkânın kendi sırası
  const [cheap, setCheap] = useState(false)
  // toplu alım onayı: 'draft' (denenen kombin) ya da setin kimliği
  const [confirm, setConfirm] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<Hero, Kit>>(kits)
  const [mode, setMode] = useState<DemoMode>('dongu')
  const [compare, setCompare] = useState(false)
  const [collection, setCollection] = useState<OutfitSet | 'mix' | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  const pickerRef = useRef<HTMLDivElement>(null)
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
    setConfirm(null)
  }, [hero, tab, show, cheap])
  useLayoutEffect(() => {
    const tabs = tabsRef.current
    const heroes = pickerRef.current?.querySelector<HTMLElement>('[role=radiogroup]')
    if (!tabs || !heroes) return
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) revealSelection(entry.target as HTMLElement)
    })
    observer.observe(tabs)
    observer.observe(heroes)
    return () => observer.disconnect()
  }, [])
  useLayoutEffect(() => {
    if (tabsRef.current) revealSelection(tabsRef.current)
    const heroes = pickerRef.current?.querySelector<HTMLElement>('[role=radiogroup]')
    if (heroes) revealSelection(heroes)
  }, [hero, tab, lng])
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
    if (axis === 'st' || axis === 'rs') setMode(axis === 'st' ? 'dur' : 'kos')
    setDrafts((d) => ({ ...d, [hero]: { ...d[hero], look: normalizeLook(hero, { ...d[hero].look, [axis]: id }) } }))
    setFocus({ k: 'look', axis, id })
    setNote('')
  }
  const closet = forHero(hero)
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
    <button className="pixel-btn primary w-full justify-center" disabled={wallet < price} onClick={onClick}>
      {wallet < price ? t('{n} Parça Daha Bul', { n: price - wallet }) : t('Al ve Giy · {n} Parça', { n: price })}
    </button>
  )
  // odaktaki şey bugünün vitrinindeyse indirimli fiyatla alınır
  const dealAt = offerIndex(deals[hero], focus.id, focus.k === 'look' ? focus.axis : undefined)
  const deal = dealAt >= 0 ? deals[hero][dealAt] : undefined
  /** toplu alımın onay kutusu: kaç parça, ne kadar düşer; Onayla / Vazgeç */
  const confirmBox = (n: number, price: number, go: () => void) => (
    <div className="flex flex-col gap-1.5 border-2 border-gold/70 bg-gold/10 p-2" role="group" aria-label={t('Toplu Alımı Onayla')}>
      <p className="text-center text-[13px] leading-snug text-cream">{t('{n} öğe alınacak, cüzdandan {p} Parça düşer.', { n, p: price })}</p>
      <div className="flex gap-1.5">
        <button className="pixel-btn primary flex-1 justify-center py-1.5 text-[13px]" onClick={() => (setConfirm(null), go())}>
          {t('Onayla')}
        </button>
        <button className="pixel-btn flex-1 justify-center py-1.5 text-[13px]" onClick={() => setConfirm(null)}>
          {t('Vazgeç')}
        </button>
      </div>
    </div>
  )
  /** toplu alım düğmesi: yetiyorsa onaya götürür, yetmiyorsa kapalı ve ne kadar eksik olduğunu söyler */
  const bundleBtn = (key: string, st: { missing: SetPart[]; price: number }, label: string, go: () => void, small = false) =>
    confirm === key ? (
      confirmBox(st.missing.length, st.price, go)
    ) : (
      <button
        className={`pixel-btn ${small ? styles.bundle : 'primary'} w-full justify-center`}
        disabled={wallet < st.price}
        onClick={() => setConfirm(key)}
      >
        {wallet < st.price ? t('{n} Parça Daha Bul · {k} Eksik', { n: st.price - wallet, k: st.missing.length }) : label}
      </button>
    )
  // denenen kombinde eksik parça varsa (set denemek, birkaç yuvayı değiştirmek) hepsi tek düğmeyle alınır; tek eksik odaktaki parçaysa onun "Al ve Giy"i yeter
  const one = draftStat.missing[0]
  const onlyFocus = draftStat.missing.length === 1 && (one.kind === 'acc' ? one.id === lockedFocus?.id : focus.k === 'look' && one.axis === focus.axis && one.id === lockedLook?.id)
  const singlePrice = deal?.sale ?? lockedFocus?.price ?? lockedLook?.price ?? 0
  const bulk = changed && draftStat.missing.length >= 1 && !onlyFocus && !draftStat.sealed.length
  const action = bulk ? (
    <>
      {bundleBtn('draft', draftStat, draftStat.missing.length > 1 ? t('Hepsini Al ve Giy · {k} Öğe · {n} Parça', { k: draftStat.missing.length, n: draftStat.price }) : t('Al ve Giy · {n} Parça', { n: draftStat.price }), () => onBuyBundle(hero, draft, true))}
      {confirm !== 'draft' && (lockedFocus || lockedLook) && (lockedFocus ? lockedFocus.seals === undefined : true) && (
        <button
          className="pixel-btn w-full justify-center py-1 text-[12px]"
          disabled={wallet < singlePrice}
          onClick={() => (deal ? onBuyDeal(hero, dealAt) : lockedFocus ? onBuy(hero, lockedFocus.id) : focus.k === 'look' && onBuyLook(hero, focus.axis, lockedLook!.id))}
        >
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
      {missingName ? t('Önce {name} Al', { name: missingName }) : t('Kombini Giy')}
    </button>
  ) : (
    <span className={styles.equipped}>✓ {t('Üstünde')}</span>
  )

  // önizlemenin üstündeki etiket: odaktaki parçanın yeri, adı ve durumu
  const focusPlace = focus.k === 'acc' ? SLOTS.find((x) => x.id === (item ? item.slot : tab)) : axisDef(focus.axis)
  const focusName = collection === 'mix' ? t('Dolaptan Öneri') : collection ? nameOf(collection) : focus.k === 'acc' ? (item ? nameOf(item) : '') : lookItem ? nameOf(lookItem) : ''
  const focusWearing = focus.k === 'acc' ? !!item && kit[item.slot] === item.id : (kit.look?.[focus.axis] ?? axisDef(focus.axis).base) === focus.id
  const focusMine = focus.k === 'acc' ? !item || isMine(item) : !lookItem || lookMine(focus.axis, lookItem)
  const focusPrice = lockedFocus ? priceLabel(lockedFocus) : lockedLook ? t('{n} Parça', { n: singlePrice }) : ''
  const focusReach = lockedFocus?.seals === undefined && wallet >= singlePrice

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
      const first = (['setler', 'head', 'face', 'back', 'hair', 'skin', 'outfit', 'expr', 'stance'] as Tab[]).find((x) => affordOf(x) > 0)
      if (first) setTab(first)
    }
  }

  /** set kartı: setle giyinmiş portre, parçalar (✓ senin · fiyat), eksikleri toplu alma ya da seti giyme */
  const setCard = (set: OutfitSet) => {
    const st = setStatus(hero, set, owned, seals)
    const preview = wearSet(hero, set, kit)
    const on = collection && collection !== 'mix' ? set.id === collection.id : false
    const wearingIt = wearingSet(hero, set, kit)
    const mineN = st.parts.length - st.missing.length - st.sealed.length
    return (
      <div key={set.id} className={`${cardCls(on, st.complete, setReach(st), wearingIt)} ${styles.set}`}>
        {tick(wearingIt)}
        <button className={styles.poster} aria-pressed={on} onClick={() => trySet(set)} title={t('Önizlemede Dene')}>
          <ShopBackdrop id={set.id} />
          <Portrait transparent id={hero} scarf={scarf.id === 'al' ? null : scarf} accessory={preview} className={styles.setPortrait} />
          <span className={styles.caption}>
            <span className="font-display text-[17px] leading-tight text-cream">{nameOf(set)}</span>
            <span className="text-[12px] text-muted">{t('{a}/{b} Senin', { a: mineN, b: st.parts.length })}</span>
            <span className={styles.progress} aria-hidden>
              {st.parts.map((pt) => (
                <i key={pt.kind === 'acc' ? pt.id : `${pt.axis}:${pt.id}`} data-owned={!st.missing.includes(pt) && !st.sealed.includes(pt)} />
              ))}
            </span>
          </span>
        </button>
        {(on || confirm === set.id) && (
          <ul className={styles.parts} aria-label={t('Setin Parçaları')}>
            {st.parts.map((pt) => {
              const mine = !st.missing.includes(pt) && !st.sealed.includes(pt)
              return (
                <li key={pt.kind === 'acc' ? pt.id : `${pt.axis}:${pt.id}`} className={mine ? 'text-teal' : 'text-cream'}>
                  {mine ? '✓ ' : ''}{nameOf(pt)}
                  {mine ? '' : pt.kind === 'acc' && pt.seals !== undefined ? ` · ${t('{n} Usta Mührü', { n: pt.seals })}` : pt.price ? ` · ${pt.price}` : ''}
                </li>
              )
            })}
          </ul>
        )}
        <div className="mt-auto">
          {st.complete ? (
            wearingIt ? (
              <p className="flex min-h-[36px] items-center justify-center border-2 border-teal/40 bg-teal/10 text-[13px] font-semibold text-teal">✓ {t('Üstünde')}</p>
            ) : (
              <button className={`pixel-btn ${styles.wear} w-full justify-center py-1.5 text-[13px]`} onClick={() => (onWear(hero, wearSet(hero, set, kit)), trySet(set), setNote(t('{name} giyildi.', { name: nameOf(set) })))}>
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

  /** bir görünüm ekseninin seçicisi */
  const axisPicker = (axis: Axis) => {
    const def = axisDef(axis)
    const kind = AXIS_KIND[axis]
    const all = optionsFor(hero, axis)
    const mineN = all.filter((o) => lookMine(axis, o)).length
    const list = sortBy(all.filter((o) => keep(lookMine(axis, o), o.price > 0 && wallet >= priceOf(o, axis))), (o) => priceOf(o, axis))
    if (!list.length) return null
    return (
      <div key={axis} className="mb-3">
        <SectionTitle title={nameOf(def)} note={t('{a}/{b} Senin', { a: mineN, b: all.length })} className="mb-2" />
        <div className={kind === 'swatch' ? 'grid grid-cols-4 gap-1.5 sm:grid-cols-5' : kind === 'text' ? 'grid grid-cols-2 gap-1.5' : 'grid grid-cols-3 gap-2 max-sm:gap-1.5 wide:grid-cols-4'}>
          {list.map((o) => {
            const mine = lookMine(axis, o)
            const reach = o.price > 0 && wallet >= priceOf(o, axis)
            const on = sel(axis) === o.id
            const wearing = (kit.look?.[axis] ?? def.base) === o.id
            const price = t('{n} Parça', { n: priceOf(o, axis) })
            if (kind === 'card') {
              return (
                <button key={o.id} aria-pressed={on} onClick={() => pickLook(axis, o.id)} className={cardCls(on, mine, reach, wearing)}>
                  {tick(wearing)}
                  <Portrait transparent id={hero} scarf={scarf.id === 'al' ? null : scarf} accessory={{ ...draft, look: normalizeLook(hero, { ...draft.look, [axis]: o.id }) }} className={`w-[72px] max-sm:w-[58px] short:w-[50px] ${mine ? '' : 'opacity-80'}`} />
                  <span className="text-center text-[13px] font-semibold leading-tight text-cream">{nameOf(o)}</span>
                  {pill(wearing, mine, reach, price, t('Senin'))}
                </button>
              )
            }
            if (kind === 'text') {
              return (
                <button key={o.id} aria-pressed={on} onClick={() => pickLook(axis, o.id)} className={`${cardCls(on, mine, reach, wearing)} min-h-[56px] justify-center`}>
                  {tick(wearing)}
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
                {wearing ? null : !mine ? <span className={`text-[11px] leading-none ${reach ? 'text-gold' : 'text-muted'}`}>{price}</span> : null}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  const lookTab = LOOK_TABS.find((x) => x.id === tab)
  const tabs: { id: Tab; name: string; nameEn: string }[] = [
    { id: 'dolap' as const, name: 'Dolabım', nameEn: 'Wardrobe' },
    { id: 'setler' as const, name: 'Setler', nameEn: 'Sets' },
    { id: 'vitrin' as const, name: 'Vitrin', nameEn: 'Deals' },
    ...SLOTS,
    { id: 'scarf' as const, name: 'Atkı', nameEn: 'Scarf' },
    ...LOOK_TABS,
  ]
  const navigateTabs = (event: React.KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    const at = tabs.findIndex((entry) => entry.id === tab)
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (at + step + tabs.length) % tabs.length
    if (next === at) return
    event.preventDefault()
    event.stopPropagation()
    setTab(tabs[next].id)
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
  }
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
  const nextMode = () => setMode((m) => MODES[(MODES.indexOf(m) + 1) % MODES.length])

  return (
    <Overlay>
      <div className={`rise pixel-panel no-kilim ${styles.shop}`}>
        <header className={styles.head}>
          <h2 className="font-display">{t('Mağaza')}</h2>
          <span className={styles.wallet} title={t('Cüzdan')}>
            <Collectible name="kese" size={24} />
            {t('{n} Parça', { n: wallet })}
          </span>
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

        <div className={styles.layout}>
          <section className={styles.studio} aria-label={t('Önizlemede Dene')}>
            <div className={styles.stage}>
              <ShopBackdrop id={compare || !collection || collection === 'mix' ? undefined : collection.id} />
              <div className={styles.stageTitle} aria-live="polite">
                <div>
                  <span>{compare ? t('Üstünde') : collection ? CHARACTERS[hero].name : (focusName && focusPlace ? nameOf(focusPlace) : t('Karakter'))}</span>
                  <strong>{compare || !focusName ? CHARACTERS[hero].name : focusName}</strong>
                </div>
                {!compare && !collection && focusName && pill(focusWearing, focusMine, focusReach, focusPrice, t('Senin'))}
              </div>
              <HeroTurntable hero={hero} kit={compare ? kit : draft} scarf={scarf.id === 'al' ? null : scarf} mode={mode} spin={spin} onStopSpin={() => setSpin(false)} label={t('Karakteri Döndür')} className={styles.turn} />
              <div className={styles.motion}>
                <div role="group" aria-label={t('Önizleme: Döngü, Dur, Koş, Zıpla')}>
                  {MODES.map((m) => (
                    <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{t(MODE_NAME[m])}</button>
                  ))}
                </div>
                <button onClick={nextMode} title={t('Önizleme: Döngü, Dur, Koş, Zıpla')}>{t(MODE_NAME[mode])}</button>
                <button aria-pressed={spin} aria-label={t('Döndür')} onClick={() => setSpin((v) => !v)} title={t('Sürükle ya da ←/→ ile döndür')}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M10 17c-5-.4-8-2.2-8-5 0-7 20-7 20 0 0 2-2 3.7-5.5 4.5M7 13.5l3.5 3.6-4 2.9" />
                  </svg>
                  <span>{t('Döndür')}</span>
                </button>
              </div>
            </div>
            <div className={styles.tools}>
              <div ref={pickerRef} className={styles.picker}>
                <HeroPicker size="sm" best={best} label={t('Karakter')} value={hero} onChange={(id) => (setNote(''), onHero(id))} scarfOf={scarfFor} kitOf={(id) => drafts[id]} />
              </div>
              <div className={styles.trial}>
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
                {!changed && action}
              </div>
              {changed && (
                <div className={styles.action}>
                  {compare ? <button className="pixel-btn w-full justify-center" onClick={() => setCompare(false)}>{t('Denemeye Dön')}</button> : action}
                </div>
              )}
            </div>
            {note && <p className={styles.note} role="status">{note}</p>}
          </section>

          <div className={styles.catalog}>
            <div ref={tabsRef} className={styles.tabs} role="tablist" aria-label={t('Mağaza')} onKeyDown={navigateTabs}>
              {tabs.map((s) => (
                <button key={s.id} role="tab" id={`shop-${s.id}`} aria-controls="shop-list" tabIndex={tab === s.id ? 0 : -1} aria-selected={tab === s.id} onClick={() => (setTab(s.id), setConfirm(null))}>
                  {nameOf(s)}
                </button>
              ))}
            </div>
            {/* süzgeç ve sıralama: öğe sekmelerinde */}
            {filtered && (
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
            <div ref={listRef} role="tabpanel" id="shop-list" aria-labelledby={`shop-${tab}`} className={`overlay-scroll ${styles.list}`}>
              {lookTab ? (
                lookTab.axes.some((ax) => optionsFor(hero, ax).some((o) => keep(lookMine(ax, o), o.price > 0 && wallet >= priceOf(o, ax)))) ? (
                  lookTab.axes.map(axisPicker)
                ) : (
                  empty
                )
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
                    {slotList.map((a) => {
                      const id: AccessoryId = a ? a.id : 'yok'
                      const mine = !a || isMine(a)
                      const reach = !!a && a.seals === undefined && wallet >= priceOf(a)
                      const on = draft[tab as Slot] === id
                      const wearing = kit[tab as Slot] === id
                      return (
                        <button key={id} aria-pressed={on} onClick={() => pick(tab as Slot, id)} className={cardCls(on, mine, reach, wearing)}>
                          {tick(wearing)}
                          <Portrait transparent id={hero} scarf={scarf.id === 'al' ? null : scarf} accessory={{ ...draft, [tab]: id }} className={`w-[72px] max-sm:w-[58px] short:w-[50px] ${mine ? '' : 'opacity-80'}`} />
                          <span className="text-center text-[13px] font-semibold leading-tight text-cream">{a ? nameOf(a) : t('Yok')}</span>
                          {pill(wearing, mine, reach, a ? priceLabel(a) : '', a ? t('Senin') : t('Boş'))}
                        </button>
                      )
                    })}
                  </div> : empty}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Overlay>
  )
}
