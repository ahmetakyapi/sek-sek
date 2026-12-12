'use client'

import { useEffect, useId, useState } from 'react'
import { CountUp } from '@/components/CountUp'
import { EU_COUNTRY, EU_LAND, EU_MAP_H, EU_MAP_W, EU_PIN } from '@/components/euMap'
import { BossFigure } from '@/components/Figures'
import { ItemIcon } from '@/components/HudBits'
import Portrait from '@/components/Portrait'
import { Postcard } from '@/components/Postcard'
import { Overlay } from '@/components/ui'
import type { Kit } from '@/game/accessories'
import { BOSSES } from '@/game/boss'
import { CHARACTERS, CHARACTER_IDS, type CharacterId } from '@/game/characters'
import type { BookPlace, WorldBook } from '@/game/levels'
import { bookSummary, postcardEarned } from '@/lib/bookEnding'
import type { Scarf } from '@/lib/extras'
import { bookEndingFor, localize, useLang, useT } from '@/lib/i18n'
import { formatTime, type Save } from '@/lib/storage'

/** harita sahnesinde iki şehir arası (ms): on iki şehir yaklaşık üç saniyede yanar */
const LIGHT_MS = 260

/**
 * Avrupa rotası (planın bütün şehirleri haritada iğneli ise): İstanbul'dan çıkan yol şehir şehir altına döner, ülkeler boyanır,
 * son yanan şehrin adı belirir. Avrupa Defteri ekranının haritasıyla aynı kara ve renkler (`euMap`, `.eu-c-*`).
 */
