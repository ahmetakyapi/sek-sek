'use client'

import BtnIcon from '@/components/BtnIcon'
import { useState } from 'react'
import { ItemIcon } from '@/components/HudBits'
import { Board } from '@/components/ScoreBoard'
import { daysLeft } from '@/components/Tournament'
import { Overlay, SectionTitle, ic } from '@/components/ui'
import { CHALLENGES } from '@/game/challenges'
import { LEVELS } from '@/game/levels'
import { istanbulDay } from '@/lib/extras'
import { KUM_BANK, KUM_MAX, kumBonusMs, kumCourse, kumOrder, kumWeek, type KumMark } from '@/lib/hourglass'
import { useT } from '@/lib/i18n'
import { formatTime } from '@/lib/storage'

const secs = (ms: number) => Math.round(ms / 1000)
/** "{n} Kesit" başlığı (İngilizcede tekil ayrı) */
const kesit = (t: ReturnType<typeof useT>, n: number) => (n === 1 ? t('1 Kesit') : t('{n} Kesit', { n }))
const courseOf = (id: string) => CHALLENGES.find((c) => c.id === id)
const cityOf = (id: string) => LEVELS.find((l) => l.id === courseOf(id)?.level)

/** küçük kum saati çizimi: üst hazne `fill` oranında dolu (0-1) */
export function HourglassGlyph({ fill = 0.6, className = '' }: { fill?: number; className?: string }) {
  // üst haznede kum: hazne aşağı doğru daralır, kumun yüzeyi dolulukla iner
  const top = 6 + 14 * (1 - fill)
  const hw = (9 * (22 - top)) / 17
  return (
    <svg viewBox="0 0 32 44" className={className} aria-hidden>
      <rect x="4" y="1" width="24" height="4" rx="1.5" fill="#a8652e" stroke="#5a3418" strokeWidth="1.2" />
      <rect x="4" y="39" width="24" height="4" rx="1.5" fill="#a8652e" stroke="#5a3418" strokeWidth="1.2" />
      <path d="M7 5 C7 15 14 18 16 22 C18 18 25 15 25 5 Z" fill="#221f4a" stroke="#c9d4ff" strokeWidth="1.4" />
      <path d="M7 39 C7 29 14 26 16 22 C18 26 25 29 25 39 Z" fill="#221f4a" stroke="#c9d4ff" strokeWidth="1.4" />
      {fill > 0 && <path d={`M${16 - hw} ${top} L${16 + hw} ${top} L16 21 Z`} fill="#f2cc8f" />}
      <path d={`M9 39 Q16 ${39 - 12 * (1 - fill)} 23 39 Z`} fill="#f2cc8f" />
      <rect x="15.4" y="21" width="1.2" height="14" fill="#f2cc8f" />
    </svg>
  )
}

/**
 * Kum Saati kurulumu: haftanın kesitleri (bir tur), her birinin bankaya eklediği süre, haftanın rekoru ve sıralaması.
 * Pazar gecesi (İstanbul) yeni kesitler gelir; o hafta herkes aynı sırayı koşar.
 */
