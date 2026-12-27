'use client'

import BtnIcon from '@/components/BtnIcon'
import { SetupHead } from '@/components/Modes'
import { Overlay, ic } from '@/components/ui'
import { ALL_CHALLENGES, LEGEND_UNLOCK, MASTER_COURSES, NIGHTMARE_UNLOCK, courseOpen } from '@/game/challenges'
import { LEVELS } from '@/game/levels'
import { CHAIN_TIERS, chainCourses, tierCourses, type ChainMark, type ChainMarks, type ChainTier } from '@/lib/chain'
import { localize, useLang, useT } from '@/lib/i18n'
import { formatTime } from '@/lib/storage'

/** kademelerin görünüşü: Mücadeleler'deki renk ve simgeyle aynı */
export const CHAIN_LOOK: Record<ChainTier, { name: string; icon: string; color: string }> = {
  usta: { name: 'Usta', icon: '◆', color: 'var(--color-gold)' },
  efsane: { name: 'Efsane', icon: '✦', color: 'var(--color-coral)' },
  kabus: { name: 'Kâbus', icon: '✹', color: 'var(--color-nightmare)' },
}

const courseName = (id: string) => ALL_CHALLENGES.find((c) => c.id === id)?.name ?? id

/**
 * Parkur Zinciri kurulumu: üç kademe kartı (Usta, Efsane, Kâbus). Kart, kademenin açık parkurlarını sırayla, rekoru ve
 * kilitliyse nasıl açılacağını söyler; basınca zincir başlar.
 */
