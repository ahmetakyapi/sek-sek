'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { BOOK_CLASS, BOOK_MAPS, legD, routeD, type BookMap, type LabelAt } from '@/components/bookMaps'
import { ItemIcon } from '@/components/HudBits'
import { medalFor } from '@/components/medal'
import { PostcardButton } from '@/components/Postcard'
import { MedalBadge, Overlay, ic } from '@/components/ui'
import { BOSSES } from '@/game/boss'
import { ALL_LEVELS, bookOpen, type BookPlace, type WorldBook } from '@/game/levels'
import type { BookId } from '@/game/types'
import { localize, useLang, useT } from '@/lib/i18n'
import { formatTime, type Save } from '@/lib/storage'

type State = 'done' | 'open' | 'locked' | 'soon'
type Ring = (p: { filled: number; total: number }) => React.ReactNode

/** Avrupa: on iki yıldızlı halka (AB bayrağı gibi): biten şehir kadar yıldız dolar, sırayla parlayarak */
function StarRing({ filled, total }: { filled: number; total: number }) {
  const r = 38
  return (
    <svg viewBox="0 0 100 100" width={54} height={54} className="eu-ring shrink-0" aria-hidden>
      <circle cx="50" cy="50" r="48" fill="#13206a" stroke="#e9c25a" strokeWidth="2.5" />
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
            fill={on ? '#ffcc00' : 'none'}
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
      <circle cx="50" cy="50" r="48" fill="#0a3a3b" stroke="#d8b45c" strokeWidth="2.5" />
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
            fill={on ? '#7fd1ff' : 'none'}
            stroke={on ? '#e6f7ff' : 'rgba(127,209,255,0.5)'}
            strokeWidth="1.2"
          />
        )
      })}
      <g className="bk-needle" style={{ transform: `rotate(${needle}deg)` }}>
        <path d="M50 21L53.4 50 46.6 50z" fill="#ff6f61" stroke="#5a1e18" strokeWidth="0.8" />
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
      <circle cx="50" cy="50" r="48" fill="#4e0d1b" stroke="#e3b04b" strokeWidth="2.5" />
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
              <rect x="-4.2" y="-5.4" width="8.4" height="10.8" rx="3.8" fill={on ? '#ff5a3c' : 'none'} stroke={line} strokeWidth="1.2" />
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
    <g>
      <path d="M-15 0L13 -9 4 0 13 9z" fill="#fff8e6" stroke="#5a4320" strokeWidth="2" strokeLinejoin="round" />
      <path d="M4 0L13 -9" stroke="#5a4320" strokeWidth="1.5" />
    </g>
  )
}

/** Amerika'nın pervaneli küçük uçağı (üstten; burnu gidiş yönünde) */
function PropPlane() {
  return (
    <g strokeLinejoin="round">
      <path d="M5 -1.8L-1 -16 -5.5 -16 -3.5 -1.8zM5 1.8L-1 16 -5.5 16 -3.5 1.8z" fill="#7fd1ff" stroke="#0a3a3b" strokeWidth="1.6" />
      <path d="M-11 -1.2L-15 -7 -18 -7 -16 -1zM-11 1.2L-15 7 -18 7 -16 1z" fill="#7fd1ff" stroke="#0a3a3b" strokeWidth="1.4" />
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
      <path d="M13 0L18.5 -2.6 16 0z" fill="#ff5a3c" stroke="#7a1a2a" strokeWidth="1.1" />
    </g>
  )
}

/** defterin kimliği: ilerleme halkası, haritada süzülen taşıt (kapak rengi `BOOK_CLASS`) */
const LOOK: Record<BookId, { Ring: Ring; Vehicle: () => React.ReactNode }> = {
  avrupa: { Ring: StarRing, Vehicle: Plane },
  amerika: { Ring: CompassRing, Vehicle: PropPlane },
  asya: { Ring: LanternRing, Vehicle: Crane },
}

