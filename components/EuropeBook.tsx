'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ItemIcon } from '@/components/HudBits'
import { medalFor } from '@/components/medal'
import { MedalBadge, Overlay, ic } from '@/components/ui'
import { EU_COUNTRY, EU_LAND, EU_MAP_H, EU_MAP_W, EU_PIN } from '@/components/euMap'
import { BOSSES } from '@/game/boss'
import { PostcardButton } from '@/components/Postcard'
import { ALL_LEVELS, EUROPE, EUROPE_PLAN, bookById, bookOpen } from '@/game/levels'
import { localize, useLang, useT } from '@/lib/i18n'
import { formatTime, type Save } from '@/lib/storage'

type State = 'done' | 'open' | 'locked' | 'soon'

/** on iki yıldızlı halka (AB bayrağı gibi): biten şehir kadar yıldız dolar, sırayla parlayarak */
function StarRing({ filled, total, size = 54 }: { filled: number; total: number; size?: number }) {
  const r = 38
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="eu-ring shrink-0" aria-hidden>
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

/** haritadaki kağıt uçak: son biten şehirden sıradakine süzülür */
function Plane() {
  return (
    <g>
      <path d="M-15 0L13 -9 4 0 13 9z" fill="#fff8e6" stroke="#5a4320" strokeWidth="2" strokeLinejoin="round" />
      <path d="M4 0L13 -9" stroke="#5a4320" strokeWidth="1.5" />
    </g>
  )
}

type PlanCity = {
  p: (typeof EUROPE_PLAN)[number]
  i: number
  raw: (typeof EUROPE)[number] | undefined
  state: State
}

/** haritanın altında seçili şehrin notu (geniş ekranda): giriş yazısı, boss, hatıra, rekor, Oyna */
function CityNote({ c, lng, best, onPlay }: { c: PlanCity; lng: 'tr' | 'en'; best: Save['best'][string] | undefined; onPlay: (idx: number) => void }) {
  const t = useT()
  const lv = c.raw ? localize(c.raw, lng) : null
  const name = lng === 'en' ? c.p.nameEn : c.p.name
  const boss = c.raw ? BOSSES[c.raw.city] : null
  return (
    <div key={c.p.id} className="eu-note hidden min-h-0 flex-1 flex-col gap-2 overflow-hidden p-4 wide:flex">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-[24px] leading-none text-[#fff4d6]">{name}</span>
        <span className="text-[13px] font-semibold text-[#c9cdf0]">
          {lng === 'en' ? c.p.countryEn : c.p.country}
          {lv ? ` · ${lv.subtitle}` : ''}
        </span>
      </div>
      {lv ? (
        <>
          <p className="line-clamp-3 text-[14px] leading-snug text-[#e6e2f6] [@media(max-height:760px)]:line-clamp-2">{lv.intro}</p>
          <div className="mt-auto flex flex-wrap items-center gap-2 text-[13px] font-bold">
            <span className="flex items-center gap-1.5 rounded-sm bg-[#0d1640]/80 px-2 py-1 text-[#fff4d6]">
              <ItemIcon city={c.raw!.city} taken size={18} />
              {lv.item}
            </span>
            {boss && (
              <span className="rounded-sm bg-[#0d1640]/80 px-2 py-1 text-[#ffb07a]">
                {t('Boss: {name}', {
                  name: lng === 'en' ? boss.nameEn : boss.name,
                })}
              </span>
            )}
            {best && <span className="rounded-sm bg-[#0d1640]/80 px-2 py-1 tabular-nums text-[#ffcc00]">{formatTime(best.timeMs)}</span>}
            {(c.state === 'open' || c.state === 'done') && (
              <button className="pixel-btn cta ml-auto" tabIndex={-1} aria-hidden onClick={() => onPlay(ALL_LEVELS.findIndex((l) => l.id === c.raw!.id))}>
                {c.state === 'done' ? t('▶ Yeniden Oyna') : t('▶ Oyna')}
              </button>
            )}
          </div>
        </>
      ) : (
        <p className="text-[14px] leading-snug text-[#c9cdf0]">{t('Bu sayfa henüz boş: Gezgin’in yolu yakında buradan da geçecek.')}</p>
      )}
    </div>
  )
}

/**
 * Avrupa Defteri (11 Aralık 2026, kullanıcı): Türkiye defterlerinden ayrı defter, kendi kapağı ve rengiyle (lacivert + altın yıldız).
 * Solda İstanbul'dan çıkan rota çizilen Avrupa haritası (iğneler, kağıt uçak, biten şehirde altın pul); sağda şehir kartları.
 * Şehirler sırayla açılır (ilki her zaman açık); plandaki henüz yapılmamış şehirler "Yakında" durur.
 */
export function EuropeBook({ save, onPlay, onBack, onEnding }: { save: Save; onPlay: (idx: number) => void; onBack: () => void; /** defter sonu sahnesini yeniden aç (defter bitince ya da sahne görülünce) */ onEnding?: () => void }) {
  const t = useT()
  const lng = useLang()
  const done = EUROPE.filter((l) => save.best[l.id]).length
  const items = EUROPE.reduce((a, l) => a + (save.best[l.id]?.items.filter(Boolean).length ?? 0), 0)
  const [still, setStill] = useState(true)
  useEffect(() => setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches), [])
  const [focus, setFocus] = useState<string | null>(null)
  const listRef = useRef<HTMLOListElement>(null)

  const plan = useMemo(
    () =>
      EUROPE_PLAN.map((p, i) => {
        const raw = EUROPE.find((l) => l.id === p.id)
        const state: State = !raw ? 'soon' : save.best[raw.id] ? 'done' : bookOpen(p.id, save.best) ? 'open' : 'locked'
        return { p, i, raw, state }
      }),
    [save.best],
  )
  // rota: İstanbul'dan çıkar, planın sırasıyla gider; biten ve sıradaki şehre dek altın çizgi
  const route = ['istanbul', ...EUROPE_PLAN.map((p) => p.id)].map((id) => EU_PIN[id])
  const reach = plan.findIndex((c) => c.state !== 'done')
  const goldTo = reach < 0 ? plan.length : reach + 1
  const d = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')
  const from = route[goldTo - 1]
  const to = route[goldTo]
  const countryOf = (code: string) => plan.filter((c) => c.p.code === code)
  const tint = (code: string) => {
    const cs = countryOf(code)
    if (!cs.length) return code === 'TR' ? 'eu-c-home' : 'eu-c-land'
    if (cs.some((c) => c.state === 'done')) return 'eu-c-done'
    if (cs.some((c) => c.state === 'open')) return 'eu-c-open'
    return 'eu-c-soon'
  }
  const shown = focus ?? plan[Math.max(0, reach)]?.p.id ?? plan[0].p.id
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

  return (
    <Overlay>
      <div className="rise eu-book flex max-h-[calc(100dvh-32px)] w-full max-w-6xl flex-col p-4 sm:p-6 short:py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <StarRing filled={done} total={EUROPE_PLAN.length} />
            <div className="min-w-0">
              <h2 className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-3xl leading-none text-[#fff4d6] short:text-2xl">
                {t('Avrupa Defteri')}
                <span className="font-mono text-[13px] font-bold text-[#ffcc00]">{t('{n}/{m} bitti', { n: done, m: EUROPE_PLAN.length })}</span>
              </h2>
              <p className="mt-1.5 text-[14px] text-[#c9cdf0] max-sm:hidden short:hidden">
                {t('Gezgin’in defterine yeni sayfalar: İstanbul’dan çıkıp Avrupa’yı dolaşan on iki şehir. Her şehrin kendi yolu, meydanı ve boss’u var; sırayla açılır.')}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {onEnding && <PostcardButton book={bookById('avrupa')} best={save.best} onOpen={onEnding} />}
            <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onBack}>
              {ic(t('← Geri'))}
            </button>
          </div>
        </div>

        <div className="mt-3 grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-4 short:grid-rows-1 wide:grid-cols-[1.2fr_1fr] wide:grid-rows-1">
          {/* harita (yatay telefonda yer yok: yalnız liste) */}
          <div className="flex min-h-0 flex-col gap-3 short:hidden">
            <figure className="eu-map relative m-0 aspect-[1000/760] shrink-0 overflow-hidden rounded-md">
              <svg viewBox={`0 0 ${EU_MAP_W} ${EU_MAP_H}`} className="block h-full w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label={t('Avrupa Defteri rotası')}>
                <defs>
                  <radialGradient id="eu-sea" cx="0.4" cy="0.3" r="0.9">
                    <stop offset="0" stopColor="#2a5b8c" />
                    <stop offset="1" stopColor="#14315a" />
                  </radialGradient>
                  <pattern id="eu-wave" width="40" height="22" patternUnits="userSpaceOnUse">
                    <path d="M0 11q10-7 20 0t20 0" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />
                  </pattern>
                </defs>
                <rect width={EU_MAP_W} height={EU_MAP_H} fill="url(#eu-sea)" />
                <rect width={EU_MAP_W} height={EU_MAP_H} fill="url(#eu-wave)" className={still ? '' : 'eu-waves'} />
                <path d={EU_LAND} className="eu-c-land" />
                {Object.entries(EU_COUNTRY).map(([code, path]) => (
                  <path key={code} d={path} className={tint(code)} />
                ))}
                {/* rota: soluk kesik çizgi bütün plan, altın çizgi gidilen yol (açılışta çizilir) */}
                <path d={d(route)} fill="none" stroke="rgba(255,244,214,0.35)" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />
                <path d={d(route.slice(0, goldTo + 1))} pathLength={1} fill="none" stroke="#ffcc00" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={still ? '' : 'eu-route'} />
                {!still && to && (
                  <g>
                    <animateMotion dur="3.2s" repeatCount="indefinite" rotate="auto" path={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} keyTimes="0;1" keySplines="0.45 0 0.55 1" calcMode="spline" />
                    <Plane />
                  </g>
                )}
                {/* yolculuğun çıktığı yer */}
                <g transform={`translate(${EU_PIN.istanbul[0]} ${EU_PIN.istanbul[1]})`}>
                  <circle r="9" fill="#e5484d" stroke="#fff4d6" strokeWidth="3" />
                  <text y="-16" textAnchor="middle" className="eu-label eu-label-sm">
                    {lng === 'en' ? 'Istanbul' : 'İstanbul'}
                  </text>
                </g>
                {plan.map(({ p, i, state }) => {
                  const [x, y] = EU_PIN[p.id]
                  const name = lng === 'en' ? p.nameEn : p.name
                  const on = focus === p.id
                  return (
                    <g key={p.id} transform={`translate(${x} ${y})`} className={`eu-pin eu-pin-${state} ${on ? 'eu-pin-focus' : ''}`} onClick={() => pick(p.id)} onMouseEnter={() => setFocus(p.id)}>
                      <g className="eu-pin-in" style={{ animationDelay: `${0.15 + i * 0.06}s` }}>
                        <g className="eu-pin-zoom">
                          {state === 'open' && !still && <circle r="12" className="eu-pulse" />}
                          <g className="eu-pin-body">
                            {state === 'done' ? (
                              <>
                                <circle r="15" fill="#ffcc00" stroke="#8a5a10" strokeWidth="3" />
                                <path d="M-6 0l4 4 8-9" fill="none" stroke="#5a3608" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                              </>
                            ) : state === 'open' ? (
                              <>
                                <path d="M0 6C-10-6-14-11-14-18a14 14 0 0 1 28 0c0 7-4 12-14 24z" transform="translate(0 -14)" fill="#ff6b4a" stroke="#fff4d6" strokeWidth="3" />
                                <circle cy="-32" r="5" fill="#fff4d6" />
                              </>
                            ) : state === 'locked' ? (
                              <circle r="10" fill="#4a5280" stroke="#c9cdf0" strokeWidth="2.5" />
                            ) : (
                              <circle r="9" fill="rgba(20,30,80,0.6)" stroke="rgba(255,244,214,0.6)" strokeWidth="2.5" strokeDasharray="4 4" />
                            )}
                          </g>
                          <text y={state === 'open' ? -56 : -22} textAnchor="middle" className={`eu-label ${state === 'soon' ? 'eu-label-dim' : ''}`}>
                            {name}
                          </text>
                        </g>
                      </g>
                    </g>
                  )
                })}
              </svg>
              <figcaption className="pointer-events-none absolute bottom-2 left-2 flex flex-wrap gap-1.5 text-[12px] font-bold">
                <span className="rounded-sm bg-[#0d1640]/85 px-2 py-0.5 text-[#ffcc00]">{t('Hatıra {n}/{m}', { n: items, m: EUROPE.length * 3 })}</span>
                <span className="rounded-sm bg-[#0d1640]/85 px-2 py-0.5 text-[#fff4d6] max-[380px]:hidden">
                  {t('{n} şehir yakında', {
                    n: plan.filter((c) => c.state === 'soon').length,
                  })}
                </span>
              </figcaption>
            </figure>
            {sel && <CityNote c={sel} lng={lng} best={sel.raw ? save.best[sel.raw.id] : undefined} onPlay={onPlay} />}
          </div>

          {/* şehir kartları */}
          <ol ref={listRef} className="stagger overlay-scroll grid min-h-0 grid-cols-1 content-start gap-2 pr-1 min-[560px]:grid-cols-2 overflow-y-auto wide:grid-cols-1">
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
                      <span className="plate absolute left-1.5 top-1.5 text-[11px]" data-code="EU">
                        <span>{p.code}</span>
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5 py-2 pr-3">
                      <span className="flex items-center justify-between gap-2">
                        <span className={`font-display text-[19px] leading-tight ${open ? 'text-[#fff4d6]' : 'text-[#fff4d6]/60'}`}>
                          <span className="mr-1.5 font-mono text-[12px] text-[#ffcc00]/80">{i + 1}</span>
                          {name}
                        </span>
                        {medal && <MedalBadge medal={medal} />}
                      </span>
                      <span className="text-[12px] text-[#c9cdf0]">
                        {country}
                        {lv ? ` · ${t(lv.difficulty)}` : ''}
                      </span>
                      {state === 'soon' ? (
                        <span className="mt-auto w-fit rounded-sm border border-dashed border-[#ffcc00]/50 px-2 py-0.5 text-[12px] font-bold text-[#ffcc00]/85">{t('Yakında')}</span>
                      ) : state === 'locked' ? (
                        <span className="mt-auto text-[12px] font-semibold text-[#c9cdf0]">
                          {t('🔒 {city} bitince açılır', {
                            city: lng === 'en' ? EUROPE_PLAN[i - 1].nameEn : EUROPE_PLAN[i - 1].name,
                          })}
                        </span>
                      ) : (
                        <span className="mt-auto flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1">
                            {[0, 1, 2].map((k) => (
                              <ItemIcon key={k} city={raw!.city} taken={!!best?.items[k]} size={18} />
                            ))}
                          </span>
                          <span className="font-display text-[15px] tabular-nums text-[#fff4d6]">
                            {best ? formatTime(best.timeMs) : <span className="eu-play text-[13px] font-bold text-[#ffcc00]">{t('▶ Oyna')}</span>}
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
    </Overlay>
  )
}
