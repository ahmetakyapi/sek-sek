'use client'

import { isCharacterId } from '@/game/characters'
import { PortraitTile } from '@/components/Portrait'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ItemIcon } from '@/components/HudBits'
import { EmptyPodium, Medallion, PODIUM, PODIUM_NAME } from '@/components/Medallion'
import PlayerDrawer from '@/components/PlayerDrawer'
import { isBlocked, useBlocked } from '@/lib/blocked'
import { MedalBadge, SectionTitle, displayName, medalFor, ic } from '@/components/ui'
import { CHALLENGES } from '@/game/challenges'
import { BOSSES } from '@/game/boss'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS, plateOf } from '@/game/levels'
import { cityThumb, scenePosition } from '@/game/paintings'
import { freshMark } from '@/lib/listRanks'
import { nameFold } from '@/lib/playerName'
import { DAILY_RULES, LEAGUES, PICKUP_SECONDS, RAGE_RULES, FREE_RULES, dailyNet, extraMissing, leagueOf, tournamentV2, dailyBoss, dailyMini, dailyRun, dayLabel, DAY_BACK, istanbulDay, ruleFits, shiftDay, type DailyRule } from '@/lib/extras'
import { cityOfWeek, eventFor, mondayOf, seasonOf } from '@/lib/gorevler'
import { kumOrder, kumWeek } from '@/lib/kumsaati'
import { localize, useLang, useT } from '@/lib/i18n'
import { formatTime } from '@/lib/storage'
import { DAILY_PLUS_FROM, PLUS_HEAD, PLUS_NAME, isParkur, plusOpen, plusToday, type PlusMode } from '@/lib/dailyPlus'
import styles from './Progress.module.css'
import board from './Leaderboard.module.css'

/** Tablo türü: bir şehir, genel toplamlar, hesaba kayıtlı defter, günün meydan okuması, haftanın turnuvası, etkinliği, kum saati ya da şehri, ayın sezonu ya da gezgini */
export type BoardKind = 'city' | 'genel' | 'koleksiyon' | 'gunluk' | 'gunluk-y' | 'gunluk-m' | 'gunluk-b' | 'gunluk-a' | 'gunluk-r' | 'gunluk-x' | 'gunluk-t' | 'gunluk-p1' | 'gunluk-p2' | 'gunluk-p3' | 'kural' | 'bossrush' | 'turnuva' | 'etkinlik' | 'kumsaati' | 'sezon' | 'haftasehir' | 'ayin' | 'yuzde' | 'tur' | 'aynatur'

interface Row {
  name: string
  rank: number
  total: number
  me: boolean
  /** oynanan yolcu (portre küçük resmi): uktun | memo */
  hero?: string | null
  timeMs?: number
  deaths?: number
  items?: number
  minDeaths?: number
  maxItems?: number
  plays?: number
  cities?: number
  keeps?: number
  stamps?: number
  charms?: number
  bosses?: number
  found?: number
  /** şehir koşusunun en yüksek puanı (lib/points.ts); genelde şehirlerin toplamı */
  points?: number | null
  /** Kum Saati: bitirilen kesit sayısı (`timeMs` o kesitlerin toplamı); Turnuva 2.0 "Yolda": bitirilen aşama */
  n?: number
  /** net süreli tablolarda (günlük 17 Aralık 2026'dan, Turnuva 2.0) ham süre; `timeMs` net süredir */
  rawMs?: number
}

const n = (x: number | null | undefined) => x ?? 0
/** uzun süre okunur biçimde: "1 sa 12 dk", "12 dk 5 sn" (genel sıralamada şehirlerin toplam süresi) */
function spanText(ms: number, t: (s: string, v?: Record<string, string | number>) => string) {
  const s = Math.round(ms / 1000)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return h ? t('{h} sa {m} dk', { h, m }) : m ? t('{m} dk {s} sn', { m, s: s % 60 }) : t('{s} sn', { s })
}
/** adın baş harfi için sabit, sıcak bir renk (adın özetinden) */
const AVATARS = ['#e07a5f', '#81b29a', '#f2cc8f', '#8ecae6', '#c8a2d6', '#f4a261', '#a8dadc', '#e9c46a']
const nameHash = (name: string) => [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
const avatarColor = (name: string) => AVATARS[nameHash(name) % AVATARS.length]
/** her sayfada kaç satır daha açılır; sunucu en çok 100 satır verir */
const PAGE = 20
const MAX_LIST = 100

const stored = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value)
    } catch {
      /* depo kapalı: tercih hatırlanmaz */
    }
  },
}

/** Satırda yolcunun küçük resmi (portre); bilinmiyorsa adın baş harfi */
export function Avatar({ name, hero }: { name: string; hero?: string | null }) {
  const known = isCharacterId(hero)
  return (
    <span aria-hidden className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full font-display text-[15px] text-ink sm:h-10 sm:w-10 sm:text-[18px]" style={{ background: avatarColor(name), boxShadow: '0 0 0 2px rgba(0,0,0,0.35)' }}>
      {known ? (
        <PortraitTile id={hero} />
      ) : (
        name.slice(0, 1).toLocaleUpperCase('tr')
      )}
    </span>
  )
}

/**
 * Sıralama listesi: ilk satırlar + (ilk sıralarda değilse) oyuncunun kendi satırı. Sağ sütun seçili ölçütü büyük
 * yazar (süre, düşüş, hatıra, şehir); öteki ölçütler adın altında küçük durur. Böylece filtre değişince hem sıra
 * hem görünen değer değişir. Üstte yapışkan "Senin Sıran" şeridi (sıra, liderle fark, son bakıştan beri değişim, kendine git),
 * altta "Daha Fazla Göster" ve ok tuşlarıyla satırlar arasında gezinme.
 */
interface BoardProps {
  kind: BoardKind
  level?: string
  sort?: string
  day?: string
  week?: string
  /** tabloya özel sorgu parametreleri: kural tablosunda şehir ve kural, Boss Rush'ta çeşit ve boss sayısı */
  extra?: Record<string, string>
  me: string
  refresh?: number
  compact?: boolean
  onRace?: (name: string) => Promise<string | null>
  /** yalnız bu oyuncular (arkadaş süzgeci) */
  names?: string[]
  /** arkadaş listesi: satırda ☆/★ düğmesi */
  friends?: string[]
  onFriend?: (name: string) => void
  /** yolcu adı araması (adın bir parçası) */
  search?: string
  /** tablonun adı: yolcu ayrıntısının bağlam şeridinde */
  title?: string
}

export function Board(props: BoardProps) {
  const { kind, level, sort, day, week, extra, names, search, me } = props
  const identity = JSON.stringify([kind, level, sort, day, week, extra, names, search, me])
  return <BoardResults key={identity} {...props} />
}

