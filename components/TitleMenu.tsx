'use client'
import Collectible from './Collectible'
import BookArt from '@/components/BookArt'
import RouteStops from '@/components/RouteStops'
import { ic } from '@/components/ui'

import { ItemIcon } from '@/components/HudBits'
import { hasPainting, scenePosition } from '@/game/paintings'
import Portrait, { PortraitTile } from '@/components/Portrait'
import HeroMini from '@/components/HeroMini'
import type { Kit } from '@/game/accessories'
import { CHARACTERS, CHARACTER_IDS, heroOpen, type CharacterId } from '@/game/characters'
import { ALL_LEVELS, LEVELS, plateOf } from '@/game/levels'
import type { BookId, CityKey, LevelDef } from '@/game/types'
import { useEffect, useRef, useState } from 'react'
import SyncStatus from './SyncStatus'
import { characterFor, localize, useLang, useT } from '@/lib/i18n'
import { NAME, type ModeId } from '@/lib/modeHints'
import { seenIntros } from '@/lib/recentCities'
import type { Best } from '@/lib/storage'

/** Ana menüdeki küçük simgeler. Kalınlık ve köşeler küçük boyda da aynı kalır. */
const ICONS = {
  story: 'M6 4h12a3 3 0 0 1 3 3v2h-4M6 4a3 3 0 0 0-3 3v11h12V7a3 3 0 0 1 3-3M3 18q0 3 3 3h12a3 3 0 0 0 3-3h-6M7 9h4m-4 4h3',
  gear: 'M12 3V1m0 22v-2M3 12H1m22 0h-2M6 6 4 4m16 16-2-2M6 18l-2 2M20 4l-2 2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-6 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  music: 'M9 17V6l12-3v11M9 9l12-3M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0Zm12-3a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0Z',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 7h.1m-2 4h2v6m-2 0h4',
} as const
type IconName = keyof typeof ICONS

function MenuGlyph({ name, className }: { name: IconName; className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  )
}

export interface TitleDaily {
  level: LevelDef
  rule: string
  doneMs: string | null
  /** bugünün hakkı kullanıldı (başlandı, bitmedi de olabilir) */
  used: boolean
  streak: number
}

/**
 * Tam ekran kapak. İstanbul'da yolcu kapak resminde, diğer duraklarda seyir terasında.
 * Yatay telefon iki sütun, dikey telefon alttan hizalı, geniş ekranda menü solda.
 */
