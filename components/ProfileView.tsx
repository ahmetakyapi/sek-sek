'use client'

import { cityThumb } from '@/game/paintings'
import { useEffect, useMemo, useRef, useState } from 'react'
import Portrait from '@/components/Portrait'
import { MEDAL, MedalBadge } from '@/components/ui'
import { ACHIEVEMENTS } from '@/lib/achievements'
import { SCARVES, scarfFor } from '@/lib/extras'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS, plateOf } from '@/game/levels'
import { localize, useLang, useT } from '@/lib/i18n'
import { bestCity, type ProfileCity, type ProfileData } from '@/lib/profile'
import { formatTime } from '@/lib/storage'
import styles from './Progress.module.css'

/** kürsü renkleri: altın, gümüş, bronz (skor tablosuyla aynı) */
const PODIUM = ['#ffcc66', '#d7dde6', '#d08a52']
/** Kartlarda atkının koyu yüzey üstünde seçilebilen açık tonu kullanılır. */
export const HERO_TINT = { uktun: '#ff725b', memo: '#e0574f', lina: '#e8c88a', teo: '#6a8ee0', defne: '#e07a5a', ayaz: '#c8505a', lale: '#f0b43a' }

/** Kartın tonu: seçili atkının rengi, kendi atkısıysa yolcunun rengi */
export function tintOf(d: Pick<ProfileData, 'scarf' | 'hero'>) {
  const s = scarfFor(d.scarf)
  return s.id === SCARVES[0].id ? HERO_TINT[d.hero] : s.color
}

/** Bütün şehirlerin toplam en iyi süresi */
export const totalTime = (d: ProfileData) => Object.values(d.cities).reduce((a, c) => a + c.timeMs, 0)