function BoardResults({
  kind,
  level = '',
  sort = '',
  day = '',
  week = '',
  extra,
  me,
  refresh = 0,
  compact = false,
  onRace,
  names,
  friends,
  onFriend,
  search = '',
  title = '',
}: BoardProps) {
  const t = useT()
  const [raceMsg, setRaceMsg] = useState<{ name: string; text: string } | null>(null)
  const [racing, setRacing] = useState('')
  const lng = useLang()
  const [allRows, setRows] = useState<Row[] | null>(null)
  // engellenen yolcular tabloda görünmez (sıra numaraları sunucudaki gibi kalır)
  const blocked = useBlocked()
  // Sunucu kendi satırını aramaya uymasa da ekler. Sonuçlarda yalnız gerçek eşleşmeleri göster.
  const rows = useMemo(() => {
    if (!allRows) return null
    const query = search.toLocaleLowerCase('tr')
    return allRows.filter((r) => (r.me || !isBlocked(blocked, r.name)) && r.name.toLocaleLowerCase('tr').includes(query))
  }, [allRows, blocked, search])
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const [limit, setLimit] = useState(0)
  const [more, setMore] = useState(false)
  const [prevRank, setPrevRank] = useState<number | null>(null)
  const [pick, setPick] = useState<Row | null>(null)
  const meRow = useRef<HTMLLIElement>(null)
  const mePodium = useRef<HTMLDivElement>(null)
  const podiumList = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const nameList = names?.join(',') ?? ''
  const extraKey = JSON.stringify(extra ?? {})
  /** tablonun kimliği (sıra, sayfa ve arama hariç): son bakıştaki sırayı bu anahtarla hatırlarız */
  const boardId = [kind, level, sort, day, week, extraKey, nameList].join('|')
  const emptyScope = names?.length === 0

  useEffect(() => {
    if (emptyScope) return
    const request = new AbortController()
    setFailed(false)
    setRaceMsg(null)
    // skorunu yeni yazan oyuncu tabloyu uçtaki önbellekten değil taze okur
    const mark = freshMark()
    const q = new URLSearchParams({ level: kind === 'city' ? level : kind, ...(kind === 'yuzde' ? { city: level } : {}), ...(sort ? { sort } : {}), ...(day ? { day } : {}), ...(week ? { week } : {}), ...(extra ?? {}), ...(nameList ? { names: nameList } : {}), ...(me ? { me } : {}), ...(search ? { q: search } : {}), ...(limit ? { lim: String(limit) } : {}), ...(mark ? { r: mark } : {}) })
    setMore(!!limit)
    fetch(`/api/scores?${q}`, { signal: request.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('x'))))
      .then((j: { scores: Row[] }) => {
        if (request.signal.aborted) return
        if (!Array.isArray(j.scores)) throw new Error('scores')
        setRows(j.scores)
        setMore(false)
      })
      .catch(() => {
        if (!request.signal.aborted) {
          setFailed(true)
          setMore(false)
        }
      })
    return () => request.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, level, sort, day, week, extraKey, nameList, emptyScope, me, search, limit, refresh, retry])

  // son bakıştaki sıra: yalnız süzgeçsiz tabloda tutulur (arkadaş ya da arama sırası herkesinki değildir)
  const mine = rows?.find((r) => r.me)
  useEffect(() => {
    if (!mine || !me || search || nameList || compact) return setPrevRank(null)
    const key = `seksek:rank:${nameHash(nameFold(me))}:${boardId}`
    const was = Number(stored.get(key))
    setPrevRank(Number.isInteger(was) && was > 0 ? was : null)
    stored.set(key, String(mine.rank))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mine?.rank, boardId, search, nameList, me, compact])

  // yarıda bırakanlar ek öbektir: yüklenirken, hata verince ya da arkadaş süzgeci boşken yer kaplamaz
  if (kind === 'gunluk-y' && (emptyScope || !rows)) return null
  if (emptyScope) return <EmptyPodium small title={t('Henüz Arkadaşın Yok')} text={t('Yolcu adı gir veya tabloda ☆ ile arkadaş ekle.')} />
  if (failed && !rows)
    return (
      <div className="mt-3 border-2 border-dashed border-line/70 px-3 py-5 text-center" role="alert">
        <p className="font-display text-[17px] text-cream">{t('Skorlar Alınamadı')}</p>
        <p className="mt-1 text-[13px] text-muted">{t('Bağlantı ya da sunucu yanıt vermedi. Biraz sonra tekrar dene.')}</p>
        <button className="pixel-btn primary mt-3 min-h-[44px] px-4" onClick={() => setRetry((x) => x + 1)}>
          {ic(t('↻ Tekrar Dene'))}
        </button>
      </div>
    )
  if (!rows)
    return (
      <ol className="mt-2 grid gap-1.5" aria-busy="true" aria-label={t('Yükleniyor')}>
        {[0, 1, 2, 3, 4].map((i) => (
          <li key={i} className="h-[52px] rounded-xl motion-safe:animate-pulse bg-panel-2/50" style={{ animationDelay: `${i * 90}ms`, opacity: 1 - i * 0.14 }} />
        ))}
      </ol>
    )
  // yarıda bırakanlar ayrı bir öbektir: boşsa hiç görünmez
  if (!rows.length && kind === 'gunluk-y') return null
  if (!rows.length) {
    if (search) return <p role="status" className={board.empty}>{t('“{q}” ile eşleşen skor yok.', { q: search })}</p>
    if (allRows?.length) return <p role="status" className={board.empty}>{t('Gösterilecek skor yok.')}</p>
    return (
      <EmptyPodium
        small={compact}
        title={t('Henüz Skor Yok')}
        text={names ? t('Arkadaşların bu tabloda henüz yok.') : kind === 'city' ? t('İlk skor için bu parkuru bitir.') : kind === 'genel' ? t('Sıralamaya girmek için bir koşu bitir.') : kind === 'koleksiyon' ? t('Hatıra, pul veya nazar boncuğu topla.') : t('Bu seçimde henüz kayıtlı bir sonuç yok.')}
      />
    )
  }

  const lv = kind === 'city' ? ALL_LEVELS.find((l) => l.id === level) : undefined
  const race = kind === 'city' && (!sort || sort === 'time') ? onRace : undefined
  const plural = (k: number, one: string, many: string) => (lng === 'en' ? `${k} ${k === 1 ? one : many}` : `${k} ${one}`)
  /** süreyle sıralanan tablolarda liderle fark gösterilir (genel, koleksiyon ve düşüş/hatıra sıralamasında yok) */
  const byTime = kind === 'city' ? !sort || sort === 'time' || level.startsWith('mucadele-') : kind !== 'genel' && kind !== 'koleksiyon' && kind !== 'sezon' && kind !== 'kumsaati' && kind !== 'ayin' && kind !== 'gunluk-y' && !extra?.yolda
  const lead = byTime ? rows.find((r) => r.rank === 1)?.timeMs : undefined
  /** lidere fark çubuğu: lider dolu, görünen en yavaş satır %15; aradakiler farka göre */
  const worst = lead === undefined ? 0 : Math.max(...rows.map((r) => r.timeMs ?? lead))
  const leadFill = (r: Row): number | null => {
    if (lead === undefined || r.timeMs === undefined) return null
    return worst <= lead ? 1 : 1 - 0.85 * Math.min(1, Math.max(0, (r.timeMs - lead) / (worst - lead)))
  }
  const gapText = (r: Row) => {
    if (lead === undefined || r.rank <= 1 || r.timeMs === undefined) return null
    const d = r.timeMs - lead
    if (d === 0) return t('Liderle Aynı Süre')
    return t('Lidere +{d}', { d: d >= 100000 ? formatTime(d) : `${(d / 1000).toLocaleString(lng === 'en' ? 'en-US' : 'tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: d < 100 ? 3 : 1 })} ${t('sn')}` })
  }

  /** sağdaki büyük değer ve adın altındaki ayrıntı */
  const cells = (r: Row): [React.ReactNode, string] => {
    if (kind === 'koleksiyon')
      return [
        <>
          {n(r.found)}
          <span className="ml-1 text-[12px] text-muted">{t('parça')}</span>
        </>,
        t('{k} hatıra · {s} pul · {c} nazar · {b} boss', { k: n(r.keeps), s: n(r.stamps), c: n(r.charms), b: n(r.bosses) }),
      ]
    if (kind === 'genel') {
      // şehir sayısı tek başına durmaz: yanında o şehirlerdeki en iyi sürelerin toplamı (eşit şehirde az süre önde)
      const span = spanText(n(r.timeMs), t)
      const sub = [plural(n(r.cities), t('şehir'), 'cities'), plural(n(r.items), t('hatıra'), 'keepsakes'), `✕${n(r.deaths)}`, span, n(r.points) > 0 ? t('{p} puan', { p: n(r.points).toLocaleString(lng === 'en' ? 'en-US' : 'tr-TR') }) : '']
      if (sort === 'points') return [<>{n(r.points).toLocaleString(lng === 'en' ? 'en-US' : 'tr-TR')}<span className="ml-1 text-[12px] text-muted">{t('puan')}</span></>, sub.slice(0, 4).join(' · ')]
      if (sort === 'items') return [<>{n(r.items)}<span className="ml-0.5 text-[13px] text-muted">/{LEVELS.length * 3}</span></>, sub.filter((x, i) => x && i !== 1).join(' · ')]
      if (sort === 'deaths') return [<>✕{n(r.deaths)}</>, sub.filter((x, i) => x && i !== 2).join(' · ')]
      return [
        <span key="c" className="inline-flex flex-col items-end leading-none short:flex-row-reverse short:items-baseline short:gap-2">
          <span>
            {n(r.cities)}
            <span className="ml-0.5 text-[13px] text-muted">/{LEVELS.length}</span>
          </span>
          <span className="mt-1 font-mono text-[12px] font-semibold text-cream/80">{span}</span>
        </span>,
        sub.filter((x, i) => x && i !== 0 && i !== 3).join(' · '),
      ]
    }
    const plays = n(r.plays) > 1 ? ` · ${t('{n} koşu', { n: n(r.plays) })}` : ''
    // Turnuva 2.0: ana değer toplam net süre; çiplerde lig, ham süre, toplananların düşürdüğü ve düşüş. "Yolda": kaç aşama bitti
    if (kind === 'turnuva' && tournamentV2(week)) {
      if (extra?.yolda) return [<>{n(r.n)}<span className="ml-0.5 text-[13px] text-muted">/3</span></>, `${t('{n} aşama', { n: n(r.n) })} · ${formatTime(n(r.timeMs))} · ✕${n(r.deaths)}`]
      const lg = leagueOf(r.rank, r.total)
      const bonus = n(r.rawMs) - n(r.timeMs)
      return [formatTime(n(r.timeMs)), [lg ? `◆ ${t(LEAGUES.find((l) => l.id === lg)!.name)}` : '', bonus > 0 ? t('ham {time}', { time: formatTime(n(r.rawMs)) }) : '', bonus > 0 ? t('−{s} sn', { s: Math.round(bonus / 1000) }) : '', `✕${n(r.deaths)}`].filter(Boolean).join(' · ')]
    }
    if (kind === 'turnuva') return [formatTime(n(r.timeMs)), `${t('3 mücadele')} · ✕${n(r.deaths)}`]
    if (kind === 'etkinlik') return [formatTime(n(r.timeMs)), `${t('3 şehir')} · ✕${n(r.deaths)}`]
    // kum saati: önce kesit sayısı, eşitlikte o kesitlerin toplam süresi
    if (kind === 'kumsaati') return [<>{n(r.n)}<span className="ml-1 text-[12px] text-muted">{lng === 'en' && n(r.n) !== 1 ? 'sections' : t('kesit')}</span></>, `${formatTime(n(r.timeMs))} · ✕${n(r.deaths)}${plays}`]
    // sezon: puan ve sayılan doğrulanmış skor sayısı
    if (kind === 'sezon') return [<>{n(r.points).toLocaleString(lng === 'en' ? 'en-US' : 'tr-TR')}<span className="ml-1 text-[12px] text-muted">{t('puan')}</span></>, t('{n} skor', { n: n(r.plays) })]
    // Ayın Gezgini: ayda bitirilen farklı şehir; altında puan toplamı ve süre
    if (kind === 'ayin')
      return [
        <>
          {n(r.cities)}
          <span className="ml-0.5 text-[13px] text-muted">/{LEVELS.length}</span>
        </>,
        `${t('{p} puan', { p: n(r.points).toLocaleString(lng === 'en' ? 'en-US' : 'tr-TR') })} · ${formatTime(n(r.timeMs))}`,
      ]
    // speedrun: süre ve düşüş (%100'de her şey alındı, turda otuz şehir)
    if (kind === 'yuzde' || kind === 'tur' || kind === 'aynatur' || kind === 'gunluk-m' || kind === 'gunluk-b' || kind === 'gunluk-a' || kind === 'gunluk-r' || kind.startsWith('gunluk-p') || kind === 'kural' || kind === 'bossrush') return [formatTime(n(r.timeMs)), `✕${n(r.deaths)}${plays}`]
    // Günün Çeşitleri: Çeşni ve Hasat'ta toplananlar çiplerde
    if (kind === 'gunluk-x' || kind === 'gunluk-t') return [formatTime(n(r.timeMs)), [`✕${n(r.deaths)}`, `${n(r.keeps)}/3`, n(r.stamps) ? t('Pul') : '', n(r.charms) ? t('Nazar') : ''].filter(Boolean).join(' · ') + plays]
    // net süre günü: ana değer net süre, çiplerde toplananlar ve ham süre
    if (kind === 'gunluk' && dailyNet(day) && r.rawMs !== undefined)
      return [formatTime(n(r.timeMs)), [`✕${n(r.deaths)}`, `${n(r.keeps)}/3`, n(r.stamps) ? t('Pul') : '', n(r.charms) ? t('Nazar') : '', t('ham {time}', { time: formatTime(n(r.rawMs)) })].filter(Boolean).join(' · ') + plays]
    if (kind === 'gunluk') return [formatTime(n(r.timeMs)), `✕${n(r.deaths)} · ${n(r.items)}/3${plays}`]
    // yarıda bırakan: çıkana dek oynadığı süre ve düşüşü
    if (kind === 'gunluk-y') return [formatTime(n(r.timeMs)), `${t('{s} sn oynadı', { s: Math.round(n(r.timeMs) / 1000) })} · ✕${n(r.deaths)}`]
    // mücadele haritasında hatıra yok: süre ve düşüş
    if (level.startsWith('mucadele-')) return [formatTime(n(r.timeMs)), `✕${n(r.deaths)}${plays}`]
    if (sort === 'points') return [<>{n(r.points).toLocaleString(lng === 'en' ? 'en-US' : 'tr-TR')}<span className="ml-1 text-[12px] text-muted">{t('puan')}</span></>, `${formatTime(n(r.timeMs))} · ${n(r.maxItems)}/3 · ✕${n(r.minDeaths)}${plays}`]
    if (sort === 'deaths') return [<>✕{n(r.minDeaths)}</>, `${formatTime(n(r.timeMs))} · ${n(r.maxItems)}/3${plays}`]
    if (sort === 'items') return [<>{n(r.maxItems)}<span className="ml-0.5 text-[13px] text-muted">/3</span></>, `${formatTime(n(r.timeMs))} · ✕${n(r.minDeaths)}${plays}`]
    return [formatTime(n(r.timeMs)), `✕${n(r.deaths)} · ${n(r.items)}/3${plays}`]
  }

  /** Puan ve kesitlerde ortak ölçeği bir kez hesapla. */
  const scoring = kind === 'sezon' || ((kind === 'genel' || kind === 'city') && sort === 'points')
  const peak = scoring || kind === 'kumsaati' ? rows.reduce((max, r) => Math.max(max, n(scoring ? r.points : r.n)), 1) : 1
  const progress = (r: Row): number | null => {
    if (scoring) return n(r.points) / peak
    if (kind === 'genel') return sort === 'deaths' ? null : sort === 'items' ? n(r.items) / (LEVELS.length * 3) : n(r.cities) / LEVELS.length
    if (kind === 'koleksiyon') return n(r.found) / (ALL_LEVELS.length * 5)
    if (kind === 'kumsaati') return n(r.n) / peak
    if (extra?.yolda) return n(r.n) / 3
    if (kind === 'ayin') return n(r.cities) / LEVELS.length
    if (kind === 'city' && sort === 'items') return n(r.maxItems) / 3
    return null
  }

  /** ok tuşları satır adları arasında gezdirir (Home / End baş ve son) */
  const navigate = (e: React.KeyboardEvent<HTMLElement>) => {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return
    const podium = [...(podiumList.current?.querySelectorAll<HTMLElement>('[data-nav]') ?? [])]
    // Görsel sıra 2-1-3. Ok tuşları sıralamayı izler.
    if (podium.length === 3) podium.unshift(...podium.splice(1, 1))
    const items = [...podium, ...(list.current?.querySelectorAll<HTMLElement>('[data-nav]') ?? [])].filter((item) => item.getClientRects().length)
    if (!items.length) return
    const at = items.indexOf(document.activeElement as HTMLElement)
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : Math.max(0, Math.min(items.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))
    if (at < 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) return
    e.preventDefault()
    items[next].focus()
    items[next].scrollIntoView({ block: 'nearest' })
  }

  const jumpToMe = () => {
    // Telefonda ve kısa ekranda kürsü CSS ile gizlenir, ilk üç listede görünür.
    const el = meRow.current?.getClientRects().length ? meRow.current : mePodium.current
    if (!el) return
    const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })
    el.querySelector<HTMLElement>('[data-nav]')?.focus({ preventScroll: true })
  }

  const shown = allRows?.length ?? 0
  const canMore = !search && shown < rows[0].total && Math.max(limit, shown) < MAX_LIST
  const strip = !compact && !search && (!!me || !!mine)
  const delta = mine && prevRank !== null ? prevRank - mine.rank : 0
  const leader = rows.find((r) => r.rank === 1)
  const myGap = () => {
    if (!leader || !mine || mine.rank === 1) return null
    if (byTime) return gapText(mine)
    const field = scoring ? 'points' : kind === 'koleksiyon' ? 'found' : kind === 'kumsaati' ? 'n'
      : sort === 'items' ? (kind === 'city' ? 'maxItems' : 'items')
      : kind === 'city' && sort === 'deaths' ? 'minDeaths' : 'cities'
    const diff = Math.abs(n(leader[field]) - n(mine[field]))
    if (!diff) return null
    const count = field === 'cities' ? plural(diff, t('şehir'), 'cities')
      : field === 'minDeaths' ? plural(diff, t('düşüş'), 'falls')
      : field === 'found' ? plural(diff, t('parça'), 'pieces')
      : field === 'n' ? plural(diff, t('kesit'), 'sections')
      : field === 'points' ? plural(diff, t('puan'), 'points')
      : plural(diff, t('hatıra'), 'keepsakes')
    return t('Lidere +{d}', { d: count })
  }
  // podyum yalnız geniş tabloda, aramasız ve ilk üç tam doluysa
  const top3 = [1, 2, 3].map((k) => rows.find((r) => r.rank === k)).filter((r): r is Row => !!r)
  const podiumOn = !compact && !search && top3.length === 3

  /** satıra ya da kürsüye basınca yolcu ayrıntısı (dar listede, ör. bölüm sonu, ad profil bağlantısıdır) */
  const open = (r: Row) => (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, a, input')) return
    setPick(r)
  }
  const raceBtn = (r: Row, cls: string, small = false) =>
    race && !r.me ? (
      <button
        className={`pixel-btn ${styles.raceAction} ${cls}`}
        disabled={!!racing}
        aria-label={t('{name} ile Yarış', { name: r.name })}
        title={t('Hayaletiyle yan yana koş')}
        onClick={async () => {
          setRacing(r.name)
          const err = await race(r.name)
          setRacing('')
          setRaceMsg(err ? { name: r.name, text: err } : null)
        }}
      >
        {racing === r.name ? '…' : (
          <>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
              <path d="M4 21V3h16v12H4" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              <path fill="currentColor" d="M4 3h4v4H4zm8 0h4v4h-4zM8 7h4v4H8zm8 0h4v4h-4zM4 11h4v4H4zm8 0h4v4h-4z" />
            </svg>
            <span className={small ? 'max-sm:hidden' : undefined}>{t('Yarış')}</span>
          </>
        )}
      </button>
    ) : null
  // dar listede de ad ayrıntı çekmecesini açar (oyun başka sayfaya götürmez)
  const isFriend = (name: string) => !!friends?.some((f) => nameFold(f) === nameFold(name))
  const nameEl = (r: Row, cls: string) =>
    compact ? (
      <button data-nav type="button" className={`sb-link ${cls} underline-offset-4 hover:underline`} onClick={() => setPick(r)} aria-haspopup="dialog">
        {r.name}
      </button>
    ) : (
      <button data-nav type="button" className={`sb-link sb-name ${cls}`} onClick={() => setPick(r)} aria-label={t('{name} · Ayrıntı', { name: r.name })} aria-haspopup="dialog">
        {r.name}
      </button>
    )

  return (
    <>
      {kind === 'gunluk-y' && <SectionTitle className="mt-4" title={t('Yarıda Bırakanlar')} note={t('Bitirmeden çıktılar: kaç saniye oynadılar, kaç kez düştüler')} tone="var(--color-coral)" />}
      {strip && (
        <div className={`sb-me sticky top-0 z-[5] ${board.mine}`} role="status">
          {mine ? (
            <>
              <span className={board.place}>{t('Senin Sıran')} <strong>#{mine.rank}</strong> <small>/ {mine.total}</small></span>
              {delta !== 0 && (
                <span className={board.delta} style={{ color: delta > 0 ? 'var(--color-teal)' : 'var(--color-coral)' }} title={t('Son bakışından beri')}>
                  {delta > 0 ? '▲' : '▼'} {Math.abs(delta)}
                </span>
              )}
              <span className={board.gap}>{mine.rank === 1 ? t('Lider Sensin') : myGap()}</span>
              <button className={`sb-jump ${board.jump}`} onClick={jumpToMe} aria-label={t('Kendine Git')}>
                <span aria-hidden>↓</span> <span className="max-[460px]:sr-only">{t('Kendine Git')}</span>
              </button>
            </>
          ) : (
            <span className="text-[13px] text-muted">{t('Bu sıralamada henüz skorun yok.')}</span>
          )}
        </div>
      )}
      {podiumOn && (
        <div ref={podiumList} onKeyDown={navigate} className={board.podium} role="list" aria-label={t('İlk Üç')}>
          {[1, 0, 2].map((k) => {
            const r = top3[k]
            const [big] = cells(r)
            return (
              <div key={r.name} role="listitem" ref={r.me ? mePodium : undefined} onClick={open(r)}
                className={board.winner} data-you={r.me} data-place={k + 1} style={{ ['--podium' as string]: PODIUM[k] }}>
                <div className={board.face}>
                  <Avatar name={r.name} hero={r.hero} />
                  <Medallion rank={r.rank} size="sm" />
                </div>
                <div className={board.champion}>
                  {nameEl(r, board.winnerName)}
                  <span className={board.score}>{big}</span>
                </div>
                <div className={board.detail}>
                  <span>{r.me ? t('Sen') : gapText(r) ?? t(PODIUM_NAME[k])}</span>
                  {race && !r.me ? raceBtn(r, 'min-h-9 gap-1 px-2.5 text-[12px]') : <span aria-hidden>›</span>}
                </div>
                {raceMsg?.name === r.name && <small role="status">{raceMsg.text}</small>}
              </div>
            )
          })}
        </div>
      )}
      <ol key={`list:${boardId}`} ref={list} onKeyDown={navigate} className={`${strip ? 'mt-1' : 'mt-2'} grid tabular-nums ${compact ? 'gap-1 text-[14px]' : 'gap-1.5 text-[15px]'}`}>
        {rows.map((r, i) => {
          const gap = i > 0 && r.rank > rows[i - 1].rank + 1
          const [big, sub] = cells(r)
          const medal = lv && (kind === 'city' && (!sort || sort === 'time')) ? medalFor(lv, n(r.timeMs)) : null
          const fill = progress(r) ?? leadFill(r)
          const podium = r.rank <= 3 ? PODIUM[r.rank - 1] : null
          const behind = gapText(r)
          return (
            <li key={`${r.name}-${r.rank}`} ref={r.me ? meRow : undefined} className={`sb-row ${board.row} ${gap ? 'mt-2 border-t-2 border-dashed border-line/70 pt-2' : ''} ${podiumOn && r.rank <= 3 ? board.podiumRow : ''}`} style={{ animationDelay: `${Math.min(i, 5) * 18}ms` }}>
              <div
                onClick={compact ? undefined : open(r)}
                className={`sb-item ${board.item} grid items-center gap-x-2 px-2.5 ${compact ? 'grid-cols-[2.25rem_minmax(0,1fr)_auto] py-1.5' : 'sb-click grid-cols-[2rem_minmax(0,1fr)_auto] py-2 sm:grid-cols-[2.25rem_2.5rem_minmax(0,1fr)_auto] sm:gap-x-3 sm:py-2.5 short:grid-cols-[2.25rem_minmax(0,1fr)_auto] short:py-1.5'} ${r.me ? 'me' : ''} ${podium ? 'top' : ''} ${i % 2 ? 'odd' : ''}`}
                style={podium ? { ['--podium' as string]: podium } : undefined}
              >
                <span className="flex justify-center">
                  <Medallion rank={r.rank} size={compact ? 'sm' : 'md'} crown />
                </span>
                {!compact && (
                  <span className="max-sm:hidden short:hidden">
                    <Avatar name={r.name} hero={r.hero} />
                  </span>
                )}
                {/* ad ve rozetler yan yana; sığmazsa rozetler alt satıra iner (satırlar kısa, okunaklı) */}
                <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                  <span className={`flex min-w-0 max-w-full items-center gap-1.5 ${compact ? '' : styles.player}`}>
                    {nameEl(r, `min-w-0 truncate text-left font-semibold leading-tight text-cream ${compact ? '' : 'text-[16px]'}`)}
                    {r.me && <span className={board.you}>{t('Sen')}</span>}
                    {onFriend && !r.me && (
                      <button
                        className={`sb-star -my-2 flex h-11 w-9 shrink-0 max-[440px]:w-7 items-center justify-center text-[17px] leading-none ${isFriend(r.name) ? 'text-teal' : 'text-muted hover:text-cream'}`}
                        aria-label={isFriend(r.name) ? t('{name} Arkadaşlarından Çıkar', { name: r.name }) : t('{name} Arkadaş Ekle', { name: r.name })}
                        aria-pressed={isFriend(r.name)}
                        onClick={() => onFriend(r.name)}
                      >
                        {isFriend(r.name) ? '★' : '☆'}
                      </button>
                    )}
                  </span>
                  {/* dar telefonda çipler tek satır: düşüş ve hatıra görünür, koşu sayısı ve lidere fark satır açılınca (ayrıntıda) */}
                  <span className={`${board.stats} flex flex-wrap gap-1 ${compact ? 'max-h-[22px] overflow-hidden' : 'max-[440px]:max-h-[22px] max-[440px]:overflow-hidden'}`}>
                    {sub.split(' · ').map((part) => (
                      <span key={part} className="sb-chip">
                        {part}
                      </span>
                    ))}
                    {behind && !compact && <span className="sb-chip sb-chip-gap">{behind}</span>}
                  </span>
                </span>
                {/* sağ blok sabit sütunlu: rozet, değer, Yarış düğmesi ve ayrıntı oku her satırda aynı hizada */}
                <span className={`${board.right} grid items-center gap-x-2 ${race ? 'grid-cols-[1rem_minmax(3.75rem,auto)_2.5rem] sm:grid-cols-[1.25rem_minmax(5.5rem,auto)_4.75rem]' : 'grid-cols-[1rem_minmax(3.75rem,auto)] sm:grid-cols-[1.25rem_minmax(5.5rem,auto)]'} ${compact ? '' : race ? 'sm:pr-5' : 'pr-4 sm:pr-5'}`}>
                  <span className="flex justify-center">{medal && <MedalBadge medal={medal} />}</span>
                  <span className="flex flex-col items-end gap-1.5">
                    <span className={`whitespace-nowrap text-right font-display leading-none text-cream ${compact ? 'text-[19px]' : 'text-[19px] sm:text-[22px]'}`}>{big}</span>
                    {fill !== null && (
                      <span className="lb-bar block h-1.5 w-full min-w-[3.75rem] overflow-hidden rounded-full bg-ink/70 sm:min-w-[4.5rem]" aria-hidden>
                        <span className="lb-bar-fill block h-full rounded-full" style={{ width: `${Math.round(Math.min(1, fill) * 100)}%`, background: r.me ? 'var(--color-teal)' : podium ?? 'var(--color-accent)', animationDelay: `${Math.min(i, 5) * 18}ms` }} />
                      </span>
                    )}
                  </span>
                  {race && (r.me ? <span /> : raceBtn(r, 'min-h-[44px] w-full justify-center gap-1 px-1.5 py-1 text-[13px]', true))}
                </span>
                {!compact && (
                  <span className={`sb-chev ${race ? 'max-sm:hidden' : ''}`} aria-hidden>
                    ›
                  </span>
                )}
              </div>
              {raceMsg?.name === r.name && <p className="px-2 pt-1 text-right text-[13px] text-muted">{raceMsg.text}</p>}
            </li>
          )
        })}
      </ol>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-muted" role="status">{search ? t('{n} sonuç gösteriliyor', { n: rows.length }) : t('{n} yolcu bu tabloda', { n: rows[0].total })}</p>
        {failed ? (
          <button className="pixel-btn min-h-[44px] px-4 text-[13px]" onClick={() => setRetry((x) => x + 1)}>{ic(t('↻ Tekrar Dene'))}</button>
        ) : canMore && (
          <button className="pixel-btn min-h-[44px] px-4 text-[13px]" disabled={more} onClick={() => setLimit(Math.min(MAX_LIST, Math.max(limit, shown) + PAGE))}>
            {more ? '…' : ic(t('＋ Daha Fazla Göster'))}
          </button>
        )}
      </div>
      {pick && (
        <PlayerDrawer
          row={pick}
          board={title || t('Sıralama')}
          value={cells(pick)[0]}
          onClose={() => setPick(null)}
          friend={isFriend(pick.name)}
          onFriend={onFriend ? () => onFriend(pick.name) : undefined}
          onRace={race ? () => race(pick.name) : undefined}
        />
      )}
    </>
  )
}

