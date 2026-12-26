'use client'

import { cityThumb } from '@/game/paintings'
import { BookTerrain } from './AtlasArt'
import { flushSync } from 'react-dom'
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { BOOK_CLASS, BOOK_MAPS, legD, routeD, type BookMap } from '@/components/bookMaps'
import { STAR, MAX_ZOOM, clampView, fitView, placeLabels, textWidth, zoomView, type Pt, type View } from '@/components/mapView'
import { ItemIcon } from '@/components/HudBits'
import { medalFor } from '@/components/medal'
import { PostcardButton } from '@/components/Postcard'
import { MedalBadge, Overlay, ic } from '@/components/ui'
import { BOSSES } from '@/game/boss'
import { ALL_LEVELS, bookOpen, type BookPlace, type WorldBook } from '@/game/levels'
import type { BookId } from '@/game/types'
import { CITY_FILTERS, cityMatches, type CityFilter } from '@/lib/cityFilter'
import { localize, useLang, useT } from '@/lib/i18n'
import { formatTime, isRenewed, type Best, type Save } from '@/lib/storage'
import styles from './Atlas.module.css'

type State = 'done' | 'open' | 'locked' | 'soon'
type Ring = (p: { filled: number; total: number }) => React.ReactNode

/** Avrupa: on iki yıldızlı halka (AB bayrağı gibi): biten şehir kadar yıldız dolar, sırayla parlayarak */
function StarRing({ filled, total }: { filled: number; total: number }) {
  const r = 38
  return (
    <svg viewBox="0 0 100 100" width={54} height={54} className="eu-ring shrink-0" aria-hidden>
      <circle cx="50" cy="50" r="48" fill="var(--color-panel)" stroke="var(--tone)" strokeWidth="2.5" />
      {Array.from({ length: total }, (_, i) => {
        const a = (i / total) * Math.PI * 2 - Math.PI / 2
        const x = 50 + Math.cos(a) * r
        const y = 50 + Math.sin(a) * r
        const on = i < filled
        return (
          <path
            key={i}
            className={on ? 'eu-star-on' : ''}
            style={{ animationDelay: `${0.25 + i * 0.07}s` }}
            d={`M${x} ${y - 6.5}l1.9 4.2 4.6.5-3.4 3.1 1 4.5-4.1-2.4-4.1 2.4 1-4.5-3.4-3.1 4.6-.5z`}
            fill={on ? 'var(--tone)' : 'none'}
            stroke={on ? '#ffe680' : 'rgba(255,204,0,0.45)'}
            strokeWidth="1.1"
          />
        )
      })}
    </svg>
  )
}

/** Amerika: pusula gülü; çevresinde şehir başına bir elmas (biten gök mavisi yanar), iğne sıradaki şehrin elmasını gösterir */
function CompassRing({ filled, total }: { filled: number; total: number }) {
  const r = 40
  const needle = filled >= total ? 0 : (filled / total) * 360
  return (
    <svg viewBox="0 0 100 100" width={54} height={54} className="eu-ring shrink-0" aria-hidden>
      <circle cx="50" cy="50" r="48" fill="var(--color-panel)" stroke="var(--tone)" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="31" fill="none" stroke="rgba(216,180,92,0.5)" strokeWidth="1" />
      {[0, 90, 180, 270].map((d) => (
        <g key={d} transform={`rotate(${d} 50 50)`}>
          <path d="M50 22L54 46 50 50z" fill="#fff6e0" />
          <path d="M50 22L46 46 50 50z" fill="#c9b27a" />
        </g>
      ))}
      {[45, 135, 225, 315].map((d) => (
        <path key={d} transform={`rotate(${d} 50 50)`} d="M50 32L53 47 50 50 47 47z" fill="#d8b45c" opacity="0.85" />
      ))}
      {Array.from({ length: total }, (_, i) => {
        const a = (i / total) * Math.PI * 2 - Math.PI / 2
        const x = 50 + Math.cos(a) * r
        const y = 50 + Math.sin(a) * r
        const on = i < filled
        return (
          <path
            key={i}
            className={on ? 'eu-star-on' : ''}
            style={{ animationDelay: `${0.25 + i * 0.09}s` }}
            d={`M${x} ${y - 5.5}l4.2 5.5-4.2 5.5-4.2-5.5z`}
            fill={on ? 'var(--tone)' : 'none'}
            stroke={on ? '#e6f7ff' : 'rgba(127,209,255,0.5)'}
            strokeWidth="1.2"
          />
        )
      })}
      <g className="bk-needle" style={{ transform: `rotate(${needle}deg)` }}>
        <path d="M50 21L53.4 50 46.6 50z" fill="var(--color-coral)" stroke="#5a1e18" strokeWidth="0.8" />
        <path d="M50 79L53.4 50 46.6 50z" fill="#fff6e0" stroke="#3a4a48" strokeWidth="0.8" />
      </g>
      <circle cx="50" cy="50" r="3.2" fill="#d8b45c" stroke="#5a4320" strokeWidth="0.8" />
    </svg>
  )
}