/** Yol halkası: bitirilen şehir oranı (ortada yüzde) */
export function ProgressRing({ value, max, size = 64, label }: { value: number; max: number; size?: number; label: string }) {
  const r = size / 2 - 5
  const c = 2 * Math.PI * r
  const p = max ? Math.min(1, value / max) : 0
  return (
    <span className="pf-ring" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value}/${max}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(14 13 34 / 0.7)" strokeWidth={7} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring, var(--color-gold))" strokeWidth={7} strokeLinecap="round" strokeDasharray={`${c * p} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <span className="pf-ring-in" aria-hidden>
        <b style={{ fontSize: size * (p >= 1 ? 0.22 : 0.27) }}>{Math.round(p * 100)}</b>
        <small>%</small>
      </span>
    </span>
  )
}

/** Altı özet sayı (şehir, hatıra, pul, nazar, boss, altın): değer, en çok ve ince doluluk çubuğu */
export function TotalsGrid({ data, className = '' }: { data: ProfileData; className?: string }) {
  const t = useT()
  const n = ALL_LEVELS.length
  const done = Object.keys(data.cities).length + Object.keys(data.world).length
  /** kısa ad: dikey telefonda üç sütunluk tek satırda uzun ad sığmaz (globals.css `.pf-tot-short`) */
  const totals: [string, string, string, number, number][] = [
    ['▣', t('Şehir{ek}', { ek: '' }), t('Şehir{ek}', { ek: '' }), done, n],
    ['✦', t('Hatıra'), t('Hatıra'), data.totals.keeps, n * 3],
    ['✉', t('Gizli Pul'), t('Pul{ek}', { ek: '' }), data.totals.stamps, n],
    ['◉', t('Nazar Boncuğu'), t('Nazar'), data.totals.charms, n],
    ['♛', t('Boss'), t('Boss'), data.totals.bosses, n],
    ['★', t('Altın Madalya'), t('Altın'), data.totals.golds, n],
  ]
  return (
    <dl className={`pf-totals ${styles.metrics} ${className}`}>
      {totals.map(([g, k, sk, v, max]) => (
        <div key={k} className={`pf-tot ${v === max ? 'pf-tot-full' : ''}`}>
          <dt className="pf-tot-k" title={k} aria-label={k}>
            <span aria-hidden>{g}</span> <span className="pf-tot-long">{k}</span>
            <span className="pf-tot-short" aria-hidden>
              {sk}
            </span>
          </dt>
          <dd className="pf-tot-v" aria-label={`${v}/${max}`}>
            {v}
            <small>/{max}</small>
          </dd>
          <span className="pf-bar" aria-hidden>
            <span style={{ width: `${Math.round((v / max) * 100)}%` }} />
          </span>
        </div>
      ))}
    </dl>
  )
}

/** üç hatıra: dolu ya da boş nokta (renge ek olarak biçimle de ayrılır) */
function Pips({ n, label }: { n: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-[3px]" role="img" aria-label={label} title={label}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={`block h-2 w-2 rounded-full border-2 ${i < n ? 'border-gold bg-gold' : 'border-muted/60 bg-transparent'}`} />
      ))}
    </span>
  )
}

/** pul, nazar ve boss: kazanıldıysa dolu simge, değilse soluk nokta */
function Mark({ on, glyph, label }: { on: boolean; glyph: string; label: string }) {
  return (
    <span className={`inline-flex h-4 w-4 items-center justify-center text-[12px] leading-none ${on ? 'text-gold' : 'text-muted/70'}`} role="img" aria-label={`${label}: ${on ? '✓' : '–'}`} title={label}>
      {on ? glyph : '·'}
    </span>
  )
}

/** Toplananlar: üç hatıra + pul, nazar, boss */
export function Collected({ c }: { c: ProfileCity }) {
  const t = useT()
  return (
    <span className="pf-col">
      <Pips n={c.items} label={t('{n}/3 hatıra', { n: c.items })} />
      <Mark on={c.stamp} glyph="✉" label={t('Gizli Pul')} />
      <Mark on={c.charm} glyph="◉" label={t('Nazar Boncuğu')} />
      <Mark on={c.boss} glyph="♛" label={t('Boss')} />
    </span>
  )
}

const medals = ['altin', 'gumus', 'bronz'] as const

function CityRow({ c }: { c: ProfileCity }) {
  const t = useT()
  const lang = useLang()
  const l = ALL_LEVELS.find((x) => x.id === c.id)!
  const [expanded, setExpanded] = useState(false)
  const details = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (expanded) details.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [expanded])
  const earned = c.medal ? medals.indexOf(c.medal) : medals.length
  const gap = earned > 0 ? c.timeMs - l.medals[earned - 1] * 1000 : 0
  return (
    <li className={styles.entry}>
      <button type="button" className={`pf-row ${styles.city}`} data-full={c.full ? '1' : undefined} aria-expanded={expanded} title={t('Madalya Süreleri')} onClick={() => setExpanded((v) => !v)}>
        <span className="plate shrink-0 justify-self-start text-[11px]" data-code={plateOf(l).strip} data-book={plateOf(l).book}>
          <span>{plateOf(l).text}</span>
        </span>
        <span className="min-w-0">
          <span className="flex min-w-0 flex-wrap items-center gap-x-1.5">
            <span className="min-w-0 break-words text-[14px] font-semibold leading-tight text-cream">{localize(l, lang).name}</span>
            {c.full && (
              <span className="pf-tag" title={t('Üç hatıra, pul ve nazar aynı koşuda')}>
                {t('%100')}
              </span>
            )}
          </span>
          <span className="pf-col-sm">
            <Collected c={c} />
          </span>
        </span>
        <span className="pf-col-lg">
          <Collected c={c} />
        </span>
        <span className="pf-time">
          <span className="inline-flex w-4 justify-center">{c.medal && <MedalBadge medal={c.medal} />}</span>
          {formatTime(c.timeMs)}
        </span>
        <span className="pf-rank">{c.rank ? `#${c.rank}` : <span className="text-muted">✕{c.deaths}</span>}</span>
      </button>
      {expanded && (
        <div ref={details} className={styles.medals} role="group" aria-label={t('Madalya Süreleri')}>
          <img className={styles.landscape} src={cityThumb(l.id)} alt="" width={800} height={420} />
          {medals.map((m, i) => (
            <dl key={m} className={earned === i ? 'text-gold' : ''}>
              <dt><MedalBadge medal={m} />{[t('Altın'), t('Gümüş'), t('Bronz')][i]}</dt>
              <dd>{formatTime(l.medals[i] * 1000)}</dd>
            </dl>
          ))}
          {gap > 0 && <p>{t('Sıradaki madalyaya {s}', { s: formatTime(Math.ceil(gap / 100) * 100) })}</p>}
        </div>
      )}
    </li>
  )
}

type Filter = 'hepsi' | 'altin' | 'tam' | 'eksik'
type Sort = 'plaka' | 'sure' | 'sira'
const lacking = (c: ProfileCity) => !(c.items === 3 && c.stamp && c.charm && c.boss)