/** haritanın süsleri: dağ sırtı, İpek Yolu, deniz adları, pusula gülü */
function Ornaments({ map, still, lng }: { map: BookMap; still: boolean; lng: 'tr' | 'en' }) {
  const t = useT()
  return (
    <g aria-hidden>
      {map.peaks?.map(([x, y], i) => (
        <path key={i} d={`M${x - 11} ${y + 7}L${x} ${y - 9}L${x + 11} ${y + 7}`} className="bk-peak" />
      ))}
      {map.silk && (
        <>
          <path d={routeD(map.silk, 0)} className="bk-silk-bed" />
          <path d={routeD(map.silk, 0)} className={`bk-silk ${still ? '' : 'bk-silk-go'}`} />
        </>
      )}
      {map.labels?.map(([text, x, y, size]) => (
        <text key={text} x={x} y={y} textAnchor="middle" className="bk-sea" style={{ fontSize: size }}>
          {t(text)}
        </text>
      ))}
      {map.compass && (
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

/** iğneye göre şehir adının yeri (açık iğne damla biçiminde yukarı uzar) */
function labelAt(at: LabelAt | undefined, state: State) {
  const open = state === 'open'
  if (at === 'down') return { x: 0, y: 40, anchor: 'middle' as const }
  if (at === 'right') return { x: open ? 19 : 22, y: open ? -24 : 8, anchor: 'start' as const }
  if (at === 'left') return { x: open ? -19 : -22, y: open ? -24 : 8, anchor: 'end' as const }
  return { x: 0, y: open ? -56 : -22, anchor: 'middle' as const }
}

type PlanCity = {
  p: BookPlace
  i: number
  raw: WorldBook['levels'][number] | undefined
  state: State
}

/** seçili şehrin notu (geniş ekranda): giriş yazısı, boss, hatıra, rekor, Oyna */
function CityNote({ c, lng, best, onPlay, compact }: { c: PlanCity; lng: 'tr' | 'en'; best: Save['best'][string] | undefined; onPlay: (idx: number) => void; /** dikey haritanın yanında: liste sığsın diye kısa */ compact?: boolean }) {
  const t = useT()
  const lv = c.raw ? localize(c.raw, lng) : null
  const name = lng === 'en' ? c.p.nameEn : c.p.name
  const boss = c.raw ? BOSSES[c.raw.city] : null
  return (
    <div key={c.p.id} className={`eu-note hidden min-h-0 flex-col gap-2 overflow-hidden p-4 wide:flex ${compact ? 'shrink-0' : 'flex-1'}`}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-[24px] leading-none text-[var(--bk-cream)]">{name}</span>
        <span className="text-[13px] font-semibold text-[var(--bk-muted)]">
          {lng === 'en' ? c.p.countryEn : c.p.country}
          {lv ? ` · ${lv.subtitle}` : ''}
        </span>
      </div>
      {lv ? (
        <>
          <p className={`text-[14px] leading-snug text-[var(--bk-text)] ${compact ? 'line-clamp-2' : 'line-clamp-3 [@media(max-height:760px)]:line-clamp-2'}`}>{lv.intro}</p>
          <div className="mt-auto flex flex-wrap items-center gap-2 text-[13px] font-bold">
            <span className="flex items-center gap-1.5 rounded-sm bg-[var(--bk-deep)]/80 px-2 py-1 text-[var(--bk-cream)]">
              <ItemIcon city={c.raw!.city} taken size={18} />
              {lv.item}
            </span>
            {boss && (
              <span className="rounded-sm bg-[var(--bk-deep)]/80 px-2 py-1 text-[var(--bk-boss)]">
                {t('Boss: {name}', {
                  name: lng === 'en' ? boss.nameEn : boss.name,
                })}
              </span>
            )}
            {best && <span className="rounded-sm bg-[var(--bk-deep)]/80 px-2 py-1 tabular-nums text-[var(--bk-gold)]">{formatTime(best.timeMs)}</span>}
            {(c.state === 'open' || c.state === 'done') && (
              <button className="pixel-btn cta ml-auto" tabIndex={-1} aria-hidden onClick={() => onPlay(ALL_LEVELS.findIndex((l) => l.id === c.raw!.id))}>
                {c.state === 'done' ? t('▶ Yeniden Oyna') : t('▶ Oyna')}
              </button>
            )}
          </div>
        </>
      ) : (
        <p className="text-[14px] leading-snug text-[var(--bk-muted)]">{t('Bu sayfa henüz boş: Gezgin’in yolu yakında buradan da geçecek.')}</p>
      )}
    </div>
  )
}

/**
 * Yurt dışı defterinin haritalı ekranı (Avrupa 11 Aralık 2026; Amerika ve Asya 12 Aralık 2026, aynı bileşen). Her defterin
 * kendi kapağı ve rengi (`.eu-book` + `.bk-<id>`), ilerleme halkası (Avrupa yıldız, Amerika pusula, Asya fener) ve taşıtı
 * (kağıt uçak, pervaneli uçak, kâğıt turna). Solda İstanbul'dan çıkan rotanın çizildiği harita (`bookMaps.ts`; iğneler, biten
 * şehirde altın pul, plandaki ülkeler biten/açık şehre göre boyanır), altında (dikey haritada yanında) seçili şehrin notu;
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
  useEffect(() => setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches), [])
  const [focus, setFocus] = useState<string | null>(null)
  const listRef = useRef<HTMLOListElement>(null)

  const plan = useMemo<PlanCity[]>(
    () =>
      bookPlan.map((p, i) => {
        const raw = levels.find((l) => l.id === p.id)
        const state: State = !raw ? 'soon' : save.best[raw.id] ? 'done' : bookOpen(p.id, save.best) ? 'open' : 'locked'
        return { p, i, raw, state }
      }),
    [bookPlan, levels, save.best],
  )
  const reach = plan.findIndex((c) => c.state !== 'done')
  const shown = focus ?? plan[Math.max(0, reach)]?.p.id ?? plan[0]?.p.id
  const sel = plan.find((c) => c.p.id === shown)
  const pick = (id: string) => {
    setFocus(id)
    const el = listRef.current?.querySelector<HTMLElement>(`[data-city="${id}"]`)
    el?.scrollIntoView({
      block: 'nearest',
      behavior: still ? 'auto' : 'smooth',
    })
    el?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus({
      preventScroll: true,
    })
  }
  const note = sel && <CityNote c={sel} lng={lng} best={sel.raw ? save.best[sel.raw.id] : undefined} onPlay={onPlay} compact={portrait} />

  return (
    <Overlay>
      <div className={`rise eu-book ${BOOK_CLASS[book.id]} flex max-h-[calc(100dvh-32px)] w-full max-w-6xl flex-col p-4 sm:p-6 short:py-3`} style={{ ['--tone' as string]: book.tone }}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <look.Ring filled={done} total={plan.length} />
            <div className="min-w-0">
              <h2 className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-3xl leading-none text-[var(--bk-cream)] short:text-2xl">
                {t(book.name)}
                <span className="font-mono text-[13px] font-bold text-[var(--bk-gold)]">{t('{n}/{m} bitti', { n: done, m: plan.length })}</span>
              </h2>
              {book.blurb && <p className="mt-1.5 text-[14px] text-[var(--bk-muted)] max-sm:hidden short:hidden">{t(book.blurb)}</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {onEnding && <PostcardButton book={book} best={save.best} onOpen={onEnding} />}
            <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onBack}>
              {ic(t('← Geri'))}
            </button>
          </div>
        </div>

        <div
          className={`mt-3 grid min-h-0 flex-1 grid-cols-1 gap-4 short:grid-rows-1 ${
            !map ? 'grid-rows-1' : portrait ? 'grid-rows-[auto_minmax(0,1fr)] wide:grid-cols-[auto_minmax(0,1fr)] wide:grid-rows-1' : 'grid-rows-[auto_minmax(0,1fr)] wide:grid-cols-[1.2fr_1fr] wide:grid-rows-1'
          }`}
        >
          {/* harita (yatay telefonda yer yok: yalnız liste) */}
          {map && (
            <div className="flex min-h-0 flex-col gap-3 short:hidden">
              <figure className={`eu-map relative m-0 shrink-0 overflow-hidden rounded-md ${portrait ? 'mx-auto h-[38dvh] wide:h-[min(calc(100dvh_-_190px),780px)]' : ''}`} style={{ aspectRatio: `${map.w} / ${map.h}` }}>
                <RouteMap map={map} plan={plan} reach={reach} focus={focus} still={still} lng={lng} Vehicle={look.Vehicle} label={t('{book} rotası', { book: t(book.name) })} onPick={pick} onHover={setFocus} />
                <figcaption className="pointer-events-none absolute bottom-2 left-2 flex flex-wrap gap-1.5 text-[12px] font-bold">
                  <span className="rounded-sm bg-[var(--bk-deep)]/85 px-2 py-0.5 text-[var(--bk-gold)]">{t('Hatıra {n}/{m}', { n: items, m: levels.length * 3 })}</span>
                  <span className="rounded-sm bg-[var(--bk-deep)]/85 px-2 py-0.5 text-[var(--bk-cream)] max-[380px]:hidden">
                    {t('{n} şehir yakında', {
                      n: plan.filter((c) => c.state === 'soon').length,
                    })}
                  </span>
                </figcaption>
              </figure>
              {!portrait && note}
            </div>
          )}

          {/* şehir kartları (dikey haritada üstünde seçili şehrin notu) */}
          <div className={portrait ? 'flex min-h-0 flex-col gap-3' : 'contents'}>
            {portrait && note}
            <ol
              ref={listRef}
              className={`stagger overlay-scroll grid min-h-0 grid-cols-1 content-start gap-2 pr-1 min-[560px]:grid-cols-2 overflow-y-auto ${!map ? 'wide:grid-cols-3' : portrait ? 'flex-1 wide:grid-cols-[repeat(auto-fill,minmax(250px,1fr))]' : 'wide:grid-cols-1'}`}
            >
              {plan.map(({ p, i, raw, state }) => {
                const lv = raw ? localize(raw, lng) : null
                const best = raw ? save.best[raw.id] : undefined
                const medal = raw && best ? medalFor(raw, best.timeMs) : null
                const name = lng === 'en' ? p.nameEn : p.name
                const country = lng === 'en' ? p.countryEn : p.country
                const open = state === 'open' || state === 'done'
                return (
                  <li key={p.id} data-city={p.id} onMouseEnter={() => setFocus(p.id)}>
                    <button
                      className={`eu-card group relative flex w-full items-stretch gap-3 overflow-hidden text-left ${open ? 'eu-card-open' : 'eu-card-shut'} ${focus === p.id ? 'eu-card-focus' : ''}`}
                      disabled={!open}
                      onFocus={() => setFocus(p.id)}
                      onClick={() => raw && onPlay(ALL_LEVELS.findIndex((l) => l.id === raw.id))}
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
                            src={`/sehirler/${raw.id}.webp`}
                            alt=""
                            className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 ${open ? '' : 'opacity-50 grayscale'}`}
                            style={{ objectPosition: '40% 70%' }}
                          />
                        ) : (
                          <span className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0_8px,transparent_8px_16px)]" />
                        )}
                        <span className="plate absolute left-1.5 top-1.5 text-[11px]" data-code={book.strip} data-book={book.id}>
                          <span>{p.code}</span>
                        </span>
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5 py-2 pr-3">
                        <span className="flex items-center justify-between gap-2">
                          <span className={`font-display text-[19px] leading-tight ${open ? 'text-[var(--bk-cream)]' : 'text-[var(--bk-cream)]/60'}`}>
                            <span className="mr-1.5 font-mono text-[12px] text-[var(--bk-gold)]/80">{i + 1}</span>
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
                        ) : state === 'locked' ? (
                          <span className="mt-auto text-[12px] font-semibold text-[var(--bk-muted)]">
                            {t('🔒 {city} bitince açılır', {
                              city: lng === 'en' ? bookPlan[i - 1].nameEn : bookPlan[i - 1].name,
                            })}
                          </span>
                        ) : (
                          <span className="mt-auto flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1">
                              {[0, 1, 2].map((k) => (
                                <ItemIcon key={k} city={raw!.city} taken={!!best?.items[k]} size={18} />
                              ))}
                            </span>
                            <span className="font-display text-[15px] tabular-nums text-[var(--bk-cream)]">
                              {best ? formatTime(best.timeMs) : <span className="eu-play text-[13px] font-bold text-[var(--bk-gold)]">{t('▶ Oyna')}</span>}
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

/** harita: deniz, kara, boyanan ülkeler, süsler, rota (soluk kesik bütün plan, altın gidilen yol), taşıt, İstanbul, iğneler */
function RouteMap({
  map,
  plan,
  reach,
  focus,
  still,
  lng,
  Vehicle,
  label,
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
  onPick: (id: string) => void
  onHover: (id: string) => void
}) {
  const { w, h, origin, bend } = map
  // kenardaki okta yön: batı kenarında +1, doğu kenarında -1 (ok dışa, yazı içe)
  const side = origin.edge === 'e' ? -1 : 1
  // yol İstanbul'dan çıkar (haritada değilse kenardaki oktan), planın sırasıyla gider; biten ve sıradaki şehre dek altın
  const start: [number, number] = origin.edge ? [origin.at[0] + side * 30, origin.at[1]] : origin.at
  const route = [start, ...plan.map((c) => [map.pin[c.p.id][0], map.pin[c.p.id][1]] as [number, number])]
  const goldTo = reach < 0 ? plan.length : reach + 1
  const from = route[goldTo - 1]
  const to = route[goldTo]
  const tint = (code: string) => {
    const cs = plan.filter((c) => c.p.code === code)
    if (!cs.length) return code === map.home ? 'eu-c-home' : 'eu-c-land'
    if (cs.some((c) => c.state === 'done')) return 'eu-c-done'
    if (cs.some((c) => c.state === 'open')) return 'eu-c-open'
    return 'eu-c-soon'
  }
  const istanbul = lng === 'en' ? 'Istanbul' : 'İstanbul'
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-full w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label={label}>
      <defs>
        <radialGradient id="eu-sea" cx="0.4" cy="0.3" r="0.9">
          <stop offset="0" className="bk-sea-1" />
          <stop offset="1" className="bk-sea-2" />
        </radialGradient>
        <pattern id="eu-wave" width="40" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 11q10-7 20 0t20 0" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />
        </pattern>
      </defs>
      <rect width={w} height={h} fill="url(#eu-sea)" />
      <rect width={w} height={h} fill="url(#eu-wave)" className={still ? '' : 'eu-waves'} />
      {map.equator !== undefined && (
        <g aria-hidden>
          <path d={`M0 ${map.equator}H${w}`} className="bk-equator" />
          <text x={w - 10} y={map.equator - 8} textAnchor="end" className="bk-sea" style={{ fontSize: 15 }}>
            {lng === 'en' ? 'Equator' : 'Ekvator'}
          </text>
        </g>
      )}
      <path d={map.land} className="eu-c-land" />
      {Object.entries(map.country).map(([code, path]) => (
        <path key={code} d={path} className={tint(code)} />
      ))}
      {map.lakes && <path d={map.lakes} className="bk-lake" />}
      <Ornaments map={map} still={still} lng={lng} />
      {/* rota: soluk kesik çizgi bütün plan, altın çizgi gidilen yol (açılışta çizilir) */}
      <path d={routeD(route, bend)} fill="none" className="bk-route-soon" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />
      <path d={routeD(route.slice(0, goldTo + 1), bend)} pathLength={1} fill="none" className={`bk-route ${still ? '' : 'eu-route'}`} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {!still && to && (
        <g>
          <animateMotion dur="3.2s" repeatCount="indefinite" rotate="auto" path={legD(from, to, bend)} keyTimes="0;1" keySplines="0.45 0 0.55 1" calcMode="spline" />
          <Vehicle />
        </g>
      )}
      {/* yolculuğun çıktığı yer: haritadaysa İstanbul iğnesi, değilse kenarda dışa bakan ok */}
      <g transform={`translate(${origin.at[0]} ${origin.at[1]})`}>
        {origin.edge ? (
          <>
            <path d={`M${side * 20} -11L${side * 6} 0 ${side * 20} 11`} fill="none" className="bk-home-arrow" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={side * 30} r="9" className="bk-home" strokeWidth="3" />
            <text x={side * 44} y="8" textAnchor={side > 0 ? 'start' : 'end'} className="eu-label eu-label-sm">
              {istanbul}
            </text>
          </>
        ) : (
          <>
            <circle r="9" className="bk-home" strokeWidth="3" />
            <text y="-16" textAnchor="middle" className="eu-label eu-label-sm">
              {istanbul}
            </text>
          </>
        )}
      </g>
      {plan.map(({ p, i, state }) => {
        const [x, y, at] = map.pin[p.id]
        const name = lng === 'en' ? p.nameEn : p.name
        const lab = labelAt(at, state)
        return (
          <g key={p.id} transform={`translate(${x} ${y})`} className={`eu-pin eu-pin-${state} ${focus === p.id ? 'eu-pin-focus' : ''}`} onClick={() => onPick(p.id)} onMouseEnter={() => onHover(p.id)}>
            <g className="eu-pin-in" style={{ animationDelay: `${0.15 + i * 0.06}s` }}>
              <g className="eu-pin-zoom">
                {state === 'open' && !still && <circle r="12" className="eu-pulse" />}
                <g className="eu-pin-body">
                  {state === 'done' ? (
                    <>
                      <circle r="15" className="bk-pin-done" strokeWidth="3" />
                      <path d="M-6 0l4 4 8-9" fill="none" className="bk-pin-tick" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                    </>
                  ) : state === 'open' ? (
                    <>
                      <path d="M0 6C-10-6-14-11-14-18a14 14 0 0 1 28 0c0 7-4 12-14 24z" transform="translate(0 -14)" className="bk-pin-open" strokeWidth="3" />
                      <circle cy="-32" r="5" className="bk-pin-eye" />
                    </>
                  ) : state === 'locked' ? (
                    <circle r="10" className="bk-pin-lock" strokeWidth="2.5" />
                  ) : (
                    <circle r="9" className="bk-pin-soon" strokeWidth="2.5" strokeDasharray="4 4" />
                  )}
                </g>
                <text x={lab.x} y={lab.y} textAnchor={lab.anchor} className={`eu-label ${state === 'soon' ? 'eu-label-dim' : ''}`}>
                  {name}
                </text>
              </g>
            </g>
          </g>
        )
      })}
    </svg>
  )
}