type Tab = 'genel' | 'city' | 'gunluk' | 'modlar' | 'koleksiyon' | 'speedrun' | 'arkadaslar'
const TABS: Tab[] = ['genel', 'city', 'gunluk', 'modlar', 'speedrun', 'koleksiyon', 'arkadaslar']
const TAB_KEY = 'seksek:board:tab'

/**
 * Skor Tablosu ekranı: yedi sekme (Genel, Şehirler, Günlük, Modlar, Speedrun, Koleksiyon, Arkadaşlar); seçili sekme
 * hatırlanır. Her sekmenin kendi sıralama seçenekleri ve kısa bir açıklaması var; yolcu adıyla arama her tabloda çalışır.
 */
export default function ScoreBoard({
  me,
  startCity = 0,
  startTab = 'genel',
  startSub = '',
  startRule,
  onDaily,
  onMini,
  onBoss,
  bossCount = 1,
  canRace,
  onRace,
  friends,
  onFriend,
}: {
  me: string
  startCity?: number
  startTab?: Tab
  /** açılışta seçili alt seçim (günlük: m / b · modlar: rush) ve kural tablosunun kuralı */
  startSub?: string
  startRule?: DailyRule
  /** bugünün hakkı kullanıldıysa verilmez (düğme görünmez) */
  onDaily?: () => void
  /** Günün Mücadelesi ve Günün Boss'u (bugünün sekmesinde Oyna düğmesi) */
  onMini?: () => void
  onBoss?: () => void
  /** oyuncunun yendiği boss sayısı: Boss Rush tablosu ilk bu boyutta açılır */
  bossCount?: number
  canRace?: (levelIdx: number) => boolean
  onRace?: (levelIdx: number, name: string) => Promise<string | null>
  /** arkadaş listesi (adlar); ☆ ile eklenir, süzgeçte yalnız onlar ve oyuncu görünür */
  friends?: string[]
  onFriend?: (name: string) => void
}) {
  const [onlyFriends, setOnlyFriends] = useState(false)
  const t = useT()
  const lng = useLang()
  const hasFriends = !!(friends && onFriend)
  const [tab, setTabState] = useState<Tab>(startTab === 'arkadaslar' && !hasFriends ? 'genel' : startTab)
  const [cityIndex, setCityIndex] = useState(ALL_LEVELS[startCity] ? startCity : 0)
  // Şehir ve %100 tabloları yurt dışını destekler. Kurallı Koşu Türkiye şehirlerindedir.
  const cities = tab === 'modlar' ? LEVELS : ALL_LEVELS
  const idx = cities[cityIndex] ? cityIndex : 0
  const [sort, setSort] = useState(startSub)
  const [rule, setRule] = useState<DailyRule>(startRule ?? 'tekcan')
  const [rv, setRv] = useState<'duz' | 'kabus' | 'cifte'>('duz')
  const [rn, setRn] = useState(Math.max(1, Math.min(bossCount, LEVELS.length)))
  const today = istanbulDay(new Date())
  const [day, setDay] = useState(today)
  /** Sezon ve Etkinlik tablosunda kaç dönem geri: 0 bu ay / hafta, 1 bir önceki */
  const [ago, setAgo] = useState(0)
  const [find, setFind] = useState('')
  const [search, setSearch] = useState('')
  const results = useRef<HTMLDivElement>(null)
  const tabBar = useRef<HTMLDivElement>(null)
  const setTab = (k: Tab) => {
    setTabState(k)
    if (tab === 'arkadaslar' || k === 'arkadaslar') setOnlyFriends(false)
    setSort('')
    setAgo(0)
    stored.set(TAB_KEY, k)
  }
  // seçili sekme hatırlanır: oyunun kendi açılışında (belirli bir sekme istenmediyse) en son bakılan sekme gelir
  // (sunucuda üretilen sayfada da uyumsuzluk çıkmasın diye açılıştan sonra okunur)
  useEffect(() => {
    if (startTab !== 'genel' || startSub) return
    const was = stored.get(TAB_KEY) as Tab | null
    if (was && TABS.includes(was) && was !== 'genel' && (was !== 'arkadaslar' || hasFriends)) setTabState(was)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    const id = setTimeout(() => setSearch(find.trim()), 300)
    return () => clearTimeout(id)
  }, [find])
  const step = (d: number) => setCityIndex((idx + d + cities.length) % cities.length)
  // Günlük'ün altı bölmesi dar ekranda tek satırda kayar: seçili bölme görünür alana gelir (Görevler'den Haftanın Şehri ile açılınca da)
  const sortBar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const bar = sortBar.current
    const el = bar?.querySelector<HTMLElement>('[data-on="1"]')
    if (bar && el && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: el.offsetLeft - bar.clientWidth / 2 + el.clientWidth / 2 })
  }, [sort, tab])

  const tabs: [Tab, string][] = [
    ['genel', t('Genel')],
    ['city', t('Şehirler')],
    ['gunluk', t('Günlük')],
    ['modlar', t('Modlar')],
    ['speedrun', t('Speedrun')],
    ['koleksiyon', t('Koleksiyon')],
    ...(hasFriends ? ([['arkadaslar', t('Arkadaşlar')]] as [Tab, string][]) : []),
  ]
  /** sol/sağ ok tuşu sekmeler arasında gezdirir (Home / End baş ve son) */
  const tabKeys = (e: React.KeyboardEvent) => {
    const at = tabs.findIndex(([k]) => k === tab)
    const go = e.key === 'ArrowRight' ? at + 1 : e.key === 'ArrowLeft' ? at - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null
    if (go === null) return
    e.preventDefault()
    const to = (go + tabs.length) % tabs.length
    setTab(tabs[to][0])
    requestAnimationFrame(() => tabBar.current?.querySelectorAll<HTMLElement>('[role="tab"]')[to]?.focus())
  }
  const generalSorts: [string, string][] = [['', t('Bitirilen Şehir')], ['points', t('Puan')], ['items', t('Hatıra')], ['deaths', t('En Az Düşüş')]]
  const sorts: [string, string][] =
    tab === 'genel' || tab === 'arkadaslar'
      ? generalSorts
      : tab === 'city'
        ? [['', t('Süre')], ['points', t('Puan')], ['deaths', t('En Az Düşüş')], ['items', t('Hatıra')]]
        : tab === 'speedrun'
          ? [['', t('%100')], ['tur', t('Tam Tur')], ['aynatur', t('Ayna Tam Tur')]]
          : tab === 'gunluk'
            ? [['', t('Meydan Okuma')], ['m', t('Mücadele')], ['b', t('Boss')], ['pa', t('Ayna')], ['pr', t('Boss Üçlüsü')], ['px', t('Çeşni')], ['pt', t('Hasat')], ['p1', t('Sabah')], ['p2', t('Öğle')], ['p3', t('Gece')], ['s', t('Sezon')], ['h', t('Haftanın Şehri')], ['a', t('Ayın Gezgini')]]
            : tab === 'modlar'
              ? [['', t('Kurallı Koşu')], ['rush', t('Boss Rush')], ['etkinlik', t('Etkinlik')], ['kumsaati', t('Kum Saati')]]
              : []
  const lv = localize(cities[idx], lng)
  const daily = dailyRun(day, ALL_LEVELS)
  const dailyLevel = localize(ALL_LEVELS.find((l) => l.id === daily.levelId)!, lng)
  const dRule = DAILY_RULES[daily.rule]
  const miniC = CHALLENGES.find((c) => c.id === dailyMini(day))!
  const miniLv = LEVELS.find((l) => l.id === miniC.level)!
  const bossLv = LEVELS[dailyBoss(day, LEVELS, ALL_LEVELS)]
  const bossDef = BOSSES[bossLv.city]
  const ruleList = [...FREE_RULES, ...RAGE_RULES].filter((r) => ruleFits(r, LEVELS[idx] ?? LEVELS[0]))
  const ruleNow = ruleList.includes(rule) ? rule : ruleList[0]
  const noFriends = hasFriends && !friends?.length && (tab === 'arkadaslar' || (onlyFriends && tab !== 'koleksiyon'))
  /** Sezon ve Etkinlik: bu dönem ya da bir önceki */
  const plusSort: PlusMode | null = tab === 'gunluk' ? ({ pa: 'ayna', pr: 'boss3', px: 'cesni', pt: 'hasat', p1: 'sabah', p2: 'ogle', p3: 'gece' } as Record<string, PlusMode>)[sort] ?? null : null
  const plusInfo = plusSort && plusOpen(day) ? plusToday(plusSort, day, ALL_LEVELS, LEVELS) : null
  const plusCityOf = plusInfo ? ALL_LEVELS.find((l) => l.id === plusInfo.levelIds[0]) : undefined
  const season = tab === 'gunluk' && sort === 's'
  /** Haftanın Şehri (h) ve Ayın Gezgini (a): Sezon gibi dönem tabloları (sunucuda şehir koşusundan türer) */
  const weekCity = tab === 'gunluk' && sort === 'h'
  const traveller = tab === 'gunluk' && sort === 'a'
  const monthly = season || traveller
  const eventTab = tab === 'modlar' && sort === 'etkinlik'
  const kumTab = tab === 'modlar' && sort === 'kumsaati'
  const kumW = kumWeek(shiftDay(today, -7 * ago))
  const segments = kumTab ? kumOrder(kumW).map((id) => t(CHALLENGES.find((c) => c.id === id)!.name)) : []
  const thisMonth = today.slice(0, 7)
  const month = ago ? shiftDay(`${thisMonth}-01`, -1).slice(0, 7) : thisMonth
  const ev = eventFor(mondayOf(shiftDay(today, -7 * ago)))
  const wcMonday = mondayOf(shiftDay(today, -7 * ago))
  const wcLevel = localize(ALL_LEVELS.find((l) => l.id === cityOfWeek(wcMonday))!, lng)
  const note =
    tab === 'genel' || tab === 'arkadaslar'
      ? (tab === 'arkadaslar' || onlyFriends ? t('Yalnız arkadaşların ve sen. ') : '') +
        (sort === 'points'
          ? t('Şehirlerdeki en yüksek puanların toplamı.')
          : sort === 'items'
          ? t('En çok hatıra, eşitlikte en çok şehir.')
          : sort === 'deaths'
            ? t('Önce şehir sayısı, eşitlikte en az düşüş.')
            : t('Önce şehir sayısı, eşitlikte en kısa toplam süre.'))
      : tab === 'city'
        ? sort === 'points'
          ? t('En yüksek puan, eşitlikte en kısa süre.')
          : sort === 'deaths'
          ? t('Her oyuncunun en az düştüğü koşu.')
          : sort === 'items'
            ? t('En çok hatıra, eşitlikte en kısa süre.')
            : t('Her oyuncunun en iyi süresi.')
        : tab === 'speedrun'
          ? sort === 'tur'
            ? t('İlk defterin otuz şehri baştan sona, arka arkaya: toplam süre.')
            : sort === 'aynatur'
              ? t('Otuz şehir aynada, arka arkaya: toplam süre.')
              : t('Üç hatıra, gizli pul ve nazar boncuğu aynı koşuda alınarak bitirilen en hızlı koşu.')
          : tab === 'koleksiyon'
          ? t('Hatıra, pul ve nazar boncuğu toplamı. Eşitlikte daha çok boss yenen önde.')
          : tab === 'gunluk'
            ? season
              ? t('Ayın günlük, turnuva, etkinlik ve Haftanın Şehri skorlarından puan; yalnız sunucuda doğrulanan koşular sayılır.')
              : weekCity
              ? t('Herkes için aynı şehir, bütün hafta serbest tekrar: o hafta koşulan en iyi süren sayılır.')
              : traveller
              ? t('Bu ay bitirdiğin her farklı şehir bir sayılır; eşitlikte şehir puanlarının toplamı.')
              : plusSort
              ? t(isParkur(plusSort) ? 'Her gün yeni üretilen harita, serbest tekrar: en iyi süren sayılır.' : plusSort === 'ayna' ? 'Şehir aynada, serbest tekrar: en iyi süren sayılır.' : plusSort === 'boss3' ? 'Üç boss arka arkaya, serbest tekrar: en iyi toplam süre sayılır.' : plusSort === 'cesni' ? 'Günün şehri ek kuralla: skor günlük net skor × çarpan, serbest tekrar.' : 'Her şey iki kat indirimle: en düşük skor önde, serbest tekrar.')
              : sort === 'm'
              ? t('Herkes için aynı kesit, serbest tekrar: en iyi süren sayılır.')
              : sort === 'b'
                ? t('Herkes için aynı boss arenası, serbest tekrar: en iyi süren sayılır.')
                : t('Herkes için aynı şehir ve aynı kural; skor süreye cezalar eklenerek hesaplanır.')
            : tab === 'modlar'
              ? eventTab
                ? t('Haftanın kuralıyla üç şehir; üçünü bitirenler toplam skorla sıralanır.')
                : kumTab
                ? t('Haftanın kesitleri tek bir zaman bankasıyla: çok kesit bitiren önde, eşitlikte kısa toplam süre.')
                : sort === 'rush'
                ? t('Aynı sayıda boss yenen koşular birbiriyle yarışır; en kısa süre önde.')
                : t('Şehir ve kural seç: her kuralın kendi tablosu var. Skor süreye cezalar eklenerek hesaplanır.')
              : ''
  const friendFilter = tab !== 'koleksiyon' && tab !== 'arkadaslar' && hasFriends
  const boardKind: BoardKind = tab === 'speedrun' ? (sort === 'tur' || sort === 'aynatur' ? sort : 'yuzde') : tab === 'gunluk' ? (sort === 'm' ? 'gunluk-m' : sort === 'b' ? 'gunluk-b' : plusSort ? (PLUS_HEAD[plusSort] as BoardKind) : season ? 'sezon' : weekCity ? 'haftasehir' : traveller ? 'ayin' : 'gunluk') : tab === 'modlar' ? (sort === 'rush' ? 'bossrush' : eventTab ? 'etkinlik' : kumTab ? 'kumsaati' : 'kural') : tab === 'arkadaslar' ? 'genel' : tab
  const boardTitle =
    tab === 'city' || (tab === 'speedrun' && !sort)
      ? displayName(lv)
      : tab === 'genel'
        ? `${t('Genel Sıralama')} · ${t('Türkiye')}`
        : tab === 'arkadaslar'
          ? t('Arkadaşların')
          : tab === 'speedrun'
            ? sort === 'tur'
              ? t('Tam Tur')
              : t('Ayna Tam Tur')
            : tab === 'gunluk'
              ? season
                ? t(seasonOf(month).name)
                : weekCity
                ? t('Haftanın Şehri')
                : traveller
                ? t('Ayın Gezgini')
                : plusSort
                ? t(PLUS_NAME[plusSort])
                : sort === 'm'
                ? t('Günün Mücadelesi')
                : sort === 'b'
                  ? t('Günün Boss’u')
                  : t(dRule.name)
              : tab === 'modlar'
                ? eventTab
                  ? t('Haftanın Etkinliği')
                  : kumTab
                  ? t('Kum Saati')
                  : sort === 'rush'
                  ? t('Boss Rush')
                  : `${lv.name} · ${t(DAILY_RULES[ruleNow]?.name ?? '')}`
                : t('Koleksiyoncular')
  const names = tab === 'arkadaslar' ? friends : onlyFriends && tab !== 'koleksiyon' ? friends : undefined
  const cityPicker = tab === 'city' || (tab === 'speedrun' && !sort) || (tab === 'modlar' && !sort)
  useEffect(() => {
    if (results.current) results.current.scrollTop = 0
  }, [tab, idx, day, sort, search, onlyFriends, ruleNow, rv, rn, ago])

  return (
    <>
      {/* sekmeler listenin dışında durur: yatay telefonda Geri ile aynı satıra çıkar (Game.tsx `sb-panel`), liste bir satır kazanır */}
      <div className={`mt-3 shrink-0 short:mt-1.5 ${board.shell} ${board.tabs}`}>
        <div ref={tabBar} className="seg seg-tabs sb-tabs sb-wrap sb-wrap-4 shrink-0" role="tablist" aria-label={t('Skor Tablosu')} onKeyDown={tabKeys}>
          {tabs.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)}>
              {k === 'arkadaslar' ? `☆ ${label}` : label}
            </button>
          ))}
        </div>
      </div>
    <div className={`flex min-h-0 flex-1 flex-col ${board.shell} ${board.body}`}>
      {cityPicker && (
        <div className={board.city}>
          <button type="button" aria-label={t('Önceki Şehir')} className="pixel-btn" onClick={() => step(-1)}>‹</button>
          <label className={board.citySelector}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cityThumb(lv.city)} alt="" width="134" height="48" style={{ objectPosition: scenePosition(lv.city) }} />
            <span aria-hidden className={board.plate}>{plateOf(lv).text}</span>
            <strong>{lv.name}</strong>
            <span aria-hidden className={board.subtitle}>{lv.subtitle}</span>
            <span aria-hidden className={board.arrow}>⌄</span>
            <select value={idx} aria-label={t('Şehir Seç')} onChange={(e) => setCityIndex(Number(e.target.value))}>
              <optgroup label={t('Türkiye')}>
                {LEVELS.map((l, i) => <option key={l.id} value={i}>{l.name}</option>)}
              </optgroup>
              {cities === ALL_LEVELS && WORLD_BOOKS.map((b) => (
                <optgroup key={b.id} label={t(b.region)}>
                  {b.levels.map((l) => <option key={l.id} value={ALL_LEVELS.indexOf(l)}>{localize(l, lng).name}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <button type="button" aria-label={t('Sonraki Şehir')} className="pixel-btn" onClick={() => step(1)}>›</button>
        </div>
      )}

      {tab === 'modlar' && !sort && ruleList.length > 0 && (
        <div className="mt-2 flex items-center gap-2 short:mt-1.5">
          <span className="shrink-0 text-[13px] font-semibold text-muted">{t('Kural')}</span>
          <select value={ruleNow} onChange={(e) => setRule(e.target.value as DailyRule)} className="min-h-[44px] min-w-0 flex-1 border-2 border-line bg-ink px-2 py-1.5 text-[14px] text-cream outline-none focus:border-gold short:min-h-[36px]" aria-label={t('Kural')}>
            <optgroup label={t('Kurallı Koşu')}>
              {ruleList.filter((r) => !RAGE_RULES.includes(r as never)).map((r) => (
                <option key={r} value={r}>
                  {t(DAILY_RULES[r].name)}
                </option>
              ))}
            </optgroup>
            <optgroup label={t('Sinir Bozucu')}>
              {ruleList.filter((r) => RAGE_RULES.includes(r as never)).map((r) => (
                <option key={r} value={r}>
                  {t(DAILY_RULES[r].name)}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
      )}
      {tab === 'modlar' && sort === 'rush' && (
        <div className="mt-2 flex flex-wrap items-center gap-2 short:mt-1.5">
          <div className="seg" role="group" aria-label={t('Çeşit')}>
            {([['duz', t('Düz')], ['kabus', t('Kâbus')], ['cifte', t('Çifte')]] as const).map(([k, label]) => (
              <button key={k} aria-pressed={rv === k} onClick={() => setRv(k)}>
                {label}
              </button>
            ))}
          </div>
          <select value={rn} onChange={(e) => setRn(Number(e.target.value))} className="min-h-[44px] border-2 border-line bg-ink px-2 py-1.5 text-[14px] text-cream outline-none focus:border-gold short:min-h-[36px]" aria-label={t('Boss Sayısı')}>
            {Array.from({ length: LEVELS.length }, (_, i) => i + 1).map((k) => (
              <option key={k} value={k}>
                {t('{n} boss', { n: k })}
              </option>
            ))}
          </select>
        </div>
      )}
      {weekCity || traveller ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 border-2 border-gold/70 bg-gold/5 px-3 py-2 short:mt-1.5 short:py-1">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#221f4a] font-display text-[20px] text-gold shadow-[0_0_0_2px_#d9a441]" aria-hidden>
            {weekCity ? <ItemIcon city={wcLevel.city} taken size={30} /> : '🧭'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-gold">{weekCity ? t('Haftanın Şehri') : t('Ayın Gezgini')}</p>
            <p className="truncate font-display text-lg leading-tight text-cream">{weekCity ? displayName(wcLevel) : `${t(seasonOf(month).name)} · ${t('{n} şehir', { n: LEVELS.length })}`}</p>
            <p className="text-[13px] leading-snug text-muted max-sm:hidden short:hidden">{weekCity ? t('Şehri bitirmek ve altın madalya Görevler’de ödül verir; skor kendiliğinden yazılır.') : t('Yalnız sunucuda doğrulanan şehir koşuları sayılır.')}</p>
          </div>
          <div className="seg shrink-0 max-sm:w-full" role="group" aria-label={weekCity ? t('Hafta Seç') : t('Ay Seç')}>
            {[0, 1].map((k) => (
              <button key={k} aria-pressed={ago === k} onClick={() => setAgo(k)}>
                {weekCity ? (k ? t('Geçen Hafta') : t('Bu Hafta')) : k ? t('Geçen Ay') : t('Bu Ay')}
              </button>
            ))}
          </div>
        </div>
      ) : season || eventTab || kumTab ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 border-2 border-gold/70 bg-gold/5 px-3 py-2 short:mt-1.5 short:py-1">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#221f4a] font-display text-[20px] text-gold shadow-[0_0_0_2px_#d9a441]" aria-hidden>
            {season ? '✦' : kumTab ? '⧗' : '🏆'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-gold">{season ? t('Sezon Sıralaması') : kumTab ? t('Kum Saati') : t('Haftanın Etkinliği')}</p>
            {kumTab ? (
              <details key={kumW}>
                <summary className="cursor-pointer font-display text-lg leading-tight text-cream">{t('{n} Kesit', { n: segments.length })}</summary>
                <p className="mt-1 text-[13px] leading-snug text-cream">{segments.join(' · ')}</p>
              </details>
            ) : (
              <p className="font-display text-lg leading-tight text-cream">{season ? t(seasonOf(month).name) : `${t(DAILY_RULES[ev.rule].name)} · ${ev.cities.map((c) => LEVELS.find((l) => l.id === c)!.name).join(', ')}`}</p>
            )}
            <p className="text-[13px] leading-snug text-muted max-sm:hidden short:hidden">{season ? t('Günlük 30, mücadele ve boss 15, haftalık her şehir 20, üçü birden +30 puan.') : kumTab ? t('Kesitler başa döner, her turda eklenen süre azalır.') : t(DAILY_RULES[ev.rule].text)}</p>
          </div>
          <div className="seg shrink-0 max-sm:w-full" role="group" aria-label={season ? t('Ay Seç') : t('Hafta Seç')}>
            {[0, 1].map((k) => (
              <button key={k} aria-pressed={ago === k} onClick={() => setAgo(k)}>
                {season ? (k ? t('Geçen Ay') : t('Bu Ay')) : k ? t('Geçen Hafta') : t('Bu Hafta')}
              </button>
            ))}
          </div>
        </div>
      ) : tab === 'gunluk' ? (
        <div className={`${board.daily} mt-2.5 flex items-center gap-3 border-2 border-gold/70 bg-gold/5 px-3 py-2 short:mt-1.5 short:py-1`}>
          <span className="flex h-11 w-11 max-[430px]:hidden shrink-0 items-center justify-center rounded-full bg-[#221f4a] shadow-[0_0_0_2px_#d9a441]">
            <ItemIcon city={sort === 'm' ? miniLv.city : sort === 'b' ? bossLv.city : plusCityOf ? plusCityOf.city : dailyLevel.city} taken size={30} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-gold">{sort === 'm' ? t('Günün Mücadelesi') : sort === 'b' ? t('Günün Boss’u') : plusSort ? t(PLUS_NAME[plusSort]) : t(dRule.name)}</p>
            <p className="truncate font-display text-lg leading-tight text-cream">{sort === 'm' ? `${t(miniC.name)} · ${miniLv.name}` : sort === 'b' ? `${lng === 'en' ? bossDef.nameEn : bossDef.name} · ${bossLv.name}` : plusSort ? (plusInfo ? plusInfo.levelIds.map((id) => localize(ALL_LEVELS.find((l) => l.id === id)!, lng).name).join(' · ') : t('{date} Tarihinde Açılır', { date: dayLabel(DAILY_PLUS_FROM, today, lng === 'en' ? 'en' : 'tr').date })) : displayName(dailyLevel)}</p>
            <p className="text-[13px] leading-snug text-muted max-sm:line-clamp-2 short:hidden">{sort === 'm' ? t('Kısa ve sert kesit: en hızlı varan önde.') : sort === 'b' ? t('Boss’un üç işaretini oku, yorulunca üstüne bas.') : plusSort ? t('Günün Çeşitleri: Günlük Meydan Okuma’nın serbest tekrarlı ek koşuları.') : `${t(dRule.text)}${extraMissing(daily.rule, day) ? ` ${t('Eksik her hatıra +{s} sn.', { s: extraMissing(daily.rule, day) })}` : dailyNet(day) ? ` ${t('Her hatıra −{h} sn, pul ve nazar −{p} sn.', { h: PICKUP_SECONDS.item, p: PICKUP_SECONDS.stamp })}` : ''}`}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-1.5">
            {day === today && !plusSort && (sort === 'm' ? onMini : sort === 'b' ? onBoss : onDaily) ? (
              <button className="pixel-btn primary justify-center px-3 py-1.5 text-[13px]" onClick={sort === 'm' ? onMini : sort === 'b' ? onBoss : onDaily}>
                {ic(t('▶ Oyna'))}
              </button>
            ) : null}
            {/* gün seçici: ‹ önceki gün · tarih (Bugün / Dün) · sonraki gün ›; açılır listede son DAY_BACK gün */}
            <div className="day-pick flex items-center" role="group" aria-label={t('Gün Seç')}>
              <button type="button" className="day-step" aria-label={t('Önceki Gün')} disabled={day <= shiftDay(today, 1 - DAY_BACK)} onClick={() => setDay(shiftDay(day, -1))}>
                ‹
              </button>
              <label className="relative flex min-w-0 flex-col items-center px-1.5 leading-none">
                <span className="whitespace-nowrap font-display text-[14px] text-cream">{dayLabel(day, today, lng === 'en' ? 'en' : 'tr').date}</span>
                <span className={`mt-0.5 text-[11px] font-bold ${day === today ? 'text-gold' : 'text-muted'}`}>{(() => { const r = dayLabel(day, today).rel; return r ? t(r) : t('Geçmiş') })()} ▾</span>
                <select className="absolute inset-0 cursor-pointer opacity-0" value={day} aria-label={t('Gün Seç')} onChange={(e) => setDay(e.target.value)}>
                  {Array.from({ length: DAY_BACK }, (_, i) => shiftDay(today, -i)).map((d) => {
                    const l = dayLabel(d, today, lng === 'en' ? 'en' : 'tr')
                    return (
                      <option key={d} value={d}>
                        {l.date}
                        {l.rel ? ` · ${t(l.rel)}` : ''}
                      </option>
                    )
                  })}
                </select>
              </label>
              <button type="button" className="day-step" aria-label={t('Sonraki Gün')} disabled={day >= today} onClick={() => setDay(shiftDay(day, 1))}>
                ›
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {!(noFriends && tab === 'arkadaslar') && <div className={board.tools}>
        <div className={`min-w-0 flex-1 basis-[260px] short:hidden ${styles.rules}`}>
          {tab !== 'gunluk' && !cityPicker && !eventTab && !kumTab && (
            <SectionTitle title={boardTitle} />
          )}
          {/* telefonda: üstte kural kartı olan sekmede (Günlük, Etkinlik, Kum Saati) kart zaten anlatır, açıklama gizli; öbürlerinde en çok iki satır */}
          <p className={`text-[13px] leading-snug text-muted ${tab === 'gunluk' || eventTab || kumTab ? 'max-sm:hidden' : 'mt-0.5 pl-[18px] max-sm:line-clamp-2'}`}>{note}</p>
        </div>
        <div className={board.filters}>
          {sorts.length > 0 && (
            <div ref={sortBar} className={`seg ${styles.sortBar} ${tab === 'gunluk' ? 'no-scrollbar max-sm:[mask-image:linear-gradient(to_right,#000_88%,transparent)] max-w-full overflow-x-auto sm:flex-wrap short:flex-nowrap max-sm:w-full short:max-w-[300px]' : ''}`} role="group" aria-label={t('Sırala')}>
              {sorts.map(([k, label]) => (
                <button key={k || 'default'} data-on={sort === k ? 1 : 0} aria-pressed={sort === k} onClick={() => setSort(k)}>
                  {label}
                </button>
              ))}
            </div>
          )}
          {friendFilter && (
            <div className="seg [--seg-on:var(--color-teal)]">
              <button aria-pressed={onlyFriends} aria-label={t('Yalnız Arkadaşlar')} onClick={() => setOnlyFriends((v) => !v)}>
                {onlyFriends ? '★' : '☆'} <span className="max-sm:hidden">{t('Yalnız Arkadaşlar')}</span> {friends && friends.length ? `(${friends.length})` : ''}
              </button>
            </div>
          )}
          <label className={`sb-search ${board.search}`}>
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>
            <input value={find} onChange={(e) => setFind(e.target.value.slice(0, 16))} type="search" enterKeyHint="search" autoComplete="off" spellCheck={false} placeholder={t('Yolcu Ara')} aria-label={t('Yolcu Ara')} />
            {find && (
              <button type="button" aria-label={t('Aramayı Temizle')} onClick={() => setFind('')}>
                ✕
              </button>
            )}
          </label>
        </div>
      </div>}
      {(tab === 'arkadaslar' || (onlyFriends && friendFilter)) && hasFriends && <AddFriend friends={friends!} me={me} onAdd={onFriend!} />}
      <div ref={results} className={`overlay-scroll flex-1 overflow-y-auto overscroll-contain ${board.standings}`}>
        {noFriends ? (
          <div className="mt-3 border-2 border-dashed border-line/70 px-3 py-5 text-center">
            <p className="font-display text-[17px] text-cream">{t('Henüz Arkadaşın Yok')}</p>
            <p className="mt-1 text-[13px] leading-snug text-muted">{t('Yolcu adı gir veya tabloda ☆ ile arkadaş ekle.')}</p>
          </div>
        ) : (
          <Board
            kind={boardKind}
            level={boardKind === 'city' || boardKind === 'yuzde' ? lv.id : undefined}
            sort={tab === 'speedrun' || tab === 'gunluk' || tab === 'modlar' ? '' : sort}
            day={tab === 'gunluk' && !season && !weekCity && !traveller ? day : ''}
            week={eventTab ? ev.week : kumTab ? kumW : weekCity ? ev.week : ''}
            extra={monthly ? { month } : tab === 'modlar' && !eventTab && !kumTab ? (sort === 'rush' ? { variant: rv, n: String(rn) } : { city: LEVELS[idx].id, rule: ruleNow }) : undefined}
            me={me}
            names={names}
            search={search}
            title={boardTitle}
            friends={friends}
            onFriend={onFriend}
            onRace={tab === 'city' && onRace && canRace?.(idx) ? (name) => onRace(idx, name) : undefined}
          />
        )}
        {!noFriends && boardKind === 'gunluk' && <Board kind="gunluk-y" day={day} me={me} names={names} search={search} compact title={t('Yarıda Bırakanlar')} friends={friends} onFriend={onFriend} />}
      </div>
    </div>
    </>
  )
}

/** Adla arkadaş ekleme: ad gerçekten bir yolcuya ait mi diye sorulur */
function AddFriend({ friends, me, onAdd }: { friends: string[]; me: string; onAdd: (name: string) => void }) {
  const t = useT()
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const [pending, setPending] = useState(false)
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [me])
  const add = async () => {
    if (request.current) return
    const n = name.trim().replace(/\s+/g, ' ')
    if (!n) return
    const key = nameFold(n)
    if (key === nameFold(me)) return setMsg(t('Kendini ekleyemezsin.'))
    if (friends.some((f) => nameFold(f) === key)) return setMsg(t('Zaten arkadaşın.'))
    const ac = new AbortController()
    request.current = ac
    setPending(true)
    try {
      const response = await fetch(`/api/players?name=${encodeURIComponent(n)}`, { signal: ac.signal })
      if (!response.ok) throw new Error('players')
      const r = (await response.json()) as { available?: boolean; reason?: string }
      if (ac.signal.aborted) return
      if (r.available !== false || r.reason) return setMsg(t('Bu adla bir yolcu yok.'))
    } catch {
      if (!ac.signal.aborted) setMsg(t('Şu an kontrol edilemiyor.'))
      return
    } finally {
      request.current = null
      setPending(false)
    }
    onAdd(n)
    setName('')
    setMsg(t('{name} eklendi.', { name: n }))
  }
  return (
    <form
      className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5"
      onSubmit={(e) => {
        e.preventDefault()
        void add()
      }}
    >
      <input
        className="min-w-0 flex-1 border-2 border-line bg-ink/60 px-2 py-1.5 text-[13px] text-cream placeholder:text-muted"
        value={name}
        readOnly={pending}
        maxLength={16}
        onChange={(e) => (setName(e.target.value), setMsg(''))}
        placeholder={t('Yolcu Adı')}
        aria-label={t('Arkadaş Adı')}
      />
      <button className="pixel-btn primary min-h-[40px] px-2.5 py-1.5 text-[13px]" type="submit" disabled={pending || !name.trim()}>
        {pending ? t('Yükleniyor') : ic(t('＋ Ekle'))}
      </button>
      {msg && <span className="w-full text-[13px] text-muted" role="status">{msg}</span>}
    </form>
  )
}
