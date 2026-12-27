'use client'

import BtnIcon from '@/components/BtnIcon'
import { useEffect, useState } from 'react'
import { ItemIcon } from '@/components/HudBits'
import { CourseScene } from '@/components/MapThumb'
import { medalFor } from '@/components/medal'
import { Board } from '@/components/ScoreBoard'
import { MedalBadge, Overlay, SectionTitle, displayName, ic } from '@/components/ui'
import { CHALLENGES, challengeLevel, type Challenge } from '@/game/challenges'
import { ALL_LEVELS, LEVELS } from '@/game/levels'
import { LEAGUES, PICKUP_SECONDS, istanbulDay, liveTournamentRun, leagueOf, mondayOf, pickupBonusMs, shiftDay, tournamentIds, tournamentTotal, tournamentV2, tournamentWeek, type League, type TournamentMark, type TournamentRun } from '@/lib/extras'
import { localize, useLang, useT } from '@/lib/i18n'
import { freshMark } from '@/lib/listRanks'
import { formatTime } from '@/lib/storage'

/** Pazar gecesine (İstanbul) kaç gün kaldı: 1 = bugün son gün */
export function daysLeft(today: string) {
  const [y, m, d] = today.split('-').map(Number)
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return dow === 0 ? 1 : 8 - dow
}

/** Haftanın kapanışına (pazartesi 00:00, İstanbul UTC+3) kalan süre (ms) */
export const msLeft = (now: Date) => Math.max(0, Date.parse(`${shiftDay(mondayOf(istanbulDay(now)), 7)}T00:00:00+03:00`) - now.getTime())

/** Geçen haftanın ilk üçü (kürsü): turnuva ekranında görünür */
export function useLastPodium(today: string) {
  const [podium, setPodium] = useState<{ name: string; timeMs: number }[]>([])
  useEffect(() => {
    let live = true
    // pazartesi sabahı geçen haftaya hâlâ yazılır: skorunu yeni yazan taze okur
    const mark = freshMark()
    fetch(`/api/scores?${new URLSearchParams({ level: 'turnuva', week: tournamentWeek(shiftDay(today, -7)), ...(mark ? { r: mark } : {}) })}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { scores?: { name: string; timeMs: number }[] } | null) => live && setPodium((j?.scores ?? []).slice(0, 3)))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [today])
  return podium
}

/** Geçen haftanın birincisi: Modlar kartında ve turnuva ekranında görünür */
export function useLastWinner(today: string) {
  return useLastPodium(today)[0] ?? null
}

/** Üç aşamalık ilerleme: biten ✓, sıradaki altın halka, kalanlar soluk; aralarında çizgi */
function Stepper({ done, next }: { done: boolean[]; next: number }) {
  const t = useT()
  return (
    <ol className="flex items-center gap-1.5" aria-label={t('{n}/3 bitti', { n: done.filter(Boolean).length })}>
      {done.map((d, i) => (
        <li key={i} className="flex items-center gap-1.5">
          <span aria-hidden className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${d ? 'bg-teal/25 text-teal' : i === next ? 'text-gold shadow-[0_0_0_2px_var(--color-gold)]' : 'bg-white/10 text-muted'}`}>
            {d ? '✓' : i + 1}
          </span>
          {i < done.length - 1 && <span aria-hidden className={`h-0.5 w-4 ${d ? 'bg-teal/60' : 'bg-white/15'}`} />}
        </li>
      ))}
    </ol>
  )
}

