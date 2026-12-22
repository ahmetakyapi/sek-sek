'use client'

import { cityThumb } from '@/game/paintings'
import { BookTerrain } from './AtlasArt'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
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

/** haritanın süsleri: dağ sırtı, İpek Yolu, deniz adları, pusula gülü */
function Ornaments({ map, still, lng }: { map: BookMap; still: boolean; lng: 'tr' | 'en' }) {
  const t = useT()
  return (
    <g aria-hidden>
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

// Orta Avrupa'nın yakın duraklarını ve kıyıdaki adları birbirinden uzağa aç.
const LABELS: Partial<Record<string, LabelAt>> = { viyana: 'down', budapeste: 'right', prag: 'left', londra: 'left', reykjavik: 'right', buenosaires: 'down', sevilla: 'right', newyork: 'down', salzburg: 'up', zurih: 'left', bruksel: 'right', roma: 'down', venedik: 'left', floransa: 'left', lizbon: 'left', bergen: 'right' }

type PlanCity = {
  p: BookPlace
  i: number
  raw: WorldBook['levels'][number] | undefined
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
  const listRef = useRef<HTMLOListElement>(null)

  const plan = useMemo<PlanCity[]>(
    () =>
      bookPlan.map((p, i) => {
        const raw = levels.find((l) => l.id === p.id)
        const state: State = !raw ? 'soon' : save.best[raw.id] ? 'done' : bookOpen(p.id, save.best) ? 'open' : 'locked'
        return { p, i, raw, state, previous: bookPlan[i - 1] }
      }),
    [bookPlan, levels, save.best],
  )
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
                <RouteMap map={map} plan={plan} reach={reach} focus={shown} still={still} lng={lng} Vehicle={look.Vehicle} label={t('{book} rotası', { book: t(book.name) })} onPick={pick} onHover={setFocus} />
              </figure>
              {!portrait && note}
            </div>
          )}

          {/* Dikey harita yanında şehir kartlarının üstüne, yatay haritada altına not düşülür. */}
          <div className={styles.stack}>
            {portrait && note}
            <ol ref={listRef} className={`${styles.list} stagger overlay-scroll`}>
              {plan.map(({ p, i, raw, state, previous }) => {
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
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const t = useT()
  // kenardaki okta yön: batı kenarında +1, doğu kenarında -1 (ok dışa, yazı içe)
  const side = origin.edge === 'e' ? -1 : 1
  // İlk durak İstanbul. Harita dışındaysa yol kenardaki işaretten çıkar.
  const start: [number, number] = origin.edge ? [origin.at[0] + side * 30, origin.at[1]] : origin.at
  const route = [start, ...plan.map((c) => [map.pin[c.p.id][0], map.pin[c.p.id][1]] as [number, number])]
  const visited = reach < 0 ? plan.length : reach
  const current = plan[reach]?.state === 'open' ? legD(route[reach], route[reach + 1], bend) : null
  const selected = plan.findIndex((city) => city.p.id === focus)
  const preview = selected >= 0 && selected !== reach ? legD(route[selected], route[selected + 1], bend) : null
  const marker = selected >= 0 ? route[selected + 1] : null
  const tint = (code: string) => {
    const cs = plan.filter((c) => c.p.code === code)
    if (!cs.length) return code === map.home ? 'eu-c-home' : 'eu-c-land'
    if (cs.some((c) => c.state === 'open')) return 'eu-c-open'
    if (cs.some((c) => c.state === 'done')) return 'eu-c-done'
    return 'eu-c-soon'
  }
  const istanbul = lng === 'en' ? 'Istanbul' : 'İstanbul'
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-full w-full" preserveAspectRatio="xMidYMid meet" role="group" aria-label={label}>
      <BookTerrain id={uid} map={map} tint={tint} />
      {map.equator !== undefined && (
        <g aria-hidden>
          <path d={`M0 ${map.equator}H${w}`} className="bk-equator" />
          <text x={w - 10} y={map.equator - 8} textAnchor="end" className="bk-sea" style={{ fontSize: 15 }}>
            {lng === 'en' ? 'Equator' : 'Ekvator'}
          </text>
        </g>
      )}
      <Ornaments map={map} still={still} lng={lng} />
      {/* Gidilen yol turkuaz, sıradaki açık yol altın. Kilitli durağın bağlantısı kesik kalır. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" aria-hidden>
        <path d={routeD(route, bend)} className="bk-route-soon" strokeWidth="4" strokeDasharray="2 12" />
        {visited > 0 && (
          <g opacity=".8">
            <path d={routeD(route.slice(0, visited + 1), bend)} stroke="var(--tm-paper)" strokeWidth="10" opacity=".63" />
            <path d={routeD(route.slice(0, visited + 1), bend)} pathLength={1} className={still ? '' : 'eu-route'} stroke="var(--tm-route)" strokeWidth="5" />
          </g>
        )}
        {current && (
          <>
            <path d={current} stroke="var(--tm-paper)" strokeWidth="11" opacity=".58" />
            <path d={current} pathLength={1} className={`bk-route ${still ? '' : 'eu-route'}`} strokeWidth="6" />
          </>
        )}
        {preview && (
          <path
            key={focus}
            d={preview}
            pathLength={1}
            stroke="var(--tm-route)"
            strokeWidth="5"
            className={styles.trace}
            strokeDasharray={selected < visited ? '1' : '0.035 0.045'}
            data-future={selected >= visited || undefined}
          />
        )}
      </g>
      {!still && current && (
        <g pointerEvents="none" aria-hidden>
          <animateMotion dur="3.2s" repeatCount="indefinite" rotate="auto" path={current} keyTimes="0;1" keySplines="0.45 0 0.55 1" calcMode="spline" />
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
      {marker && (
        <g aria-hidden className={styles.selection} style={{ transform: `translate(${marker[0]}px, ${marker[1]}px)` }}>
          <circle r="21" stroke="var(--tm-paper)" strokeWidth="7" />
          <circle r="21" strokeWidth="3.8" fill="var(--tm-gold)" fillOpacity=".15" />
        </g>
      )}
      {plan.map(({ p, i, state }) => {
        const [x, y, at] = map.pin[p.id]
        const name = lng === 'en' ? p.nameEn : p.name
        const lab = labelAt(LABELS[p.id] ?? at, state)
        return (
          <g
            key={p.id}
            transform={`translate(${x} ${y})`}
            className={`eu-pin eu-pin-${state} ${focus === p.id ? 'eu-pin-focus' : ''}`}
            role="button"
            aria-label={state === 'locked' ? t('{city}: Kilitli', { city: name }) : state === 'soon' ? t('{city}: yakında', { city: name }) : name}
            aria-pressed={focus === p.id}
            tabIndex={focus === p.id ? 0 : -1}
            data-stop={i}
            data-nonav
            onClick={() => onPick(p.id)}
            onPointerMove={(e) => e.pointerType === 'mouse' && onHover(p.id)}
            onFocus={(e) => e.currentTarget.matches(':focus-visible') && onHover(p.id)}
            onKeyDown={(e) => {
              if (e.altKey || e.ctrlKey || e.metaKey) return
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onPick(p.id)
                return
              }
              const to = ({ ArrowLeft: i - 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowDown: i + 1, Home: 0, End: plan.length - 1 } as Record<string, number>)[e.key]
              if (to === undefined) return
              e.preventDefault()
              const index = Math.max(0, Math.min(plan.length - 1, to))
              e.currentTarget.ownerSVGElement?.querySelector<SVGGElement>(`[data-stop="${index}"]`)?.focus({ preventScroll: true })
            }}
          >
            <circle r="29" fill="transparent" className={styles.keyboard} />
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
                    <g className={styles.lock}>
                      <circle r="14" className="bk-pin-lock" strokeWidth="2.5" />
                      <Lock />
                    </g>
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
