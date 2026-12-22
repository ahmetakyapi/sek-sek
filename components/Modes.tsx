'use client'

import { cityThumb } from '@/game/paintings'
import { useEffect, useRef, useState } from 'react'
import HeroPicker from '@/components/HeroPicker'
import Portrait from '@/components/Portrait'
import { BossFigure, DogFigure } from '@/components/Figures'
import { ItemIcon } from '@/components/HudBits'
import { Board } from '@/components/ScoreBoard'
import { Overlay, SectionTitle, displayName, ic } from '@/components/ui'
import { CityPicker } from '@/components/CityPicker'
import { CourseScene } from '@/components/MapThumb'
import { FAMILIES, FAMILY_ORDER, Heat, RULE_ART, RuleIcon, byHeat, rulePerks } from '@/components/RuleArt'
import { finishedBest, type CharacterId } from '@/game/characters'
import { ALL_CHALLENGES, CHALLENGES, MASTER_COURSES, POWER_COURSES, RAGE_COURSES, challengeLevel } from '@/game/challenges'
import { useLastWinner } from '@/components/Tournament'
import { eventFor, mondayOf } from '@/lib/gorevler'
import { CarkGlyph } from '@/components/Cark'
import { QuizGlyph } from '@/components/Quiz'
import { HourglassGlyph } from '@/components/KumSaati'
import { KUM_UNLOCK, kumWeek, type KumMark } from '@/lib/kumsaati'
import { BOSSES } from '@/game/boss'
import { ALL_LEVELS, LEVELS } from '@/game/levels'
import type { LevelDef } from '@/game/types'
import { DAILY_PLUS_FROM, PLUS_MODES, plusOpen } from '@/lib/dailyPlus'
import { DAILY_RULES, dayLabel, dailyNet, extraMissing, missingFor, PICKUP_SECONDS, ruleText, RAGE_RULES, FREE_RULES, dailyBoss, dailyMini, trioCount, trioParts, type TrioMark, tournamentIds, tournamentTotal, tournamentV2, tournamentWeek, type TournamentMark, DUEL_HANDICAPS, DUEL_PENALTIES, legDuel, duelResult, duelWins, liveStreak, type DuelTerms, roundWinner, ruleFits, ruleKey, ruleLimit, type DailyMark, type DailyRule, type DailyRun, type DuelRounds } from '@/lib/extras'
import { localize, useLang, useT } from '@/lib/i18n'
import { formatSec, formatTime } from '@/lib/storage'
import { lastMode, markIntroSeen, rememberCity, rememberMode, seenIntros, type LastMode } from '@/lib/recentCities'
import { FAMILY, MODES, NAME, TILES, TILE_ORDER, matchesQuery, neighbor, recommend, tileById, tileForDigit, tileMatches, type Family, type ModeId, type Tile, type TileId } from '@/lib/modeHints'
import { KupaGlyph } from '@/components/Kupa'
import styles from './Modes.module.css'

/** Yan yana yarışta bitiremeyen oyuncunun skoru: her gerçek süreden büyük */
export const DNF = 1e9