export default function TitleMenu(props: {
  fresh: boolean
  resume: number
  /** götürdüğü şehirde bayrakta bekleyen yarım koşu var */
  half: boolean
  character: CharacterId | null
  hero: { id: CharacterId; name: string }
  scarf: { color: string; shade: string } | null
  /** yolcunun Mağaza kombini (aksesuar + görünüm): yolcu ve hesap satırı onu giyer */
  kit?: Kit
  best: Record<string, Best>
  found: number
  stamps: number
  charms: number
  daily: TitleDaily | null
  dailyPending: boolean
  /** bugünkü Günün Üçlüsü'nden biten parça sayısı (0-3) */
  trio: number
  /** Mağaza'da harcanabilir parça */
  wallet: number
  /** yurt dışı defterleri (şehri olanlar): biten ve planlanan şehir sayısı */
  books: { id: BookId; region: string; done: number; total: number }[]
  onBook: (id: BookId) => void
  /** Modlar'ın "Sana Önerilen" ilk modu (günlük dışında); yoksa boş */
  modeHint?: ModeId
  music: boolean
  player: { name: string; title: string } | null
  hasProgress: boolean
  onStart: () => void
  /** yol çizgisinden seçilen (açık) şehre git */
  onCity: (index: number) => void
  /** açılan en ileri şehrin sırası */
  unlocked: number
  onScreen: (s: 'map' | 'notebook' | 'character' | 'shop' | 'modes' | 'story' | 'scores' | 'controls' | 'name' | 'about' | 'editor') => void
  onMusic: () => void
  /** terastaki seçiciden yolcu değiştir (yalnız açık yolcular) */
  onHero: (id: CharacterId) => void
  langSwitch: React.ReactNode
}) {
  const t = useT()
  const root = useRef<HTMLDivElement>(null)
  useMenuNav(root)
  // Modlar ekranı yenilendi: açılana dek menüde "Yeni" yazar (yalnız bu tarayıcıda)
  const [modesNew, setModesNew] = useState(false)
  useEffect(() => setModesNew(!seenIntros().includes('hub-v2')), [])
  const lang = useLang()
  const total = LEVELS.length
  // yol çizgisinden seçilen durak (null: sıradaki); kartpostal ve düğme onu gösterir
  const [selection, setPick] = useState<number | null>(null)
  const pick = selection !== null && selection <= props.unlocked ? selection : null
  const shown = pick ?? props.resume
  const level = localize(ALL_LEVELS[shown], lang)
  const done = LEVELS.filter((l) => props.best[l.id]).length
  // Türkiye bitince sıradaki durak defterlerden gelir (`resumeFor`); her şey bittiyse Serbest Gezi: güne göre rastgele şehir,
  // bugünün meydan okuması bekliyorsa bilet onu önerir (14 Aralık 2026, kullanıcı)
  const everything = ALL_LEVELS.every((l) => props.best[l.id])
  const dare = everything && pick === null && props.dailyPending && props.daily ? props.daily : null
  const plate = plateOf(level)
  const started = !props.fresh && (props.hasProgress || props.resume > 0)
  // bütün şehirler bitti: sıradaki yok, oyuncu istediği şehirden oynar (yol çizgisinden ya da Şehirler'den seçer)
  const allDone = done === total
  // Manzara hep şehrin kendisi; resmi olmayan şehirde İstanbul. Yolcunun boyalı kapağı (resimde insan) kapakta kullanılmaz:
  // 14 Aralık 2026, kullanıcı: "sağdaki portre insanı çok yapay zekâ duruyor"; terastaki yolcu oyunun kendi vektör çizimidir.
  const art = hasPainting(level.id) ? level.id : 'istanbul'
  const showRoute = !props.fresh && props.unlocked > 0
  const stopText = level.subtitle.length > 42 && level.nickname ? level.nickname : level.subtitle

  // imleç paralaksı: sahne katmanları imlecin konumuna göre farklı miktarda kayar (CSS --px/--py, -1..1); karede bir yazılır
  const scene = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = scene.current
    if (!el || !window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    let raf = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--px', (e.clientX / innerWidth * 2 - 1).toFixed(3))
        el.style.setProperty('--py', (e.clientY / innerHeight * 2 - 1).toFixed(3))
      })
    }
    addEventListener('pointermove', move)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
    }
  }, [])

  return (
    <>
      <div ref={scene} className="title-scene" aria-hidden>
        <StopLandscape id={art} />
        <div className="cover-shadow absolute inset-0" />
        {hasPainting(art) && <Lookout hero={props.hero.id} scarf={props.scarf} kit={props.kit} level={level} best={props.best[level.id]} />}
        <div className="cover-motes" />
      </div>
      {hasPainting(art) && <HeroTag hero={props.hero.id} best={props.best} onHero={props.onHero} />}
      <div ref={root} className="rise title-panel" data-route={showRoute}>
        <section className="min-w-0" aria-label={t('Sıradaki Durak')}>
          <h1 className="cover-logo"><HopTitle /></h1>
          {/* Yol defteri sayfası (14 Aralık 2026, kullanıcı: kapak "yapay zekâ gibi" duruyordu): krem kâğıtta bilet koçanı ve damgalı rota.
              Bilet şehrin adını serif mürekkeple yazar; koçanda plaka posta damgası gibi basılır. */}
          <div className="journal">
          <button className="ticket" onClick={() => (dare ? props.onScreen('modes') : pick !== null ? props.onCity(pick) : props.onStart())} autoFocus data-primary>
            <span className="ticket-main">
              <span className="ticket-kicker">{dare ? t('Bugünün Meydan Okuması') : everything && pick === null ? t('Serbest Gezi') : pick !== null ? t('Seçtiğin Durak') : props.half ? t('Yarım Kalan Koşu') : t('Sıradaki Durak')}</span>
              <span className="ticket-city">{dare ? dare.level.name : level.name}</span>
              <span className="ticket-foot">
              <span className="ticket-sub">{dare ? dare.rule : stopText}</span>
              <span className="ticket-go">
                {dare ? t('Modlara Git') : everything || pick !== null ? t('Oyna') : started || props.half ? t('Devam Et') : t('Yolculuğa Başla')}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
              </span>
              </span>
            </span>
            <span className="ticket-stub" aria-hidden>
              <span className="postmark">
                <b>{dare ? '★' : plate.text}</b>
                <small>{dare ? t('Günlük') : plate.book ? plate.strip : t('Plaka{ek}', { ek: '' })}</small>
              </span>
            </span>
          </button>
          {/* yol çizgisi: bitenler turkuaz, seçili durak altın; açık bir durağa dokununca kartpostal o şehri gösterir */}
          {showRoute && <div className="cover-route">
            <div className="route-heading mb-1 flex items-baseline justify-between font-bold">
              <span>{t('Şehir Seç')}</span>
              <span className="flex items-baseline gap-2 tabular-nums tracking-normal">
                {pick !== null && !allDone && (
                  <button className="route-back text-[12px] font-semibold underline-offset-2 hover:underline" onClick={() => setPick(null)}>
                    {ic(t('↺ Sıradaki'))}
                  </button>
                )}
                <span className={allDone ? 'route-done' : undefined}>
                  {allDone && <span aria-hidden>✓ </span>}{t('{n}/{m} şehir bitti', { n: done, m: total })}
                </span>
              </span>
            </div>
            <RouteStops
              shown={Math.min(shown, LEVELS.length)} last={props.fresh ? -1 : props.unlocked} best={props.best}
              onPick={(i) => setPick(i === props.resume ? null : i)}
            />
          </div>}
          </div>
        </section>

        <nav className="flex min-w-0 flex-col" aria-label={t('Ana Menü')}>
          {props.daily && (
            <button className="daily-card mb-2 flex w-full items-center gap-3 px-3 py-2 text-left short:hidden tight:hidden" onClick={() => props.onScreen('modes')}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-panel-2 shadow-[0_0_0_2px_#d9a441]">
                <ItemIcon city={props.daily.level.city as CityKey} taken size={24} />
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block whitespace-nowrap text-[13px] font-bold text-gold">{t('Günlük Meydan Okuma')}</span>
                <span className="block truncate text-[13px] text-cream">
                  {props.daily.level.name} · {props.daily.rule}
                </span>
              </span>
              <span className="shrink-0 text-right text-[13px] tabular-nums">
                {props.daily.doneMs ? <span className="text-teal">✓ {props.daily.doneMs}</span> : props.daily.used ? <span className="text-muted">{t('Hak Kullanıldı')}</span> : <span className="font-semibold text-accent-2">{t('Modlara Git')} ▶</span>}
                {props.daily.streak > 1 && <span className="block text-muted">🔥 {props.daily.streak}</span>}
              </span>
            </button>
          )}

          {/* menü üç öbekte: OYNA (yola ve modlara çıkış), KOLEKSİYON (defter, giyim), altta küçük ayarlar. Her kutucukta ne
              işe yaradığı tek satırda yazar: simgeyi bilmeyen de bulur */}
          <div className="cover-links">
            <div className="stagger grid grid-cols-2 gap-2 max-sm:gap-1.5 short:contents">
              {/* defterler üstte, Modlar ve Skorlar altta (11 Aralık 2026, kullanıcı): önce Türkiye, sonra şehri olan her yurt dışı defteri
                  (WORLD_BOOKS); Harita Yap Modlar'da (Bölüm Düzenleyici kutucuğu) */}
              <BookCard label={t('Türkiye')} done={done} total={total} onClick={() => props.onScreen('map')} />
              {props.books.map((b) => (
                <BookCard key={b.id} book={b.id} label={t(b.region)} done={b.done} total={b.total} onClick={() => props.onBook(b.id)} />
              ))}
              <Tile
                icon="modes"
                hue="var(--color-gold)"
                label={t('Modlar')}
                sub={props.trio < 3 && props.daily ? t('Günün Üçlüsü {n}/3', { n: props.trio }) : props.modeHint ? t(NAME[props.modeHint]) : t('Mücadeleler')}
                tone="gold"
                badge={modesNew ? t('Yeni') : undefined}
                dot={props.dailyPending ? t('Bugünün meydan okuması seni bekliyor') : props.trio < 3 && props.daily ? t('Günün Üçlüsü seni bekliyor') : undefined}
                onClick={() => props.onScreen('modes')}
            />
              <Tile icon="trophy" hue="var(--color-accent)" label={t('Skorlar')} sub={t('Sıralama ve rekorlar')} onClick={() => props.onScreen('scores')} />
            </div>
            <div className="stagger grid grid-cols-2 gap-2 max-sm:gap-1.5 short:contents">
              <Tile icon="book" hue="var(--color-teal)" label={t('Yol Defteri')} sub={t('{n} hatıra', { n: props.found })} onClick={() => props.onScreen('notebook')} />
              {/* Mağaza kendi kutucuğunda, altın (11 Aralık 2026, kullanıcı: mağaza zor bulunuyordu); yolcu Mağaza'da da seçilir */}
              <Tile icon="bag" hue="var(--color-gold)" tone="gold" label={t('Mağaza')} sub={t('Kıyafet ve aksesuar')} badge={props.wallet > 0 ? `◆ ${props.wallet}` : undefined} badgeLabel={props.wallet > 0 ? t('{n} Parça', { n: props.wallet }) : undefined} onClick={() => props.onScreen('shop')} />
            </div>
          </div>
          <div className="cover-chips mt-2 grid grid-cols-4 gap-1.5 max-sm:mt-1.5 short:mt-1.5">
            <Chip icon="story" label={t('Hikâye')} onClick={() => props.onScreen('story')} />
            <Chip icon="gear" label={t('Ayarlar')} onClick={() => props.onScreen('controls')} />
            <Chip icon="music" label={t('Müzik')} aria={props.music ? t('Müzik Açık') : t('Müzik Kapalı')} off={!props.music} onClick={props.onMusic} />
            <Chip icon="info" label={t('Hakkında')} aria={t('Oyun Hakkında')} onClick={() => props.onScreen('about')} />
          </div>

          <footer className="mt-auto pt-3 text-[13px] text-muted short:pt-2 tight:pt-1">
            {props.player ? (
              <button className="account-row flex w-full items-center gap-2.5 px-2.5 py-2 text-left" onClick={() => props.onScreen('name')}>
                <span className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-panel-2 shadow-[0_0_0_2px_#d9a441]">
                  <Portrait id={props.hero.id} scarf={props.scarf} accessory={props.kit} className="h-full w-full" />
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-[13px] font-semibold text-cream">{props.player.name}</span>
                  <span className="block truncate text-[12px] text-gold">{props.player.title}</span>
                </span>
                <SyncStatus />
              </button>
            ) : (
              <button type="button" className="account-row flex min-h-[42px] w-full items-center justify-between gap-2 px-3 text-[13px]" onClick={() => props.onScreen('name')}>
                <span className="flex items-center gap-2">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                    <circle cx="12" cy="7" r="4" /><path d="M4 21v-2a8 6 0 0 1 16 0v2" />
                  </svg>
                  {props.hasProgress ? t('Bu cihazda kayıtlı') : t('Misafir')}
                </span>
                <span className="font-semibold text-gold">{t('Giriş Yap')} <span aria-hidden>›</span></span>
              </button>
            )}
            {/* yer yetmezse (uzun dil, büyük sayılar) dil düğmesi alt satıra iner: hiçbir şey üst üste binmez */}
            <div className="mt-2 flex items-center justify-between gap-x-1 max-sm:mt-1">
              <button type="button" className="traveller-link" aria-label={t('Karakterini Seç')} onClick={() => props.onScreen('character')}>
                <span className="block h-7 w-7 shrink-0 rounded-full"><PortraitTile id={props.hero.id} /></span>
                {props.character ? props.hero.name : t('Karakter')}
                <span aria-hidden>›</span>
              </button>
              <span className="cover-counts flex min-w-0 items-center justify-center gap-x-2 text-[12px] tabular-nums max-sm:hidden short:hidden">
                <Count label={t('Hatıra')} n={props.found} m={total * 3} />
                <Count label={t('Pul')} n={props.stamps} m={total} />
                <Count label={t('Nazar')} n={props.charms} m={total} />
              </span>
              {props.langSwitch}
            </div>
          </footer>
        </nav>
      </div>
    </>
  )
}

/**
 * Terastaki yolcunun künyesi: adı ve rolü, iki yanında açık yolcular arasında gezen oklar (14 Aralık 2026, kullanıcı: "seçili karakter
 * gelsin, oradan değiştirebilelim, adı da yazsın"). Sahne (`title-scene`) dokunulmaz ve ekran okuyucudan gizli olduğu için künye
 * onun dışında, yolcunun ayaklarının altına hizalı durur. Tek açık yolcu varsa oklar yok.
 */
function HeroTag({ hero, best, onHero }: { hero: CharacterId; best: Record<string, unknown>; onHero: (id: CharacterId) => void }) {
  const t = useT()
  const lang = useLang()
  const open = CHARACTER_IDS.filter((id) => heroOpen(id, best))
  const at = Math.max(0, open.indexOf(hero))
  const step = (d: number) => onHero(open[(at + d + open.length) % open.length])
  const c = CHARACTERS[hero]
  return (
    <div className="cover-hero-tag" role="group" aria-label={t('Yolcu')}>
      {open.length > 1 && <button type="button" aria-label={t('Önceki Yolcu')} onClick={() => step(-1)}>‹</button>}
      <span className="cover-hero-name" aria-live="polite">
        <strong>{c.name}</strong>
        <small>{characterFor(lang, hero)?.role ?? c.role}</small>
      </span>
      {open.length > 1 && <button type="button" aria-label={t('Sonraki Yolcu')} onClick={() => step(1)}>›</button>}
    </div>
  )
}

/**
 * Manzara değişirken teras ve yolcu yerinde kalır. Çevrimdışıyken eksik sahneyi gösterme. Yolcu oyundaki vektör çizimidir
 * (`HeroMini`: nefes alır, atkısı eser, imza hareketini yapar), giydiği kombinle; boyalı portre değil.
 */
function Lookout({ hero, scarf, kit, level, best }: { hero: CharacterId; scarf: { color: string; shade: string } | null; kit?: Kit; level: LevelDef; best?: Best }) {
  const [ledge, setLedge] = useState(false)
  // resim bileşen bağlanmadan yüklenmiş olabilir (önbellek): onLoad kaçarsa teras hiç görünmüyordu
  const ledgeImg = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (ledgeImg.current?.complete && ledgeImg.current.naturalWidth) setLedge(true)
  }, [])
  return (
    <div className="cover-outlook" data-ready data-ledge={ledge}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ledgeImg} className="cover-ledge" src="/images/lookout.webp" alt="" loading="lazy" onLoad={() => setLedge(true)} />
      <div className="cover-lantern" />
      <HeroMini id={hero} scarf={scarf} kit={kit} tricks className="cover-traveller" />
      <div key={level.id} className="cover-inscription">
        <ItemIcon city={level.city as CityKey} taken size={48} />
        <div>
          <strong><span>{String(level.plate).padStart(2, '0')}</span>{level.name}</strong>
          <p>{level.item} <b>{best?.items.filter(Boolean).length ?? 0}/3</b></p>
        </div>
      </div>
    </div>
  )
}