/** Asya: kırmızı lake halka, ortada delikli eski sikke (İpek Yolu); çevresinde şehir başına bir fener, biten şehrin feneri yanar */
function LanternRing({ filled, total }: { filled: number; total: number }) {
  const r = 37
  return (
    <svg viewBox="0 0 100 100" width={54} height={54} className="eu-ring shrink-0" aria-hidden>
      <circle cx="50" cy="50" r="48" fill="var(--color-panel)" stroke="var(--tone)" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="17" fill="#e3b04b" stroke="#8a5a10" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="13" fill="none" stroke="#8a5a10" strokeWidth="0.8" opacity="0.7" />
      <rect x="45" y="45" width="10" height="10" fill="#4e0d1b" stroke="#8a5a10" strokeWidth="1" />
      {Array.from({ length: total }, (_, i) => {
        const a = (i / total) * Math.PI * 2 - Math.PI / 2
        const x = 50 + Math.cos(a) * r
        const y = 50 + Math.sin(a) * r
        const on = i < filled
        const line = on ? '#ffd27a' : 'rgba(255,210,122,0.5)'
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g className={on ? 'eu-star-on' : ''} style={{ animationDelay: `${0.25 + i * 0.09}s` }}>
              {on && <circle r="8.5" fill="rgba(255,190,90,0.28)" />}
              <rect x="-4.2" y="-5.4" width="8.4" height="10.8" rx="3.8" fill={on ? 'var(--tone)' : 'none'} stroke={line} strokeWidth="1.2" />
              <path d="M-2.6-6.6h5.2M-2.6 6.6h5.2M0 5.4v3.4" stroke={line} strokeWidth="1.2" strokeLinecap="round" />
            </g>
          </g>
        )
      })}
    </svg>
  )
}

/** Avrupa'nın kağıt uçağı */
function Plane() {
  return (
    <g transform="scale(-1 1)">
      <path d="M-15 0L13 -9 4 0 13 9z" fill="var(--color-cream)" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M4 0L13 -9" stroke="var(--color-ink)" strokeWidth="1.5" />
    </g>
  )
}