export function HourglassSetup({ mark, relaxed, player, friends, onStart, onBack }: { mark: KumMark | null | undefined; relaxed: boolean; player: string; friends: string[]; onStart: () => void; onBack: () => void }) {
  const t = useT()
  const today = istanbulDay(new Date())
  const week = kumWeek(today)
  const ids = kumOrder(week)
  const best = mark?.week === week ? mark : null
  const left = daysLeft(today)
  const [onlyFriends, setOnlyFriends] = useState(false)
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col p-4 sm:p-6 short:py-3 wide:max-w-[min(960px,100%)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-3xl leading-none text-cream short:text-2xl">
              {t('Kum Saati')}
              <span className={`border-2 px-2 py-0.5 font-mono text-[13px] font-bold leading-snug ${left === 1 ? 'border-coral/80 bg-coral/10 text-coral' : 'border-gold/70 bg-gold/10 text-gold'}`}>
                {left === 1 ? t('Bugün Son Gün') : t('{n} Gün Kaldı', { n: left })}
              </span>
            </h2>
            <p className="mt-1.5 text-[14px] text-muted max-sm:hidden short:hidden">{t('Süre bitmeden olabildiğince çok kesit tamamla.')}</p>
          </div>
          <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onBack}>
            {ic(t('← Geri'))}
          </button>
        </div>
        <div className="mt-4 grid min-h-0 flex-1 gap-4 max-sm:grid-rows-[minmax(0,1fr)_minmax(0,0.8fr)] max-sm:gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] short:mt-2 short:grid-cols-2 short:gap-3">
          <div className="flex min-h-0 flex-col gap-1.5">
            {/* kural özeti: başlangıç bankası ve tur başına azalan pay */}
            <div className="mode-tile flex shrink-0 items-center gap-2.5 px-2.5 py-2 [--tone:var(--color-coral)] short:py-1">
              <HourglassGlyph className="h-[38px] w-[28px] shrink-0" fill={0.8} />
              <span className="min-w-0">
                <span className="block font-display text-[17px] leading-tight text-cream">{t('{s} sn ile Başla', { s: secs(KUM_BANK) })}</span>
                <span className="line-clamp-2 text-[13px] leading-snug text-muted">{t('Her kesit süre kazandırır. Ek süre her turda azalır.')}</span>
              </span>
            </div>
            <ol className="overlay-scroll min-h-0 flex-1 overflow-y-auto border-2 border-line/60 bg-ink/40 pr-1 text-[14px]" aria-label={t('Haftanın Kesitleri')}>
              {ids.map((id, i) => {
                const lv = cityOf(id)
                return (
                  <li key={id} className="flex items-center justify-between gap-2 border-b border-line/40 px-2.5 py-1 last:border-b-0 short:py-0.5">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="w-5 shrink-0 text-right font-mono text-[12px] text-muted">{i + 1}.</span>
                      {lv && <ItemIcon city={lv.city} taken size={18} />}
                      <span className="min-w-0 truncate text-cream">{t(courseOf(id)?.name ?? id)}</span>
                    </span>
                    <span className="shrink-0 font-display tabular-nums text-gold" title={t('Bitince kum saatine eklenen süre')}>
                      +{secs(kumBonusMs(ids, i))} {t('sn')}
                    </span>
                  </li>
                )
              })}
            </ol>
            <div className="flex shrink-0 items-end justify-between gap-3 border-t-2 border-line px-1 pt-2">
              <span className="min-w-0 text-[13px] leading-snug text-muted">
                <strong className="block font-bold text-gold">{t('Bu Haftaki Rekorun')}</strong>
                {relaxed ? t('Rahat Mod’da rekor kaydedilmez.') : t('Mücadele rekorların ve şehir ilerlemen değişmez.')}
              </span>
              <span className="shrink-0 text-right font-display text-2xl leading-none tabular-nums text-cream">
                {best ? kesit(t, best.n) : '—'}
                {best && <span className="block text-[13px] text-muted">{formatTime(best.ms)}</span>}
              </span>
            </div>
            <button className="pixel-btn primary shrink-0 justify-center py-2 text-[15px]" onClick={onStart} autoFocus>
              {ic(t('▶ Kum Saatini Çevir'))}
            </button>
          </div>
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
            <div className="overlay-scroll mt-1 min-h-[100px] flex-1 overflow-y-auto pr-1">
              <Board kind="kumsaati" week={week} me={player} compact names={onlyFriends ? friends : undefined} />
            </div>
          </div>
        </div>
      </div>
    </Overlay>
  )
}

export interface HourglassResult {
  week: string
  ids: string[]
  splits: number[]
  ms: number
  deaths: number
  /** en çok kesite varıldı (kum bitmeden) */
  top: boolean
  best: boolean
  relaxed: boolean
}