/** Kurulum ve sonuç ekranlarının başlığı: ad, altında ne işe yaradığını söyleyen tek cümle; sağda isteğe bağlı bilgi ve Geri */
export function SetupHead({ title, note, side, onBack }: { title: React.ReactNode; note?: React.ReactNode; side?: React.ReactNode; onBack?: () => void }) {
  const t = useT()
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-display text-3xl leading-none text-cream short:text-2xl">{title}</h2>
        {note && <p className="mt-1.5 text-[14px] leading-snug text-muted max-sm:hidden short:hidden">{note}</p>}
      </div>
      {(side || onBack) && (
        <div className="flex shrink-0 items-center gap-2">
          {side}
          {onBack && (
            <button data-back className="pixel-btn back-btn whitespace-nowrap" onClick={onBack}>
              {ic(t('← Geri'))}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Modlar: üstte Bugün (öne çıkan Günlük Meydan Okuma + Günün Üçlüsü, Haftalık Turnuva, Haftanın Etkinliği), altında ailelere göre on kutucuk.
 * Birbirinin çeşidi olan modlar tek kutucukta (`TILES`): tek çeşitli kutucuk modu açar, çoklusu ekranın içinde çeşit sayfasını.
 */
export function ModesHub({
  daily,
  mark,
  today,
  bossesBeaten,
  rushNeeds,
  rushBest,
  rushPlus,
  towerBest,
  onTower,
  chain,
  onChain,
  rooms,
  onRooms,
  onEditor,
  onCommunity,
  onDaily,
  onDailyBoard,
  trio,
  onPlus,
  plusDone,
  onMini,
  onBoss,
  onBoard,
  onDuel,
  onCoop,
  onRush,
  kupa,
  onKupa,
  onRules,
  ruleCount,
  onRage,
  onChase,
  chaseCities,
  touch = false,
  dailyUsed,
  tried,
  onRageCourses,
  rageCoursesDone,
  rulesOpen,
  onPowers,
  powersDone,
  onChallenges,
  challengeDone,
  onTournament,
  onEvent,
  eventDone,
  onKum,
  kum,
  onTasks,
  tasks,
  onGezgin,
  onCalm,
  onStory,
  storyMet,
  tournament,
  onMirror,
  mirrorOpen,
  mirrorDone,
  onTour,
  tourBest,
  aynaTourBest,
  citiesDone,
  onCark,
  cark,
  onQuiz,
  quiz,
  onBack,
}: {
  daily: DailyRun
  mark: DailyMark | null | undefined
  today: string
  bossesBeaten: number
  rushNeeds: number
  rushBest: { timeMs: number; bosses: number } | null
  /** Kâbus ve Çifte Boss Rush rekorları */
  rushPlus: Record<string, { timeMs: number; bosses: number }>
  /** Boss Kulesi rekoru (çıkılan kat, süre) */
  towerBest: { floors: number; timeMs: number } | null
  onTower: () => void
  /** Parkur Zinciri: açık mı (en az bir Usta Parkuru açık), Usta zincirinin rekoru, kapalıyken bitirilecek şehir */
  chain: { open: boolean; best: { ms: number; lives: number } | null; city: string }
  onChain: () => void
  /** Kaçış Odaları: açık oda, biten oda, bütün oda sayısı */
  rooms: { open: number; done: number; total: number }
  onRooms: () => void
  /** Bölüm Düzenleyici ve Topluluk Haritaları: oyunun içinde ekran (başka sayfaya gidilmez) */
  onEditor: () => void
  onCommunity: () => void
  onDaily: () => void
  onDailyBoard: () => void
  /** Günün Üçlüsü'nün cihazdaki izi: bugünün mücadele ve boss süreleri, tamamlanan Üçlü sayısı */
  trio: TrioMark | null
  /** Günün Çeşitleri ekranını aç */
  onPlus: () => void
  /** bugün biten çeşit sayısı (0-4) */
  plusDone: number
  onMini: () => void
  onBoss: () => void
  /** Skor Tablosu'nu ilgili sekmede açar: sekme, alt seçim ve (kural tablosu için) kural */
  onBoard: (tab: 'gunluk' | 'modlar' | 'speedrun', sub?: string, rule?: DailyRule) => void
  onDuel: () => void
  onCoop: () => void
  onRush: (variant?: 'kabus' | 'cifte') => void
  /** Bölge Kupası: kupası açık bölge sayısı ve kazanılan madalyalar */
  kupa: { open: number; tally: { gold: number; silver: number; bronze: number; regions: number } }
  onKupa: () => void
  onRules: () => void
  /** Kurallı Koşu'da yazılmış rekor sayısı */
  ruleCount: number
  onRage: () => void
  /** Kovalamaca: Sinir Bozucu seçim ekranı Kovalamaca seçili açılır */
  onChase: () => void
  /** Kovalamaca'nın açıldığı ve bitirilmiş şehir sayısı */
  chaseCities: number
  /** dokunmatik cihaz: Co-op klavye ya da iki oyun kolu ister, kutucuk bunu söyler */
  touch?: boolean
  /** bugünün günlük hakkı kullanıldı (başlandı ya da bitti) */
  dailyUsed: boolean
  /** en az bir şehirde rekoru olan kurallar */
  tried: string[]
  onRageCourses: () => void
  /** bitirilen Öfke Parkuru sayısı */
  rageCoursesDone: number
  /** en az bir şehir bitirildi mi (Kurallı Koşu bitirilen şehirlerde açılır) */
  rulesOpen: boolean
  onPowers: () => void
  powersDone: number
  onChallenges: () => void
  /** bitirilen mücadele sayısı */
  challengeDone: number
  onTournament: () => void
  /** Haftanın Etkinliği ve bu hafta biten şehir sayısı (0-3) */
  onEvent: () => void
  eventDone: number
  /** Kum Saati: bitirilen mücadele sayısı (`KUM_UNLOCK` ile açılır) ve cihazdaki haftalık rekor */
  onKum: () => void
  kum: KumMark | null | undefined
  /** Görevler ekranı; bugün biten görev ve sezon basamağı (Bugün başlığındaki giriş) */
  onTasks: () => void
  tasks: { daily: number; tier: number }
  onGezgin: () => void
  onCalm: () => void
  onStory: () => void
  /** Hikâye Gezisi'nde tanışılan kişi sayısı */
  storyMet: number
  tournament: TournamentMark | null
  onMirror: () => void
  /** ilk defter bitti mi (Ayna Yolu ve Speedrun açık) */
  mirrorOpen: boolean
  mirrorDone: number
  onTour: (kind: 'tur' | 'aynaTur') => void
  tourBest: { timeMs: number } | null
  aynaTourBest: { timeMs: number } | null
  /** rekoru olan şehir sayısı (Sana Önerilen için) */
  citiesDone: number
  onCark: () => void
  /** Çarkıfelek: bugün kalan ödüllü çevirme ve seri */
  cark: { left: number; streak: number }
  onQuiz: () => void
  /** Defter Bilmecesi: açık mı (en az dört şehir), bitirilen şehir sayısı, en iyi skor */
  quiz: { open: boolean; cities: number; need: number; best: number | null }
  onBack: () => void
}) {
  const winner = useLastWinner(today)
  const ev = eventFor(mondayOf(today))
  const week = tournamentWeek(today)
  const tIds = tournamentIds(week)
  const tV2 = tournamentV2(week)
  const tDone = tournament?.week === week ? tIds.filter((id) => tournament.best[id] !== undefined).length : 0
  const tTotal = tournamentTotal(tournament, week)
  const t = useT()
  const lng = useLang()
  const lv = localize(ALL_LEVELS.find((l) => l.id === daily.levelId)!, lng)
  const rule = DAILY_RULES[daily.rule]
  const streak = liveStreak(mark, today)
  const playedToday = mark?.day === today
  const rushOpen = bossesBeaten >= rushNeeds
  const rageTried = RAGE_RULES.filter((r) => tried.includes(r)).length
  // Günün Üçlüsü: meydan okuma + günün mücadelesi + günün boss'u
  const miniC = CHALLENGES.find((c) => c.id === dailyMini(today))!
  const miniLv = ALL_LEVELS.find((l) => l.id === miniC.level)!
  const bossLv = LEVELS[dailyBoss(today, LEVELS, ALL_LEVELS)]
  const bossDef = BOSSES[bossLv.city]
  const parts = trioParts(trio, today, mark)
  const trioN = trioCount(parts)
  const miniBest = parts.mini ? trio!.mini : undefined
  const bossBest = parts.boss ? trio!.boss : undefined
  // son oynanan mod: yalnız bu tarayıcıda (sunucu ve ilk çizim boş, sonra gelir)
  const [last, setLast] = useState<LastMode | null>(null)
  useEffect(() => setLast(lastMode()), [])
  const go = (id: LastMode['id'], fn: () => void) => () => (rememberMode({ id }), fn())
  const resume: Record<LastMode['id'], { name: string; ok: boolean; fn: () => void }> = {
    rules: { name: t('Kurallı Koşu'), ok: rulesOpen, fn: onRules },
    rage: { name: t('Sinir Bozucu'), ok: rulesOpen, fn: onRage },
    chase: { name: t('Kovalamaca'), ok: chaseCities > 0, fn: onChase },
    rush: { name: t('Boss Rush'), ok: rushOpen, fn: () => onRush() },
    kupa: { name: t('Bölge Kupası'), ok: kupa.open > 0, fn: onKupa },
    powers: { name: t('Yetenek Parkurları'), ok: true, fn: onPowers },
    challenges: { name: t('Mücadeleler'), ok: true, fn: onChallenges },
    tournament: { name: t('Haftalık Turnuva'), ok: true, fn: onTournament },
    duel: { name: t('Düello'), ok: true, fn: onDuel },
    coop: { name: t('Co-op'), ok: true, fn: onCoop },
    mirror: { name: t('Ayna Yolu'), ok: mirrorOpen, fn: onMirror },
    tour: { name: t('Speedrun'), ok: mirrorOpen, fn: () => onTour('tur') },
    'daily-mini': { name: t('Günün Mücadelesi'), ok: true, fn: onMini },
    'daily-boss': { name: t('Günün Boss’u'), ok: true, fn: onBoss },
  }
  const cont = last && resume[last.id]?.ok ? resume[last.id] : null

  // arama, açık çeşit sayfası, ilk giriş kartı
  const [query, setQuery] = useState('')
  const [todayOpen, setTodayOpen] = useState(true)
  const [sheet, setSheet] = useState<TileId | null>(null)
  const [intro, setIntro] = useState<ModeId | null>(null)
  const [seen, setSeen] = useState<string[]>([])
  useEffect(() => (setSeen(seenIntros()), markIntroSeen('hub-v3')), [])
  const searchRef = useRef<HTMLInputElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const searching = query.trim() !== ''
  const previousTile = useRef<TileId | null>(null)
  const open: Record<ModeId, boolean> = {
    daily: true,
    trio: true,
    plus: true,
    tournament: true,
    event: true,
    rules: rulesOpen,
    cark: rulesOpen,
    rage: rulesOpen,
    chase: chaseCities > 0,
    rageCourses: rulesOpen && RAGE_COURSES.length > 0,
    powers: true,
    challenges: true,
    rooms: rooms.open > 0,
    chain: chain.open,
    kumsaati: challengeDone >= KUM_UNLOCK,
    rush: rushOpen,
    rushKabus: rushOpen,
    rushCifte: rushOpen,
    tower: rushOpen,
    kupa: kupa.open > 0,
    tour: mirrorOpen,
    aynaTour: mirrorOpen,
    mirror: mirrorOpen,
    duel: true,
    coop: true,
    story: true,
    calm: true,
    gezgin: true,
    quiz: quiz.open,
    editor: true,
    community: true,
  }
  // Günün Üçlüsü'ne verilecek tek dokunuş: bitmemiş parçaya
  const trioOpen = () => (parts.mini ? go('daily-boss', onBoss) : go('daily-mini', onMini))()
  const actions: Record<ModeId, () => void> = {
    daily: onDaily,
    trio: trioOpen,
    plus: onPlus,
    tournament: go('tournament', onTournament),
    event: onEvent,
    rules: go('rules', onRules),
    cark: onCark,
    rage: go('rage', onRage),
    chase: go('chase', onChase),
    rageCourses: onRageCourses,
    powers: go('powers', onPowers),
    challenges: go('challenges', onChallenges),
    rooms: onRooms,
    chain: onChain,
    kumsaati: onKum,
    rush: go('rush', () => onRush()),
    rushKabus: () => onRush('kabus'),
    rushCifte: () => onRush('cifte'),
    tower: onTower,
    kupa: go('kupa', onKupa),
    tour: go('tour', () => onTour('tur')),
    aynaTour: () => onTour('aynaTur'),
    mirror: go('mirror', onMirror),
    duel: go('duel', onDuel),
    coop: go('coop', onCoop),
    story: onStory,
    calm: onCalm,
    gezgin: onGezgin,
    quiz: onQuiz,
    editor: onEditor,
    community: onCommunity,
  }
  /** çeşide basılınca: ilk kez giriliyorsa önce kısa "nasıl oynanır" kartı, sonra mod */
  const activate = (id: ModeId) => {
    if (!open[id]) return
    if (MODES[id].howto.length && !seen.includes(id)) setIntro(id)
    else actions[id]()
  }
  /** kutucuğa basılınca: tek çeşitliyse mod, çokluysa çeşit sayfası */
  const openTile = (tile: Tile) => {
    if (tile.variants.length === 1) return activate(tile.variants[0])
    previousTile.current = tile.id
    setSheet(tile.id)
    setQuery('')
  }
  const kupaWon = kupa.tally.regions
  const recs = searching || sheet
    ? []
    : recommend({ cities: citiesDone, ruleRecords: ruleCount, bossesBeaten, rushNeeds, rushPlayed: !!rushBest, dailyUsed, trioDone: trioN, mirrorOpen, mirrorDone, challengeDone, kupaOpen: kupa.open > 0, kupaWon, plusOpen: plusOpen(today), plusDone, last: last?.id ?? null, skip: ['daily', 'trio'] }).filter((r) => open[r.id])
  // "/" aramaya götürür, 1-9 ızgaradaki (ya da çeşit sayfasındaki) sıradaki kutucuğa atlar; yazı alanındayken ve kart açıkken dokunmaz
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || intro) return
      const el = e.target
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) return
      if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
        return
      }
      if (!/^[1-9]$/.test(e.key)) return
      // ızgarada kutucuk kimliğiyle (arama gizlese de sıra sabit), çeşit sayfasında sıradaki çeşit
      const id = tileForDigit(e.key)
      const tile = sheet || searching ? gridRef.current?.querySelectorAll<HTMLElement>('[data-tile]')[Number(e.key) - 1] : id && gridRef.current?.querySelector<HTMLElement>(`[data-tile="${id}"]`)
      if (tile) {
        e.preventDefault()
        tile.focus()
        tile.scrollIntoView({ block: 'nearest' })
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [intro, sheet, searching])
  // Çeşit sayfasında ilk açık çeşide, geri dönünce aynı kutucuğa odaklan.
  useEffect(() => {
    if (sheet) {
      const grid = gridRef.current
      const first = grid?.querySelector<HTMLElement>('[data-tile]:not([aria-disabled])')
      first?.focus({ preventScroll: true })
      first?.scrollIntoView({ block: 'nearest' })
    } else if (previousTile.current) {
      const tile = gridRef.current?.querySelector<HTMLElement>(`[data-tile="${previousTile.current}"]`)
      previousTile.current = null
      if (!searching) tile?.focus()
    }
  }, [sheet, searching])
  /** ızgarada oklarla kutucuklar arasında gez */
  const onGridKey = (e: React.KeyboardEvent) => {
    const dir = ({ ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' } as Record<string, Parameters<typeof neighbor>[2]>)[e.key]
    if (!dir) return
    const els = [...(gridRef.current?.querySelectorAll<HTMLElement>('[data-tile]') ?? [])]
    const from = els.indexOf(e.target as HTMLElement)
    if (from < 0) return
    e.preventDefault()
    const boxes = els.map((el) => {
      const r = el.getBoundingClientRect()
      return { x: r.left, y: r.top, w: r.width, h: r.height }
    })
    const to = neighbor(boxes, from, dir)
    if (to === from && dir === 'up') searchRef.current?.focus()
    else {
      els[to].focus()
      els[to].scrollIntoView({ block: 'nearest' })
    }
  }
  const off = (on: boolean) => (on ? '' : 'opacity-40')
  /** her çeşidin kutucuk bilgisi: açıklama, tek satır durum, çizim, isteğe bağlı ilerleme ve sıralama kısayolu */
  const V: Record<Exclude<ModeId, 'daily' | 'trio' | 'tournament' | 'event'>, { desc: string; status: string; art: React.ReactNode; progress?: number; rank?: () => void }> = {
    rules: {
      desc: t('Şehri ve kuralı seç, rekorunu yaz.'),
      status: !rulesOpen ? t('Bir şehri bitirince açılır') : ruleCount ? t('{n} rekor', { n: ruleCount }) : t('On kural'),
      rank: () => onBoard('modlar', '', 'tekcan'),
      art: (
        <span className={`grid grid-cols-2 gap-0.5 text-accent-2 ${off(rulesOpen)}`}>
          {(['tekcan', 'zaman', 'kanatli', 'suzulus'] as DailyRule[]).map((r) => (
            <span key={r} className="flex h-[21px] w-[21px] items-center justify-center rounded-sm bg-accent/15">
              <RuleIcon rule={r} size={15} />
            </span>
          ))}
        </span>
      ),
    },
    plus: {
      desc: t('Her gün üretilen üç yeni parkur, yanında Ayna, Boss Üçlüsü, Çeşni ve Hasat: hepsi serbest tekrar.'),
      status: !plusOpen(today) ? t('{date} Tarihinde Açılır', { date: dayLabel(DAILY_PLUS_FROM, today, lng === 'en' ? 'en' : 'tr').date }) : t('{n}/{m} bitti', { n: plusDone, m: PLUS_MODES.length }),
      progress: plusOpen(today) ? plusDone / PLUS_MODES.length : undefined,
      art: <ModeEmblem id="kural" />,
    },
    cark: {
      desc: t('Çark şehri ve kuralı seçer; bitir, parça kazan.'),
      status: !rulesOpen ? t('Bir şehri bitirince açılır') : cark.left ? `${t('{n} ödüllü çevirme', { n: cark.left })}${cark.streak ? ` · 🔥 ${cark.streak}` : ''}` : `${t('Bugün serbest')}${cark.streak ? ` · 🔥 ${cark.streak}` : ''}`,
      art: <CarkGlyph className={`h-[46px] w-[46px] ${off(rulesOpen)}`} />,
    },
    rage: {
      desc: t('Kaygan, karanlık, ters tuşlar: zorlu kurallar.'),
      status: !rulesOpen ? t('Bir şehri bitirince açılır') : t('{n}/{total} denendi', { n: rageTried, total: RAGE_RULES.length }),
      progress: rulesOpen ? rageTried / RAGE_RULES.length : undefined,
      rank: () => onBoard('modlar', '', 'cehennem'),
      art: (
        <span className={`grid grid-cols-2 gap-0.5 ${off(rulesOpen)}`}>
          {(['kaygan', 'basasagi', 'karanlik', 'cehennem'] as DailyRule[]).map((r) => (
            <span key={r} className="flex h-[21px] w-[21px] items-center justify-center rounded-sm" style={{ color: FAMILIES[RULE_ART[r].family].color, background: `${FAMILIES[RULE_ART[r].family].color}24` }}>
              <RuleIcon rule={r} size={15} />
            </span>
          ))}
        </span>
      ),
    },
    chase: {
      desc: t('Kangal izini sürer: yakalanmadan bitir.'),
      status: chaseCities ? t('{n} şehirde açık', { n: chaseCities }) : t('Bir şehri bitirince açılır'),
      rank: () => onBoard('modlar', '', 'kovala'),
      art: <DogFigure className={`h-[40px] w-[54px] ${off(chaseCities > 0)}`} />,
    },
    rageCourses: {
      desc: t('Elle çizilmiş uzun ve çok zor yollar.'),
      status: rulesOpen ? t('{n}/{m} bitti', { n: rageCoursesDone, m: RAGE_COURSES.length }) : t('Bir şehri bitirince açılır'),
      progress: rulesOpen && RAGE_COURSES.length ? rageCoursesDone / RAGE_COURSES.length : undefined,
      art: <RuleIcon rule="cehennem" size={34} className={`text-coral ${off(rulesOpen)}`} />,
    },
    powers: {
      desc: t('Hava Adımı ve Çift Dash ile dünyayı gez.'),
      status: t('{n}/{m} bitti', { n: powersDone, m: POWER_COURSES.length }),
      progress: powersDone / POWER_COURSES.length,
      art: (
        <svg viewBox="0 0 56 44" className="h-11 w-14" aria-hidden>
          <path fill="#594341" stroke="#ffce75" strokeWidth="1.7" d="M27 4 37 20 27 36 17 20Z" />
          <path fill="#ffe6a5" d="M27 10 32 21 27 29 22 21Z" />
          <path fill="#80e2d0" stroke="#254762" strokeWidth="1.3" d="M20 17 2 10Q4 22 16 23L7 22Q11 31 21 30ZM34 17 52 10Q50 22 38 23L47 22Q43 31 33 30Z" />
          <path fill="none" stroke="#ffd58b" strokeWidth="2.5" strokeLinecap="round" d="M17 39H37" />
        </svg>
      ),
    },
    challenges: {
      desc: t('Kısa parkurlarda zamana karşı yarış.'),
      status: t('{n}/{m} bitti', { n: challengeDone, m: CHALLENGES.length + MASTER_COURSES.length }),
      progress: challengeDone / (CHALLENGES.length + MASTER_COURSES.length),
      art: <PeakGlyph className="h-[40px] w-[48px]" />,
    },
    rooms: {
      desc: t('Anahtarlı, sandıklı kapalı bulmaca odaları.'),
      status: rooms.open ? t('{n}/{m} oda çıkıldı', { n: rooms.done, m: rooms.total }) : t('İstanbul bitince açılır'),
      progress: rooms.open ? rooms.done / rooms.total : undefined,
      art: (
        // iki ışınlanma kapısı ve aralarında sandık: odaların üç fikri tek çizimde
        <svg viewBox="0 0 54 40" className={`h-[40px] w-[54px] ${off(rooms.open > 0)}`} aria-hidden>
          <ellipse cx="9" cy="20" rx="6" ry="13" fill="none" stroke="#5ad6c6" strokeWidth="3" />
          <ellipse cx="45" cy="20" rx="6" ry="13" fill="none" stroke="#5ad6c6" strokeWidth="3" />
          <rect x="18" y="20" width="18" height="13" rx="2" fill="#a8652e" stroke="#5a3418" strokeWidth="1.5" />
          <path d="M18 24 Q27 13 36 24" fill="#c98a45" stroke="#5a3418" strokeWidth="1.5" />
          <rect x="25" y="23" width="4" height="5" rx="1" fill="#ffcc66" />
        </svg>
      ),
    },
    chain: {
      desc: t('Kademenin parkurları arka arkaya, beş can.'),
      status: chain.open ? (chain.best ? t('Usta rekoru {time} · ♥{lives}', { time: formatTime(chain.best.ms), lives: chain.best.lives }) : t('Usta, Efsane ve Kâbus zincirleri')) : t('{city} bitince açılır', { city: chain.city }),
      art: (
        <span className={`flex items-center ${off(chain.open)}`} aria-hidden>
          {(['var(--color-gold)', 'var(--color-coral)', 'var(--color-nightmare)'] as const).map((c, i) => (
            <span key={c} className="flex items-center">
              {i > 0 && <span className="h-[3px] w-[5px] rounded-full bg-cream/40" />}
              <span className="flex h-[12px] w-[12px] rotate-45 items-center justify-center rounded-[3px] shadow-[0_0_0_2px_#0e0d22]" style={{ background: c }} />
            </span>
          ))}
        </span>
      ),
    },
    kumsaati: {
      desc: t('Her kesit kum saatine süre ekler.'),
      status: challengeDone < KUM_UNLOCK ? t('{k}/{n} mücadele bitir, açılsın', { n: KUM_UNLOCK, k: challengeDone }) : kum?.week === kumWeek(today) ? t('Bu hafta {n} kesit', { n: kum.n }) : t('Bu haftanın kesitleri hazır'),
      rank: () => onBoard('modlar', 'kumsaati'),
      art: <HourglassGlyph fill={0.65} className={`h-[42px] w-[31px] ${off(challengeDone >= KUM_UNLOCK)}`} />,
    },
    rush: {
      desc: t('Yendiğin boss’larla arka arkaya dövüş.'),
      status: rushOpen ? (rushBest ? t('Rekor {time}', { time: formatTime(rushBest.timeMs) }) : t('{n} boss hazır', { n: bossesBeaten })) : t('{k}/{n} boss yen, açılsın', { n: rushNeeds, k: bossesBeaten }),
      rank: () => onBoard('modlar', 'rush'),
      art: <BossFigure city="istanbul" className={`h-[42px] w-[52px] ${off(rushOpen)}`} />,
    },
    rushKabus: {
      desc: t('Her boss en yüksek kademede ve %30 hızlı.'),
      status: rushOpen ? (rushPlus.kabus ? t('Rekor {time}', { time: formatTime(rushPlus.kabus.timeMs) }) : t('{n} boss hazır', { n: bossesBeaten })) : t('{k}/{n} boss yen, açılsın', { n: rushNeeds, k: bossesBeaten }),
      rank: () => onBoard('modlar', 'rush'),
      art: <BossFigure city="erzurum" className={`h-[42px] w-[52px] ${off(rushOpen)}`} />,
    },
    rushCifte: {
      desc: t('Her arenada iki boss birden.'),
      status: rushOpen ? (rushPlus.cifte ? t('Rekor {time}', { time: formatTime(rushPlus.cifte.timeMs) }) : t('{n} boss hazır', { n: bossesBeaten })) : t('{k}/{n} boss yen, açılsın', { n: rushNeeds, k: bossesBeaten }),
      rank: () => onBoard('modlar', 'rush'),
      art: (
        <span className={`flex items-end ${off(rushOpen)}`}>
          <BossFigure city="kocaeli" className="h-[30px] w-[30px]" />
          <BossFigure city="edirne" className="-ml-1.5 h-[34px] w-[30px]" />
        </span>
      ),
    },
    tower: {
      desc: t('Kat kat tırman, her kat daha hızlı.'),
      status: rushOpen ? (towerBest ? t('Rekor {n}. kat', { n: towerBest.floors }) : t('Bu haftanın kulesi hazır')) : t('{k}/{n} boss yen, açılsın', { n: rushNeeds, k: bossesBeaten }),
      art: <BossFigure city="ankara" className={`h-[42px] w-[52px] ${off(rushOpen)}`} />,
    },
    kupa: {
      desc: t('Bir bölgenin şehirleri arka arkaya.'),
      status: !kupa.open ? t('Bir bölgede iki şehir bitir, açılsın') : kupaWon ? t('{n}/7 bölgede kupa', { n: kupaWon }) : t('{n} bölge hazır', { n: kupa.open }),
      progress: kupa.open ? kupaWon / 7 : undefined,
      art: <KupaGlyph color={kupa.tally.gold ? '#ffcc66' : kupa.tally.silver ? '#d5dcef' : kupa.tally.bronze ? '#d79a62' : '#ffcc66'} className={`h-[46px] w-[46px] ${off(kupa.open > 0)}`} />,
    },
    tour: {
      desc: t('Otuz şehri arka arkaya, tek sürede bitir.'),
      status: mirrorOpen ? (tourBest ? t('Tam Tur {time}', { time: formatTime(tourBest.timeMs) }) : t('Rekorunu yaz')) : t('Otuz şehri bitirince açılır'),
      rank: () => onBoard('speedrun'),
      art: <RuleIcon rule="zaman" size={32} className={`text-gold ${off(mirrorOpen)}`} />,
    },
    aynaTour: {
      desc: t('Otuz şehir aynalı, arka arkaya ve tek sürede.'),
      status: mirrorOpen ? (aynaTourBest ? t('Rekor {time}', { time: formatTime(aynaTourBest.timeMs) }) : t('Rekorunu yaz')) : t('Otuz şehri bitirince açılır'),
      rank: () => onBoard('speedrun'),
      art: <RuleIcon rule="zaman" size={32} className={`-scale-x-100 text-accent-2 ${off(mirrorOpen)}`} />,
    },
    mirror: {
      desc: t('Otuz şehir sağdan sola, aynalı.'),
      status: mirrorOpen ? (mirrorDone ? t('{n} ayna rekoru', { n: mirrorDone }) : t('Kapı açık')) : t('Otuz şehri bitirince açılır'),
      art: (
        <span className={`flex items-end ${off(mirrorOpen)}`}>
          <Portrait id="uktun" className="w-[30px]" />
          <Portrait id="uktun" className="w-[30px] -scale-x-100 opacity-55" />
        </span>
      ),
    },
    duel: {
      desc: t('İki yolcu aynı yolda yarışır.'),
      status: t('1, 3 ya da 5 tur'),
      art: (
        <span className="relative flex items-end">
          <Portrait id="uktun" className="w-[32px] rotate-[-6deg]" />
          <span className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 font-display text-[12px] text-accent-2 [text-shadow:0_2px_0_#0e0d22]">vs</span>
          <Portrait id="memo" className="-ml-1 w-[32px] rotate-[6deg]" />
        </span>
      ),
    },
    coop: {
      desc: t('İki yolcu tek klavyede birlikte ilerler.'),
      status: touch ? t('Klavye ya da iki oyun kolu ister') : t('Şehir, boss ya da parkur'),
      art: (
        <span className="flex items-end">
          <Portrait id="uktun" className="w-[32px] rotate-[-5deg]" />
          <Portrait id="memo" className="-ml-2 w-[32px] rotate-[5deg]" />
        </span>
      ),
    },
    story: {
      desc: t('Şehir insanlarıyla konuş, cevap ver, tanış.'),
      status: storyMet > 0 ? t('{n} kişiyle tanıştın', { n: storyMet }) : t('Süre yok, tanış'),
      art: <DiscoveryArt kind="story" />,
    },
    calm: {
      desc: t('Süresiz, düşüşsüz gez; fotoğraf çek.'),
      status: t('Skor yok, acele yok'),
      art: <DiscoveryArt kind="calm" />,
    },
    gezgin: {
      desc: t('Tohumdan çıkan kesitleri koş, toplamını yaz.'),
      status: t('Tohum paylaş'),
      art: <DiscoveryArt kind="gezgin" />,
    },
    quiz: {
      desc: t('Gezdiğin şehirlerden on soru.'),
      status: !quiz.open ? t('{k}/{n} şehir bitir, açılsın', { k: quiz.cities, n: quiz.need }) : quiz.best !== null ? t('En iyi {n} puan', { n: quiz.best }) : t('On soru, dört şık'),
      art: <QuizGlyph className={`h-[40px] w-[48px] ${off(quiz.open)}`} />,
    },
    editor: {
      desc: t('Kendi bölümünü ve boss’unu çiz, paylaş.'),
      status: t('Paylaş ya da yayınla'),
      art: <AtelierGlyph className="h-[40px] w-[42px]" />,
    },
    community: {
      desc: t('Başka yolcuların yollarını oyna, beğen.'),
      status: t('Oyna ve beğen'),
      art: <DiscoveryArt kind="community" />,
    },
  }
  type VId = keyof typeof V
  /** kutucuğun kendi açıklaması ve çizimi (çok çeşitli kutucuklar); tek çeşitlide çeşidinki */
  const TILE_DESC: Partial<Record<TileId, string>> = {
    kural: t('Bitmiş şehri bir kuralla yeniden koş.'),
    sinir: t('Dünyayı bozan kurallar ve kovalamaca.'),
    mucadele: t('Kısa ve sert parkurlar, kaçış odaları.'),
    speedrun: t('Otuz şehir tek sürede, düz ya da aynalı.'),
    boss: t('Boss’larla arka arkaya, kat kat.'),
    kesif: t('Tanış, sakin gez, tur at, bilmece çöz.'),
    atolye: t('Bölüm çiz, topluluğun yollarını oyna.'),
  }
  const modeName = (id: ModeId) => t(NAME[id])
  const heatWord = (id: ModeId) => t((['Kolay', 'Orta', 'Zor'] as const)[MODES[id].heat - 1])
  // aramada çeşidin rozeti de sayılır: "zor", "kolay", "yeni", "2 kişi" yazan da bulur
  const variantTexts = (id: ModeId) => [modeName(id), id in V ? V[id as VId].desc : '', heatWord(id), t('{n} Kişi', { n: MODES[id].players }), MODES[id].isNew ? t('Yeni') : '']
  // Arama sonucu doğrudan çeşidi açar. Kilit ve ilk giriş kartı normal açılışla aynıdır.
  const results = searching ? TILES.flatMap((tile) =>
    tileMatches(tile, query, variantTexts, [t(tile.name), TILE_DESC[tile.id] ?? '']).map((id) => ({ tile, id })),
  ) : []
  const todayTexts: Record<'daily' | 'trio' | 'tournament' | 'event', string[]> = {
    daily: [t('Günlük Meydan Okuma'), lv.name, t(rule.name), t(ruleText(daily.rule, true)), MODES.daily.tags],
    trio: [t('Günün Üçlüsü'), t('Günün Mücadelesi'), t('Günün Boss’u'), t(miniC.name), bossDef.name, bossDef.nameEn, MODES.trio.tags],
    tournament: [t('Haftalık Turnuva'), MODES.tournament.tags],
    event: [t('Haftanın Etkinliği'), t(DAILY_RULES[ev.rule].name), MODES.event.tags],
  }
  const todayShown = (id: keyof typeof todayTexts) => matchesQuery(query, todayTexts[id])
  const stripShown = !sheet && (['daily', 'trio', 'tournament', 'event'] as const).some(todayShown)
  const dailyLine = dailyUsed && !playedToday ? t('Bugünkü koşunu yarıda bıraktın.') : playedToday ? `${t('Bugünkü Skorun')} ${formatTime(mark!.bestMs)}` : t('Günde tek hak')
  const ruleFull = `${t(rule.name)}: ${t(ruleText(daily.rule, true))}${extraMissing(daily.rule, daily.day) > 0 ? ` ${t('Eksik her hatıra +{s} sn.', { s: extraMissing(daily.rule, daily.day) })}` : dailyNet(daily.day) ? ` ${t('Her hatıra −{h} sn, pul ve nazar −{p} sn.', { h: PICKUP_SECONDS.item, p: PICKUP_SECONDS.stamp })}` : ''}`
  const sheetTile = sheet ? tileById(sheet) : null
  const familyOf = (tile: Tile) => FAMILY[tile.family]
  const variant = (tile: Tile, id: ModeId) => {
    const v = V[id as VId]
    return <ModeTile key={id} id={id} tone={familyOf(tile).tone} title={modeName(id)} desc={v.desc} status={v.status} art={v.art} locked={!open[id]} progress={open[id] ? v.progress : undefined} onClick={() => activate(id)} extra={v.rank ? <RankChip onClick={v.rank} /> : undefined} />
  }
  /** bir kutucuğun ızgaradaki görünüşü */
  const hubTile = (tile: Tile) => {
    const lead = tile.variants[0] as VId
    const anyOpen = tile.variants.some((id) => open[id])
    const others = tile.variants.filter((id) => NAME[id] !== tile.name).slice(0, 2).map(modeName)
    return (
      <HubTile
        key={tile.id}
        tile={tile}
        tone={familyOf(tile).tone}
        title={t(tile.name)}
        desc={TILE_DESC[tile.id] ?? V[lead].desc}
        status={V[lead].status}
        more={others.length ? others.join(' · ') : null}
        art={<ModeEmblem id={tile.id} />}
        locked={!anyOpen}
        progress={open[lead] ? V[lead].progress : undefined}
        heat={MODES[tile.variants[0]].heat}
        players={MODES[tile.variants[0]].players}
        isNew={tile.variants.some((id) => MODES[id].isNew)}
        count={tile.variants.length}
        onClick={() => (anyOpen ? openTile(tile) : undefined)}
        rank={tile.variants.length === 1 ? V[lead].rank : undefined}
      />
    )
  }
  const group = (f: Family, ids: TileId[], cls: string, inner: string) => {
    const tiles = ids.map(tileById)
    const F = FAMILY[f]
    return (
      <TileGroup key={f} label={t(F.name)} glyph={F.glyph} tone={F.tone} className={cls} cols={inner}>
        {tiles.map((tile) => hubTile(tile))}
      </TileGroup>
    )
  }
  return (
    <Overlay>
      <div className={`${styles.hub} rise pixel-panel modes-panel flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col p-4 sm:p-5 short:py-3 wide:max-w-[min(1240px,100%)]`} inert={!!intro} data-single={searching && !stripShown && results.length <= 1 || undefined}>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="min-w-0">
            <h2 className="font-display text-3xl leading-none text-cream short:text-2xl" title={t('Mod skorları şehir rekorlarından ayrı tutulur.')}>{t('Modlar')}</h2>
          </div>
          <label className="mode-search order-last flex min-w-0 basis-full items-center gap-2 px-2.5 py-1.5 sm:order-none sm:basis-auto sm:flex-1 sm:max-w-sm short:order-none short:basis-auto">
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden>
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => (setQuery(e.target.value), setSheet(null))}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault()
                  if (query) setQuery('')
                  else e.currentTarget.blur()
                } else if (e.key === 'ArrowDown' || e.key === 'Enter') {
                  const first = gridRef.current?.querySelector<HTMLElement>('[data-tile]:not([aria-disabled])') ?? gridRef.current?.querySelector<HTMLElement>('[data-tile]')
                  if (first) {
                    e.preventDefault()
                    if (e.key === 'Enter' && results.length === 1 && !first.hasAttribute('aria-disabled')) first.click()
                    else first.focus()
                  }
                }
              }}
              placeholder={t('Mod ara…')}
              aria-label={t('Mod Ara')}
              className="min-w-0 flex-1 bg-transparent text-[14px] text-cream outline-none placeholder:text-muted"
              autoComplete="off"
              spellCheck={false}
            />
            {query ? (
              <button type="button" className="shrink-0 px-1 text-[14px] text-muted hover:text-cream" onClick={() => (setQuery(''), searchRef.current?.focus())} aria-label={t('Aramayı Temizle')}>
                ✕
              </button>
            ) : (
              <kbd className="mode-kbd shrink-0 max-sm:hidden short:hidden">/</kbd>
            )}
          </label>
          <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={sheet ? () => setSheet(null) : onBack}>
            {ic(sheet ? t('← Modlar') : t('← Geri'))}
          </button>
        </div>
        {/* Dikeyde günün kartları tek şeritte, yatay telefonda ana modlar takvimin yanında. */}
        <div className={`${styles.layout} overlay-scroll -mx-1 mt-3 flex min-h-0 flex-1 flex-col overflow-y-auto px-1 short:mt-2 wide:overflow-hidden`} data-home={stripShown && !searching && todayOpen || undefined}>
          {stripShown && (
            <section className="shrink-0" aria-label={t('Bugün')}>
              {/* başlık satırı: Bugün, Devam Et + Sana Önerilen şeridi, Görevler */}
              <h3 className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-gold">
                {searching ? (
                  <span className="font-display text-[15px] text-cream">{t('Bugün')}</span>
                ) : (
                  <button className={styles.todayToggle} aria-expanded={todayOpen} aria-controls="mode-calendar" onClick={() => setTodayOpen(!todayOpen)}>
                    {t('Bugün')}
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m3 5 4 4 4-4" />
                    </svg>
                  </button>
                )}
                <span aria-hidden className="h-px min-w-6 flex-1 bg-gradient-to-r from-gold to-transparent opacity-45" />
                {!searching && (cont || recs.length > 0) && (
                  <span className="mode-strip flex min-w-0 max-w-full items-center gap-1 px-1 max-sm:order-last max-sm:basis-full">
                    {cont && (
                      <button className="mode-strip-btn flex min-w-0 items-center gap-1.5 px-2.5 text-[13px] font-bold text-cream" onClick={cont.fn}>
                        <span aria-hidden className="text-accent-2">
                          <svg aria-hidden viewBox="0 0 20 20" width="18" height="18" fill="currentColor"><path d="M5 4a1.3 1.3 0 0 1 2-1l10 6a1.2 1.2 0 0 1 0 2L7 17a1.3 1.3 0 0 1-2-1z" /></svg>
                        </span>
                        <span className="truncate">
                          {t('Devam Et')}: {cont.name}
                        </span>
                      </button>
                    )}
                    {cont && recs.length > 0 && <span aria-hidden className="h-4 w-px shrink-0 bg-line" />}
                    {recs.length > 0 && <span className="shrink-0 pl-1.5 text-[12px] font-bold text-gold max-sm:hidden">{t('Sana Önerilen')}</span>}
                    {recs.map((r) => (
                      <button key={r.id} className="mode-strip-btn flex min-w-0 items-center gap-1 px-2 text-[13px] font-semibold text-cream/90" onClick={() => activate(r.id)} title={`${t('Sana Önerilen')}: ${modeName(r.id)} · ${t(r.why, { n: trioN })}`}>
                        <span aria-hidden className="text-[11px] text-gold">
                          ★
                        </span>
                        <span className="truncate">{modeName(r.id)}</span>
                      </button>
                    ))}
                  </span>
                )}
                <button className="mode-strip-btn hit shrink-0 whitespace-nowrap text-[13px] font-semibold text-gold" onClick={onTasks} title={t('Günlük ve haftalık görevler, Haftalık Sandık ve Sezon Yolu')}>
                  ◎ {t('Görevler {n}/3', { n: tasks.daily })}<span className={styles.tier}> · {t('Basamak {k}', { k: tasks.tier })}</span> ›
                </button>
              </h3>
              {/* öne çıkan kart (Günlük Meydan Okuma) + üç yan kart */}
              <div id="mode-calendar" className={`${styles.calendar} ${todayOpen || searching ? 'grid' : 'hidden'} stagger gap-2 sm:grid-cols-3 lg:grid-cols-[1.55fr_1fr_1fr_1fr]`}>
                {todayShown('daily') && (
                  <div className={`${styles.daily} mode-card today-hero flex min-w-0 flex-col gap-2 p-3 sm:col-span-3 lg:col-span-1 short:p-2.5 [--tone:var(--color-gold)]`}>
                    <span aria-hidden className={styles.sky} style={{ backgroundImage: `url(${cityThumb(lv.id)})` }} />
                    <div className="relative flex min-w-0 items-center gap-3">
                      <span className="today-medal flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full short:h-11 short:w-11">
                        <ItemIcon city={lv.city} taken size={32} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center justify-between gap-2 text-[12px] font-bold text-gold">
                          <span className="truncate">{t('Günlük Meydan Okuma')}</span>
                          {streak > 0 && <span className="shrink-0 tabular-nums text-cream/85">🔥 {streak}</span>}
                        </p>
                        <p className="font-display text-[24px] leading-tight text-cream short:text-lg">{lv.name}</p>
                        <p className="flex min-w-0 items-center gap-1.5 text-[13px] leading-snug text-cream/85" title={ruleFull}>
                          <span className="shrink-0 text-accent-2">
                            <RuleIcon rule={daily.rule} size={15} />
                          </span>
                          <span>
                            <strong className="text-accent-2">{t(rule.name)}</strong>
                            <span className="text-muted"> · {dailyLine}</span>
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="relative mt-auto flex items-center gap-1.5">
                      <button className={`pixel-btn primary hit flex-1 justify-center px-4 ${dailyUsed ? '' : 'cta'}`} onClick={onDaily} disabled={dailyUsed} autoFocus={!dailyUsed} title={dailyUsed ? undefined : ruleFull}>
                        {dailyUsed ? t('Yarın Yeni Şehir') : ic(t('▶ Oyna'))}
                      </button>
                      <button className="pixel-btn hit hit-sq justify-center text-[14px]" onClick={onDailyBoard} aria-label={`${t('Günlük Meydan Okuma')}: ${t('Sıralama')}`} title={t('Sıralama')}>
                        <KupaGlyph className="h-6 w-6" />
                      </button>
                    </div>
                  </div>
                )}
                {/* Günün Üçlüsü: meydan okuma, günün mücadelesi ve günün boss'u; üçü de bitince gün sayılır */}
                {todayShown('trio') && (
                  <div className="mode-card flex min-w-0 flex-col gap-1.5 p-3 short:p-2.5 [--tone:var(--color-teal)]">
                    <p className="flex items-center justify-between gap-2 text-[12px] font-bold text-gold">
                      <span className="truncate">
                        {t('Günün Üçlüsü')}
                        {trio && trio.days > 0 ? <span className="font-semibold text-muted"> · {t('{n} Üçlü', { n: trio.days })}</span> : null}
                      </span>
                      <span className="flex shrink-0 items-center gap-1 text-cream/80" role="img" aria-label={t('{n}/3 bitti', { n: trioN })} title={trioN === 3 ? t('Üçlü tamam! Yarın yenisi gelir.') : t('Üçünü de bitir: gün sayılır, başarım açılır.')}>
                        {[parts.meydan, parts.mini, parts.boss].map((done, k) => (
                          <span key={k} aria-hidden className={`h-2 w-2 rounded-full ${done ? 'bg-gold' : 'bg-white/15'}`} />
                        ))}
                        <span className="ml-0.5 tabular-nums">{trioN}/3</span>
                      </span>
                    </p>
                    {(
                      [
                        { id: 'daily-mini' as const, name: t(miniC.name), sub: miniLv.name, best: miniBest, play: onMini, board: () => onBoard('gunluk', 'm'), label: t('Mücadele'), full: t('Günün Mücadelesi') },
                        { id: 'daily-boss' as const, name: lng === 'en' ? bossDef.nameEn : bossDef.name, sub: bossLv.name, best: bossBest, play: onBoss, board: () => onBoard('gunluk', 'b'), label: t('Boss'), full: t('Günün Boss’u') },
                      ] as const
                    ).map((c) => (
                      <div key={c.id} className="flex min-w-0 items-center gap-1.5">
                        <span className="min-w-0 flex-1 text-[14px] leading-tight" title={`${c.full} · ${c.sub} · ${t('Serbest tekrar')}`}>
                          <span className={`text-[12px] font-bold ${c.best !== undefined ? 'text-gold' : 'text-muted'}`}>
                            {c.best !== undefined ? '✓ ' : ''}
                            {c.label}
                          </span>
                          <span className="block font-semibold text-cream">{c.name}</span>
                        </span>
                        <button className={`pixel-btn hit hit-sq justify-center ${styles.play}`} onClick={go(c.id, c.play)} aria-label={`${c.full}: ${t('Oyna')}`} title={c.best !== undefined ? formatTime(c.best) : t('Oyna')}>
                          <svg aria-hidden viewBox="0 0 20 20" width="18" height="18" fill="currentColor"><path d="M5 4a1.3 1.3 0 0 1 2-1l10 6a1.2 1.2 0 0 1 0 2L7 17a1.3 1.3 0 0 1-2-1z" /></svg>
                        </button>
                        <button className="pixel-btn hit hit-sq justify-center text-[14px]" onClick={c.board} aria-label={`${c.full}: ${t('Sıralama')}`} title={t('Sıralama')}>
                          <KupaGlyph className="h-6 w-6" />
                        </button>
                      </div>
                    ))}
                    {/* Günün Çeşitleri: üç günlük parkur, Ayna, Boss Üçlüsü, Çeşni, Hasat; tek düğme çeşit ekranını açar */}
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="min-w-0 flex-1 text-[14px] leading-tight" title={t('Her gün üretilen üç yeni parkur, yanında Ayna, Boss Üçlüsü, Çeşni ve Hasat: hepsi serbest tekrar.')}>
                        <span className={`text-[12px] font-bold ${plusDone > 0 ? 'text-gold' : 'text-muted'}`}>{plusOpen(today) ? t('Çeşitler') : t('Çeşitler · {date}', { date: dayLabel(DAILY_PLUS_FROM, today, lng === 'en' ? 'en' : 'tr').date })}</span>
                        <span className="block font-semibold text-cream">{t('Günün Çeşitleri')}</span>
                      </span>
                      <span className="shrink-0 text-[12px] tabular-nums text-cream/80">{plusOpen(today) ? `${plusDone}/${PLUS_MODES.length}` : ''}</span>
                      <button className={`pixel-btn hit hit-sq justify-center ${styles.play}`} onClick={() => activate('plus')} aria-label={t('Günün Çeşitleri')} title={t('Günün Çeşitleri')}>
                        <svg aria-hidden viewBox="0 0 20 20" width="18" height="18" fill="currentColor"><path d="M5 4a1.3 1.3 0 0 1 2-1l10 6a1.2 1.2 0 0 1 0 2L7 17a1.3 1.3 0 0 1-2-1z" /></svg>
                      </button>
                    </div>
                  </div>
                )}
                {/* Haftalık Turnuva: üç parkur alt alta (biten ✓), kartın tamamı turnuvayı açar */}
                {todayShown('tournament') && (
                  <button className="mode-card flex min-w-0 flex-col gap-1.5 p-3 text-left short:p-2.5 [--tone:var(--color-gold)]" onClick={go('tournament', onTournament)} title={winner ? t('Geçen hafta: {name}', { name: winner.name }) : tV2 ? t('Üç tam şehir, toplam net süre sıralanır.') : t('Aynı üç parkur, toplam süre sıralanır.')}>
                    <span className="flex items-center justify-between gap-2 text-[12px] font-bold">
                      <span className="text-gold">{t('Haftalık Turnuva')}</span>
                      <span className="tabular-nums text-cream/80">{tTotal ? formatTime(tTotal) : t('{n}/3 bitti', { n: tDone })}</span>
                    </span>
                    <span className={styles.stops}>
                      {tIds.map((id) => {
                        const done = tournament?.week === week && tournament.best[id] !== undefined
                        // Turnuva 2.0: üç tam şehir (zorluk artan); eski haftalarda mücadele kesitleri
                        const city = tV2 ? ALL_LEVELS.find((l) => l.id === id) : undefined
                        if (city)
                          return (
                            <span key={id} data-complete={done}>
                              <span aria-hidden>{done ? '✓' : <ItemIcon city={city.city} taken size={14} />}</span>
                              {localize(city, lng).name}
                            </span>
                          )
                        const c = CHALLENGES.find((x) => x.id === id)
                        return c ? (
                          <span key={id} data-complete={done}>
                            <span aria-hidden>{done ? '✓' : <ItemIcon city={ALL_LEVELS.find((l) => l.id === c.level)!.city} taken size={14} />}</span>
                            {t(c.name)}
                          </span>
                        ) : null
                      })}
                    </span>
                    <span className={styles.weekLink}>{t('Turnuvaya Gir')} ›</span>
                  </button>
                )}
                {/* Haftanın Etkinliği: haftanın Sinir Bozucu kuralı ve üç şehri; kartın tamamı açar */}
                {todayShown('event') && (
                  <button className="mode-card flex min-w-0 flex-col gap-1.5 p-3 text-left short:p-2.5 [--tone:var(--color-coral)]" onClick={() => activate('event')} title={t('Her hafta bir Sinir Bozucu kuralıyla üç şehir; toplam skor sıralanır.')}>
                    <span className="flex items-center justify-between gap-2 text-[12px] font-bold">
                      <span className="text-gold">{t('Haftanın Etkinliği')}</span>
                      <span className="tabular-nums text-cream/80">{t('{n}/3 bitti', { n: eventDone })}</span>
                    </span>
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-coral/15 text-coral">
                        <RuleIcon rule={ev.rule} size={24} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-display text-[18px] leading-tight text-cream">{t(DAILY_RULES[ev.rule].name)}</span>
                        <span className="block truncate text-[12px] text-muted">{t('Üç şehir, toplam skor')}</span>
                      </span>
                    </span>
                    <span className={styles.weekLink}>{t('Etkinliğe Gir')} ›</span>
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Mod ızgarası ya da açık kutucuğun çeşit sayfası; kendi alanında kayar */}
          <div ref={gridRef} onKeyDown={onGridKey} className="overlay-scroll mode-grid mt-3 shrink-0 pb-1 wide:mt-2.5 wide:min-h-0 wide:shrink wide:flex-1 wide:overflow-y-auto short:mt-2">
            {sheetTile ? (
              <section key={sheetTile.id} className="sheet-in" style={{ ['--tone' as string]: familyOf(sheetTile).tone }} aria-label={t(sheetTile.name)}>
                <div className="mb-2.5 flex min-w-0 items-center gap-3">
                  <span className="mode-art big flex h-[60px] w-[60px] shrink-0 items-center justify-center short:hidden"><ModeEmblem id={sheetTile.id} /></span>
                  <div className="min-w-0">
                    <p className="text-[12px] font-bold text-[var(--tone)]">
                      <span aria-hidden>{familyOf(sheetTile).glyph}</span> {t(familyOf(sheetTile).name)} · {t('{n} Çeşit', { n: sheetTile.variants.length })}
                    </p>
                    <h3 className="font-display text-[24px] leading-tight text-cream short:text-[20px]">{t(sheetTile.name)}</h3>
                    <p className="line-clamp-2 text-[13px] leading-snug text-cream/80 short:hidden">{TILE_DESC[sheetTile.id]}</p>
                  </div>
                </div>
                <div className="stagger grid gap-2 sm:grid-cols-2">
                  {sheetTile.variants.map((id) => variant(sheetTile, id))}
                </div>
              </section>
            ) : searching ? (
              <div className="grid content-start gap-2 sm:grid-cols-2">
                {results.map(({ tile, id }) => variant(tile, id))}
                {!stripShown && !results.length && (
                  <div className="border-2 border-dashed border-line px-4 py-6 text-center sm:col-span-2" role="status">
                    <p className="font-display text-xl text-cream">{t('Eşleşen Mod Yok')}</p>
                    <p className="mt-1 text-[14px] text-muted">{t('Başka bir söz dene.')}</p>
                    <button className="pixel-btn mt-3 justify-center px-4" onClick={() => setQuery('')}>
                      {t('Aramayı Temizle')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid content-start gap-x-3 gap-y-3 xl:grid-cols-2">
                {group('yol', ['mucadele', 'kural', 'sinir', 'speedrun'], 'xl:col-span-2', 'sm:grid-cols-2 xl:grid-cols-4')}
                {group('meydan', ['kupa', 'boss'], '', 'sm:grid-cols-2')}
                {group('birlikte', ['duel', 'coop'], '', 'sm:grid-cols-2')}
                {group('kesif', ['kesif', 'atolye'], 'xl:col-span-2', 'sm:grid-cols-2')}
              </div>
            )}
          </div>
        </div>
      </div>
      {intro && (
        <HowToCard
          id={intro}
          name={modeName(intro)}
          art={intro in V ? V[intro as VId].art : <RuleIcon rule={ev.rule} size={34} />}
          onBack={() => setIntro(null)}
          onStart={() => {
            markIntroSeen(intro)
            setSeen((v) => [...v, intro])
            setIntro(null)
            actions[intro]()
          }}
        />
      )}
    </Overlay>
  )
}

/** Ailenin başlığı: renkli şekil, ad ve ince çizgi; altında kutucuklar. Başlık aileyi renge ek olarak şekil ve yazıyla da söyler. */
function TileGroup({ label, glyph, tone, className = '', cols, children }: { label: string; glyph: string; tone: string; className?: string; cols: string; children: React.ReactNode }) {
  return (
    <section className={`min-w-0 ${className}`} style={{ ['--tone' as string]: tone }} aria-label={label}>
      <h3 className="mb-1.5 flex items-center gap-2 text-[13px] font-bold leading-none text-[var(--tone)]">
        <span aria-hidden className="text-[11px]">
          {glyph}
        </span>
        <span className="font-display text-[15px] tracking-wide text-cream">{label}</span>
        <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-[var(--tone)] to-transparent opacity-45" />
      </h3>
      <div className={`stagger grid gap-2 ${cols}`}>{children}</div>
    </section>
  )
}

function ModeStatus({ locked, status }: { locked: boolean; status: string }) {
  return (
    <span className={`min-w-0 text-[12px] font-semibold leading-tight ${locked ? 'text-muted' : 'text-cream/85'}`}>
      {locked && <svg aria-hidden width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="mr-1 inline align-text-bottom"><rect x="3.5" y="8" width="13" height="10" rx="2" /><path d="M6 8V6a4 4 0 0 1 8 0v2M10 12v2" /></svg>}
      {status}
    </span>
  )
}

/**
 * Izgaranın kutucuğu: aile renginde madalyonlu büyük çizim, ad (sağda çeşit sayısı ya da 🏆), kısa açıklama (kırpılmaz), öbür çeşitlerin
 * adları ve tek durum satırı (tek rozet: iki kişilik modda "2 Kişi", öbürlerinde zorluk). Kutucuğun tamamı açar; kilitliyse kesik çizgili.
 */
function HubTile({ tile, tone, title, desc, status, more, art, locked, progress, heat, players, isNew, count, onClick, rank }: { tile: Tile; tone: string; title: string; desc: string; status: string; more: string | null; art: React.ReactNode; locked: boolean; progress?: number; heat: 1 | 2 | 3; players: 1 | 2; isNew: boolean; count: number; onClick: () => void; rank?: () => void }) {
  const t = useT()
  const num = TILE_ORDER.indexOf(tile.id) + 1
  return (
    <div className={`mode-tile hub-tile relative flex min-w-0 items-stretch gap-3 p-3 short:p-2.5 ${locked ? 'locked' : ''}`} style={{ ['--tone' as string]: tone }}>
      <button data-tile={tile.id} className="absolute inset-0 z-0" onClick={onClick} aria-disabled={locked || undefined} aria-label={`${title}: ${desc} ${status}`} aria-keyshortcuts={num <= 9 ? String(num) : undefined} />
      <span className="mode-art big pointer-events-none relative flex h-[60px] w-[60px] shrink-0 items-center justify-center self-center short:h-[50px] short:w-[50px]">
        {art}
        {progress !== undefined && <ProgressDial progress={progress} />}
        {num <= 9 && <kbd className="mode-kbd absolute -left-1.5 -top-1.5">{num}</kbd>}
        {isNew && (
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2">
            <NewBadge />
          </span>
        )}
      </span>
      <span className="pointer-events-none flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-1.5">
          <span className="min-w-0 font-display text-[18px] leading-tight text-cream">{title}</span>
          {rank ? (
            <span className="pointer-events-auto relative z-10 ml-auto shrink-0">
              <RankChip onClick={rank} />
            </span>
          ) : count > 1 ? (
            <span className="ml-auto shrink-0 text-[12px] font-semibold text-muted" aria-hidden>
              {t('{n} Çeşit', { n: count })} ›
            </span>
          ) : null}
        </span>
        <span className={`${styles.tileHint} mt-0.5 text-[13px] leading-snug text-muted`}>{more ?? desc}</span>
        {/* başlık üstte, durum satırı dipte: aynı sıradaki kartlar yazı uzunluğundan bağımsız hizalı */}
        <span className="mt-auto flex min-w-0 items-center gap-2 pt-1.5">
          {players === 2 ? (
            <span className="mode-badge shrink-0">{t('{n} Kişi', { n: players })}</span>
          ) : (
            <span className="mode-badge shrink-0" data-heat={heat}>
              {t((['Kolay', 'Orta', 'Zor'] as const)[heat - 1])}
            </span>
          )}
          <ModeStatus locked={locked} status={status} />
        </span>
      </span>
    </div>
  )
}

/**
 * Çeşit sayfasının kutucuğu: soldaki çizim (aile renginde madalyon), ad, ne yapıldığını söyleyen cümle ve tek satır durum.
 * Tek rozet: iki kişilik modda "2 Kişi", öbürlerinde zorluk; "Yeni" çizimin altında küçük etiket. `extra` (🏆 sıralama) başlık satırının sağında.
 * Kilitli kutucuk da odaklanır (nasıl açılacağı okunur) ama açılmaz.
 */
function ModeTile({ id, tone, title, desc, status, art, onClick, locked = false, progress, extra }: { id: ModeId; tone: string; title: string; desc: string; status: string; art: React.ReactNode; onClick?: () => void; locked?: boolean; progress?: number; /** başlık satırının sağında: sıralama kısayolu */ extra?: React.ReactNode }) {
  const t = useT()
  const m = MODES[id]
  const heat = (['Kolay', 'Orta', 'Zor'] as const)[m.heat - 1]
  return (
    <div className={`mode-tile relative flex min-w-0 items-center gap-3 p-3 short:p-2.5 ${locked ? 'locked' : ''}`} style={{ ['--tone' as string]: tone }}>
      {/* bütün kutucuğu kaplayan asıl düğme; ek düğmeler onun üstünde */}
      <button data-tile={id} className="absolute inset-0 z-0" onClick={onClick} aria-disabled={locked || undefined} aria-label={`${title}: ${desc} ${status}`} />
      <span className="mode-art pointer-events-none relative flex h-[56px] w-[56px] shrink-0 items-center justify-center">
        {art}
        {progress !== undefined && <ProgressDial progress={progress} />}
        {m.isNew && (
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2">
            <NewBadge />
          </span>
        )}
      </span>
      <span className="pointer-events-none flex min-w-0 flex-1 flex-col">
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <span className="min-w-0 font-display text-[17px] leading-tight text-cream">{title}</span>
          {extra && <span className="pointer-events-auto relative z-10 ml-auto flex shrink-0 gap-1">{extra}</span>}
        </span>
        <span className="mt-0.5 block text-[13px] leading-snug text-cream/80">{desc}</span>
        <span className="mt-1.5 flex min-w-0 items-center gap-2">
          {m.players === 2 ? (
            <span className="mode-badge shrink-0">{t('{n} Kişi', { n: m.players })}</span>
          ) : (
            <span className="mode-badge shrink-0" data-heat={m.heat}>
              {t(heat)}
            </span>
          )}
          <ModeStatus locked={locked} status={status} />
        </span>
      </span>
    </div>
  )
}

function ProgressDial({ progress }: { progress: number }) {
  return (
    <svg viewBox="0 0 64 64" className={styles.dial} aria-hidden>
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - 100 * Math.min(1, progress)} />
    </svg>
  )
}

/** Keşif ve topluluk kartları: konuşma, gece, rota ve paylaşılan evler. */
function DiscoveryArt({ kind }: { kind: 'story' | 'calm' | 'gezgin' | 'community' }) {
  return (
    <svg viewBox="0 0 48 44" className="h-10 w-11" aria-hidden strokeLinejoin="round" strokeLinecap="round">
      {kind === 'story' && (
        <>
          <path d="M20 15h18q5 0 5 5v10q0 5-5 5h-2l2 6-10-6h-8q-5 0-5-5V20q0-5 5-5" fill="#8e90ec" stroke="#5358b4" strokeWidth="2" />
          <path d="M9 5h19q5 0 5 5v12q0 5-5 5H17L7 34l2-7q-5 0-5-5V10q0-5 5-5" fill="#7bdbcc" stroke="#2f7578" strokeWidth="2" />
          <path d="M7 14v-3q0-3 3-3h13" fill="none" stroke="#cff5e2" strokeWidth="2" />
          {[12, 18, 24].map((x) => <circle key={x} cx={x} cy="17" r="2" fill="#223058" />)}
        </>
      )}
      {kind === 'calm' && (
        <>
          <path d="M26 4a17 17 0 1 0 14 22Q20 32 26 4" fill="#ffc36f" stroke="#c68346" strokeWidth="1.5" />
          <path d="M16 11q-9 10 0 19" stroke="#ffedb8" strokeWidth="3" fill="none" />
          <path d="m35 6 1.5 5 5 2-5 2-1.5 5-2-5-5-2 5-2Z" fill="#fcf4d6" />
          <path d="M21 39q-4-6 3-7 5-12 13-1 7 0 6 8Z" fill="#b8dcff" stroke="#7799d9" strokeWidth="1.5" />
        </>
      )}
      {kind === 'gezgin' && (
        <>
          <path d="m3 11 13-5 15 5 14-5v27l-14 5-15-5-13 5Z" fill="#f5deaf" stroke="#99744e" strokeWidth="2" />
          <path d="m16 6 15 5v27l-15-5Z" fill="#ebba82" />
          <path d="M9 29q1-16 11-9t15-4" fill="none" stroke="#873847" strokeWidth="2" strokeDasharray="2 4" />
          <path d="M36 22Q22 7 36 4q14 3 0 18Z" fill="#f6766c" stroke="#a54343" strokeWidth="1.5" />
          <circle cx="36" cy="11" r="3" fill="#ffefc4" />
          <circle cx="9" cy="29" r="3" fill="#327675" />
        </>
      )}
      {kind === 'community' && (
        <>
          <circle cx="23" cy="17" r="13" fill="#ffc976" />
          <path d="M5 36V21l10-8 10 8v15Z" fill="#78d1c7" stroke="#295b71" strokeWidth="2" />
          <path d="M2 23 15 12l12 11" stroke="#ffe0ae" strokeWidth="3" fill="none" />
          <path d="M21 37V19l11-9 11 9v18Z" fill="#ffdaa8" stroke="#ab6241" strokeWidth="2" />
          <path d="M18 21 32 9l14 12" stroke="#eb8164" strokeWidth="4" fill="none" />
          <path d="M29 37V25h6v12M10 24h6v6h-6Z" fill="#443960" />
        </>
      )}
    </svg>
  )
}

/** Mücadeleler çizimi: üç basamaklı tepe ve zirvede bayrak */
function PeakGlyph({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden>
      <path d="M3 36 L16 18 L22 25 L31 10 L45 36 Z" fill="#7b87ff" stroke="#2f3cb0" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M31 10 L36 19 L33 18 L30 21 L27 17 Z" fill="#e9ecff" />
      <path d="M16 18 L19.5 23 L16.5 22.5 L13.5 22 Z" fill="#e9ecff" opacity="0.8" />
      <path d="M31 10 V2" stroke="#ffcc66" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M31.5 2.5 L38 4.5 L31.5 6.5 Z" fill="#ff9a7a" />
    </svg>
  )
}

// Tek WebP'nin sırası klavye kısayollarından bağımsızdır.
const EMBLEM: Record<TileId, number> = {
  mucadele: 0, kural: 1, sinir: 2, speedrun: 3, kupa: 4,
  boss: 5, duel: 6, coop: 7, kesif: 8, atolye: 9,
}

function ModeEmblem({ id }: { id: TileId }) {
  const i = EMBLEM[id]
  return <span className={styles.emblem} aria-hidden style={{ backgroundPosition: `${(i % 5) * 25}% ${i < 5 ? 0 : 100}%` }} />
}

/** Atölye çizimi: kareli harita sayfası ve üstünde kalem */
function AtelierGlyph({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 46 42" className={className} aria-hidden>
      <rect x="4" y="6" width="28" height="30" rx="2.5" fill="#f3e6c4" stroke="#8a6a3a" strokeWidth="1.6" transform="rotate(-6 18 21)" />
      <g transform="rotate(-6 18 21)" stroke="#c9b07a" strokeWidth="0.8">
        <path d="M4 14H32M4 22H32M4 30H32M12 6V36M20 6V36M28 6V36" />
      </g>
      <path d="M9 30 L15 24 L19 28 L26 18" fill="none" stroke="#5ad6c6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30 34 L41 13 L44.5 15 L33.5 36 L29.5 38 Z" fill="#ffcc66" stroke="#5a3a12" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M41 13 L44.5 15 L45.5 13 L42 11 Z" fill="#ff9a7a" stroke="#5a3a12" strokeWidth="1.2" />
    </svg>
  )
}

/** son sürümde gelen modun rozeti */
function NewBadge() {
  const t = useT()
  return <span className="mode-badge new">{t('Yeni')}</span>
}

/** Moda ilk girişte bir kez: kısa "nasıl oynanır" kartı. Başla modu açar ve bir daha çıkmaz; Geri kartı kapatır. */
function HowToCard({ id, name, art, onStart, onBack }: { id: ModeId; name: string; art: React.ReactNode; onStart: () => void; onBack: () => void }) {
  const t = useT()
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/75 p-4" role="dialog" aria-modal="true" aria-label={`${name}: ${t('Nasıl Oynanır')}`}>
      <div className="rise pixel-panel w-full max-w-md p-5 short:p-3.5">
        <div className="flex items-center gap-3">
          <span className="mode-art big flex h-14 w-14 shrink-0 items-center justify-center text-teal short:hidden [--tone:var(--color-teal)]">{art}</span>
          <div>
            <p className="text-[13px] font-bold text-gold">{t('Nasıl Oynanır')}</p>
            <h3 className="mt-0.5 font-display text-2xl leading-tight text-cream">{name}</h3>
          </div>
        </div>
        <ol className={`${styles.steps} stagger mt-3 space-y-2 short:mt-2 short:space-y-1`}>
          {MODES[id].howto.map((step, i) => (
            <li key={step} className="flex items-start gap-2.5 text-[14px] leading-snug text-cream/90">
              <span className="mode-kbd mt-0.5 shrink-0">{i + 1}</span>
              <span>{t(step)}</span>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex items-center justify-between gap-2 short:mt-2.5">
          <button data-back className="pixel-btn back-btn whitespace-nowrap" onClick={onBack}>
            {ic(t('← Geri'))}
          </button>
          <button className="pixel-btn primary justify-center px-5" onClick={onStart} autoFocus>
            {ic(t('▶ Anladım, Başla'))}
          </button>
        </div>
        <p className="mt-2 text-[12px] text-muted short:hidden">{t('Bu kart her mod için bir kez çıkar.')}</p>
      </div>
    </div>
  )
}

/** Sıralama kısayolu: Skor Tablosu'nun ilgili sekmesini açar */
function RankChip({ onClick }: { onClick: () => void }) {
  const t = useT()
  return (
    <button className="tile-chip whitespace-nowrap px-1.5 py-0.5 text-[11px] font-bold leading-tight" onClick={onClick} title={t('Sıralama')} aria-label={t('Sıralama')}>
      <KupaGlyph className="h-5 w-5" />
    </button>
  )
}

export interface DailyResult {
  run: DailyRun
  timeMs: number
  deaths: number
  found: number
  /** gizli pul ve nazar boncuğu bu koşuda alındı mı (net süre günlerinde skordan düşer) */
  stamp?: boolean
  charm?: boolean
  scoreMs: number
  /** bugünkü en iyi skor (serbest koşuda: rekor) tazelendi */
  best: boolean
  mark: DailyMark
  /** serbest Kurallı Koşu: günlük sıralama yok, rekor cihazda */
  free?: boolean
  /** kaçıncı denemede bitti (Tek Can, Zamana Karşı) */
  tries?: number
  /** Çarkıfelek'in koşusu: kazanılan parça (ödülsüz çevirmede 0) ve seri */
  cark?: { coins: number; streak: number }
  /** Haftanın Etkinliği'nin haftası: skor etkinlik tablosuna gider */
  event?: string
}

/** Günlük bitiş: skorun nasıl hesaplandığı satır satır, günlük sıralama ve yeniden deneme */
export function DailyEnd({ result, player, status, rank, onRetry, retryLabel, onModes, onLogin }: { result: DailyResult; player: string; status: 'idle' | 'sending' | 'sent' | 'error'; rank: number | null; /** yalnız serbest Kurallı Koşu'da: günlükte tek hak */ onRetry?: () => void; /** yeniden deneme düğmesinin yazısı (Çarkıfelek: çarka dön) */ retryLabel?: string; onModes: () => void; onLogin: () => void }) {
  const t = useT()
  const lng = useLang()
  const rule = DAILY_RULES[result.run.rule]
  const fam = FAMILIES[RULE_ART[result.run.rule].family]
  const lv = localize(ALL_LEVELS.find((l) => l.id === result.run.levelId)!, lng)
  const missing = missingFor(result.run.rule, result.free ? '' : result.run.day)
  // skorun hesabı: cezalar yalnız varsa yazılır; ceza yoksa skor sürenin kendisidir, aynı sayı tekrar edilmez
  const penalties: [string, string][] = [
    ...(rule.perDeath && result.deaths ? ([[t('{n} düşüş × {s} sn', { n: result.deaths, s: rule.perDeath }), t('+{s} sn', { s: result.deaths * rule.perDeath })]] as [string, string][]) : []),
    ...(missing && result.found < 3 ? ([[t('{n} eksik hatıra × {s} sn', { n: 3 - result.found, s: missing }), t('+{s} sn', { s: (3 - result.found) * missing })]] as [string, string][]) : []),
  ]
  // net süre günü (17 Aralık 2026'dan): toplananlar skordan düşer, satır satır yazılır
  const net = !result.free && !result.event && dailyNet(result.run.day)
  const bonuses: [string, string][] = net
    ? [
        ...(result.found ? ([[t('{n} hatıra × {s} sn', { n: result.found, s: PICKUP_SECONDS.item }), t('−{s} sn', { s: result.found * PICKUP_SECONDS.item })]] as [string, string][]) : []),
        ...(result.stamp ? ([[t('Gizli Pul'), t('−{s} sn', { s: PICKUP_SECONDS.stamp })]] as [string, string][]) : []),
        ...(result.charm ? ([[t('Nazar Boncuğu'), t('−{s} sn', { s: PICKUP_SECONDS.charm })]] as [string, string][]) : []),
      ]
    : []
  const lines: [string, string][] = penalties.length || bonuses.length ? [[t('Ham Süre'), formatTime(result.timeMs)], ...penalties, ...bonuses] : []
  const cleanNote = net ? t('Hiçbir şey toplamadın: net süren ham süren kadar.') : rule.perDeath || missing ? t('Cezasız bitirdin: skorun süren kadar.') : t('Bu kuralda ceza yok: skorun süren.')
  // koşunun özeti: skorla aynı sayıyı yinelemez (rekor bu koşuysa en iyi yerine düşüş yazılır)
  const stats: [string, string][] = [
    ...(result.best ? [] : ([[result.free ? t('Rekorun') : t('En İyin'), formatTime(result.mark.bestMs)]] as [string, string][])),
    ...(result.free ? [] : ([[t('Gün Serisi'), String(result.mark.streak)]] as [string, string][])),
    [t('Düşüş'), String(result.deaths)],
    (result.tries ?? 1) > 1 ? [t('Deneme'), String(result.tries)] : [t('Hatıra'), `${result.found}/3`],
  ].slice(0, 3) as [string, string][]
  return (
    <Overlay dim>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-xl flex-col p-5 sm:p-6 short:grid short:max-w-[min(900px,100%)] short:grid-cols-2 short:gap-5 short:py-3 wide:grid wide:max-w-[min(940px,100%)] wide:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] wide:gap-7">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="font-display text-3xl leading-none text-cream short:text-2xl">{displayName(lv)}</h2>
            {result.best && <span className="border-2 border-gold/60 bg-gold/10 px-2 py-0.5 text-[13px] font-bold text-gold">{result.free ? t('★ Yeni Rekor') : t('★ Bugünün En İyisi')}</span>}
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-[14px] text-muted">
            <span style={{ color: fam.color }}>
              <RuleIcon rule={result.run.rule} size={16} />
            </span>
            {result.cark ? t('Çarkıfelek') : result.event ? t('Haftanın Etkinliği') : result.free ? t('Kurallı Koşu') : t('Günlük Meydan Okuma')} · <span className="text-cream">{t(rule.name)}</span>
          </p>
          {result.cark && (
            <p className="count-pop mt-2 inline-block border-2 border-gold/60 bg-gold/10 px-2.5 py-1 text-[14px] font-bold text-gold">
              {result.cark.coins ? t('Çark: +{n} parça', { n: result.cark.coins }) : t('Ödülsüz çevirme')} · 🔥 {result.cark.streak}
            </p>
          )}
          {/* skor: büyük; altında nasıl hesaplandığı satır satır */}
          <div className="mt-4 border-2 border-line bg-ink/40 px-4 py-3 tabular-nums short:mt-2 short:py-2">
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-[14px] font-bold text-gold">{net ? t('Net Süre') : t('Skor')}</span>
              <span className="font-display text-5xl leading-none text-cream short:text-4xl">{formatTime(result.scoreMs)}</span>
            </p>
            <div className="mt-2 border-t-2 border-line pt-1.5 text-[13px]">
              {lines.length ? (
                lines.map(([k, v]) => (
                  <p key={k} className="flex justify-between gap-3 py-0.5 text-cream/85">
                    <span>{k}</span>
                    <span>{v}</span>
                  </p>
                ))
              ) : (
                <p className="py-0.5 text-cream/85">{cleanNote}</p>
              )}
            </div>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 short:hidden">
            {stats.map(([k, v]) => (
              <div key={k} className="opt-card px-2 py-2 text-center">
                <p className="font-display text-lg leading-none tabular-nums text-cream">{v}</p>
                <p className="mt-1 text-[12px] leading-tight text-muted">{k}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 min-h-[20px] text-[13px] short:mt-1.5">
              {!player ? (
                <button className="text-gold underline underline-offset-4" onClick={onLogin}>
                  {t('Sıralamaya girmek için giriş yap')}
                </button>
              ) : status === 'sending' ? (
                <span className="text-muted">{t('Skorun kaydediliyor…')}</span>
              ) : status === 'error' ? (
                <span className="text-accent-2">{t('Skor kaydedilemedi. Bağlantını kontrol et ya da yeniden giriş yap.')}</span>
              ) : status === 'sent' && rank ? (
                <strong className="text-gold">{result.event ? t('Bu şehrin etkinlik tablosunda {rank}. sıradasın.', { rank }) : result.free ? t('Bu kuralın tablosunda {rank}. sıradasın.', { rank }) : t('Bugünün sıralamasında {rank}. sıradasın.', { rank })}</strong>
              ) : null}
          </p>
          <div className={`mt-4 grid gap-2.5 short:mt-2 ${onRetry ? 'grid-cols-2' : 'grid-cols-[minmax(0,1fr)_auto]'}`}>
            {onRetry ? (
              <button className="pixel-btn primary justify-center whitespace-nowrap short:py-2" onClick={onRetry} autoFocus>
                {ic(retryLabel ?? t('↺ Yeniden Dene'))}
              </button>
            ) : (
              <p className="flex items-center text-[13px] leading-snug text-muted">{t('Bugünkü hakkın bu. Yarın yeni bir şehir.')}</p>
            )}
            <button className={`pixel-btn justify-center ${onRetry ? '' : 'primary px-10'}`} onClick={onModes} autoFocus={!onRetry}>
              {result.event ? t('Etkinlik') : t('Modlar')}
            </button>
          </div>
        </div>
        {/* sağ: günlükte bugünün sıralaması (sol sütunun boyunda, kendi içinde kayar); serbest koşuda kural */}
        <div className="mt-5 flex min-h-0 flex-1 flex-col short:mt-0 wide:relative wide:mt-0">
          {result.event ? (
            <>
              <SectionTitle title={t('Bu Haftanın Sıralaması')} tone={fam.color} />
              <div className="overlay-scroll mt-2 min-h-[120px] flex-1 overflow-y-auto pr-1 wide:absolute wide:inset-x-0 wide:bottom-0 wide:top-8 wide:mt-0">
                <Board kind="etkinlik" week={result.event} me={player} refresh={status === 'sent' ? 1 : 0} compact />
              </div>
            </>
          ) : result.free ? (
            <>
              <SectionTitle title={t('Bu Kuralın Sıralaması')} note={`${lv.name} · ${t(rule.name)}`} tone={fam.color} />
              <div className="overlay-scroll mt-2 min-h-[120px] flex-1 overflow-y-auto pr-1 wide:absolute wide:inset-x-0 wide:bottom-0 wide:top-8 wide:mt-0">
                <Board kind="kural" extra={{ city: result.run.levelId, rule: result.run.rule }} me={player} refresh={status === 'sent' ? 1 : 0} compact />
              </div>
            </>
          ) : (
            <>
              <SectionTitle title={t('Bugünün Sıralaması')} note={t('Aynı şehir, aynı kural')} />
              <div className="overlay-scroll mt-2 min-h-[120px] flex-1 overflow-y-auto pr-1 wide:absolute wide:inset-x-0 wide:bottom-0 wide:top-8 wide:mt-0">
                <Board kind="gunluk" day={result.run.day} me={player} refresh={status === 'sent' ? 1 : 0} compact />
              </div>
            </>
          )}
        </div>
      </div>
    </Overlay>
  )
}

/** Seçili kuralın önizlemesi: şehrin sahnesi, üstünde kuralın görünüşü (karanlık, ters ekran, buz, rüzgâr…) */
function RulePreview({ rule, level, className = '' }: { rule: DailyRule; level: number; className?: string }) {
  const t = useT()
  const d = DAILY_RULES[rule]
  const v = d.view ?? {}
  const fam = FAMILIES[RULE_ART[rule].family]
  const tf = [v.zoom ? `scale(${v.zoom})` : '', v.flipY ? 'scaleY(-1)' : '', v.flipX ? 'scaleX(-1)' : ''].filter(Boolean).join(' ')
  return (
    <CourseScene
      map={LEVELS[level].map}
      city={LEVELS[level].city}
      className={className}
      look={{ hiddenSpikes: v.hiddenSpikes, ghost: v.ghostGround, noFlags: d.noFlags }}
      canvasStyle={tf || v.quake ? { transform: tf || undefined, transformOrigin: v.zoom ? 'var(--px) var(--py)' : 'center', animation: v.quake ? 'rage-quake 0.32s linear infinite' : undefined } : undefined}
    >
      {d.slippery && <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(150,220,255,0.05)_30%,rgba(170,230,255,0.42))] mix-blend-screen" />}
      {d.crumbleAll && <div className="rage-cracks pointer-events-none absolute inset-x-0 bottom-0 h-[42%]" />}
      {d.lowGravity && <div className="rage-stars pointer-events-none absolute inset-0" />}
      {d.speed > 1 && <div className="rage-streak pointer-events-none absolute inset-0" />}
      {d.storm && <div className="rage-wind pointer-events-none absolute inset-0" />}
      {v.dark && <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_var(--px)_var(--py),transparent_0_9%,rgba(6,5,18,0.95)_24%)]" />}
      {/* Kovalamaca: Kangal yolun başında, yolcunun ardında */}
      {d.chase && <DogFigure className="pointer-events-none absolute left-[calc(var(--px)-19%)] top-[calc(var(--ground)-14%)] h-[16%] w-[16%]" />}
      {d.swapKeys && (
        <span className="rage-pulse pointer-events-none absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ink/80 text-[#ffd166] shadow-[0_0_0_2px_#ffd166]">
          <RuleIcon rule="ters" size={26} />
        </span>
      )}
      <span className="pointer-events-none absolute left-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-sm bg-ink/85" style={{ color: fam.color, boxShadow: `0 0 0 2px ${fam.color}` }}>
        <RuleIcon rule={rule} size={24} />
      </span>
      {d.oneLife && (
        <span className="pointer-events-none absolute right-1.5 top-1.5 flex items-center gap-1 rounded-sm bg-ink/85 px-1.5 py-0.5 text-[12px] font-bold text-[#ff7a7a]">
          <RuleIcon rule="tekcan" size={14} /> ×1
        </span>
      )}
      <span className="sr-only">{t(d.name)}</span>
    </CourseScene>
  )
}

/** kurulum adımının başlığı: numara, ad, kısa not */
function StepTitle({ n, text, note }: { n: number; text: string; note?: string }) {
  return (
    <p className="mb-1.5 flex items-center gap-2 text-[13px] short:hidden">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-ink">{n}</span>
      <span className="font-display text-[15px] text-cream">{text}</span>
      {note && <span className="truncate text-muted max-sm:hidden">{note}</span>}
    </p>
  )
}

/** Kurallı Koşu kurulumu: şehir + kural; her kuralın o şehirdeki rekoru kartında yazar */
export function RuleSetup({ rage, startLevel, startRule, finished, records, onStart, onBack }: { /** Sinir Bozucu modlar (yalnız RAGE_RULES) */ rage?: boolean; startLevel: number; /** açılışta seçili kural (Kovalamaca kartından) */ startRule?: DailyRule; /** bitirilmiş şehirlerin dizinleri: kural yalnız bir kez geçilmiş şehirde açılır */ finished: number[]; records: Record<string, number>; onStart: (level: number, rule: DailyRule) => void; onBack: () => void }) {
  const t = useT()
  const lng = useLang()
  const list: DailyRule[] = rage ? RAGE_RULES : FREE_RULES
  // istenen kural varsa ona uyan bir şehirden açılır
  const fitting = startRule ? finished.filter((i) => ruleFits(startRule, LEVELS[i])) : finished
  const [level, setLevel] = useState(fitting.includes(startLevel) ? startLevel : (fitting[0] ?? finished[0] ?? 0))
  const [rule, setRule] = useState<DailyRule>(startRule && list.includes(startRule) ? startRule : (byHeat(list).find((r) => ruleFits(r, LEVELS[level])) ?? list[0]))
  const lv = localize(LEVELS[level], lng)
  /** şehir listesi açık mı (sağ panelde önizlemenin yerine açılır; kapalıyken tek satır "Şehir: … · Değiştir") */
  const [picking, setPicking] = useState(false)
  const fits = ruleFits(rule, LEVELS[level])
  const done = list.filter((r) => records[ruleKey(lv.id, r)] !== undefined).length
  const def = DAILY_RULES[rule]
  const art = RULE_ART[rule]
  const fam = FAMILIES[art.family]
  const best = records[ruleKey(lv.id, rule)]
  const lim = ruleLimit(rule, LEVELS[level])
  // aileler kolaydan zora, içleri zorluğa göre (Kurallı Koşu: Kurallar ve Güç öbekleri)
  const groups = FAMILY_ORDER.filter((f) => (rage ? f !== 'kural' && f !== 'guc' : f === 'kural' || f === 'guc')).map((f) => ({ f, rules: byHeat(list.filter((r) => RULE_ART[r].family === f)) }))
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col p-4 sm:p-6 short:max-w-[min(900px,100%)] short:py-3 wide:max-w-[min(1080px,100%)]">
        <SetupHead
          title={rage ? t('Sinir Bozucu') : t('Kurallı Koşu')}
          note={rage ? t('Sabrını sına: her mod oyunu başka bir yerinden zorlaştırır.') : t('Aynı şehir, başka oyun: kuralı ve şehri sen seç.')}
          side={
            <span className="border-2 border-line bg-ink/40 px-2 py-1.5 text-[13px] tabular-nums text-muted max-sm:hidden">
              {t('{city}: {n}/{total} mod bitti', { city: lv.name, n: done, total: list.length })}
            </span>
          }
          onBack={onBack}
        />
        <div className="mt-4 grid min-h-0 flex-1 gap-4 max-sm:grid-rows-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] short:mt-2 short:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          {/* sol: modlar ailelerine göre; her kutucukta simge, ad, zorluk ve bu şehirdeki rekor */}
          <div className="overlay-scroll -mx-1 min-h-0 overflow-y-auto px-1">
            {/* yönlendirme: önce mod, sonra şehir (1 Aralık 2026, kullanıcı: neyin ne olduğu anlaşılmıyordu) */}
            {rage && (
              <div className="flex items-center justify-between gap-2">
                <StepTitle n={1} text={t('Mod Seç')} note={t('Alevler zorluğu gösterir; ★ rekorun')} />
                <button
                  type="button"
                  className="mb-1.5 shrink-0 border-2 border-line bg-ink/40 px-2 py-1 text-[12px] font-bold text-cream hover:border-gold hover:text-gold short:mb-1"
                  title={t('Bu şehirde henüz bitirmediğin, uyan bir mod seçer')}
                  onClick={() => {
                    const open = list.filter((r) => ruleFits(r, LEVELS[level]))
                    const fresh = open.filter((r) => records[ruleKey(lv.id, r)] === undefined && r !== rule)
                    const pool = fresh.length ? fresh : open.filter((r) => r !== rule)
                    if (pool.length) setRule(pool[Math.floor(Math.random() * pool.length)])
                  }}
                >
                  🎲 {t('Rastgele')}
                </button>
              </div>
            )}
            {groups.map(({ f, rules }) => (
              <section key={f} className="mb-3 last:mb-0">
                {(rage || groups.length > 1) && <SectionTitle title={`${t(FAMILIES[f].name)} · ${rules.filter((r) => records[ruleKey(lv.id, r)] !== undefined).length}/${rules.length}`} note={t(FAMILIES[f].tagline)} tone={FAMILIES[f].color} className="mb-1.5" />}
                <div className={`grid gap-1.5 ${rage ? 'grid-cols-4' : 'grid-cols-2 max-sm:grid-cols-3'}`}>
                  {rules.map((r) => {
                    const ok = ruleFits(r, LEVELS[level])
                    // bu şehre uymayan mod da seçilir: uyan ilk şehre geçilir (kilitli kutu yerine yönlendirme)
                    const elsewhere = finished.find((i) => ruleFits(r, LEVELS[i]))
                    const b = records[ruleKey(lv.id, r)]
                    const sel = rule === r
                    const c = FAMILIES[RULE_ART[r].family].color
                    return (
                      <button
                        key={r}
                        aria-pressed={sel}
                        disabled={!ok && elsewhere === undefined}
                        title={!ok && elsewhere !== undefined ? t('Bu şehirde yok: seçince {city} açılır', { city: localize(LEVELS[elsewhere], lng).name }) : undefined}
                        onClick={() => {
                          setRule(r)
                          if (!ok && elsewhere !== undefined) setLevel(elsewhere)
                        }}
                        className={`flex min-w-0 border-2 px-1.5 py-1.5 transition-colors disabled:opacity-40 ${rage ? 'items-center gap-1.5 text-left max-sm:flex-col max-sm:gap-1 max-sm:text-center short:flex-col short:gap-0.5 short:py-1 short:text-center' : 'items-center gap-2.5 px-2 py-2 text-left max-sm:flex-col max-sm:gap-1 max-sm:text-center short:py-1'} ${sel ? '' : 'border-line bg-ink/40 hover:bg-panel-2'}`}
                        style={sel ? { borderColor: c, background: `${c}22` } : undefined}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm" style={{ color: c, background: `${c}1c` }}>
                          <RuleIcon rule={r} size={22} />
                        </span>
                        <span className="min-w-0 flex-1">
                          {/* bölünmeyen uzun tek kelime (Kovalamaca) kutuya sığsın diye bir boy küçük */}
                          <span className={`block font-display leading-tight text-cream max-sm:text-[12px] ${rage ? `line-clamp-2 ${!t(DAILY_RULES[r].name).includes(' ') && t(DAILY_RULES[r].name).length >= 10 ? 'text-[12px] tracking-[-0.01em]' : 'text-[13px]'} short:text-[11px]` : 'truncate text-[16px]'}`}>{t(DAILY_RULES[r].name)}</span>
                          <span className={`mt-0.5 flex items-center gap-1.5 max-sm:justify-center short:justify-center`}>
                            <Heat n={RULE_ART[r].heat} label={t('Zorluk {n}/5', { n: RULE_ART[r].heat })} />
                            {b !== undefined ? <span className="text-[11px] tabular-nums text-gold max-sm:hidden short:hidden">★ {formatTime(b)}</span> : !ok ? <span className="text-[11px] text-muted max-sm:hidden short:hidden">{t('Başka Şehirde')}</span> : null}
                          </span>
                          {!rage && <span className="mt-1 block text-[13px] leading-snug text-muted max-sm:hidden short:hidden">{t(DAILY_RULES[r].text)}</span>}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
          {/* sağ: seçilen modun büyük canlı önizlemesi, ne değiştirdiği, tek satır şehir seçici ve büyük Başla (1 Aralık 2026:
              şehir listesi hep açık duruyor, paneli kalabalık gösteriyordu; artık "Değiştir"e basınca aynı yerde açılır) */}
          <section className="flex min-h-0 flex-col border-2 bg-ink/30 p-2.5" style={{ borderColor: `${fam.color}88` }}>
            {picking ? (
              <>
                {rage && <StepTitle n={2} text={t('Şehir Seç')} note={t('Yalnız bu moda uyan şehirler açık')} />}
                <CityPicker
                  value={level}
                  onChange={(i) => (setLevel(i), setPicking(false))}
                  isOpen={(i) => finished.includes(i)}
                  fits={(i) => ruleFits(rule, LEVELS[i])}
                  record={(id) => records[ruleKey(id, rule)]}
                  badge={t('Bu kuralda rekorun')}
                  compact
                  className="min-h-[120px] flex-1"
                />
                <button type="button" className="pixel-btn mt-2 w-full justify-center py-2 text-[14px]" onClick={() => setPicking(false)}>
                  {t('Tamam')}
                </button>
              </>
            ) : (
              <>
                {/* telefonda önizleme yer yemesin: listede yer kalsın, ne yaptığı yazıyla söylensin */}
                <RulePreview rule={rule} level={level} className="min-h-[110px] flex-1 max-sm:hidden short:hidden" />
                <div className="mt-2 flex items-center justify-between gap-2 max-sm:mt-0">
                  <p className="flex min-w-0 items-center gap-2 font-display text-2xl leading-tight text-cream short:text-lg">
                    <span className="hidden shrink-0 sm:hidden max-sm:inline-flex" style={{ color: fam.color }}>
                      <RuleIcon rule={rule} size={20} />
                    </span>
                    <span className="truncate">{t(def.name)}</span>
                  </p>
                  <span className="flex shrink-0 items-center gap-2 text-[12px] text-muted">
                    {t('Zorluk')}
                    <Heat n={art.heat} label={t("Zorluk {n}/5", { n: art.heat })} />
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-snug text-muted short:hidden">
                  {t(def.text)}
                  {lim ? ` ${t('Sınır: {s} sn.', { s: lim })}` : ''}
                </p>
                <div className="mt-2 flex flex-wrap gap-1 max-sm:hidden">
                  {rulePerks(rule).map((p) => (
                    <span key={p.text} className="flex items-center gap-1 border-2 border-line bg-ink/50 px-1.5 py-0.5 text-[12px] font-semibold text-cream/90">
                      <span style={{ color: FAMILIES[RULE_ART[p.icon].family].color }}>
                        <RuleIcon rule={p.icon} size={14} />
                      </span>
                      {t(p.text, p.vars)}
                    </span>
                  ))}
                </div>
                {/* tek satır şehir seçici: plaka, ad, bu moddaki rekor ve Değiştir */}
                <div className="mt-2 flex items-center gap-2 border-2 border-line bg-ink/50 px-2 py-1.5">
                  <span className="plate shrink-0 text-[13px]">
                    <span>{String(LEVELS[level].plate).padStart(2, '0')}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-[15px] leading-tight text-cream">{lv.name}</span>
                    <span className="block text-[12px] leading-tight text-muted">
                      {best !== undefined ? t('Rekorun {time}', { time: formatTime(best) }) : t('Bu modda rekorun yok')}
                    </span>
                  </span>
                  <button type="button" className="pixel-btn shrink-0 px-2.5 py-1 text-[13px]" onClick={() => setPicking(true)}>
                    {t('Şehir Değiştir')}
                  </button>
                </div>
                <button className="pixel-btn primary mt-2 w-full justify-center py-3 text-base short:py-2" disabled={!fits} onClick={() => (rememberCity(LEVELS[level].id), onStart(level, rule))}>
                  {fits ? (rage ? ic(`▶ ${t(def.name)} · ${lv.name}`) : ic(t('▶ Oyna'))) : t('Bu Şehirde Yok')}
                </button>
              </>
            )}
          </section>
        </div>
      </div>
    </Overlay>
  )
}

export interface DuelSetupValue {
  /** şehir (LEVELS dizini); parkurda parkurun şehri (müzik ve görünüş) */
  level: number
  names: [string, string]
  heroes: [CharacterId, CharacterId]
  bestOf: 1 | 3 | 5
  /** sırayla (rakibin hayaletiyle) ya da yan yana (bölünmüş ekranda aynı anda) */
  style: 'sirayla' | 'yanyana'
  /** mücadele parkuru (ALL_CHALLENGES kimliği): kısa ve sert düellolar; yoksa şehrin bütün yolu */
  course?: string | null
  /** şartlar; eski kurulumlarda yok (duelTerms varsayılanı verir) */
  terms?: DuelTerms
}

/** Düellonun şartları: kurulumda seçilmediyse sırayla 5 sn düşüş cezası, yan yana cezasız (eski davranış) */
export const duelTerms = (v: DuelSetupValue): DuelTerms => v.terms ?? { penalty: v.style === 'sirayla' ? 5 : 0, itemBonus: 0, handicap: [0, 0] }

/** Düellonun bölümü: parkur seçildiyse mücadele kesiti, yoksa şehir */
export function duelLevel(v: DuelSetupValue): LevelDef {
  const c = v.course ? ALL_CHALLENGES.find((x) => x.id === v.course) : undefined
  return c ? challengeLevel(c) : LEVELS[v.level]
}

/** şartların tek satırlık özeti (tur ekranı ve bitiş) */
function termsLine(v: DuelSetupValue, t: (s: string, p?: Record<string, string | number>) => string): string {
  const k = duelTerms(v)
  const parts = [k.penalty ? t('Düşüş +{n} sn', { n: k.penalty }) : t('Düşüş cezasız')]
  if (k.itemBonus) parts.push(t('Hatıra −{n} sn', { n: k.itemBonus }))
  if (k.oneLife && v.style === 'yanyana') parts.push(t('Tek Can'))
  k.handicap.forEach((h, i) => h && parts.push(t('{name} −{n} sn avantaj', { name: v.names[i], n: h })))
  return parts.join(' · ')
}

/** Düello kurulumu: iki oyuncunun adı ve kılığı, şehir ya da parkur, oynayış, tur sayısı ve şartlar */
export function DuelSetup({ initial, unlocked, finished, canSide, onStart, onBack }: { initial: DuelSetupValue; unlocked: number; /** bitirilmiş şehirler: parkurlar onlarda açılır */ finished: Set<string>; /** yan yana yarış klavye ya da oyun kolu ister: dokunmatik cihazda kapalı */ canSide: boolean; onStart: (v: DuelSetupValue) => void; onBack: () => void }) {
  const t = useT()
  const lng = useLang()
  const [v, setV] = useState<DuelSetupValue>(() => {
    const base = canSide ? initial : { ...initial, style: 'sirayla' as const }
    return { ...base, terms: duelTerms(base) }
  })
  const open = LEVELS.slice(0, Math.min(unlocked, LEVELS.length - 1) + 1)
  // iki kişilik düello şehir sırasıyla çalışır (`LEVELS`): yurt dışı şehrinin parkuru burada yok
  const courses = ALL_CHALLENGES.filter((c) => finished.has(c.level) && LEVELS.some((l) => l.id === c.level))
  const terms = duelTerms(v)
  const setTerms = (p: Partial<DuelTerms>) => setV((x) => ({ ...x, terms: { ...duelTerms(x), ...p } }))
  const lv = localize(LEVELS[v.level], lng)
  const course = v.course ? courses.find((c) => c.id === v.course) : undefined
  const level = duelLevel(v)
  const pickCourse = (id: string) => {
    const c = courses.find((x) => x.id === id)
    if (c) setV((p) => ({ ...p, course: c.id, level: LEVELS.findIndex((l) => l.id === c.level) }))
  }
  const setName = (k: 0 | 1, name: string) => setV((p) => ({ ...p, names: (k === 0 ? [name, p.names[1]] : [p.names[0], name]) as [string, string] }))
  const setHero = (k: 0 | 1, id: CharacterId) =>
    setV((p) => {
      const h = [...p.heroes] as [CharacterId, CharacterId]
      h[k] = id
      return { ...p, heroes: h }
    })
  const ready = v.names.every((n) => n.trim().length > 0)
  // seçeneklerin rengi: Düello'nun ailesi turkuaz (Modlar'daki kutucuğu gibi)
  const tone = { '--tone': 'var(--color-teal)' } as React.CSSProperties
  const select = 'min-w-0 flex-1 border-2 border-line bg-ink px-2.5 py-2 text-[15px] text-cream outline-none focus:border-gold'
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-2xl flex-col p-4 sm:p-6 short:max-w-[min(900px,100%)] short:py-3 wide:max-w-[min(1000px,100%)]" style={tone}>
        <SetupHead title={t('Düello')} note={t('İki yolcu aynı yolda yarışır; düşük skor turu alır.')} onBack={onBack} />
        <div className="overlay-scroll -mx-1 mt-4 min-h-0 flex-1 overflow-y-auto px-1 short:mt-2 short:grid short:grid-cols-2 short:gap-4 wide:grid wide:grid-cols-2 wide:gap-6">
          <div className="grid content-start gap-4">
            <section>
              <SectionTitle title={t('Yarışanlar')} note={t('Her oyuncu kendi yolcusunu seçer')} tone="var(--color-teal)" />
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                {([0, 1] as const).map((k) => (
                  <div key={k} className={`border-2 bg-ink/30 p-2.5 ${k === 0 ? 'border-accent/70' : 'border-gold/70'}`}>
                    <label className="flex min-w-0 items-center gap-2">
                      <span className={`shrink-0 text-[12px] font-semibold ${k === 0 ? 'text-accent-2' : 'text-gold'}`}>{t('{n}. Oyuncu', { n: k + 1 })}</span>
                      <input value={v.names[k]} maxLength={16} onChange={(e) => setName(k, e.target.value)} className="block min-w-0 flex-1 border-2 border-line bg-ink px-2 py-1 font-display text-[16px] text-cream outline-none focus:border-gold" />
                    </label>
                    <HeroPicker
                      size="sm"
                      stack
                      best={finishedBest(finished)}
                      className="mt-2"
                      label={t('{n}. Oyuncunun Yolcusu', { n: k + 1 })}
                      tone={k === 0 ? 'var(--color-accent-2)' : 'var(--color-gold)'}
                      value={v.heroes[k]}
                      onChange={(id) => setHero(k, id)}
                    />
                    {/* avantaj: bu oyuncunun skorundan baştan düşülen saniye (farklı yaşlar, farklı eller) */}
                    <div className="mt-2 flex items-center gap-2 max-sm:flex-col max-sm:items-stretch max-sm:gap-1" role="group" aria-label={t('Avantaj')}>
                      <span className="shrink-0 text-[13px] text-muted" title={t('Skorundan baştan düşülen saniye')}>
                        {t('Avantaj')}
                      </span>
                      <div className="grid flex-1 grid-cols-4 gap-1">
                        {DUEL_HANDICAPS.map((h) => (
                          <button key={h} aria-pressed={terms.handicap[k] === h} className="seg-opt py-1 text-[13px] tabular-nums" onClick={() => setTerms({ handicap: (k === 0 ? [h, terms.handicap[1]] : [terms.handicap[0], h]) as [number, number] })}>
                            {h ? `−${h}` : '0'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <SectionTitle title={t('Oynayış')} note={canSide ? t('Aynı anda ya da elden ele') : t('Bu cihazda elden ele')} tone="var(--color-teal)" />
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(['sirayla', 'yanyana'] as const).map((k) => (
                  <button key={k} aria-pressed={v.style === k} disabled={k === 'yanyana' && !canSide} className="seg-opt px-3 py-2 text-left" onClick={() => setV((p) => ({ ...p, style: k }))}>
                    <span className="block font-display text-[16px] leading-tight">{k === 'sirayla' ? t('Sırayla') : t('Yan Yana')}</span>
                    <span className="block text-[12px] leading-snug text-muted short:hidden">{k === 'sirayla' ? t('Tek cihaz, rakibin hayaletiyle') : t('Bölünmüş ekran, aynı anda')}</span>
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[13px] leading-snug text-muted">
                {!canSide
                  ? t('Tek cihaz elden ele: ikinci koşan rakibinin hayaletini görür. Yan yana yarış klavye ya da oyun kolu ister.')
                  : v.style === 'sirayla'
                    ? t('Tek cihaz elden ele: ikinci koşan rakibinin hayaletini görür. Telefonda da oynanır.')
                    : t('Ekran ikiye bölünür, aynı anda koşarsınız. Klavye (WASD + Shift, ok tuşları + Enter) ya da iki oyun kolu gerekir.')}
              </p>
            </section>
            <section>
              <SectionTitle title={t('Tur')} note={t('Turların yarısından fazlasını alan kazanır')} tone="var(--color-teal)" />
              <div className="mt-2 grid grid-cols-3 gap-2">
                {([1, 3, 5] as const).map((b) => (
                  <button key={b} aria-pressed={v.bestOf === b} className="seg-opt py-1.5 font-display text-[15px]" onClick={() => setV((p) => ({ ...p, bestOf: b }))}>
                    {b === 1 ? t('Tek Tur') : t('{n} Tur', { n: b })}
                  </button>
                ))}
              </div>
            </section>
          </div>
          <div className="mt-4 grid content-start gap-4 short:mt-0 wide:mt-0">
            {/* yol: şehrin bütünü ya da mücadele parkuru (kısa, sert) */}
            <section style={{ '--tone': 'var(--color-gold)' } as React.CSSProperties}>
              <SectionTitle title={t('Yol')} note={t('Şehrin bütünü ya da kısa bir parkur')} />
              <div className="mt-2 grid grid-cols-2 gap-2" role="tablist">
                <button role="tab" aria-selected={!v.course} className="seg-opt py-1.5 font-display text-[15px]" onClick={() => setV((p) => ({ ...p, course: null }))}>
                  {t('Şehir')}
                </button>
                <button role="tab" aria-selected={!!v.course} disabled={!courses.length} className="seg-opt py-1.5 font-display text-[15px]" onClick={() => courses[0] && pickCourse(course?.id ?? courses[0].id)}>
                  {courses.length ? t('Parkur') : t('Parkur · Kilitli')}
                </button>
              </div>
              {v.course ? (
                <div className="mt-2 flex items-center gap-2">
                  <select value={course?.id ?? ''} onChange={(e) => pickCourse(e.target.value)} className={select} aria-label={t('Parkur')}>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {RAGE_COURSES.includes(c) ? '🔥 ' : '▲ '}
                        {t(c.name)} · {LEVELS.find((l) => l.id === c.level)!.name}
                      </option>
                    ))}
                  </select>
                  <button className="pixel-btn shrink-0 px-3 py-2 text-[13px]" onClick={() => pickCourse(courses[Math.floor(Math.random() * courses.length)].id)}>
                    {ic(t('🎲 Rastgele'))}
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex items-stretch gap-2">
                  <CityPicker value={v.level} onChange={(i) => setV((p) => ({ ...p, level: i }))} isOpen={(i) => i < open.length} tone="var(--color-teal)" compact className="h-[clamp(172px,24vh,204px)] flex-1 short:h-[120px]" />
                  <button className="pixel-btn shrink-0 self-start px-3 py-2 text-[13px]" onClick={() => setV((p) => ({ ...p, level: Math.floor(Math.random() * open.length) }))}>
                    {ic(t('🎲 Rastgele'))}
                  </button>
                </div>
              )}
              <CourseScene map={level.map} city={level.city} className="mt-2 h-[clamp(32px,5vh,84px)] max-sm:hidden short:hidden" />
              <p className="mt-1.5 text-[13px] leading-snug text-muted">
                {v.course ? t('Kısa ve sert: zor şehrin en sıkı yeri, bayraksız.') : lv.subtitle} · <span className="whitespace-nowrap font-semibold text-gold">{t('Altın süre {s}', { s: formatSec(level.medals[0]) })}</span>
              </p>
            </section>
            <section>
              <SectionTitle title={t('Şartlar')} note={t('Skoru neyin değiştireceği')} tone="var(--color-teal)" />
              <div className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-[14px]">
                <span className="text-cream">{t('Düşüş Cezası')}</span>
                <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t('Düşüş Cezası')}>
                  {DUEL_PENALTIES.map((n) => (
                    <button key={n} aria-pressed={terms.penalty === n} className="seg-opt py-1.5 text-[13px]" onClick={() => setTerms({ penalty: n })}>
                      {n ? `+${n} ${t('sn')}` : t('Yok')}
                    </button>
                  ))}
                </div>
                <span className="text-cream">{t('Hatıra Avı')}</span>
                <button role="switch" aria-checked={!!terms.itemBonus && !v.course} disabled={!!v.course} className="seg-opt flex items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[13px]" onClick={() => setTerms({ itemBonus: terms.itemBonus ? 0 : 5 })}>
                  <span>{v.course ? t('Parkurda hatıra yok') : terms.itemBonus ? t('Açık: her hatıra skordan 5 sn düşer') : t('Kapalı: yalnız süre')}</span>
                  <span className="px-switch shrink-0" data-on={!!terms.itemBonus && !v.course} />
                </button>
                <span className="text-cream">{t('Tek Can')}</span>
                <button role="switch" aria-checked={!!terms.oneLife && v.style === 'yanyana'} disabled={v.style !== 'yanyana'} className="seg-opt flex items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[13px]" onClick={() => setTerms({ oneLife: !terms.oneLife })}>
                  <span>{v.style !== 'yanyana' ? t('Yalnız Yan Yana Yarışta') : terms.oneLife ? t('Açık: düşen turu bitiremez') : t('Kapalı: düşünce bayraktan devam')}</span>
                  <span className="px-switch shrink-0" data-on={!!terms.oneLife && v.style === 'yanyana'} />
                </button>
              </div>
            </section>
          </div>
        </div>
        <div className="mt-4 flex shrink-0 flex-col gap-2 short:mt-2 wide:flex-row wide:items-center wide:gap-5">
          <p className="min-w-0 flex-1 text-[13px] leading-snug text-muted short:hidden">{t('Düşüşler süre ekler. Hatıra ve avantaj süreyi kısaltır. En düşük skor kazanır.')}</p>
          <button className="pixel-btn primary w-full justify-center py-2.5 text-base short:py-2 wide:w-[320px] wide:shrink-0" disabled={!ready} onClick={() => (rememberCity(LEVELS[v.level].id), onStart({ ...v, names: [v.names[0].trim(), v.names[1].trim()], terms: v.course ? { ...terms, itemBonus: 0 } : terms }))}>
            {ic(t('▶ Düelloyu Başlat'))}
          </button>
        </div>
      </div>
    </Overlay>
  )
}

/** Sıra el değiştiriyor: kim koşacak, rakip ne yaptı */
export function DuelTurn({ setup, rounds, round, turn, onGo, onQuit }: { setup: DuelSetupValue; rounds: DuelRounds; round: number; turn: 0 | 1; onGo: () => void; onQuit: () => void }) {
  const t = useT()
  const other = (1 - turn) as 0 | 1
  const rival = rounds[round]?.[other]
  const wins = duelWins(rounds)
  const level = duelLevel(setup)
  const terms = duelTerms(setup)
  const both = setup.style === 'yanyana'
  return (
    <Overlay dim>
      <div className="rise pixel-panel w-full max-w-md p-5 text-center sm:p-6 short:py-3">
        <p className="text-[13px] text-muted">
          {t('Düello')} · <span className="text-cream">{setup.course ? t(level.name) : level.name}</span> · {setup.bestOf === 1 ? t('Tek Tur') : t('{n}. Tur', { n: round + 1 })}
        </p>
        <div className="mt-3 flex items-center justify-center gap-4 short:mt-1.5">
          {([0, 1] as const).map((k) => (
            <div key={k} className={`flex flex-col items-center ${both || k === turn ? '' : 'opacity-45'}`}>
              <Portrait id={setup.heroes[k]} className={`w-[72px] short:w-[40px] ${both ? (k === 0 ? 'rotate-[-3deg]' : 'rotate-[3deg]') : k === turn ? 'rotate-[-3deg]' : ''}`} />
              <p className="mt-1 max-w-[110px] truncate font-display text-[15px] text-cream">{setup.names[k]}</p>
              {setup.bestOf > 1 && <p className="font-display text-xl text-gold">{wins[k]}</p>}
            </div>
          ))}
        </div>
        <h2 className="mt-3 font-display text-3xl text-cream short:text-2xl">{both ? t('Yan Yana Yarış') : t('Sıra Sende, {name}', { name: setup.names[turn] })}</h2>
        <p className="mt-1.5 text-[14px] text-cream/85">
          {both
            ? t('Solda {a}, sağda {b}. İkiniz de varınca skorlar karşılaştırılır.', { a: setup.names[0], b: setup.names[1] })
            : rival
            ? t('Geçilecek skor: {score} ({time}, ✕{deaths}). Rakibinin hayaleti yanında koşacak.', { score: formatTime(rival.score), time: formatTime(rival.timeMs), deaths: rival.deaths })
            : terms.penalty
            ? t('İlk koşu senin. Hızlı ol ama düşme: her düşüş {n} saniye.', { n: terms.penalty })
            : t('İlk koşu senin. Düşmek ceza değil: yalnız süre sayılır.')}
        </p>
        {/* şartlar küçük rozetler: bir bakışta ne sayılıyor */}
        <div className="mt-3 flex flex-wrap justify-center gap-1.5 short:mt-1.5">
          {termsLine(setup, t)
            .split(' · ')
            .map((p) => (
              <span key={p} className="border-2 border-line bg-ink/50 px-2 py-0.5 text-[12px] font-semibold text-cream/90">
                {p}
              </span>
            ))}
        </div>
        <p className="mt-2 text-[13px] text-muted short:hidden">{both ? t('Oyun kolu takılıysa birinci kol sola, ikinci kol sağa bağlanır. Üçten geri sayılır.') : t('Cihaz sıradaki oyuncuya geçsin. Hareket edince süre başlar.')}</p>
        <div className="mt-4 grid grid-cols-[1fr_auto] gap-2.5">
          <button className="pixel-btn primary justify-center py-2.5 text-base" onClick={onGo} autoFocus>
            {ic(t('▶ Hazırım'))}
          </button>
          <button className="pixel-btn justify-center" onClick={onQuit}>
            {t('Bitir')}
          </button>
        </div>
      </div>
    </Overlay>
  )
}

/** Düello sonu: kazanan, tur tur skorlar, rövanş */
export function DuelEnd({ setup, rounds, onRematch, onSetup, onMenu }: { setup: DuelSetupValue; rounds: DuelRounds; onRematch: () => void; onSetup: () => void; onMenu: () => void }) {
  const t = useT()
  const res = duelResult(rounds, setup.bestOf)
  const wins = duelWins(rounds)
  const level = duelLevel(setup)
  const done = rounds.filter((r) => roundWinner(r) !== null)
  // bayrak bayrak: bayrak süreleri tutulan (yan yana) son tur; son aralık bitişe dek
  const lastSplit = [...done].reverse().find((r) => r[0]!.splits?.length && r[1]!.splits?.length && r[0]!.score < DNF && r[1]!.score < DNF)
  const legs = lastSplit ? legDuel([...lastSplit[0]!.splits!, lastSplit[0]!.timeMs], [...lastSplit[1]!.splits!, lastSplit[1]!.timeMs]) : []
  return (
    <Overlay dim>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-lg flex-col p-5 text-center sm:p-6 short:max-w-[min(860px,100%)] short:grid short:grid-cols-2 short:gap-5 short:py-3 short:text-left">
        <div>
          <p className="text-[13px] text-muted">
            {t('Düello Bitti')} · <span className="text-cream">{setup.course ? t(level.name) : level.name}</span>
          </p>
          <div className="mt-3 flex items-end justify-center gap-5">
            {([0, 1] as const).map((k) => (
              <div key={k} className="relative flex flex-col items-center">
                {res.winner === k && <span className="absolute -top-4 text-2xl">👑</span>}
                <Portrait id={setup.heroes[k]} className={`w-[84px] short:w-[56px] ${res.winner === k ? 'shadow-[0_0_0_3px_#d9a441]' : res.winner === -1 ? '' : 'opacity-50 grayscale'}`} />
                <p className="mt-1 max-w-[120px] truncate font-display text-[16px] text-cream">{setup.names[k]}</p>
                {setup.bestOf > 1 && <p className="font-display text-2xl leading-none text-gold">{wins[k]}</p>}
              </div>
            ))}
          </div>
          <h2 className="mt-3 font-display text-4xl text-cream short:text-3xl">{res.winner === -1 ? t('Berabere!') : t('{name} Kazandı!', { name: setup.names[res.winner ?? 0] })}</h2>
          <p className="mt-1 text-[13px] text-muted">{termsLine(setup, t)}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 short:mt-3">
            <button className="pixel-btn primary justify-center" onClick={onRematch} autoFocus>
              {ic(t('↺ Rövanş'))}
            </button>
            <button className="pixel-btn justify-center" onClick={onSetup}>
              {t('Ayarlar')}
            </button>
            <button className="pixel-btn justify-center" onClick={onMenu}>
              {t('Menü')}
            </button>
          </div>
        </div>
        <div className="overlay-scroll mt-4 min-h-0 overflow-y-auto short:mt-0">
          <SectionTitle title={t('Tur Tur')} note={setup.bestOf > 1 ? `${wins[0]} – ${wins[1]}` : undefined} tone="var(--color-teal)" />
          <table className="mt-2 w-full text-[13px] tabular-nums">
            <thead>
              <tr className="text-[12px] text-muted">
                <th className="py-1 text-left font-bold">{t('Tur')}</th>
                <th className="truncate py-1 text-right font-bold">{setup.names[0]}</th>
                <th className="truncate py-1 text-right font-bold">{setup.names[1]}</th>
              </tr>
            </thead>
            <tbody>
              {done.map((r, i) => {
                const w = roundWinner(r)
                return (
                  <tr key={i} className={i % 2 ? '' : 'bg-panel-2/60'}>
                    <td className="px-1 py-1.5 text-left text-muted">{i + 1}</td>
                    {([0, 1] as const).map((k) => (
                      <td key={k} className={`px-1 py-1.5 text-right ${w === k ? 'font-bold text-gold' : 'text-cream/85'}`}>
                        {r[k]!.score >= DNF ? t('Bitiremedi') : formatTime(r[k]!.score)}
                        <span className="block text-[12px] font-normal text-muted">
                          {formatTime(r[k]!.timeMs)} · ✕{r[k]!.deaths}
                          {r[k]!.items ? ` · ${r[k]!.items}/3` : ''}
                        </span>
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
          {legs.length > 1 && (
            <div className="mt-4">
              <SectionTitle title={t('Bayrak Bayrak')} note={t('Aralığı kısa geçen öne çıkar')} tone="var(--color-accent)" />
              <table className="mt-2 w-full text-[13px] tabular-nums">
                <tbody>
                  {legs.map((l, i) => (
                    <tr key={i} className={i % 2 ? '' : 'bg-panel-2/60'}>
                      <td className="px-1 py-1 text-left text-muted">{i === legs.length - 1 ? t('Son') : i + 1}</td>
                      <td className={`px-1 py-1 text-right ${l.winner === 0 ? 'font-bold text-gold' : 'text-cream/85'}`}>{formatTime(l.a)}</td>
                      <td className={`px-1 py-1 text-right ${l.winner === 1 ? 'font-bold text-gold' : 'text-cream/85'}`}>{formatTime(l.b)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Overlay>
  )
}