export function ChainSetup({ best, finished, marks, relaxed, onStart, onBack }: { best: Record<string, number>; finished: Set<string>; marks: ChainMarks; relaxed: boolean; onStart: (tier: ChainTier) => void; onBack: () => void }) {
  const t = useT()
  const lng = useLang()
  const isOpen = (c: (typeof MASTER_COURSES)[number]) => courseOpen(c, finished, best)
  const done = (tier: ChainTier) => tierCourses(tier, MASTER_COURSES).filter((c) => best[c.id]).length
  const tiers = CHAIN_TIERS.filter((k) => tierCourses(k, MASTER_COURSES).length > 0)
  /** kapalı kademenin kilidi: önceki kademeden kaç parkur gerekir, yoksa ilk parkurun şehri */
  const lockText = (tier: ChainTier) => {
    if (tier === 'efsane' && done('usta') < LEGEND_UNLOCK) return t('🔒 {n} Usta Parkuru bitince açılır ({k}/{n})', { n: LEGEND_UNLOCK, k: done('usta') })
    if (tier === 'kabus' && done('efsane') < NIGHTMARE_UNLOCK) return t('🔒 {n} Efsane Parkuru bitince açılır ({k}/{n})', { n: NIGHTMARE_UNLOCK, k: done('efsane') })
    const first = tierCourses(tier, MASTER_COURSES)
      .map((c) => LEVELS.findIndex((l) => l.id === c.level))
      .filter((i) => i >= 0)
      .sort((a, b) => a - b)[0]
    return t('🔒 {city} bitince açılır', { city: localize(LEVELS[first], lng).name })
  }
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col p-4 sm:p-6 short:py-3">
        <SetupHead title={t('Parkur Zinciri')} note={t('Açık parkurları sırayla bitir. Tüm zincir için beş canın var.')} onBack={onBack} />
        <div className="overlay-scroll mt-3 grid min-h-0 flex-1 content-start gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 short:mt-2 short:gap-2">
          {tiers.map((k) => {
            const L = CHAIN_LOOK[k]
            const all = tierCourses(k, MASTER_COURSES)
            const open = chainCourses(k, MASTER_COURSES, isOpen)
            const mark = marks[k]
            const locked = open.length === 0
            return (
              <button
                key={k}
                className={`mode-tile flex min-w-0 flex-col gap-1.5 p-3 text-left short:gap-1 short:p-2.5 ${locked ? 'locked' : ''}`}
                style={{ ['--tone' as string]: L.color }}
                aria-disabled={locked}
                data-chain={k}
                onClick={() => !locked && onStart(k)}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 font-display text-[20px] leading-none short:text-[17px]" style={{ color: L.color }}>
                    <span aria-hidden>{L.icon}</span>
                    <span className="truncate">{t(L.name)}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[12px] font-bold tabular-nums text-cream/85">{t('{n}/{m} Açık', { n: open.length, m: all.length })}</span>
                </span>
                {locked ? (
                  <span className="text-[13px] leading-snug text-muted">{lockText(k)}</span>
                ) : (
                  <span className="chain-itinerary" title={open.map((c) => t(c.name)).join(' → ')}>
                    {open.map((course, i) => (
                      <span key={course.id} className="flex items-center gap-2">
                        <span className="w-5 shrink-0 text-center text-[11px] font-bold tabular-nums">{i + 1}</span>
                        <span>{t(course.name)}</span>
                      </span>
                    ))}
                  </span>
                )}
                <span className="mt-auto flex items-baseline justify-between gap-2 border-t-2 border-line/50 pt-1.5 text-[13px] short:pt-1">
                  <span className="text-muted">{t('Rekor')}</span>
                  <strong className="font-display text-[16px] font-normal tabular-nums text-cream">{mark ? `${formatTime(mark.ms)} · ♥${mark.lives}` : '—'}</strong>
                </span>
                {mark && <span className="text-[12px] text-muted">{t('{n} parkurluk zincir', { n: mark.n })}</span>}
                {!locked && <span className="pixel-btn primary mt-1 w-full justify-center py-1.5 text-[14px]">{ic(t('▶ Zinciri Başlat'))}</span>}
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-[13px] leading-snug text-muted short:mt-2 short:text-[12px]">
          {t('Düşünce bir can kaybedip son bayrağa dönersin.')} {relaxed ? t('Rahat Mod’da rekor kaydedilmez.') : t('Mücadele rekorların ve şehir ilerlemen değişmez.')}
        </p>
      </div>
    </Overlay>
  )
}

export interface ChainResult {
  tier: ChainTier
  ids: string[]
  splits: number[]
  ms: number
  lives: number
  deaths: number
  /** can bitti: zincir koptu (koptuğu parkur `splits.length`) */
  broken: boolean
  best: boolean
  relaxed: boolean
}

/** Zincirin sonu: toplam süre, kalan can, parkur parkur ara süreler; koptuysa kaçıncı parkurda */
export function ChainEnd({ result, record, onRetry, onSetup, onModes }: { result: ChainResult; record?: ChainMark; onRetry: () => void; onSetup: () => void; onModes: () => void }) {
  const t = useT()
  const L = CHAIN_LOOK[result.tier]
  const at = result.splits.length
  return (
    <Overlay dim>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-lg flex-col p-6 text-center short:max-w-2xl short:p-4">
        <p className="text-[14px] font-semibold" style={{ color: L.color }}>
          {L.icon} {t('Parkur Zinciri')} · {t(L.name)}
        </p>
        <h2 className="mt-2 font-display text-5xl text-cream short:text-3xl">{result.broken ? t('Zincir Koptu') : result.best ? t('Yeni Rekor') : t('Zincir Tamam')}</h2>
        <p className="mt-2 font-display text-3xl tabular-nums text-gold short:mt-1 short:text-2xl">{formatTime(result.ms)}</p>
        <p className="mt-1 text-[14px] text-muted">
          {result.broken
            ? t('{i}. parkurda koptu: {name}', { i: at + 1, name: t(courseName(result.ids[at] ?? '')) })
            : t('{n} parkur · ♥{lives} kaldı · {deaths} düşüş', { n: result.ids.length, lives: result.lives, deaths: result.deaths })}
        </p>
        <ol className="overlay-scroll mt-3 min-h-0 flex-1 overflow-y-auto border-2 border-line/60 bg-ink/40 text-left text-[14px]" aria-label={t('Ara Süreler')}>
          {result.ids.map((id, i) => (
            <li key={id} className={`flex items-center justify-between gap-3 border-b border-line/40 px-3 py-1 last:border-b-0 ${i > at || (result.broken && i === at) ? 'text-muted' : 'text-cream'}`}>
              <span className="min-w-0 truncate">
                <span className="mr-2 font-mono text-[12px] text-muted">{i + 1}.</span>
                {t(courseName(id))}
              </span>
              <span className="shrink-0 font-display tabular-nums">{i < at ? formatTime(result.splits[i]) : result.broken && i === at ? '✕' : '—'}</span>
            </li>
          ))}
        </ol>
        {result.relaxed && <p className="mt-2 text-[13px] text-muted">{t('Rahat Mod’da koştun: rekor yazılmadı.')}</p>}
        {!result.best && !result.relaxed && record && <p className="mt-2 text-[13px] text-muted">{t('Rekor: {time} · ♥{lives} · {n} parkur', { time: formatTime(record.ms), lives: record.lives, n: record.n })}</p>}
        <div className="mt-4 grid grid-cols-3 gap-2 max-sm:grid-cols-2 short:mt-3">
          <button className="pixel-btn primary justify-center whitespace-nowrap max-sm:col-span-2" onClick={onRetry} autoFocus>
            {ic(t('↺ Yeniden Oyna'))}
          </button>
          <button className="pixel-btn justify-center" onClick={onSetup}>
            <BtnIcon kind="grid" />
            {t('Kademeler')}
          </button>
          <button className="pixel-btn justify-center" onClick={onModes}>
            <BtnIcon kind="grid" />
            {t('Modlar')}
          </button>
        </div>
      </div>
    </Overlay>
  )
}
