'use client'

import { cityThumb } from '@/game/paintings'
import { flushSync } from 'react-dom'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BOOK_CLASS, BOOK_MAPS } from '@/components/bookMaps'
import { Lock, RouteMap, type PlanCity, type State } from '@/components/RouteMap'
import { ItemIcon } from '@/components/HudBits'
import { medalFor } from '@/components/medal'
import { PostcardButton } from '@/components/Postcard'
import { MedalBadge, Overlay, ic } from '@/components/ui'
import { BOSSES } from '@/game/boss'
import { ALL_LEVELS, bookOpen, type BookPlace, type WorldBook } from '@/game/levels'
import type { BookId } from '@/game/types'
import { CITY_FILTERS, cityMatches, type CityFilter } from '@/lib/cityFilter'
import { localize, useLang, useT } from '@/lib/i18n'
import { formatTime, isRenewed, type Save } from '@/lib/storage'
import styles from './Atlas.module.css'

type Ring = (p: { filled: number; total: number }) => React.ReactNode

/** Defterler büyüdükçe halkadaki işaretler birbirine giriyordu (38 yıldız dişli çark gibi duruyordu): en çok on iki işaret, oranla dolar */
const ringOf = (done: number, all: number) => {
  const total = Math.min(12, all)
  return { total, filled: done >= all ? total : Math.min(total - 1, Math.ceil((done / all) * total)) }
}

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

/** defterin kimliği: ilerleme halkası (kapak rengi `BOOK_CLASS`, haritada süzülen taşıt `RouteMap.tsx`) */
const LOOK: Record<BookId, Ring> = {
  avrupa: StarRing,
  amerika: CompassRing,
  asya: LanternRing,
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
      <div className="min-w-0">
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

/** Listedeki şehir kartı. Yalnız kendi durumu değişince yeniden kurulur: haritada gezinirken 38 kart birden çizilmez. */
const CityCard = memo(function CityCard({ c: { p, i, raw, best, state, previous }, book, strip, lng, on, onHover, onFocus, onPlay }: { c: PlanCity; book: BookId; strip: string; lng: 'tr' | 'en'; on: boolean; onHover: (id: string) => void; onFocus: (id: string) => void; onPlay: (idx: number) => void }) {
  const t = useT()
    const lv = raw ? localize(raw, lng) : null
        const medal = raw && best && !best.stale ? medalFor(raw, best.timeMs) : null
    const name = lng === 'en' ? p.nameEn : p.name
    const country = lng === 'en' ? p.countryEn : p.country
    const open = state === 'open' || state === 'done'
    return (
      <li data-city={p.id} data-status={state} onPointerMove={(e) => e.pointerType === 'mouse' && onHover(p.id)}>
        <button
          className={`eu-card group relative flex w-full items-stretch gap-3 overflow-hidden text-left ${open ? 'eu-card-open' : 'eu-card-shut'} ${on ? 'eu-card-focus' : ''}`}
          disabled={!open}
          onFocus={() => onFocus(p.id)}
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
            <span className="plate absolute left-1.5 top-1.5 text-[11px]" data-code={strip} data-book={book}>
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
})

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
  const Ring = LOOK[book.id]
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
  // Fare durakların üstünden hızla geçerken her durakta kart, not ve rota değişmez: imleç bir an durunca seçilir.
  const intent = useRef<{ id: string; timer: ReturnType<typeof setTimeout> } | null>(null)
  const hover = useCallback((id: string) => {
    if (intent.current?.id === id) return
    clearTimeout(intent.current?.timer)
    intent.current = { id, timer: setTimeout(() => setFocus(id), 45) }
  }, [])
  useEffect(() => () => clearTimeout(intent.current?.timer), [])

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
    clearTimeout(intent.current?.timer)
    intent.current = null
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
  // Çağıranın işlevi her çizimde yenidir: kartlar onun yüzünden yeniden kurulmaz.
  const playRef = useRef(onPlay)
  useEffect(() => { playRef.current = onPlay })
  const play = useCallback((idx: number) => playRef.current(idx), [])
  const note = sel && <CityNote c={sel} lng={lng} onPlay={onPlay} />

  return (
    <Overlay art={start ?? plan[0].p.id}>
      <div className={`${styles.book} rise eu-book ${BOOK_CLASS[book.id]} flex max-h-[calc(100dvh-32px)] w-full max-w-6xl flex-col`} data-portrait={portrait || undefined}>
        <header className={styles.header}>
          <Ring {...ringOf(done, plan.length)} />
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
                <RouteMap key={book.id} map={map} book={book.id} plan={plan} reach={reach} focus={shown} card={focus !== null} still={still} lng={lng} label={t('{book} rotası', { book: t(book.name) })} match={match} onPick={pick} onHover={hover} onFocus={setFocus} />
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
              {listed.map((c) => <CityCard key={c.p.id} c={c} book={book.id} strip={book.strip} lng={lng} on={shown === c.p.id} onHover={hover} onFocus={setFocus} onPlay={play} />)}
            </ol>
          </div>
        </div>
      </div>
    </Overlay>
  )
}