/** Amerika'nın pervaneli küçük uçağı (üstten; burnu gidiş yönünde) */
function PropPlane() {
  return (
    <g strokeLinejoin="round">
      <path d="M5 -1.8L-1 -16 -5.5 -16 -3.5 -1.8zM5 1.8L-1 16 -5.5 16 -3.5 1.8z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="1.6" />
      <path d="M-11 -1.2L-15 -7 -18 -7 -16 -1zM-11 1.2L-15 7 -18 7 -16 1z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="1.4" />
      <path d="M15 0C13 -3 -6 -3.2 -17 -1.4L-17 1.4C-6 3.2 13 3 15 0z" fill="#fff6e0" stroke="#0a3a3b" strokeWidth="1.8" />
      <path d="M16.5 -7L16.5 7" stroke="#0a3a3b" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

/** Asya'nın kâğıt turnası (origami; üstten, kanatları açık) */
function Crane() {
  return (
    <g strokeLinejoin="round">
      <path d="M-3 0L3 -17 8 0 3 17z" fill="#fff1de" stroke="#7a1a2a" strokeWidth="1.6" />
      <path d="M3 -17L3 17" stroke="#7a1a2a" strokeWidth="0.9" opacity="0.5" />
      <path d="M-17 0L-4 -3.2 13 0 -4 3.2z" fill="#ffd9cc" stroke="#7a1a2a" strokeWidth="1.5" />
      <path d="M13 0L18.5 -2.6 16 0z" fill="var(--color-coral)" stroke="var(--color-ink)" strokeWidth="1.1" />
    </g>
  )
}

/** defterin kimliği: ilerleme halkası, haritada süzülen taşıt (kapak rengi `BOOK_CLASS`) */
const LOOK: Record<BookId, { Ring: Ring; Vehicle: () => React.ReactNode }> = {
  avrupa: { Ring: StarRing, Vehicle: Plane },
  amerika: { Ring: CompassRing, Vehicle: PropPlane },
  asya: { Ring: LanternRing, Vehicle: Crane },
}

/** haritanın süsleri: İpek Yolu ve pusula gülü (dar ekranda gül çizilmez: duraklara yer kalsın) */
function Ornaments({ map, still, lng, compact }: { map: BookMap; still: boolean; lng: 'tr' | 'en'; compact: boolean }) {
  return (
    <g aria-hidden>
      {map.silk && (
        <>
          <path d={routeD(map.silk, 0)} className="bk-silk-bed" />
          <path d={routeD(map.silk, 0)} className={`bk-silk ${still ? '' : 'bk-silk-go'}`} />
        </>
      )}
      {map.compass && !compact && (
        <g transform={`translate(${map.compass[0]} ${map.compass[1]})`}>
          <circle r="54" className="bk-rose-ring" />
          <circle r="44" className="bk-rose-ring bk-rose-dash" />
          {[45, 135, 225, 315].map((d) => (
            <path key={d} transform={`rotate(${d})`} d="M0 -40L6 -6 0 0 -6 -6z" className="bk-rose-b" />
          ))}
          {[0, 90, 180, 270].map((d) => (
            <g key={d} transform={`rotate(${d})`}>
              <path d="M0 -66L9 -9 0 0z" className="bk-rose-a" />
              <path d="M0 -66L-9 -9 0 0z" className="bk-rose-b" />
            </g>
          ))}
          <text y="-74" textAnchor="middle" className="bk-rose-n">
            {lng === 'en' ? 'N' : 'K'}
          </text>
        </g>
      )}
    </g>
  )
}

type PlanCity = {
  p: BookPlace
  i: number
  raw: WorldBook['levels'][number] | undefined
  best?: Best
  state: State
  previous?: BookPlace
}

function UnlockCondition({ previous }: { previous: BookPlace }) {
  const t = useT()
  const lng = useLang()
  return (
    <span className={`${styles.condition} mt-auto text-[12px] font-semibold`}>
      <svg width={13} height={13} viewBox="-10 -10 20 20" aria-hidden><Lock /></svg>
      {t('{city} bitince açılır', { city: lng === 'en' ? previous.nameEn : previous.name })}
    </span>
  )
}

/** Seçili şehrin imzası. Uzun giriş yazısı şehrin kendi kartında. */
function CityNote({ c, lng, onPlay }: { c: PlanCity; lng: 'tr' | 'en'; onPlay: (idx: number) => void }) {
  const t = useT()
  const { raw, state, p } = c
  const lv = raw ? localize(raw, lng) : null
  const name = lng === 'en' ? p.nameEn : p.name
  const boss = raw ? BOSSES[raw.city] : null
  return (
    <div className={`eu-note ${styles.note}`}>
      {raw && <span key={p.id} className={styles.backdrop} aria-hidden style={{ backgroundImage: `url(${cityThumb(raw.id)})` }} />}
      <div key={`${p.id}-text`} className={`min-w-0 ${styles.summary}`}>
        <h3 className="font-display text-2xl leading-tight">{name}</h3>
        {state === 'locked' && c.previous ? (
          <UnlockCondition previous={c.previous} />
        ) : (
          <p className="text-[13px] font-semibold text-muted">{lv ? lv.subtitle : t('Yakında')}</p>
        )}
        {lv && (
          <div className={styles.details}>
            <span><ItemIcon city={lv.city} taken size={20} />{lv.item}</span>
            {boss && <span>{t('Boss: {name}', { name: lng === 'en' ? boss.nameEn : boss.name })}</span>}
          </div>
        )}
      </div>
      {raw && (state === 'open' || state === 'done') && (
        <button className="pixel-btn primary cta" onClick={() => onPlay(ALL_LEVELS.indexOf(raw))}>
          {ic(state === 'done' ? t('▶ Yeniden Oyna') : t('▶ Oyna'))}
        </button>
      )}
    </div>
  )
}

/**
 * Yurt dışı defterinin haritalı ekranı (Avrupa 11 Aralık 2026; Amerika ve Asya 12 Aralık 2026, aynı bileşen). Her defterin
 * kendi kapağı ve rengi (`.eu-book` + `.bk-<id>`), ilerleme halkası (Avrupa yıldız, Amerika pusula, Asya fener) ve taşıtı
 * (kağıt uçak, pervaneli uçak, kâğıt turna). Solda İstanbul'dan çıkan rotanın çizildiği harita (`bookMaps.ts`; iğneler, biten
 * şehirde turkuaz pul, plandaki ülkeler biten/açık şehre göre boyanır), altında (dikey haritada yanında) seçili şehrin notu;
 * sağda şehir kartları (`li[data-city]`). Şehirler sırayla açılır (ilki her zaman açık); plandaki henüz yapılmamış şehirler
 * "Yakında" durur. Haritası olmayan defter yalnız kartlarla açılır.
 */
export function BookMapScreen({ book, save, onPlay, onBack, onEnding }: { book: WorldBook; save: Save; onPlay: (idx: number) => void; onBack: () => void; /** defter sonu sahnesini yeniden aç (defter bitince ya da sahne görülünce) */ onEnding?: () => void }) {
  const t = useT()
  const lng = useLang()
  const { levels, plan: bookPlan } = book
  const map = BOOK_MAPS[book.id]
  const look = LOOK[book.id]
  const portrait = !!map && map.h > map.w
  const done = levels.filter((l) => save.best[l.id]).length
  const items = levels.reduce((a, l) => a + (save.best[l.id]?.items.filter(Boolean).length ?? 0), 0)
  const [still, setStill] = useState(true)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setStill(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  const [focus, setFocus] = useState<string | null>(null)
  const [chosen, setFilter] = useState<CityFilter>('all')
  // yatay telefonda süzgeç düğmelerine yer yok: orada süzgeç de uygulanmaz
  const [short, setShort] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(max-height: 500px)')
    const sync = () => setShort(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  const filter = short ? 'all' : chosen
  const listRef = useRef<HTMLOListElement>(null)

  const plan = useMemo<PlanCity[]>(
    () =>
      bookPlan.map((p, i) => {
        const raw = levels.find((l) => l.id === p.id)
        const state: State = !raw ? 'soon' : save.best[raw.id] ? 'done' : bookOpen(p.id, save.best) ? 'open' : 'locked'
        return { p, i, raw, best: raw && save.best[raw.id], state, previous: bookPlan[i - 1] }
      }),
    [bookPlan, levels, save.best],
  )
  const match = (c: PlanCity) => (c.raw ? cityMatches(c.raw, c.state === 'locked' ? 1 : 0, { query: '', filter, unlocked: 0, best: c.best, player: false }) : filter === 'all')
  const listed = plan.filter(match)
  const reach = plan.findIndex((c) => c.state !== 'done')
  const upcoming = plan.filter((c) => c.state === 'soon').length
  const start = plan[Math.max(0, reach)]?.p.id
  const shown = focus ?? start
  // İlerleyen yolcuda listeyi ilk şehre başlatma. Yalnız liste kayar, panel yerinde kalır.
  useEffect(() => {
    const list = listRef.current
    const entry = list?.querySelector<HTMLElement>(`[data-city="${start}"]`)
    if (!list || !entry) return
    list.scrollTop = Math.max(0, entry.offsetTop - (list.clientHeight - entry.offsetHeight) / 2)
  }, [start])
  const sel = plan.find((c) => c.p.id === shown)
  const pick = (id: string) => {
    setFocus(id)
    // süzgeçte olmayan (soluk) durağın kartı listede yoktur: süzgeç kalkar, kart görünür
    const c = plan.find((x) => x.p.id === id)
    if (c && !match(c)) flushSync(() => setFilter('all'))
    const el = listRef.current?.querySelector<HTMLElement>(`[data-city="${id}"]`)
    if (el && listRef.current) {
      const list = listRef.current
      list.scrollTo({ top: el.offsetTop - (list.clientHeight - el.offsetHeight) / 2, behavior: still ? 'instant' : 'smooth' })
    }
    el?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus({
      preventScroll: true,
    })
  }
  const note = sel && <CityNote c={sel} lng={lng} onPlay={onPlay} />

  return (
    <Overlay>
      <div className={`${styles.book} rise eu-book ${BOOK_CLASS[book.id]} flex max-h-[calc(100dvh-32px)] w-full max-w-6xl flex-col`} data-portrait={portrait || undefined}>
        <header className={styles.header}>
          <look.Ring filled={done} total={plan.length} />
          <div className="min-w-0">
            <h2 className="font-display text-3xl leading-tight">{t(book.name)}</h2>
            <p className={styles.progress}>
              <span>{t('{n}/{m} bitti', { n: done, m: plan.length })}</span>
              <span>{t('Hatıra {n}/{m}', { n: items, m: levels.length * 3 })}</span>
              {upcoming > 0 && <span>{t('{n} şehir yakında', { n: upcoming })}</span>}
            </p>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {onEnding && <PostcardButton book={book} best={save.best} onOpen={onEnding} />}
            <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onBack}>
              {ic(t('← Geri'))}
            </button>
          </div>
        </header>

        <div className={styles.layout} data-map={!!map}>
          {map && (
            <div className={styles.frame}>
              <figure className={`eu-map ${styles.map}`} style={{ aspectRatio: `${map.w} / ${map.h}` }}>
                <RouteMap key={book.id} map={map} plan={plan} reach={reach} focus={shown} still={still} lng={lng} Vehicle={look.Vehicle} label={t('{book} rotası', { book: t(book.name) })} match={match} onPick={pick} onHover={setFocus} />
              </figure>
              {!portrait && note}
            </div>
          )}

          {/* Dikey harita yanında şehir kartlarının üstüne, yatay haritada altına not düşülür. */}
          <div className={styles.stack}>
            {portrait && note}
            <div className={styles.filters} role="group" aria-label={t('Süzgeç')}>
              {CITY_FILTERS.map(([k, label]) => {
                const n = plan.filter((c) => c.raw && cityMatches(c.raw, c.state === 'locked' ? 1 : 0, { query: '', filter: k, unlocked: 0, best: c.best, player: false })).length
                return (
                  <button key={k} type="button" className="mode-filter" aria-pressed={filter === k} onClick={() => setFilter(k)}>
                    {t(label)} <small>{n}</small>
                  </button>
                )
              })}
            </div>
            {listed.length === 0 && <p className={styles.empty}>{t('Burada eksik yok, aferin!')}</p>}
            <ol ref={listRef} className={`${styles.list} stagger overlay-scroll`} style={filter === 'all' ? undefined : { gridAutoRows: 'auto' }}>
              {listed.map(({ p, i, raw, state, previous }) => {
                const lv = raw ? localize(raw, lng) : null
                const best = raw ? save.best[raw.id] : undefined
                const medal = raw && best && !best.stale ? medalFor(raw, best.timeMs) : null
                const name = lng === 'en' ? p.nameEn : p.name
                const country = lng === 'en' ? p.countryEn : p.country
                const open = state === 'open' || state === 'done'
                return (
                  <li key={p.id} data-city={p.id} data-status={state} onPointerMove={(e) => e.pointerType === 'mouse' && setFocus(p.id)}>
                    <button
                      className={`eu-card group relative flex w-full items-stretch gap-3 overflow-hidden text-left ${open ? 'eu-card-open' : 'eu-card-shut'} ${shown === p.id ? 'eu-card-focus' : ''}`}
                      disabled={!open}
                      onFocus={() => setFocus(p.id)}
                      onClick={() => raw && onPlay(ALL_LEVELS.indexOf(raw))}
                      aria-label={
                        open
                          ? t('{city} oyna', { city: name })
                          : !raw
                            ? t('{city}: yakında', { city: name })
                            : t('{city}: önceki şehri bitirince açılır', {
                                city: name,
                              })
                      }
                    >
                      <span className="relative block w-[92px] shrink-0 overflow-hidden short:w-[72px]">
                        {raw ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={cityThumb(raw.id)}
                            alt="" loading="lazy" decoding="async"
                            className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 ${open ? '' : 'opacity-50 grayscale'}`}
                            style={{ objectPosition: '40% 70%' }}
                          />
                        ) : (
                          <span className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0_8px,transparent_8px_16px)]" />
                        )}
                        {/* yolu yenilenen şehir: rekor durur, yeniden oynanınca rozet kalkar */}
                        {raw && open && isRenewed(best, raw.id) && <span className="absolute inset-x-0 bottom-0 bg-gold py-px text-center text-[11px] font-bold tracking-[0.04em] text-ink">{t('YENİLENDİ')}</span>}
                        <span className="plate absolute left-1.5 top-1.5 text-[11px]" data-code={book.strip} data-book={book.id}>
                          <span>{p.code}</span>
                        </span>
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5 py-2 pr-3">
                        <span className="flex items-center justify-between gap-2">
                          <span className={`font-display text-[19px] leading-tight ${open ? 'text-cream' : 'text-muted'}`}>
                            <span className={`${styles.order} mr-1.5 font-mono text-[12px]`}>{i + 1}</span>
                            {name}
                          </span>
                          {medal && <MedalBadge medal={medal} />}
                        </span>
                        <span className="text-[12px] text-[var(--bk-muted)]">
                          {country}
                          {lv ? ` · ${t(lv.difficulty)}` : ''}
                        </span>
                        {state === 'soon' ? (
                          <span className="mt-auto w-fit rounded-sm border border-dashed border-[var(--bk-gold)]/50 px-2 py-0.5 text-[12px] font-bold text-[var(--bk-gold)]/85">{t('Yakında')}</span>
                        ) : state === 'locked' && previous ? (
                          <UnlockCondition previous={previous} />
                        ) : (
                          <span className="mt-auto flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1">
                              {[0, 1, 2].map((k) => (
                                <ItemIcon key={k} city={raw!.city} taken={!!best?.items[k]} size={18} />
                              ))}
                            </span>
                            <span className="font-display text-[15px] tabular-nums text-[var(--bk-cream)]">
                              {best && !best.stale ? formatTime(best.timeMs) : <span className="eu-play text-[13px] font-bold text-[var(--bk-gold)]">{t('▶ Oyna')}</span>}
                            </span>
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </Overlay>
  )
}

function Lock() {
  return (
    <g fill="currentColor">
      <path d="M-4-1v-3a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <rect x="-7" y="-2" width="14" height="10" rx="2" />
      <circle cy="2.7" r="1.6" fill="var(--tm-paper, var(--color-ink))" />
    </g>
  )
}

/** Zemin ağırdır (gölgelendirme, kıyı dalgaları): görünüm değişirken yeniden kurulmaz. */
const Terrain = memo(BookTerrain)

/** İşaretler, yazı ve çizgiler ekranda sabit boydadır; yakınlaşınca yalnız coğrafya büyür ve adlara yer açılır. */
function useMapView(pts: Pt[], map: BookMap, still: boolean) {
  const box = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState<Pt>([map.w * 0.58, map.h * 0.58])
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width > 40 && height > 40) setSize([width, height])
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [pw, ph] = size
  const base = useMemo(() => fitView(pts, pw / ph, map.w, map.h, pw < 400 ? 44 : 60, map.slack), [pts, pw, ph, map])
  const [state, setState] = useState<{ zoom: number; view: View } | null>(null)
  const zoom = state?.zoom ?? 1
  const view = useMemo(() => (state ? clampView(base, { ...state.view, w: base.w / state.zoom, h: base.h / state.zoom }) : base), [state, base])
  // Jestler son görünümü okur: kare arasında birden çok olay gelebilir.
  const live = useRef({ zoom, view, base })
  useEffect(() => { live.current = { zoom, view, base } }, [zoom, view, base])
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const show = useCallback((z: number, v: View) => {
    live.current = { ...live.current, zoom: z, view: v }
    setState(z <= 1.001 ? null : { zoom: z, view: v })
  }, [])
  const jump = useCallback((z: number, v: View) => {
    cancelAnimationFrame(raf.current)
    show(z, v)
  }, [show])
  const glide = useCallback((z: number, v: View) => {
    cancelAnimationFrame(raf.current)
    if (still) return show(z, v)
    const from = live.current
    const t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, now - t0) / 300)
      const e = 1 - (1 - k) ** 3
      // kadrajın eni zoom ile birlikte değişir: konum da aynı orandan gelir, yolda titreme olmaz
      const w = from.view.w + (v.w - from.view.w) * e
      const { base } = live.current
      show(k < 1 ? base.w / w : z, k < 1 ? { x: from.view.x + (v.x - from.view.x) * e, y: from.view.y + (v.y - from.view.y) * e, w, h: (w * base.h) / base.w } : v)
      if (k < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }, [show, still])
  const zoomTo = useCallback((z: number, at?: Pt, instant = false) => {
    const { base, view } = live.current
    const next = Math.max(1, Math.min(MAX_ZOOM, z))
    ;(instant ? jump : glide)(next, zoomView(base, view, next, at))
  }, [glide, jump])
  /** yakındayken seçilen şehri ortaya getir */
  const centre = useCallback(([x, y]: Pt) => {
    const { zoom, base, view } = live.current
    if (zoom > 1.001) glide(zoom, clampView(base, { ...view, x: x - view.w / 2, y: y - view.h / 2 }))
  }, [glide])

  // İki parmak yakınlaştırır, tek parmak ya da fare yakındaki haritayı sürükler, tekerlek imlece yaklaşır.
  const dragged = useRef(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const down = new Map<number, Pt>()
    const at = (e: { clientX: number; clientY: number }): Pt => {
      const r = el.getBoundingClientRect()
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
    }
    let travel = 0
    const start = (e: PointerEvent) => {
      if (e.button) return
      if (!down.size) {
        dragged.current = false
        travel = 0
      }
      down.set(e.pointerId, at(e))
    }
    const move = (e: PointerEvent) => {
      const old = down.get(e.pointerId)
      if (!old) return
      const now = at(e)
      const { zoom, view, base } = live.current
      if (down.size > 1) {
        const other = [...down].find(([id]) => id !== e.pointerId)![1]
        const dist = (p: Pt) => Math.hypot((p[0] - other[0]) * base.w, (p[1] - other[1]) * base.h)
        dragged.current = true
        zoomTo(zoom * (dist(now) / Math.max(1, dist(old))), [(now[0] + other[0]) / 2, (now[1] + other[1]) / 2], true)
      } else {
        travel += Math.hypot((now[0] - old[0]) * el.clientWidth, (now[1] - old[1]) * el.clientHeight)
        if (travel > 7) dragged.current = true
        if (dragged.current && zoom > 1) jump(zoom, clampView(base, { ...view, x: view.x - (now[0] - old[0]) * view.w, y: view.y - (now[1] - old[1]) * view.h }))
      }
      down.set(e.pointerId, now)
    }
    const end = (e: PointerEvent) => down.delete(e.pointerId)
    const wheel = (e: WheelEvent) => {
      // harita zaten bütün görünüyorken aşağı çevirmek sayfayı kaydırır
      if (live.current.zoom <= 1 && e.deltaY > 0) return
      e.preventDefault()
      zoomTo(live.current.zoom * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.006), at(e), true)
    }
    el.addEventListener('pointerdown', start)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', start)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      el.removeEventListener('wheel', wheel)
    }
  }, [jump, zoomTo])

  return { box, view, zoom, u: view.w / pw, compact: pw < 400, zoomTo, centre, dragged }
}

/** altın madalya ve üç hatıra: yapılacak iş kalmadı */
const full = ({ raw, best }: PlanCity) => !!raw && !!best && !best.stale && best.items.every(Boolean) && medalFor(raw, best.timeMs) === 'altin'

/** Sıradaki şehirden sonra gösterilen bacak ve geride belirgin kalan etap sayısı: bütün rota haritayı ağ gibi örtmesin. */
const AHEAD = 2
const BEHIND = 2

/** Deniz, kara, defter süsleri, rota, taşıt ve şehirler. */
function RouteMap({
  map,
  plan,
  reach,
  focus,
  still,
  lng,
  Vehicle,
  label,
  match,
  onPick,
  onHover,
}: {
  map: BookMap
  plan: PlanCity[]
  /** ilk bitmemiş şehrin sırası (-1: hepsi bitti) */
  reach: number
  focus: string | null
  still: boolean
  lng: 'tr' | 'en'
  Vehicle: () => React.ReactNode
  label: string
  /** liste süzgeci: uymayan durak solar */
  match: (c: PlanCity) => boolean
  onPick: (id: string) => void
  onHover: (id: string) => void
}) {
  const { w, h, origin, bend } = map
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const t = useT()
  // kenardaki okta yön: batı kenarında +1, doğu kenarında -1 (ok dışa, yazı içe)
  const side = origin.edge === 'e' ? -1 : 1
  // İlk durak İstanbul. Harita dışındaysa yol kenardaki işaretten çıkar.
  const start: Pt = origin.edge ? [origin.at[0] + side * 30, origin.at[1]] : origin.at
  const route = useMemo(() => [start, ...plan.map((c): Pt => [map.pin[c.p.id][0], map.pin[c.p.id][1]])], [map, plan]) // eslint-disable-line react-hooks/exhaustive-deps -- start haritadan gelir
  const { box, view, zoom, u, compact, zoomTo, centre, dragged } = useMapView(route, map, still)
  const visited = reach < 0 ? plan.length : reach
  const near = Math.max(0, visited - BEHIND)
  const current = plan[reach]?.state === 'open' ? legD(route[reach], route[reach + 1], bend) : null
  const selected = plan.findIndex((city) => city.p.id === focus)
  const preview = selected >= 0 && selected !== reach ? legD(route[selected], route[selected + 1], bend) : null
  const marker = selected >= 0 ? route[selected + 1] : null
  const tint = useCallback((code: string) => {
    const cs = plan.filter((c) => c.p.code === code)
    if (!cs.length) return code === map.home ? 'eu-c-home' : 'eu-c-land'
    if (cs.some((c) => c.state === 'open')) return 'eu-c-open'
    if (cs.some((c) => c.state === 'done')) return 'eu-c-done'
    return 'eu-c-soon'
  }, [plan, map.home])
  const istanbul = lng === 'en' ? 'Istanbul' : 'İstanbul'
  // İğnenin çizimi 28 birimlik damgadır: ekranda bitmiş durak ~17 px, kilitli mühür ~10 px.
  const k = u * (compact ? 0.52 : 0.62)
  const fs = u * (compact ? 11.5 : 13.5)
  const big = (c: PlanCity) => c.state === 'done' || c.state === 'open' || c.p.id === focus
  // Yakınlaştırma düğmelerinin kutusu (Atlas.module.css `.zoom`): altında şehir adı kalmaz.
  const pad = 56 * u
  const tray = {
    x0: map.corner === 'sw' ? view.x : view.x + view.w - pad,
    x1: map.corner === 'sw' ? view.x + pad : view.x + view.w,
    y0: map.corner === 'ne' ? view.y : view.y + view.h - 1.7 * pad,
    y1: map.corner === 'ne' ? view.y + 1.7 * pad : view.y + view.h,
  }
  const labels = useMemo(
    () =>
      placeLabels(
        [...plan.map((c) => ({
          id: c.p.id,
          name: lng === 'en' ? c.p.nameEn : c.p.name,
          x: map.pin[c.p.id][0],
          y: map.pin[c.p.id][1],
          r: (big(c) ? 15 : 9) * k,
          tall: c.state === 'open' ? 34 * k : 0,
          rank: c.p.id === focus ? 0 : c.i === reach ? 1 : 2 + Math.abs(c.i - visited),
          side: map.pin[c.p.id][2],
        })), { id: 'ev', name: istanbul, x: start[0], y: start[1], r: 9 * k, tall: 0, rank: 1.5, side: origin.edge ? (side > 0 ? 'right' : 'left') : 'up' }],
        fs,
        view,
        [tray],
      ),
    [plan, lng, map, k, fs, view, focus, reach, visited], // eslint-disable-line react-hooks/exhaustive-deps -- kalanlar bunlardan türer
  )
  const home = labels.get('ev')
  // Deniz adları şehirlere yer verir.
  const seas = (map.labels ?? []).filter(([text, x, y, size]) => {
    const sf = size * u * 0.62
    const half = (textWidth(t(text)) * sf) / 2 + sf * 0.5
    if (x - half < view.x || x + half > view.x + view.w || y - sf < view.y || y + sf * 0.4 > view.y + view.h) return false
    const inBox = (x0: number, x1: number, y0: number, y1: number) => x0 < x + half && x1 > x - half && y0 < y + sf * 0.3 && y1 > y - sf
    return ![...labels.values()].some(({ box: b }) => inBox(b.x0, b.x1, b.y0, b.y1)) && !route.some(([px, py]) => inBox(px - 9 * k, px + 9 * k, py - 9 * k, py + 9 * k))
  })
  // Kara kutunun sınırında biter: kadraj sınırı aşıyorsa kesik kenar denize erir.
  const mist = 46
  const fade = [
    view.y < -1 && { key: 'k', at: `translate(${-w} 0)` },
    view.y + view.h > h + 1 && { key: 'g', at: `translate(${-w} ${h}) scale(1 -1)` },
    view.x < -1 && { key: 'b', at: `matrix(0 1 1 0 0 ${-h})` },
    view.x + view.w > w + 1 && { key: 'd', at: `matrix(0 1 -1 0 ${w} ${-h})` },
  ].filter((f) => !!f)
  const pick = (id: string, at: Pt) => {
    onPick(id)
    centre(at)
  }
  return (
    <>
      <svg ref={box} viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} className={`block h-full w-full ${styles.sheet}`} data-near={zoom > 1.001 || undefined} preserveAspectRatio="xMidYMid slice" role="group" aria-label={label}>
        <Terrain id={uid} map={map} tint={tint} />
        {fade.length > 0 && (
          <g pointerEvents="none" aria-hidden>
            <linearGradient id={`${uid}-mist`} x2="0" y2="1">
              <stop stopColor="#a3cfc6" />
              <stop offset="1" stopColor="#a3cfc6" stopOpacity="0" />
            </linearGradient>
            {fade.map(({ key, at }) => (
              <g key={key} transform={at}>
                <rect y={-w} width={3 * w + h} height={w + 0.5} fill="#a3cfc6" />
                <rect width={3 * w + h} height={mist} fill={`url(#${uid}-mist)`} />
              </g>
            ))}
          </g>
        )}
        {map.equator !== undefined && (
          <g aria-hidden>
            <path d={`M${-w} ${map.equator}H${2 * w}`} className="bk-equator" />
            <text x={view.x + view.w - 12 * u} y={map.equator - 5 * u} textAnchor="end" className="bk-sea" style={{ fontSize: 10 * u, strokeWidth: 2.4 * u }}>
              {lng === 'en' ? 'Equator' : 'Ekvator'}
            </text>
          </g>
        )}
        <Ornaments map={map} still={still} lng={lng} compact={compact} />
        {seas.map(([text, x, y, size]) => (
          <text key={text} x={x} y={y} textAnchor="middle" className="bk-sea" aria-hidden style={{ fontSize: size * u * 0.62, strokeWidth: 2.4 * u }}>
            {t(text)}
          </text>
        ))}
        {/* Gidilen yolun yalnız son etapları çizilir: rota coğrafi sırada değildir, bütünü haritayı ağ gibi örter. Önde yalnız birkaç bacak noktalı görünür. */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" aria-hidden>
          {route.slice(visited + 1, visited + 1 + AHEAD).map((p, n) => {
            const next = route[visited + 2 + n]
            return next && <path key={n} d={legD(p, next, bend)} className="bk-route-soon" strokeWidth={2.2 * u} strokeDasharray={`${0.1 * u} ${5.5 * u}`} style={{ opacity: 0.75 - n * 0.35 }} />
          })}
          {visited > 0 && reach >= 0 && (
            <g opacity=".85">
              <path d={routeD(route.slice(near, visited + 1), bend)} stroke="var(--tm-paper)" strokeWidth={5 * u} opacity=".63" />
              <path d={routeD(route.slice(near, visited + 1), bend)} pathLength={1} className={still ? '' : 'eu-route'} stroke="var(--tm-route)" strokeWidth={2.3 * u} />
            </g>
          )}
          {current && (
            <>
              <path d={current} stroke="var(--tm-paper)" strokeWidth={6 * u} opacity=".58" />
              <path d={current} pathLength={1} className={`bk-route ${still ? '' : 'eu-route'}`} strokeWidth={3.1 * u} />
            </>
          )}
          {preview && (
            <path
              key={focus}
              d={preview}
              pathLength={1}
              stroke="var(--tm-route)"
              strokeWidth={2.6 * u}
              className={styles.trace}
              strokeDasharray={selected < visited ? '1' : '0.035 0.045'}
              data-future={selected >= visited || undefined}
            />
          )}
        </g>
        {!still && current && (
          <g pointerEvents="none" aria-hidden>
            <animateMotion dur="3.2s" repeatCount="indefinite" rotate="auto" path={current} keyTimes="0;1" keySplines="0.45 0 0.55 1" calcMode="spline" />
            <g transform={`scale(${k})`}><Vehicle /></g>
          </g>
        )}
        {/* yolculuğun çıktığı yer: haritadaysa İstanbul iğnesi, değilse kenarda dışa bakan ok */}
        <g transform={`translate(${origin.at[0]} ${origin.at[1]})`} aria-hidden>
          {origin.edge && <path d={`M${side * 20} -11L${side * 6} 0 ${side * 20} 11`} fill="none" className="bk-home-arrow" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
          <circle cx={origin.edge ? side * 30 : 0} r={8 * k} className="bk-home" strokeWidth={3 * k} />
        </g>
        {home && (
          <text x={home.x} y={home.y} textAnchor={home.anchor} className="eu-label" aria-hidden style={{ fontSize: fs * 0.9, strokeWidth: fs * 0.25 }}>
            {istanbul}
          </text>
        )}
        {marker && (
          <g aria-hidden className={styles.selection} data-still={zoom > 1.001 || undefined} style={{ transform: `translate(${marker[0]}px, ${marker[1]}px)` }}>
            <circle r={21 * k} stroke="var(--tm-paper)" strokeWidth={7 * k} />
            <circle r={21 * k} strokeWidth={3.8 * k} fill="var(--tm-gold)" fillOpacity=".15" />
          </g>
        )}
        {/* Seçili durak en üstte: yakın komşusunun altında kalmaz. */}
        {[...plan].sort((a, b) => Number(a.p.id === focus) - Number(b.p.id === focus) || Number(big(a)) - Number(big(b))).map((c) => {
          const { p, i, state } = c
          const [x, y] = map.pin[p.id]
          const name = lng === 'en' ? p.nameEn : p.name
          const lab = labels.get(p.id)
          return (
            <g
              key={p.id}
              transform={`translate(${x} ${y})`}
              className={`eu-pin eu-pin-${state} ${focus === p.id ? 'eu-pin-focus' : ''}`}
              opacity={match(c) || focus === p.id ? undefined : 0.3}
              role="button"
              aria-label={state === 'locked' ? t('{city}: Kilitli', { city: name }) : state === 'soon' ? t('{city}: yakında', { city: name }) : name}
              aria-pressed={focus === p.id}
              tabIndex={focus === p.id ? 0 : -1}
              data-stop={i}
              data-nonav
              onClick={() => !dragged.current && pick(p.id, [x, y])}
              onPointerMove={(e) => e.pointerType === 'mouse' && !e.buttons && onHover(p.id)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && onHover(p.id)}
              onKeyDown={(e) => {
                if (e.altKey || e.ctrlKey || e.metaKey) return
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  pick(p.id, [x, y])
                  return
                }
                const to = ({ ArrowLeft: i - 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowDown: i + 1, Home: 0, End: plan.length - 1 } as Record<string, number>)[e.key]
                if (to === undefined) return
                e.preventDefault()
                const index = Math.max(0, Math.min(plan.length - 1, to))
                centre(route[index + 1])
                e.currentTarget.ownerSVGElement?.querySelector<SVGGElement>(`[data-stop="${index}"]`)?.focus({ preventScroll: true })
              }}
            >
              <g transform={`scale(${k})`}>
                <circle r="29" fill="transparent" className={styles.keyboard} />
                <g className="eu-pin-in" style={{ animationDelay: `${0.1 + (0.45 * i) / plan.length}s` }}>
                  {state === 'open' && !still && <circle r="12" className="eu-pulse" />}
                  <g className="eu-pin-body">
                    {state === 'done' ? (
                      <>
                        <circle cx="1.5" cy="2.5" r="15" className={styles.shade} />
                        <circle r="15" className={full(c) ? 'bk-pin-full' : 'bk-pin-done'} strokeWidth="3" />
                        {full(c) ? <path d={STAR} className="bk-pin-star" /> : <path d="M-6 0l4 4 8-9" fill="none" className="bk-pin-tick" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />}
                      </>
                    ) : state === 'open' ? (
                      <>
                        <path d="M0 6C-10-6-14-11-14-18a14 14 0 0 1 28 0c0 7-4 12-14 24z" transform="translate(0 -14)" className="bk-pin-open" strokeWidth="3" />
                        <circle cy="-32" r="5" className="bk-pin-eye" />
                      </>
                    ) : state === 'soon' ? (
                      <circle r="9" className="bk-pin-soon" strokeWidth="2.5" strokeDasharray="4 4" />
                    ) : focus === p.id ? (
                      <g className={styles.lock}>
                        <circle r="14" className="bk-pin-lock" strokeWidth="2.5" />
                        <Lock />
                      </g>
                    ) : (
                      // kilitli durak Türkiye haritasındaki gibi mürekkep noktalı küçük mühür: ada ve rotaya yer bırakır
                      <>
                        <circle cx="1" cy="1.8" r="9" className={styles.shade} />
                        <circle r="9" className="bk-pin-lock" strokeWidth="2.4" />
                        <circle r="3.4" className={styles.seal} />
                      </>
                    )}
                  </g>
                </g>
              </g>
              {lab && (
                <text x={lab.x - x} y={lab.y - y} textAnchor={lab.anchor} className={`eu-label ${styles.name}`} data-state={state} style={{ fontSize: fs, strokeWidth: fs * 0.27 }}>
                  {name}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <div className={styles.zoom} data-corner={map.corner}>
        <button type="button" data-zoom="in" aria-label={t('Yakınlaştır')} disabled={zoom >= MAX_ZOOM - 0.01} onClick={() => zoomTo(zoom * 1.6, marker && zoom < 1.01 ? [(marker[0] - view.x) / view.w, (marker[1] - view.y) / view.h] : undefined)}>
          <svg viewBox="0 0 20 20" aria-hidden><path d="M4 10h12M10 4v12" /></svg>
        </button>
        <button type="button" data-zoom="out" aria-label={t('Uzaklaştır')} disabled={zoom <= 1.001} onClick={() => zoomTo(zoom < 1.7 ? 1 : zoom / 1.6)}>
          <svg viewBox="0 0 20 20" aria-hidden><path d="M4 10h12" /></svg>
        </button>
      </div>
    </>
  )
}