/** Madalya dolabı: bitirilen şehirlerin madalyaları üç sütunda (sütun boyu şehir payı); yan sütunun boş kalan boyunu doldurur */
function MedalShelf({ data }: { data: ProfileData }) {
  const t = useT()
  const list = Object.values(data.cities)
  const total = list.length
  const kinds = (['altin', 'gumus', 'bronz'] as const).map((k) => ({ k, n: list.filter((c) => c.medal === k).length }))
  const none = total - kinds.reduce((s, x) => s + x.n, 0)
  return (
    <section className="pf-card pf-medals" aria-label={t('Madalyalar')}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="pf-h">{t('Madalyalar')}</h3>
        {none > 0 && (
          <span className="text-[12px] text-muted">
            {t('Madalyasız')} <b className="tabular-nums text-cream">{none}</b>
          </span>
        )}
      </div>
      <ul className="pf-medal-cols">
        {kinds.map(({ k, n }) => (
          <li key={k} style={{ ['--m' as string]: MEDAL[k].color, ['--mr' as string]: MEDAL[k].ring }}>
            <MedalBadge medal={k} />
            <span className="text-[13px] text-muted">{t(MEDAL[k].label)}</span>
            <span className="pf-medal-bar" aria-hidden>
              <span style={{ width: `${Math.max(3, Math.round((n / total) * 100))}%` }} />
            </span>
            <b className="tabular-nums">{n}</b>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * Yolcu profili: kimlik kartı (büyük portre, kombin, unvan, atkı, katılım, yol halkası), özet sayılar, vitrin ve
 * "Şehir Şehir" tablosu (süzgeç: Hepsi / Altın / %100 / Eksik; sıralama: plaka, süre, sıra; geçilmemiş şehirler tek
 * satırda plaka bulutu). Oyun içinde (Defter → Profil) ve herkese açık /oyuncu/<ad> sayfasında aynı bileşen; `fit`
 * verilince ebeveynin yüksekliğine sığar ve yalnız şehir tablosu kendi alanında kayar. `actions` kimlik kartının altına girer.
 */
export default function ProfileView({ data, fit = false, actions, headingLevel = 2 }: { data: ProfileData; fit?: boolean; actions?: React.ReactNode; headingLevel?: 1 | 2 }) {
  const t = useT()
  const lang = useLang()
  const n = LEVELS.length
  const done = Object.keys(data.cities).length
  const scarf = scarfFor(data.scarf)
  const own = scarf.id === SCARVES[0].id
  const since = data.since ? new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'tr-TR', { month: 'long', year: 'numeric' }).format(new Date(data.since)) : null
  const pins = useMemo(() => data.pins.map((id) => ACHIEVEMENTS.find((a) => a.id === id)).filter((a): a is NonNullable<typeof a> => !!a), [data.pins])
  const mins = Math.round(data.playMs / 60000)
  const Heading = `h${headingLevel}` as 'h1' | 'h2'
  const featured = useMemo(() => bestCity(data)?.id ?? LEVELS[0].id, [data])
  const podiumChips = ([1, 2, 3] as const).filter((r) => data.podium[r])
  const [filter, setFilter] = useState<Filter>('hepsi')
  /** tablodaki defter: Türkiye ya da oyuncunun şehir bitirdiği bir yurt dışı defteri */
  const books = WORLD_BOOKS.filter((b) => b.levels.some((l) => data.world[l.id]))
  const [bookId, setBookId] = useState<string | null>(null)
  // Türkiye'de şehir bitirmemiş yolcunun tablosu, şehir bitirdiği ilk defterle açılır
  const book = books.find((b) => b.id === (bookId ?? (done ? '' : books[0]?.id)))
  const levels = book?.levels ?? LEVELS
  const cities = book ? data.world : data.cities
  const played = useMemo(() => levels.flatMap((l) => (cities[l.id] ? [cities[l.id]] : [])), [levels, cities])
  const ranked = played.some((c) => c.rank)
  const [sortBy, setSortBy] = useState<Sort>('plaka')
  const sort: Sort = sortBy === 'sira' && !ranked ? 'plaka' : sortBy

  const plate = (id: string) => levels.find((l) => l.id === id)?.plate ?? 99
  const counts: Record<Filter, number> = {
    hepsi: played.length,
    altin: played.filter((c) => c.medal === 'altin').length,
    tam: played.filter((c) => c.full).length,
    eksik: played.filter(lacking).length,
  }
  const rows = played
    .filter((c) => (filter === 'altin' ? c.medal === 'altin' : filter === 'tam' ? c.full : filter === 'eksik' ? lacking(c) : true))
    .sort((a, b) => (sort === 'sure' ? a.timeMs - b.timeMs : sort === 'sira' ? (a.rank ?? 1e9) - (b.rank ?? 1e9) || a.timeMs - b.timeMs : plate(a.id) - plate(b.id)))
  const unplayed = levels.filter((l) => !cities[l.id]).sort((a, b) => a.plate - b.plate)
  const filters: [Filter, string][] = [
    ['hepsi', t('Hepsi')],
    ['altin', t('Altın')],
    ['tam', t('%100')],
    ['eksik', t('Eksik')],
  ]
  const sorts: [Sort, string][] = [['plaka', t('Plaka No')], ['sure', t('Süre')], ...(ranked ? ([['sira', t('Sıra')]] as [Sort, string][]) : [])]

  return (
    <div className={`pf ${fit ? `pf-fit ${styles.profile}` : ''}`} style={{ ['--tint' as string]: tintOf(data) }}>
      <div className="pf-side">
        <section className={`pf-ident ${styles.identity}`} aria-label={t('Kimlik')}>
          <img className={styles.landscape} src={cityThumb(featured)} alt="" width={800} height={420} />
          <div className="pf-portrait" aria-hidden>
            <Portrait id={data.hero} className="w-full" scarf={own ? null : { color: scarf.color, shade: scarf.shade }} accessory={data.kit} />
          </div>
          <div className="min-w-0 flex-1">
            {/* ad ve unvan yan yana (yer yoksa unvan alta iner): kart kompakt, hiçbir şey iç içe durmaz */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <Heading className="pf-name">{data.name}</Heading>
              <span className="pf-title">★ {t(data.title)}</span>
            </div>
            {!own && (
              <p className="mt-1 inline-flex items-center gap-1 text-[12px] text-muted" title={lang === 'en' ? scarf.nameEn : scarf.name}>
                <span className="block h-3 w-3 rounded-full border border-ink" style={{ background: scarf.color }} aria-hidden />
                {lang === 'en' ? scarf.nameEn : scarf.name}
              </p>
            )}
            {since && <p className="mt-1 text-[13px] text-muted">{t('{d} tarihinden beri yolda.', { d: since })}</p>}
            {podiumChips.length > 0 && (
              <p className="mt-1.5 flex flex-wrap gap-1.5" aria-label={t('Haftalık Turnuva kürsüleri')}>
                {podiumChips.map((r) => (
                  <span key={r} className="rounded-sm border px-1.5 text-[12px] font-bold leading-snug" style={{ borderColor: PODIUM[r - 1], color: PODIUM[r - 1] }}>
                    {['🥇', '🥈', '🥉'][r - 1]} {t(['Turnuva Birincisi', 'Turnuva İkincisi', 'Turnuva Üçüncüsü'][r - 1])}
                    {data.podium[r] > 1 ? ` × ${data.podium[r]}` : ''}
                  </span>
                ))}
              </p>
            )}
          </div>
          <div className="pf-ident-foot">
            <ProgressRing value={done} max={n} size={fit ? 44 : 52} label={t('Bitirilen Şehir')} />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-cream">
                {t('{a}/{b} şehir bitti', { a: done, b: n })}
              </span>
              <span className="pf-bar mt-1.5" aria-hidden>
                <span style={{ width: `${Math.round((done / n) * 100)}%` }} />
              </span>
            </span>
            {done > 0 && (
              <span className="shrink-0 text-right">
                <span className="block text-[11px] text-muted">{t('Toplam Süre')}</span>
                <b className="font-display text-[16px] tabular-nums text-cream">{formatTime(totalTime(data))}</b>
              </span>
            )}
          </div>
        </section>
        {actions && <div className="pf-actions">{actions}</div>}

        <TotalsGrid data={data} />

        {done > 0 && <MedalShelf data={data} />}

        <section className="pf-card pf-showcase" aria-label={t('Vitrin')}>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="pf-h">{t('Vitrin')}</h3>
            <span className="text-[12px] text-muted">
              {t('Başarım')} <b className="tabular-nums text-cream">{data.earned.length}/{ACHIEVEMENTS.length}</b>
            </span>
          </div>
          {pins.length ? (
            <ul className="mt-1.5 grid grid-cols-3 gap-1.5 short:grid-cols-1">
              {pins.map((a) => (
                <li key={a.id} className="pf-pin" title={t(a.text)}>
                  <span className="pf-pin-ic">{a.icon}</span>
                  <span className="line-clamp-2 min-w-0 text-[12px] font-semibold leading-tight text-cream max-sm:sr-only short:text-[13px]">{t(a.name)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-[13px] leading-snug text-muted">{t('İlk başarım kazanılınca vitrin dolar.')}</p>
          )}
          <p className="pf-stats mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
            <span>
              {t('Günün Üçlüsü')} <b className="tabular-nums text-cream">{data.trioDays}</b>
            </span>
            <span>
              {t('Günlük Seri')} <b className="tabular-nums text-cream">{data.streak}</b>
            </span>
            {data.runs > 0 && (
              <span className="max-sm:hidden">
                {t('Koşu')} <b className="tabular-nums text-cream">{data.runs}</b> · {mins >= 60 ? t('{h} sa {m} dk', { h: Math.floor(mins / 60), m: mins % 60 }) : t('{m} dk', { m: mins })}
              </span>
            )}
          </p>
        </section>
      </div>

      <section className="pf-main" aria-label={t('Şehirler')}>
        <div className={`pf-head ${styles.cityHead}`}>
          <h3 className="pf-h">
            {/* yatay telefonda seçim kutusu varken sözcük gizlenir: süzgece yer kalsın */}
            <span className={books.length ? 'short:sr-only' : ''}>{t('Şehirler')}</span> <span className="text-[13px] font-normal tabular-nums text-muted">{played.length}/{levels.length}</span>
            {books.length > 0 && (
              <select className="pf-book" value={book?.id ?? ''} aria-label={t('Defter')} onChange={(e) => setBookId(e.target.value)}>
                <option value="">{t('Türkiye')}</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {t(b.region)}
                  </option>
                ))}
              </select>
            )}
          </h3>
          {played.length > 0 && (
            <div className="pf-tools">
              <div className="seg pf-seg" role="group" aria-label={t('Süz')}>
                {filters.map(([k, label]) => (
                  <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>
                    {label} <span className="pf-count">{counts[k]}</span>
                  </button>
                ))}
              </div>
              <div className="seg pf-seg" role="group" aria-label={t('Sırala')}>
                {sorts.map(([k, label]) => (
                  <button key={k} aria-pressed={sort === k} onClick={() => setSortBy(k)}>
                    {label}
                  </button>
                ))}
              </div>
              {/* yatay telefonda iki şerit yan yana sığmaz: aynı iki seçim defter kutusunun yanında açılır liste olur */}
              <select className="pf-book pf-pick" value={filter} aria-label={t('Süz')} onChange={(e) => setFilter(e.target.value as Filter)}>
                {filters.map(([k, label]) => (
                  <option key={k} value={k}>
                    {label} {counts[k]}
                  </option>
                ))}
              </select>
              <select className="pf-book pf-pick" value={sort} aria-label={t('Sırala')} onChange={(e) => setSortBy(e.target.value as Sort)}>
                {sorts.map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="pf-table">
          {played.length === 0 ? (
            <div className="pf-empty">
              {t('İlk şehir bitince süre, madalya ve hatıralar burada sıralanır.')}
            </div>
          ) : (
            <>
              <div className="pf-row pf-row-h" aria-hidden>
                <span>{t('Plaka No')}</span>
                <span>{t('Şehir')}</span>
                <span className="pf-col-lg">{t('Toplananlar')}</span>
                <span className="text-right">{t('Süre')}</span>
                <span className="text-right">{ranked ? t('Sıra') : t('Düşüş')}</span>
              </div>
              {rows.length ? (
                <ol className="pf-rows">
                  {rows.map((c) => (
                    <CityRow key={c.id} c={c} />
                  ))}
                </ol>
              ) : (
                <p className="px-3 py-4 text-center text-[13px] text-muted">{filter === 'eksik' ? t('Bitirilen her şehirde her şey toplandı.') : t('Bu süzgece uyan şehir yok.')}</p>
              )}
              {filter === 'hepsi' && unplayed.length > 0 && (
                <div className="pf-rest">
                  <p className="text-[12px] font-semibold text-muted">
                    {t('Henüz Geçilmedi')} · <span className="tabular-nums">{unplayed.length}</span>
                  </p>
                  <ul className="mt-1.5 flex flex-wrap gap-1">
                    {unplayed.map((l) => (
                      <li key={l.id} className="pf-ghost-plate" title={localize(l, lang).name}>
                        <span className="sr-only">{localize(l, lang).name} </span>
                        {plateOf(l).text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
        {data.recent.length > 0 && (
          <div className="pf-recent mt-3 max-sm:hidden short:hidden">
            <h3 className="pf-h">{t('Son Rekorlar')}</h3>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {data.recent.map((r) => {
                const l = ALL_LEVELS.find((x) => x.id === r.id)
                return l ? (
                  <li key={`${r.id}-${r.at}`} className="rounded-sm border border-line bg-ink/40 px-2 py-1 text-[13px] text-cream">
                    {localize(l, lang).name} <b className="tabular-nums">{formatTime(r.timeMs)}</b>
                  </li>
                ) : null
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}