/** Son yüklenen şehir yeni resim hazır olana kadar zeminde kalır. Hızlı geçişte yalnız son istek öne gelir. */
function StopLandscape({ id }: { id: string }) {
  const [loaded, setLoaded] = useState(id)
  const [previous, setPrevious] = useState<string | null>(null)
  const back = loaded === id ? previous : loaded
  return (
    <div className="postcard-drift absolute inset-0" aria-hidden>
      {back && back !== id && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="absolute inset-0 h-full w-full object-cover" src={`/images/${back}.webp`} data-cover={!hasPainting(back) || undefined} style={{ objectPosition: scenePosition(back) }} alt="" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={id}
        src={`/images/${id}.webp`}
        fetchPriority="high"
        data-cover={!hasPainting(id) || undefined}
        style={{ objectPosition: scenePosition(id) }}
        alt=""
        className="route-landscape absolute inset-0 h-full w-full object-cover"
        data-ready={loaded === id}
        onLoad={() => {
          if (id === loaded) return
          setPrevious(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : loaded)
          setLoaded(id)
        }}
        onAnimationEnd={() => setPrevious(null)}
      />
    </div>
  )
}

/** Her defterin kendi şehir silueti ve tamamlanan duraklara göre dolan yolu var. */
function BookCard({ label, book, done, total, onClick }: { label: string; book?: BookId; done: number; total: number; onClick: () => void }) {
  const t = useT()
  return (
    <button data-book={book ?? 'turkiye'} data-nav={book ?? 'turkiye'} className="menu-tile book-card" onClick={onClick} aria-label={`${label} ${t('Defteri')}: ${t('{n}/{m} şehir bitti', { n: done, m: total })}`}>
      <BookArt book={book} />
      <span className="book-label">
        <span className="font-display text-cream">{label}</span>
        <span className="book-count">{done}/{total}</span>
      </span>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-ink/40">
        <span className="block h-full origin-left bg-[color:var(--tone)]" style={{ transform: `scaleX(${total ? done / total : 0})` }} />
      </span>
    </button>
  )
}

function Tile({ icon, hue, label, sub, onClick, tone, dot, badge, badgeLabel }: { icon: 'book' | 'modes' | 'trophy' | 'bag'; /** simgenin rengi: kutucuklar bir bakışta ayrılır */ hue: string; label: string; sub: string; onClick: () => void; tone?: 'gold'; dot?: string; /** adın yanında kısa etiket ("Yeni", "◆ 40") */ badge?: string; /** etiketin ekran okuyucu metni */ badgeLabel?: string }) {
  return (
    <button data-nav={icon} style={{ ['--tone' as string]: hue }} className={`menu-tile group relative flex min-h-[56px] items-center gap-2.5 py-2 px-2.5 text-left short:gap-1.5 short:px-1.5 max-sm:min-h-[40px] max-sm:py-1 tight:min-h-[42px] tight:py-1 short:min-h-[40px] short:py-1 ${tone === 'gold' ? 'modes-tile' : ''}`} onClick={onClick}>
      <span className="tile-icon flex h-9 w-9 shrink-0 items-center justify-center max-sm:h-7 max-sm:w-7 short:h-7 short:w-7">
        <Collectible name={icon === 'modes' ? 'compass' : icon === 'trophy' ? 'cup' : icon === 'bag' ? 'scarf' : 'chest'} />
      </span>
      <span className="min-w-0 flex-1 leading-tight ">
        <span className="flex items-center gap-1.5 font-display text-[16px] text-cream short:text-[14px]">
          {label}
          {/* rozet adın satırında sağa yaslı kısa etiket: kutucuğun kenarına binmez, adı daraltmaz */}
          {badge && (
            <span className="tile-badge ml-auto whitespace-nowrap max-sm:hidden short:hidden" aria-label={badgeLabel}>
              {badge}
            </span>
          )}
        </span>
        <span className={`block truncate text-[12px] max-sm:hidden short:hidden ${dot ? 'font-semibold text-accent-2' : 'text-muted'}`}>
          {dot && <span className="pulse-dot mr-1.5 inline-block h-2 w-2 rounded-full bg-accent align-middle" aria-hidden />}
          {sub}
        </span>
      </span>
      {/* bekleyen iş: nabız atan nokta; geniş kutucukta alt satırın başında, alt satırın gizli olduğu telefonda iç köşede */}
      {dot && <span className="pulse-dot daily-pending absolute right-2 top-2 hidden h-2 w-2 rounded-full bg-accent shadow-[0_0_0_2px_#0c142b] max-sm:block short:block" />}
      {dot && <span className="sr-only">{dot}</span>}
    </button>
  )
}

function Chip({ icon, label, aria, onClick, off }: { icon: IconName; label: string; aria?: string; onClick: () => void; off?: boolean }) {
  return (
    <button data-nav={icon} className="menu-mini flex min-w-0 items-center justify-center gap-1.5 px-1.5 py-1.5 text-[12px] font-semibold text-cream" onClick={onClick} aria-label={aria} aria-pressed={off === undefined ? undefined : !off}>
      <span className="relative">
        {off === false ? <span className="menu-eq" aria-hidden><i /><i /><i /></span> : <MenuGlyph name={icon} className={`h-3.5 w-3.5 ${off ? 'text-muted' : 'text-gold'}`} />}
        {off && <span className="absolute left-[-2px] top-1/2 h-[2px] w-[18px] -rotate-45 bg-accent" />}
      </span>
      <span className="truncate">{label}</span>
    </button>
  )
}

/** Sayaç: tamamlanınca altın (halka yok: panel her ekranda aynı genişlikte, büyük sayılarla sığmıyordu) */
function Count({ label, n, m }: { label: string; n: number; m: number }) {
  return (
    <span className="grid justify-items-center gap-0.5 whitespace-nowrap leading-tight">
      {label}
      <span><strong className={n >= m && m > 0 ? 'text-gold' : 'text-cream'}>{n}</strong>/{m}</span>
    </span>
  )
}

/** "Sek-Sek": harfler açılışta sırayla seker, üstüne gelince yeniden sek sek zıplar (CSS .hop-title; hareketi azalt açıksa durur) */
function HopTitle() {
  return (
    <>
      <span className="sr-only">Sek-Sek</span>
      <span className="hop-title" aria-hidden>
        {'Sek-Sek'.split('').map((ch, i) => (
          <span key={i} style={{ ['--i' as string]: i }}>
            {ch}
          </span>
        ))}
      </span>
    </>
  )
}

/** ana menüden hangi düğmeyle çıkıldı: dönünce odak oraya gelir (klavye ve oyun kolu menüyü baştan gezmez); bilet hep ilk odaktır */
let leftBy: string | null = null

/**
 * Menü gezintisi: ok tuşları ve oyun kolunun yön tuşu/çubuğu odağı geometriye göre en yakın düğmeye taşır; Enter/Boşluk
 * ve kolun A düğmesi odaktakini tıklar. Yol çizgisi (`data-nonav`) gezintiden çıkar: Sekme ile ulaşılır.
 */
function useMenuNav(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    if (leftBy) el.querySelector<HTMLElement>(`[data-nav="${leftBy}"]`)?.focus({ preventScroll: true })
    const leave = (e: MouseEvent) => { leftBy = (e.target as Element).closest<HTMLElement>('button')?.dataset.nav ?? null }
    el.addEventListener('click', leave)
    const revealFocus = () => { el.dataset.navigated = 'true' }
    const items = () => [...el.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]')].filter((b) => !b.closest('[data-nonav]') && b.offsetParent !== null)
    const move = (dx: number, dy: number) => {
      revealFocus()
      const cur = document.activeElement as HTMLElement | null
      // Yeni yolcu kutlaması açıkken odak yalnız kutlamadaki iki seçenek arasında gezer.
      if (cur && !el.contains(cur) && cur !== document.body) {
        const dialog = cur.closest('[aria-modal=true]')
        if (!dialog) return false
        const buttons = [...dialog.querySelectorAll<HTMLButtonElement>('button:enabled')]
        if (!buttons.length) return false
        buttons[(buttons.indexOf(cur as HTMLButtonElement) + (dx || dy) + buttons.length) % buttons.length]?.focus()
        return true
      }
      const list = items()
      if (!cur || !list.includes(cur)) return (list.find((b) => b.hasAttribute('data-primary')) ?? list[0])?.focus(), true
      const a = cur.getBoundingClientRect()
      const ax = a.left + a.width / 2
      const ay = a.top + a.height / 2
      let best: HTMLElement | null = null
      let bestScore = Infinity
      for (const b of list) {
        if (b === cur) continue
        const r = b.getBoundingClientRect()
        const vx = r.left + r.width / 2 - ax
        const vy = r.top + r.height / 2 - ay
        const along = vx * dx + vy * dy
        if (along <= 4) continue
        const across = Math.abs(dx ? vy : vx)
        const score = along + across * 2.2
        if (score < bestScore) {
          bestScore = score
          best = b
        }
      }
      best?.focus()
      return !!best
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.target !== document.body && !el.contains(e.target as Node)) return
      if (e.key === 'Tab') revealFocus()
      if (e.code === 'Space' && e.target instanceof HTMLButtonElement) {
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) e.target.click()
        return
      }
      const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key]
      if (!d) return
      if (move(d[0], d[1])) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    // Durakların kendi ok tuşlarından sonra, oyun girdisinin window dinleyicisinden önce.
    document.addEventListener('keydown', onKey)
    // oyun kolu: yön tuşu ya da sol çubuk gezer, A tıklar; basılı tutunca yavaşça tekrarlar
    let raf = 0
    let held = 0
    let prevA = true
    const poll = (now: number) => {
      const pad = (navigator.getGamepads?.() ?? []).find((g) => g?.connected)
      if (!pad) {
        raf = 0
        held = 0
        prevA = true
        return
      }
      raf = requestAnimationFrame(poll)
      const b = (i: number) => !!pad.buttons[i]?.pressed
      const dx = b(15) || pad.axes[0] > 0.6 ? 1 : b(14) || pad.axes[0] < -0.6 ? -1 : 0
      const dy = b(13) || pad.axes[1] > 0.6 ? 1 : b(12) || pad.axes[1] < -0.6 ? -1 : 0
      if ((dx || dy) && now - held > 230) {
        held = now
        move(dx, dy)
      } else if (!dx && !dy) held = 0
      const a = b(0)
      // kola geçildi: odak çerçevesi geri gelir
      if (dx || dy || a) document.documentElement.removeAttribute('data-parmak')
      if (a && !prevA) (document.activeElement as HTMLElement | null)?.click()
      prevA = a
    }
    const start = () => {
      if (!raf) raf = requestAnimationFrame(poll)
    }
    window.addEventListener('gamepadconnected', start)
    start()
    return () => {
      el.removeEventListener('click', leave)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('gamepadconnected', start)
      cancelAnimationFrame(raf)
    }
  }, [root])
}