/** Kum Saati'nin sonu: bitirilen kesit, toplam süre, kesit kesit süreler ve kazanılan süre; sıralamaya gönderim durumu */
export function HourglassEnd({
  result,
  record,
  status,
  rank,
  hata,
  loggedIn,
  onRetry,
  onSetup,
  onModes,
  onLogin,
}: {
  result: HourglassResult
  record?: KumMark | null
  status: 'idle' | 'sending' | 'sent' | 'error'
  rank: number | null
  /** gönderilemeyen skorun açıklaması (ScoreError) */
  hata?: React.ReactNode
  loggedIn: boolean
  onRetry: () => void
  onSetup: () => void
  onModes: () => void
  onLogin: () => void
}) {
  const t = useT()
  const n = result.splits.length
  const shownRecord = record?.week === result.week ? record : null
  return (
    <Overlay dim>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-lg flex-col p-6 text-center short:max-w-2xl short:p-4">
        <p className="flex items-center justify-center gap-1.5 text-[14px] font-semibold text-coral">
          <HourglassGlyph className="h-[20px] w-[15px]" fill={0} /> {t('Kum Saati')} · {result.week}
        </p>
        <h2 className="mt-2 font-display text-5xl text-cream short:text-3xl">{result.top ? t('Kum Saati Tamam') : result.best ? t('Yeni Rekor') : t('Kum Bitti')}</h2>
        <p className="mt-2 font-display text-3xl tabular-nums text-gold short:mt-1 short:text-2xl">{kesit(t, n)}</p>
        <p className="mt-1 text-[14px] text-muted">{n ? t('{time} · {deaths} düşüş', { time: formatTime(result.ms), deaths: result.deaths }) : t('İlk kesit bitmeden kum bitti. Bir daha çevir!')}</p>
        {n > 0 && (
          <ol className="overlay-scroll mt-3 min-h-0 flex-1 overflow-y-auto border-2 border-line/60 bg-ink/40 text-left text-[14px]" aria-label={t('Ara Süreler')}>
            {result.splits.map((ms, i) => (
              <li key={i} className="flex items-center justify-between gap-3 border-b border-line/40 px-3 py-1 last:border-b-0">
                <span className="min-w-0 truncate text-cream">
                  <span className="mr-2 font-mono text-[12px] text-muted">{i + 1}.</span>
                  {t(kumCourse(result.ids, i)?.name ?? '')}
                </span>
                <span className="shrink-0 font-display tabular-nums">
                  {formatTime(ms)} <span className="text-[13px] text-gold">+{secs(kumBonusMs(result.ids, i))}</span>
                </span>
              </li>
            ))}
          </ol>
        )}
        <p className="mt-2 text-[13px] text-muted">
          {result.relaxed
            ? t('Rahat Mod’da koştun: rekor yazılmadı.')
            : !n
              ? null
              : !loggedIn
                ? t('Sıralamaya girmek için giriş yap.')
                : status === 'sending'
                  ? t('Sıralamaya gönderiliyor…')
                  : hata
                    ? hata
                    : status === 'sent' && rank
                      ? t('Bu haftanın sıralamasında #{rank}', { rank })
                      : null}
          {!result.best && !result.relaxed && shownRecord && <span className="block">{t('Bu haftaki rekorun: {n} kesit · {time}', { n: shownRecord.n, time: formatTime(shownRecord.ms) })}</span>}
          {result.top && <span className="block">{t('{n} kesitin hepsini bitirdin: kum bitmeden tamam.', { n: KUM_MAX })}</span>}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 max-sm:grid-cols-2 short:mt-3">
          <button className="pixel-btn primary justify-center whitespace-nowrap max-sm:col-span-2" onClick={onRetry} autoFocus>
            {ic(t('↺ Yeniden Çevir'))}
          </button>
          {!loggedIn && n > 0 && !result.relaxed ? (
            <button className="pixel-btn justify-center" onClick={onLogin}>
              <BtnIcon kind="enter" />
              {t('Giriş Yap')}
            </button>
          ) : (
            <button className="pixel-btn justify-center" onClick={onSetup}>
              <BtnIcon kind="trophy" />
              {t('Sıralama')}
            </button>
          )}
          <button className="pixel-btn justify-center" onClick={onModes}>
            <BtnIcon kind="grid" />
            {t('Modlar')}
          </button>
        </div>
      </div>
    </Overlay>
  )
}