function RouteMap({ plan, lit, lng }: { plan: BookPlace[]; lit: number; lng: 'tr' | 'en' }) {
  const uid = useId().replace(/:/g, '')
  const route = ['istanbul', ...plan.map((p) => p.id)].map((id) => EU_PIN[id])
  const litCodes = new Set(plan.slice(0, lit).map((p) => p.code))
  const planCodes = new Set(plan.map((p) => p.code))
  const tint = (code: string) => (litCodes.has(code) ? 'eu-c-done' : code === 'TR' ? 'eu-c-home' : planCodes.has(code) ? 'eu-c-soon' : 'eu-c-land')
  const last = lit > 0 ? plan[lit - 1] : null
  return (
    <svg viewBox={`0 0 ${EU_MAP_W} ${EU_MAP_H}`} className="block h-full w-full" preserveAspectRatio="xMidYMid meet" aria-hidden>
      <defs>
        <radialGradient id={`${uid}-sea`} cx="0.4" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#2a5b8c" />
          <stop offset="1" stopColor="#14315a" />
        </radialGradient>
      </defs>
      <rect width={EU_MAP_W} height={EU_MAP_H} fill={`url(#${uid}-sea)`} />
      <path d={EU_LAND} className="eu-c-land" />
      {Object.entries(EU_COUNTRY).map(([code, d]) => (
        <path key={code} d={d} className={`be-country ${tint(code)}`} />
      ))}
      <path d={route.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')} fill="none" stroke="rgba(255,244,214,0.3)" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />
      {/* altın yol: her yanan şehirle bir parça çizilir */}
      {route.slice(1, lit + 1).map(([x, y], i) => (
        <path key={i} d={`M${route[i][0]} ${route[i][1]}L${x} ${y}`} pathLength={1} fill="none" stroke="#ffcc00" strokeWidth="5" strokeLinecap="round" className="be-seg" />
      ))}
      <g transform={`translate(${EU_PIN.istanbul[0]} ${EU_PIN.istanbul[1]})`}>
        <circle r="9" fill="#e5484d" stroke="#fff4d6" strokeWidth="3" />
      </g>
      {plan.map((p, i) => {
        const [x, y] = EU_PIN[p.id]
        const on = i < lit
        return (
          <g key={p.id + (on ? '-on' : '')} transform={`translate(${x} ${y})`}>
            {on ? (
              <g className="be-pin">
                <circle r="15" fill="#ffcc00" stroke="#8a5a10" strokeWidth="3" />
                <path d="M-6 0l4 4 8-9" fill="none" stroke="#5a3608" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ) : (
              <circle r="8" fill="rgba(20,30,80,0.6)" stroke="rgba(255,244,214,0.55)" strokeWidth="2.5" strokeDasharray="4 4" />
            )}
          </g>
        )
      })}
      {last && (
        <g key={last.id} transform={`translate(${EU_PIN[last.id][0]} ${EU_PIN[last.id][1] - 26})`}>
          <text textAnchor="middle" className="eu-label be-label">
            {lng === 'en' ? last.nameEn : last.name}
          </text>
        </g>
      )}
    </svg>
  )
}

/**
 * Defter sonu (yol haritası, 12 Aralık 2026): yurt dışı defterinin bütün şehirleri ilk kez bitince, Türkiye'nin `Ending`i gibi
 * kısa üç sahne. Defterin şehirleri sırayla yanar (Avrupa'da rota haritası, her defterde şehir resimleri) ve toplamlar; Gezgin'in
 * o deftere son sözü; defterin boss'ları ve yolda tanışılanlarla kısa jenerik, yanında defterin kartpostalı. Defter ekranındaki
 * "Defter Sonu" düğmesi yeniden açar. Hepsi defterin planına bakar: yeni şehir gelince kendiliğinden büyür.
 */
export default function BookEnding({
  book,
  save,
  hero,
  heroShort,
  scarf,
  accessory,
  onBook,
  onCities,
  onTitle,
}: {
  book: WorldBook
  save: Save
  hero: CharacterId
  heroShort: string
  scarf: Scarf | null
  accessory?: Kit
  onBook: () => void
  onCities: () => void
  onTitle: () => void
}) {
  const t = useT()
  const lng = useLang()
  const [page, setPage] = useState(0)
  const [lit, setLit] = useState(0)
  const plan = book.plan
  const sum = bookSummary(book, save.best)
  const earned = postcardEarned(book, save.best)
  // planın şehirleri (sırasıyla); sahne yalnız defter eksiksizken açılır ama yeniden izlerken eksik şehir olabilir
  const levels = plan.map((p) => book.levels.find((l) => l.id === p.id)).filter((l): l is NonNullable<typeof l> => !!l)
  const map = plan.every((p) => EU_PIN[p.id]) && !!EU_PIN.istanbul
  const region = t(book.region)
  const nameOf = (p: BookPlace) => (lng === 'en' ? p.nameEn : p.name)

  // harita sahnesi: şehirler defterin sırasıyla tek tek yanar (hareketi azaltta hepsi bir anda)
  useEffect(() => {
    if (page !== 0) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setLit(plan.length)
    setLit(0)
    const id = setInterval(() => setLit((n) => (n >= plan.length ? n : n + 1)), LIGHT_MS)
    return () => clearInterval(id)
  }, [page, plan.length])
  const allLit = lit >= plan.length

  const words = bookEndingFor(lng, book.id)
  const lastCity = plan.length ? nameOf(plan[plan.length - 1]) : ''
  const text = words.text.replaceAll('{name}', heroShort).replaceAll('{city}', lastCity).replaceAll('{n}', String(plan.length))
  const people = levels.flatMap((l) => localize(l, lng).npcs.map((n) => ({ name: n.name, city: nameOf(plan.find((p) => p.id === l.id)!) })))
  const next = () => setPage((p) => Math.min(2, p + 1))

  return (
    <Overlay>
      <div className="rise eu-book be-book flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col p-5 text-center sm:p-6 short:py-3" style={{ ['--tone' as string]: book.tone }}>
        <p className="text-[12px] font-bold tracking-[0.18em] text-[#ffcc00]">{[t('{n} ŞEHİR', { n: plan.length }), t('DEFTERİN SON SAYFASI'), t('JENERİK')][page]}</p>
        <div className="mt-2 flex min-h-0 flex-1 flex-col overflow-hidden" key={page}>
          {page === 0 && (
            <div className="flex min-h-0 flex-1 flex-col items-center">
              <h2 className="font-display text-3xl leading-tight text-[#fff4d6] short:text-2xl">{t('{book}, Bir Bakışta', { book: t(book.name) })}</h2>
              <div className={`mt-3 grid min-h-0 w-full items-center gap-3 ${map ? 'wide:grid-cols-[1.35fr_1fr]' : ''}`}>
                {map && (
                  <figure className="eu-map m-0 mx-auto aspect-[1000/760] w-full max-w-[460px] overflow-hidden rounded-md short:hidden [@media(max-height:760px)]:max-w-[380px]">
                    <RouteMap plan={plan} lit={lit} lng={lng} />
                  </figure>
                )}
                <ol className={`grid w-full gap-1.5 ${map ? 'grid-cols-6 wide:grid-cols-3' : 'grid-cols-3 sm:grid-cols-4 short:grid-cols-6'}`}>
                  {plan.map((p, i) => {
                    const on = i < lit
                    const playable = levels.some((l) => l.id === p.id)
                    return (
                      <li key={p.id} className={`be-tile ${on ? 'be-tile-on' : ''}`} title={nameOf(p)}>
                        {playable ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={`/sehirler/${p.id}.webp`} alt="" />
                        ) : (
                          <span className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0_8px,transparent_8px_16px)]" />
                        )}
                        <span className="be-tile-name">{nameOf(p)}</span>
                        {on && (
                          <span className="be-tile-check" aria-hidden>
                            ✓
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </div>
              <dl className="mt-auto flex flex-wrap justify-center gap-2 pt-3 text-[13px] font-bold">
                <div className="be-stat">
                  <dt>{t('Şehir')}</dt>
                  <dd>
                    {Math.min(lit, sum.cities)}/{sum.total}
                  </dd>
                </div>
                <div className="be-stat">
                  <dt>{t('Hatıra')}</dt>
                  <dd>{allLit ? <CountUp to={sum.keeps} ms={700} format={(n) => `${Math.round(n)}/${sum.keepsMax}`} /> : `0/${sum.keepsMax}`}</dd>
                </div>
                <div className="be-stat">
                  <dt>{t('Toplam Süre')}</dt>
                  <dd>{allLit ? <CountUp to={sum.timeMs} ms={900} format={(n) => formatTime(n)} /> : formatTime(0)}</dd>
                </div>
              </dl>
            </div>
          )}
          {page === 1 && (
            <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto">
              <div className="relative flex items-end justify-center short:hidden">
                <div className="portrait-frame w-[132px] max-sm:w-[100px]">
                  <Portrait id={hero} scarf={scarf} accessory={accessory} className="block w-full" />
                </div>
                <div className="stamp be-seal absolute -right-16 top-2 rotate-[8deg] text-center text-[#12112c] max-sm:-right-12">
                  <div className="border-2 border-dashed border-[#12112c]/40 px-2 py-1">
                    <p className="font-display text-2xl leading-none">{book.strip}</p>
                    <p className="text-[11px] font-bold tracking-[0.1em]">{region.toLocaleUpperCase(lng === 'en' ? 'en' : 'tr')}</p>
                  </div>
                </div>
              </div>
              <h2 className="mt-3 font-display text-4xl leading-tight text-[#fff4d6] short:mt-0 short:text-3xl">{words.title}</h2>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[#fff4d6]/90">{text}</p>
            </div>
          )}
          {page === 2 && (
            <div className="grid min-h-0 flex-1 grid-cols-1 content-start items-center gap-4 overflow-y-auto pt-2 sm:content-center wide:grid-cols-[minmax(0,1fr)_300px]">
              <div className="flex flex-col items-center gap-2 short:hidden wide:order-2">
                <Postcard book={book} earned={earned} keeps={sum.keeps} max={sum.keepsMax} slam className="w-[260px] max-sm:w-[220px] wide:w-[290px]" />
                <p className="font-display text-[17px] leading-tight text-[#fff4d6]">{t('{region} Kartpostalı', { region })}</p>
                <p className="max-w-[290px] text-[13px] leading-snug text-[#c9cdf0]">
                  {earned ? t('Bütün hatıralar toplandı: kartpostal defterine yapıştırıldı.') : t('Defterin bütün hatıralarını topla, kartpostal pullansın: {n}/{m}.', { n: sum.keeps, m: sum.keepsMax })}
                </p>
              </div>
              <div className="credits-mask relative h-[26vh] overflow-hidden sm:h-[34vh] short:h-[58vh] wide:order-1 wide:h-[min(52vh,420px)]">
                <div className="credits-roll mx-auto max-w-md" style={{ animationDuration: `${Math.max(18, 10 + levels.length * 1.6)}s` }}>
                  <p className="font-display text-3xl text-[#fff4d6]">Sek-Sek</p>
                  <p className="mt-1 text-[13px] text-[#c9cdf0]">{t('{book}: {n} şehirlik bir yol', { book: t(book.name), n: plan.length })}</p>
                  <p className="mt-7 text-[12px] font-bold tracking-[0.18em] text-[#ffcc00]">{t('YOLCULAR')}</p>
                  <div className="mt-2 flex justify-center gap-2">
                    {CHARACTER_IDS.map((id) => (
                      <span key={id} className="flex flex-col items-center gap-1">
                        <Portrait id={id} className="w-[52px]" />
                        <span className="text-[13px] text-[#fff4d6]">{CHARACTERS[id].short}</span>
                      </span>
                    ))}
                  </div>
                  <p className="mt-7 text-[12px] font-bold tracking-[0.18em] text-[#ffcc00]">{t('DEFTERİN BOSS’LARI')}</p>
                  <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-left">
                    {levels.map((l) => {
                      const boss = BOSSES[l.city]
                      return (
                        <p key={l.id} className="flex items-center gap-2 text-[13px] text-[#fff4d6]/90">
                          <BossFigure city={l.city} className="h-[30px] w-[34px] shrink-0" />
                          <span className="min-w-0">
                            <span className="block leading-tight">{boss ? (lng === 'en' ? boss.nameEn : boss.name) : '…'}</span>
                            <span className="block text-[12px] text-[#c9cdf0]">{nameOf(plan.find((p) => p.id === l.id)!)}</span>
                          </span>
                        </p>
                      )
                    })}
                  </div>
                  <p className="mt-7 text-[12px] font-bold tracking-[0.18em] text-[#ffcc00]">{t('YOLDA TANIŞTIKLARIN')}</p>
                  <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[13px]">
                    {people.map((p, i) => (
                      <p key={i} className="text-[#fff4d6]/85">
                        {p.name} <span className="text-[12px] text-[#c9cdf0]">· {p.city}</span>
                      </p>
                    ))}
                  </div>
                  <p className="mt-7 text-[12px] font-bold tracking-[0.18em] text-[#ffcc00]">{t('HATIRALAR')}</p>
                  <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                    {levels.map((l) => (
                      <ItemIcon key={l.id} city={l.city} taken size={24} />
                    ))}
                  </div>
                  <p className="mt-10 font-display text-2xl text-[#fff4d6]">{t('İyi yolculuklar.')}</p>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 short:mt-2">
          <span className="flex gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`h-2 w-2 rounded-full ${i === page ? 'bg-[#ffcc00]' : 'bg-[#fff4d6]/25'}`} />
            ))}
          </span>
          {page < 2 ? (
            <button className="pixel-btn primary px-5" onClick={next} autoFocus>
              {t('Devam →')}
            </button>
          ) : (
            <div className="flex flex-wrap justify-end gap-2">
              <button className="pixel-btn primary" onClick={onBook} autoFocus>
                {t('Deftere Dön')}
              </button>
              <button className="pixel-btn" onClick={onCities}>
                {t('Şehirler')}
              </button>
              <button className="pixel-btn" onClick={onTitle}>
                {t('Ana Menü')}
              </button>
            </div>
          )}
        </div>
      </div>
    </Overlay>
  )
}