interface StandRow {
  name: string
  rank: number
  total: number
  me: boolean
  timeMs: number
}
/** Turnuva 2.0'da lider ve oyuncunun satırı (lidere fark ve lig için) */
function useStanding(week: string, player: string) {
  const [rows, setRows] = useState<{ leader: StandRow | null; mine: StandRow | null }>({ leader: null, mine: null })
  useEffect(() => {
    let live = true
    const mark = freshMark()
    const q = new URLSearchParams({ level: 'turnuva', week, ...(player ? { me: player } : {}), ...(mark ? { r: mark } : {}) })
    fetch(`/api/scores?${q}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { scores?: StandRow[] } | null) => live && setRows({ leader: j?.scores?.find((r) => r.rank === 1) ?? null, mine: j?.scores?.find((r) => r.me) ?? null }))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [week, player])
  return rows
}

/** Lig rozeti: renkli elmas + ad (renk körü için ad her zaman yazar) */
export function LeagueBadge({ league, className = '' }: { league: League; className?: string }) {
  const t = useT()
  const l = LEAGUES.find((x) => x.id === league)!
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[12px] font-bold leading-none ${className}`} style={{ color: l.color, borderColor: `${l.color}99`, background: `${l.color}1a` }}>
      <span aria-hidden>◆</span>
      {t('{lig} Ligi', { lig: t(l.name) })}
    </span>
  )
}

/** "2 Gün 5 Sa" / "5 Sa 12 Dk": haftanın kapanışına kalan */
function LeftChip({ now }: { now: Date }) {
  const t = useT()
  const ms = msLeft(now)
  const h = Math.floor(ms / 3_600_000)
  const text = h >= 24 ? t('{d} Gün {h} Sa Kaldı', { d: Math.floor(h / 24), h: h % 24 }) : t('{h} Sa {m} Dk Kaldı', { h, m: Math.floor((ms % 3_600_000) / 60_000) })
  return <span className={`border-2 px-2 py-0.5 font-mono text-[13px] font-bold leading-snug ${h < 24 ? 'border-coral/80 bg-coral/10 text-coral' : 'border-gold/70 bg-gold/10 text-gold'}`}>{text}</span>
}

/** toplananların dökümü: "ham 4:12.3 · −25 sn" (dökümsüz eski kayıtta boş) */
function runNote(run: TournamentRun | undefined, t: ReturnType<typeof useT>) {
  if (!run || typeof run.raw !== 'number') return ''
  const bonus = pickupBonusMs(run)
  return `${t('ham {time}', { time: formatTime(run.raw) })}${bonus ? ` · ${t('−{s} sn', { s: bonus / 1000 })}` : ''}`
}

/**
 * Haftalık Turnuva: herkes için aynı üç aşama, pazar gecesi kapanır. 21 Aralık 2026 haftasından üç tam şehir (Turnuva 2.0:
 * net süre, lig, "Yolda"), öncesinde üç mücadele kesiti. Kilitli şehir de koşulur (turnuva herkese açık).
 */
export function TournamentHub({ mark, player, friends, onStart, onStartCity, onBack }: { mark: TournamentMark | null | undefined; player: string; friends: string[]; onStart: (c: Challenge) => void; onStartCity: (city: string, stage: number) => void; onBack: () => void }) {
  const t = useT()
  const lng = useLang()
  const now = new Date()
  const today = istanbulDay(now)
  const week = tournamentWeek(today)
  const v2 = tournamentV2(week)
  const ids = tournamentIds(week)
  const best = mark?.week === week ? mark.best : {}
  const total = tournamentTotal(mark, week)
  const winner = useLastWinner(today)
  const podium = useLastPodium(today)
  const streak = liveTournamentRun(mark, week)
  /** sağ sütunda hangi liste: sıralama ya da Yolda (üçünü bitirmeyenler) */
  const [view, setView] = useState<'rank' | 'road'>('rank')
  const stand = useStanding(week, v2 ? player : '')
  const [onlyFriends, setOnlyFriends] = useState(false)
  const left = daysLeft(today)
  /** sıradaki koşulmamış aşama: ekranın tek dolu düğmesi */
  const next = ids.findIndex((x) => !best[x])
  const league = stand.mine ? leagueOf(stand.mine.rank, stand.mine.total) : null
  const gap = stand.mine && stand.leader && stand.mine.rank > 1 ? stand.mine.timeMs - stand.leader.timeMs : null
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col p-4 sm:p-6 short:py-3 wide:max-w-[min(960px,100%)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-3xl leading-none text-cream short:text-2xl">
              {t('Haftalık Turnuva')}
              {v2 ? (
                <>
                  <LeftChip now={now} />
                  {streak > 0 && (
                    <span className="border-2 border-teal/70 bg-teal/10 px-2 py-0.5 font-mono text-[13px] font-bold leading-snug text-teal" title={t('Üç aşamayı art arda bitirdiğin hafta sayısı.')}>
                      🔥 {t('{n} Hafta Serisi', { n: streak })}
                    </span>
                  )}
                </>
              ) : (
                <span className={`border-2 px-2 py-0.5 font-mono text-[13px] font-bold leading-snug ${left === 1 ? 'border-coral/80 bg-coral/10 text-coral' : 'border-gold/70 bg-gold/10 text-gold'}`}>
                  {left === 1 ? t('Bugün Son Gün') : t('{n} Gün Kaldı', { n: left })}
                </span>
              )}
            </h2>
            <p className="mt-1.5 text-[14px] text-muted max-sm:hidden short:hidden">
              {v2
                ? t('Üç tam şehir, kolaydan zora. Her aşamada en iyi net süren sayılır: her hatıra −{h} sn, pul ve nazar −{p} sn.', { h: PICKUP_SECONDS.item, p: PICKUP_SECONDS.stamp })
                : t('Herkes aynı üç mücadelede koşar; üçünü bitirenler toplam süreyle sıralanır.')}
            </p>
            {v2 && (
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 short:hidden">
                <Stepper done={ids.map((x) => best[x] !== undefined)} next={next} />
                <span className="text-[13px] text-muted">{next >= 0 ? t('Sıradaki Aşama: {i}', { i: next + 1 }) : t('Üç aşama tamam: yeni hafta pazartesi.')}</span>
              </div>
            )}
          </div>
          <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onBack}>
            {ic(t('← Geri'))}
          </button>
        </div>
        <div className="mt-4 grid min-h-0 flex-1 gap-4 max-sm:grid-rows-[auto_minmax(0,1fr)] max-sm:gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] short:mt-2 short:grid-cols-2 short:gap-3">
          {/* sol sütun sağdaki sıralama kadar uzar: her aşama kartı eşit pay alır, altında haritanın kuşbakışı */}
          <div className="flex min-h-0 flex-col gap-1.5">
            {ids.map((id, i) => {
              const ms = best[id]
              if (v2) {
                const lv = localize(ALL_LEVELS.find((l) => l.id === id)!, lng)
                const note = runNote(mark?.week === week ? mark.detail?.[id] : undefined, t)
                return (
                  <section key={id} className={`mode-tile flex min-h-0 flex-1 flex-col px-2.5 py-2 short:py-1 ${ms !== undefined ? '[--tone:var(--color-teal)]' : '[--tone:var(--color-gold)]'}`}>
                    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-panel-2 font-display text-[15px] ${ms !== undefined ? 'text-teal shadow-[0_0_0_2px_var(--color-teal)]' : 'text-gold shadow-[0_0_0_2px_var(--color-gold)]'}`}>
                        {ms !== undefined ? '✓' : i + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-x-1.5 font-display text-[16px] leading-tight text-cream">
                          <ItemIcon city={lv.city} taken size={18} />
                          {lv.name}
                          <span className="font-mono text-[12px] font-bold text-muted">· {t(lv.difficulty)}</span>
                        </span>
                        <span className="block text-[13px] leading-tight text-muted">
                          {ms !== undefined ? (
                            <>
                              <strong className="font-semibold tabular-nums text-cream">{formatTime(ms)}</strong>
                              {note ? <span className="tabular-nums"> · {note}</span> : null}
                            </>
                          ) : (
                            <>
                              {t('{i}. Aşama', { i: i + 1 })}
                              <span className="max-sm:hidden"> · {i === next ? <strong className="font-semibold text-gold">{t('Sıradaki')}</strong> : t('henüz koşulmadı')}</span>
                            </>
                          )}
                        </span>
                      </span>
                      <button className={`pixel-btn justify-center px-3 py-1.5 text-[13px] ${i === next ? 'primary' : 'tone'}`} onClick={() => onStartCity(id, i)} autoFocus={i === next}>
                        {ic(ms !== undefined ? t('↺ Yeniden') : t('▶ Oyna'))}
                      </button>
                    </div>
                    <CourseScene map={lv.map} city={lv.city} className="mt-1.5 h-[clamp(56px,11vh,110px)] max-sm:hidden short:hidden" />
                  </section>
                )
              }
              const c = CHALLENGES.find((x) => x.id === id)!
              const lv = localize(LEVELS.find((l) => l.id === c.level)!, lng)
              const medal = ms ? medalFor(challengeLevel(c), ms) : null
              return (
                <section key={id} className={`mode-tile flex min-h-0 flex-1 flex-col px-2.5 py-2 short:py-1 ${ms ? '[--tone:var(--color-teal)]' : '[--tone:var(--color-gold)]'}`}>
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-panel-2 font-display text-[15px] ${ms ? 'text-teal shadow-[0_0_0_2px_var(--color-teal)]' : 'text-gold shadow-[0_0_0_2px_var(--color-gold)]'}`}>
                      {ms ? '✓' : i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 font-display text-[16px] leading-tight text-cream">
                        <ItemIcon city={lv.city} taken size={18} />
                        {t(c.name)}
                      </span>
                      <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted">
                        <span className="leading-tight">
                          {displayName(lv)}
                          {ms ? (
                            <>
                              {' · '}
                              <strong className="font-semibold tabular-nums text-cream">{formatTime(ms)}</strong>
                            </>
                          ) : (
                            <span className="max-sm:hidden"> · {t('henüz koşulmadı')}</span>
                          )}
                        </span>
                        {medal && <MedalBadge medal={medal} />}
                      </span>
                    </span>
                    <button className={`pixel-btn justify-center px-3 py-1.5 text-[13px] ${i === next ? 'primary' : 'tone'}`} onClick={() => onStart(c)} autoFocus={i === next}>
                      {ic(ms ? t('↺ Yeniden') : t('▶ Oyna'))}
                    </button>
                  </div>
                  <CourseScene map={challengeLevel(c).map} city={lv.city} className="mt-1.5 h-[clamp(56px,11vh,110px)] max-sm:hidden short:hidden" />
                </section>
              )
            })}
            <div className="mt-0.5 flex shrink-0 items-end justify-between gap-3 border-t-2 border-line px-1 pt-2">
              <span className="min-w-0 text-[13px] leading-snug text-muted">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <strong className="font-bold text-gold">{v2 ? t('Toplam Net Süren') : t('Toplamın')}</strong>
                  {league && <LeagueBadge league={league} />}
                </span>
                {v2 && stand.mine ? (
                  <span className="block tabular-nums">
                    {stand.mine.rank === 1 ? t('Lider sensin ({n} yolcu).', { n: stand.mine.total }) : t('{rank}. sıradasın, lidere +{gap}.', { rank: stand.mine.rank, gap: formatTime(gap ?? 0) })}
                  </span>
                ) : winner ? (
                  <span className="block">{t('Geçen haftanın birincisi: {name} ({time}).', { name: winner.name, time: formatTime(winner.timeMs) })}</span>
                ) : null}
              </span>
              <span className="shrink-0 font-display text-2xl leading-none tabular-nums text-cream">{total !== null ? formatTime(total) : `${Object.keys(best).filter((k) => ids.includes(k)).length}/3`}</span>
            </div>
          </div>
          {/* sıralama sağ sütunun boyunca (boşken de yerini tutar, iki sütun dengeli); Turnuva 2.0'da altında "Yolda" */}
          <div className="flex min-h-0 flex-col">
            <div className="flex items-center justify-between gap-2">
              <SectionTitle title={t('Bu Haftanın Sıralaması')} />
              {friends.length > 0 && (
                <div className="seg [--seg-on:var(--color-gold)]">
                  <button aria-pressed={onlyFriends} onClick={() => setOnlyFriends((v) => !v)}>
                    {onlyFriends ? '★' : '☆'} {t('Arkadaşlar')}
                  </button>
                </div>
              )}
            </div>
            {v2 && (
              <div className="seg mt-1 w-full shrink-0 [--seg-on:var(--color-gold)]" role="group" aria-label={t('Liste Seç')}>
                <button className="flex-1" aria-pressed={view === 'rank'} onClick={() => setView('rank')}>
                  {t('Sıralama')}
                </button>
                <button className="flex-1" aria-pressed={view === 'road'} onClick={() => setView('road')}>
                  {t('Yolda')} · {t('Üçünü Bitirmeyenler')}
                </button>
              </div>
            )}
            <div className="overlay-scroll mt-1 min-h-[100px] flex-1 overflow-y-auto pr-1">
              {view === 'road' && v2 ? (
                <Board kind="turnuva" week={week} extra={{ yolda: '1' }} me={player} compact names={onlyFriends ? friends : undefined} title={t('Yolda')} />
              ) : (
                <Board kind="turnuva" week={week} me={player} compact names={onlyFriends ? friends : undefined} title={t('Haftalık Turnuva')} />
              )}
            </div>
            {podium.length > 0 && (
              <p className="mt-1.5 shrink-0 border-t-2 border-line pt-1.5 text-[13px] leading-snug text-muted short:hidden">
                <strong className="font-bold text-gold">{t('Geçen Haftanın Kürsüsü')}</strong>{' '}
                {podium.map((p, i) => (
                  <span key={p.name} className="whitespace-nowrap">
                    {i > 0 ? ' · ' : ''}
                    {['①', '②', '③'][i]} <span className="text-cream">{p.name}</span> <span className="tabular-nums">{formatTime(p.timeMs)}</span>
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </div>
    </Overlay>
  )
}

/** Turnuva 2.0'da bir aşamanın bitişi */
export interface TournamentResult {
  week: string
  city: string
  /** net süre (ms): ham süre eksi toplananlar */
  net: number
  run: TournamentRun
  /** aşamanın en iyi net süresi tazelendi */
  best: boolean
  /** önceki en iyi net süre */
  prev?: number
  relaxed: boolean
}

/** Turnuva 2.0 aşama sonu: net sürenin dökümü (ham süre, −hatıra, −pul, −nazar), haftanın toplamı, lig ve sıralama */
export function TournamentEnd({ result, mark, player, status, rank, hata, weekRank, onRetry, onHub, onLogin }: { result: TournamentResult; mark: TournamentMark | null | undefined; player: string; status: 'idle' | 'sending' | 'sent' | 'error'; rank: number | null; /** gönderilemeyen skorun açıklaması (ScoreError) */ hata?: React.ReactNode; weekRank?: { total: number; rank: number; players?: number } | null; onRetry: () => void; onHub: () => void; onLogin: () => void }) {
  const t = useT()
  const lng = useLang()
  const lv = localize(ALL_LEVELS.find((l) => l.id === result.city)!, lng)
  const stage = tournamentIds(result.week).indexOf(result.city)
  const r = result.run
  const lines: [string, string][] = [
    [t('Ham Süre'), formatTime(r.raw)],
    ...(r.items ? ([[t('{n} hatıra × {s} sn', { n: r.items, s: PICKUP_SECONDS.item }), t('−{s} sn', { s: r.items * PICKUP_SECONDS.item })]] as [string, string][]) : []),
    ...(r.stamp ? ([[t('Gizli Pul'), t('−{s} sn', { s: PICKUP_SECONDS.stamp })]] as [string, string][]) : []),
    ...(r.charm ? ([[t('Nazar Boncuğu'), t('−{s} sn', { s: PICKUP_SECONDS.charm })]] as [string, string][]) : []),
  ]
  const bestMs = mark?.week === result.week ? mark.best[result.city] : undefined
  const total = tournamentTotal(mark, result.week)
  const league = weekRank?.players ? leagueOf(weekRank.rank, weekRank.players) : null
  const stats: [string, string][] = [
    ...(result.best || bestMs === undefined ? [] : ([[t('En İyin'), formatTime(bestMs)]] as [string, string][])),
    [t('Düşüş'), String(r.deaths)],
    [t('Hatıra'), `${r.items}/3`],
    [t('Toplam'), total !== null ? formatTime(total) : `${Object.keys(mark?.week === result.week ? mark.best : {}).length}/3`],
  ].slice(0, 3) as [string, string][]
  return (
    <Overlay dim>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-xl flex-col p-5 sm:p-6 short:grid short:max-w-[min(900px,100%)] short:grid-cols-2 short:gap-5 short:py-3 wide:grid wide:max-w-[min(940px,100%)] wide:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] wide:gap-7">
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="font-display text-3xl leading-none text-cream short:text-2xl">{lv.name}</h2>
            {result.best && !result.relaxed && <span className="border-2 border-gold/60 bg-gold/10 px-2 py-0.5 text-[13px] font-bold text-gold">{t('★ Aşamanın En İyisi')}</span>}
          </div>
          <p className="mt-1.5 text-[14px] text-muted">
            {t('Haftalık Turnuva')} · {t('{i}. Aşama', { i: stage + 1 })} · <span className="text-cream">{t(lv.difficulty)}</span>
          </p>
          <div className="mt-4 border-2 border-line bg-ink/40 px-4 py-3 tabular-nums short:mt-2 short:py-2">
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-[14px] font-bold text-gold">{t('Net Süre')}</span>
              <span className="font-display text-5xl leading-none text-cream short:text-4xl">{formatTime(result.net)}</span>
            </p>
            <div className="mt-2 border-t-2 border-line pt-1.5 text-[13px]">
              {lines.length > 1 ? (
                lines.map(([k, v]) => (
                  <p key={k} className="flex justify-between gap-3 py-0.5 text-cream/85">
                    <span>{k}</span>
                    <span>{v}</span>
                  </p>
                ))
              ) : (
                <p className="py-0.5 text-cream/85">{t('Hiçbir şey toplamadın: net süren ham süren kadar.')}</p>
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
          <p className="mt-3 flex min-h-[20px] flex-wrap items-center gap-x-2 gap-y-1 text-[13px] short:mt-1.5">
            {result.relaxed ? (
              <span className="text-muted">{t('Rahat Mod’da turnuva skoru yazılmaz.')}</span>
            ) : !player ? (
              <button className="text-gold underline underline-offset-4" onClick={onLogin}>
                {t('Sıralamaya girmek için giriş yap')}
              </button>
            ) : status === 'sending' ? (
              <span className="text-muted">{t('Skorun kaydediliyor…')}</span>
            ) : hata ? (
              hata
            ) : status === 'sent' ? (
              <>
                <strong className="text-gold">{weekRank ? t('Turnuvada {rank}. sıradasın.', { rank: weekRank.rank }) : rank ? t('Bu aşamada {rank}. sıradasın.', { rank }) : null}</strong>
                {league && <LeagueBadge league={league} />}
              </>
            ) : null}
          </p>
          <div className="mt-auto grid grid-cols-2 gap-2.5 pt-4 short:pt-2">
            <button className="pixel-btn primary justify-center whitespace-nowrap short:py-2" onClick={onRetry} autoFocus>
              {ic(t('↺ Yeniden Dene'))}
            </button>
            <button className="pixel-btn justify-center" onClick={onHub}>
              <BtnIcon kind="trophy" />
              {t('Turnuva')}
            </button>
          </div>
        </div>
        <div className="mt-5 flex min-h-0 flex-1 flex-col short:mt-0 wide:relative wide:mt-0">
          <SectionTitle title={t('Bu Haftanın Sıralaması')} note={t('Toplam net süre')} />
          <div className="overlay-scroll mt-2 min-h-[120px] flex-1 overflow-y-auto pr-1 wide:absolute wide:inset-x-0 wide:bottom-0 wide:top-8 wide:mt-0">
            <Board kind="turnuva" week={result.week} me={player} refresh={status === 'sent' ? 1 : 0} compact title={t('Haftalık Turnuva')} />
          </div>
        </div>
      </div>
    </Overlay>
  )
}
