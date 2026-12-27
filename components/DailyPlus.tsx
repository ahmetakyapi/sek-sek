'use client'

import BtnIcon from '@/components/BtnIcon'
import { useState } from 'react'
import { ItemIcon } from '@/components/HudBits'
import { RuleIcon } from '@/components/RuleArt'
import { Board } from '@/components/ScoreBoard'
import { Overlay, SectionTitle, ic } from '@/components/ui'
import { BOSSES } from '@/game/boss'
import { PARKUR_KINDS, PARKUR_SHORT, gunlukParkur, type ParkurKind } from '@/game/gunlukParkur'
import { cityThumb } from '@/game/paintings'
import { ALL_LEVELS, LEVELS } from '@/game/levels'
import { DAILY_RULES, dayLabel, istanbulDay, type DailyRule, type TrioMark } from '@/lib/extras'
import { DAILY_PLUS_FROM, HARVEST_DEATH_S, PLUS_HEAD, PLUS_MODES, PLUS_NAME, TWIST_MULT, harvestSeconds, isParkur, plusOpen, plusToday as plusTodayOf, type PlusMode } from '@/lib/dailyPlus'
import { localize, useLang, useT } from '@/lib/i18n'
import { formatTime } from '@/lib/storage'
import type { BoardKind } from '@/components/ScoreBoard'

/** tablo türü: çeşit → Board `kind` (sunucu anahtarı lib/dailyPlus.ts PLUS_HEAD) */
export const PLUS_BOARD = PLUS_HEAD as Record<PlusMode, BoardKind>

export const plusToday = (mode: PlusMode, day: string) => plusTodayOf(mode, day, ALL_LEVELS, LEVELS)

const bestOf = (m: TrioMark | null | undefined, day: string, mode: PlusMode) => (m?.day === day ? m[mode] : undefined)

/** Günün Çeşitleri: üstte Günün Parkurları (tek kart, üç parkur), altında dört çeşit (solda); seçili çeşidin bugünkü sıralaması (sağda). 21 Aralık 2026'dan önce kilitli */
export function PlusHub({ mark, player, onStart, onBack, initial }: { mark: TrioMark | null | undefined; player: string; onStart: (mode: PlusMode) => void; onBack: () => void; initial?: PlusMode }) {
  const t = useT()
  const lng = useLang()
  const today = istanbulDay(new Date())
  const open = plusOpen(today)
  const [sel, setSel] = useState<PlusMode>(() => initial ?? PARKUR_KINDS.find((k) => bestOf(mark, today, k) === undefined) ?? 'sabah')
  /** kartta seçili parkur: seçim başka çeşitteyse bugün bitmemiş ilk parkur */
  const parkur = isParkur(sel) ? sel : (PARKUR_KINDS.find((k) => bestOf(mark, today, k) === undefined) ?? 'sabah')
  const firstLeft = PLUS_MODES.find((m) => bestOf(mark, today, m) === undefined)
  const opens = dayLabel(DAILY_PLUS_FROM, today, lng === 'en' ? 'en' : 'tr').date
  const done = PLUS_MODES.filter((m) => bestOf(mark, today, m) !== undefined).length
  const desc = (mode: PlusMode, rule?: DailyRule): string =>
    mode === 'ayna'
      ? t('Şehir aynada: harita sağdan sola çevrilir. Serbest tekrar, en iyi süren sayılır.')
      : mode === 'boss3'
        ? t('Üç boss arka arkaya; süre ve düşüş birikir. Serbest tekrar.')
        : mode === 'cesni'
          ? t('Günün şehrine ek kural: {rule}. İstersen gir; skorun ×{m} çarpanla sayılır.', { rule: rule ? t(DAILY_RULES[rule].name) : '', m: String(TWIST_MULT).replace('.', lng === 'en' ? '.' : ',') })
          : t('Her hatıra, pul ve nazar boncuğu süreni iki kat düşürür: hatıra −{h} sn, pul ve nazar −{p} sn, düşüş +{d} sn.', { h: harvestSeconds.item, p: harvestSeconds.stamp, d: HARVEST_DEATH_S })
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col p-4 sm:p-6 short:py-3 wide:max-w-[min(960px,100%)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-3xl leading-none text-cream short:text-2xl">
              {t('Günün Çeşitleri')}
              <span className="border-2 border-gold/70 bg-gold/10 px-2 py-0.5 font-mono text-[13px] font-bold leading-snug text-gold">{open ? t('{n}/{m} bitti', { n: done, m: PLUS_MODES.length }) : t('{date} Tarihinde Açılır', { date: opens })}</span>
            </h2>
            <p className="mt-1.5 text-[14px] text-muted max-sm:hidden short:hidden">{t('Günlük Meydan Okuma’nın yanında her gün üç yeni parkur ve dört ek koşu: hepsi serbest tekrar, her günün en iyisi sıralanır.')}</p>
          </div>
          <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onBack}>
            {ic(t('← Geri'))}
          </button>
        </div>
        <div className="mt-4 grid min-h-0 flex-1 gap-4 max-sm:grid-rows-[auto_minmax(0,1fr)] max-sm:gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] short:mt-2 short:grid-cols-2 short:gap-3">
          <div className="flex min-h-0 flex-col gap-1.5">
            <ParkurCard mark={mark} today={today} open={open} kind={parkur} selected={isParkur(sel)} focus={isParkur(firstLeft)} onSelect={setSel} onStart={onStart} opens={opens} />
            {PLUS_MODES.filter((m) => !isParkur(m)).map((mode) => {
              const today1: { levelIds: string[]; rule?: DailyRule } = open ? plusToday(mode, today) : { levelIds: [] }
              const lvs = today1.levelIds.map((id) => ALL_LEVELS.find((l) => l.id === id)).filter(Boolean).map((l) => localize(l!, lng))
              const best = bestOf(mark, today, mode)
              const bosses = mode === 'boss3' ? today1.levelIds.map((id) => BOSSES[LEVELS.find((l) => l.id === id)!.city]) : []
              const first = lvs[0]
              return (
                <section key={mode} className={`mode-tile relative flex min-h-0 flex-auto flex-col overflow-hidden px-2.5 py-2 max-sm:py-1.5 short:justify-center short:py-1 ${best !== undefined ? '[--tone:var(--color-teal)]' : '[--tone:var(--color-gold)]'} ${sel === mode ? 'ring-2 ring-gold/70' : ''}`}>
                  {first && <span aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.14] bg-cover bg-center" style={{ backgroundImage: `url(${cityThumb(first.id)})` }} />}
                  <div className="relative grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2.5">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-panel-2 short:h-7 short:w-7 font-display text-[15px] ${best !== undefined ? 'text-teal shadow-[0_0_0_2px_var(--color-teal)]' : 'text-gold shadow-[0_0_0_2px_var(--color-gold)]'}`}>
                      {best !== undefined ? '✓' : first ? <ItemIcon city={first.city} taken size={20} /> : '·'}
                    </span>
                    <button className="min-w-0 text-left" onClick={() => setSel(mode)} aria-pressed={sel === mode} title={open ? `${lvs.map((l) => l.name).join(' · ')} · ${t('Sıralamayı Göster')}` : undefined}>
                      <span className="flex flex-wrap items-center gap-x-1.5 font-display text-[16px] leading-tight text-cream">
                        {t(PLUS_NAME[mode])}
                        {mode === 'cesni' && <span className="font-mono text-[12px] font-bold text-accent-2">×{String(TWIST_MULT).replace('.', lng === 'en' ? '.' : ',')}</span>}
                      </span>
                      <span className="block truncate text-[13px] leading-tight text-muted short:hidden">
                        {open ? (
                          <>
                            {mode === 'boss3' ? bosses.map((b) => (lng === 'en' ? b.nameEn : b.name)).join(' · ') : first ? first.name : ''}
                            {mode === 'cesni' && today1.rule ? (
                              <>
                                {' · '}
                                <span className="inline-block align-[-2px]">
                                  <RuleIcon rule={today1.rule} size={13} />
                                </span>{' '}
                                {t(DAILY_RULES[today1.rule].name)}
                              </>
                            ) : null}
                            {best !== undefined ? <strong className="font-semibold tabular-nums text-cream"> · {formatTime(best)}</strong> : null}
                          </>
                        ) : (
                          t('{date} Tarihinde Açılır', { date: opens })
                        )}
                      </span>
                    </button>
                    <button className={`pixel-btn justify-center px-3 py-1.5 text-[13px] short:py-1 ${best === undefined && sel === mode ? 'primary' : 'tone'}`} onClick={() => onStart(mode)} disabled={!open} autoFocus={mode === firstLeft && open}>
                      {ic(best !== undefined ? t('↺ Yeniden') : t('▶ Oyna'))}
                    </button>
                  </div>
                  <p className="relative mt-1 line-clamp-2 text-[12.5px] leading-snug text-cream/80 max-sm:hidden short:hidden" title={desc(mode, today1.rule)}>{desc(mode, today1.rule)}</p>
                </section>
              )
            })}
            <p className="shrink-0 px-1 pt-1 text-[12.5px] leading-snug text-muted max-sm:hidden short:hidden">{t('Günlük Meydan Okuma tek haklıdır; çeşitler serbest tekrardır ve sezon puanına girmez.')}</p>
          </div>
          <div className="flex min-h-0 flex-col">
            <SectionTitle title={t('Bugünün Sıralaması')} note={t(PLUS_NAME[sel])} />
            <div className="overlay-scroll mt-1 min-h-[100px] flex-1 overflow-y-auto pr-1">
              {open ? <Board kind={PLUS_BOARD[sel]} day={today} me={player} compact /> : <p className="mt-3 text-[14px] text-muted">{t('Çeşitler açıldığında sıralama burada görünür.')}</p>}
            </div>
          </div>
        </div>
      </div>
    </Overlay>
  )
}

/** Günün Parkurları: bugün üretilen üç harita (Sabah, Öğle, Gece) tek kartta; sekme parkuru seçer, düğme oynatır */
function ParkurCard({ mark, today, open, kind, selected, focus, onSelect, onStart, opens }: { mark: TrioMark | null | undefined; today: string; open: boolean; kind: ParkurKind; selected: boolean; focus: boolean; onSelect: (m: PlusMode) => void; onStart: (m: PlusMode) => void; opens: string }) {
  const t = useT()
  const lng = useLang()
  const cities = open ? plusToday(kind, today).levelIds.map((id) => localize(ALL_LEVELS.find((l) => l.id === id)!, lng)) : []
  const best = bestOf(mark, today, kind)
  const left = PARKUR_KINDS.filter((k) => bestOf(mark, today, k) === undefined).length
  const gold = open ? gunlukParkur(kind, today).gold! : 0
  const names = cities.map((c) => c.name).join(' · ')
  return (
    <section className={`mode-tile relative flex min-h-0 flex-auto flex-col overflow-hidden px-2.5 py-2 max-sm:py-1.5 short:justify-center short:py-1 ${left ? '[--tone:var(--color-gold)]' : '[--tone:var(--color-teal)]'} ${selected ? 'ring-2 ring-gold/70' : ''}`}>
      {cities[0] && <span aria-hidden className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.14]" style={{ backgroundImage: `url(${cityThumb(cities[0].id)})` }} />}
      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5">
        <div className="min-w-0">
          <p className="font-display text-[16px] leading-tight text-cream short:hidden">{t('Günün Parkurları')}</p>
          <div className="seg mt-1 flex short:mt-0" role="group" aria-label={t('Günün Parkurları')}>
            {PARKUR_KINDS.map((k) => (
              <button key={k} className="flex-1 whitespace-nowrap px-1.5 text-[13px]" aria-pressed={selected && k === kind} title={t(PLUS_NAME[k])} onClick={() => onSelect(k)}>
                {bestOf(mark, today, k) !== undefined ? <span className="mr-1 text-teal">✓</span> : null}
                {t(PARKUR_SHORT[k])}
              </button>
            ))}
          </div>
        </div>
        <button className={`pixel-btn justify-center px-3 py-1.5 text-[13px] short:py-1 ${best === undefined && selected ? 'primary' : 'tone'}`} onClick={() => onStart(kind)} disabled={!open} autoFocus={focus && open}>
          {ic(best !== undefined ? t('↺ Yeniden') : t('▶ Oyna'))}
        </button>
      </div>
      <p className="relative mt-1 shrink-0 truncate text-[13px] leading-tight text-muted short:hidden" title={names}>
        {open ? names : t('{date} Tarihinde Açılır', { date: opens })}
      </p>
      {open && (
        <p className="relative mt-0.5 shrink-0 text-[12.5px] leading-snug text-cream/80 short:hidden">
          <span className="text-gold">{t('Altın')} {formatTime(gold * 1000)}</span>
          {best !== undefined ? <strong className="font-semibold tabular-nums text-cream"> · {t('En İyi')} {formatTime(best)}</strong> : <span className="max-sm:hidden"> · {t('Bu harita yalnız bugün var; yarın üç yenisi gelir.')}</span>}
        </p>
      )}
    </section>
  )
}

/** Çeşit bitişi: skorun dökümü, bugünün en iyisi, sıralama ve sıradaki çeşit */
export interface PlusResult {
  mode: PlusMode
  day: string
  /** sıralanan skor (ms) */
  scoreMs: number
  /** ham süre (ms; Boss Üçlüsü'nde toplam) */
  timeMs: number
  deaths: number
  found: number
  stamp?: boolean
  charm?: boolean
  /** bugünün en iyisi tazelendi */
  best: boolean
  /** bugünün en iyisi (bu koşu dahil) */
  bestMs: number
  /** Rahat Mod: skor yazılmaz */
  relaxed?: boolean
}

export function PlusEnd({ result, player, status, rank, hata, onRetry, onHub, onNext, nextName, onModes, onLogin }: { result: PlusResult; player: string; status: 'idle' | 'sending' | 'sent' | 'error'; rank: number | null; /** gönderilemeyen skorun açıklaması (SkorHatasi) */ hata?: React.ReactNode; onRetry: () => void; onHub: () => void; onNext?: () => void; nextName?: string; onModes: () => void; onLogin: () => void }) {
  const t = useT()
  const lng = useLang()
  const { mode, day } = result
  const today = plusToday(mode, day)
  const lvs = today.levelIds.map((id) => localize(ALL_LEVELS.find((l) => l.id === id)!, lng))
  const bosses = mode === 'boss3' ? today.levelIds.map((id) => BOSSES[LEVELS.find((l) => l.id === id)!.city]) : []
  // skorun hesabı: yalnız Çeşni ve Hasat'ta ham süreden farklıdır
  const lines: [string, string][] = []
  if (mode === 'hasat') {
    lines.push([t('Ham Süre'), formatTime(result.timeMs)])
    if (result.deaths) lines.push([t('{n} düşüş × {s} sn', { n: result.deaths, s: HARVEST_DEATH_S }), t('+{s} sn', { s: result.deaths * HARVEST_DEATH_S })])
    if (result.found) lines.push([t('{n} hatıra × {s} sn', { n: result.found, s: harvestSeconds.item }), t('−{s} sn', { s: result.found * harvestSeconds.item })])
    if (result.stamp) lines.push([t('Gizli Pul'), t('−{s} sn', { s: harvestSeconds.stamp })])
    if (result.charm) lines.push([t('Nazar Boncuğu'), t('−{s} sn', { s: harvestSeconds.charm })])
  } else if (mode === 'cesni') {
    lines.push([t('Net Süre'), formatTime(Math.round(result.scoreMs / TWIST_MULT))], [t('Çeşni Çarpanı'), `×${String(TWIST_MULT).replace('.', lng === 'en' ? '.' : ',')}`])
  }
  const stats: [string, string][] = [
    ...(result.best ? [] : ([[t('Bugünün En İyisi'), formatTime(result.bestMs)]] as [string, string][])),
    ...(isParkur(mode) ? ([[t('Altın'), formatTime(gunlukParkur(mode, day).gold! * 1000)]] as [string, string][]) : []),
    [t('Düşüş'), String(result.deaths)],
    ...(mode === 'cesni' || mode === 'hasat' ? ([[t('Hatıra'), `${result.found}/3`]] as [string, string][]) : []),
  ].slice(0, 3) as [string, string][]
  return (
    <Overlay dim>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-xl flex-col p-5 sm:p-6 short:grid short:max-w-[min(900px,100%)] short:grid-cols-2 short:gap-5 short:py-2 wide:grid wide:max-w-[min(940px,100%)] wide:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] wide:gap-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="font-display text-3xl leading-none text-cream short:text-2xl">{t(PLUS_NAME[mode])}</h2>
            {result.best && !result.relaxed && <span className="border-2 border-gold/60 bg-gold/10 px-2 py-0.5 text-[13px] font-bold text-gold">{t('★ Bugünün En İyisi')}</span>}
          </div>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[14px] text-muted">
            {t('Günün Çeşitleri')} ·{' '}
            <span className="text-cream">{mode === 'boss3' ? bosses.map((b) => (lng === 'en' ? b.nameEn : b.name)).join(' · ') : lvs.map((l) => l.name).join(' · ')}</span>
            {mode === 'cesni' && today.rule ? (
              <span className="flex items-center gap-1 text-accent-2">
                <RuleIcon rule={today.rule} size={15} /> {t(DAILY_RULES[today.rule].name)}
              </span>
            ) : null}
          </p>
          <div className="mt-4 border-2 border-line bg-ink/40 px-4 py-3 tabular-nums short:mt-1.5 short:py-1">
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-[14px] font-bold text-gold">{mode === 'cesni' || mode === 'hasat' ? t('Skor') : t('Süre')}</span>
              <span className="font-display text-5xl leading-none text-cream short:text-4xl">{formatTime(result.scoreMs)}</span>
            </p>
            {lines.length > 0 && (
              <div className="mt-2 border-t-2 border-line pt-1.5 text-[13px] short:mt-1 short:pt-1 short:leading-tight">
                {lines.map(([k, v]) => (
                  <p key={k} className="flex justify-between gap-3 py-0.5 text-cream/85 short:py-0">
                    <span>{k}</span>
                    <span>{v}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
          <div className={`mt-2 grid gap-2 short:hidden ${stats.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {stats.map(([k, v]) => (
              <div key={k} className="opt-card px-2 py-2 text-center">
                <p className="font-display text-lg leading-none tabular-nums text-cream">{v}</p>
                <p className="mt-1 text-[12px] leading-tight text-muted">{k}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 min-h-[20px] text-[13px] max-sm:mt-2 short:mt-1">
            {result.relaxed ? (
              <span className="text-muted">{t('Rahat Mod’da skor sıralamaya yazılmaz.')}</span>
            ) : !player ? (
              <button className="text-gold underline underline-offset-4" onClick={onLogin}>
                {t('Sıralamaya girmek için giriş yap')}
              </button>
            ) : status === 'sending' ? (
              <span className="text-muted">{t('Skorun kaydediliyor…')}</span>
            ) : hata ? (
              hata
            ) : status === 'sent' && rank ? (
              <strong className="text-gold">{t('Bugünün sıralamasında {rank}. sıradasın.', { rank })}</strong>
            ) : null}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2.5 short:mt-2">
            <button className="pixel-btn primary justify-center whitespace-nowrap short:py-2" onClick={onRetry} autoFocus>
              {ic(t('↺ Yeniden Dene'))}
            </button>
            <button className="pixel-btn justify-center whitespace-nowrap max-sm:px-2 max-sm:text-[14px]" onClick={onNext ?? onHub}>
              <BtnIcon kind="grid" />
              {onNext && nextName ? (
                <span>
                  <span className="max-sm:sr-only">{t('Sıradaki')}: </span>
                  {nextName} ›
                </span>
              ) : (
                t('Çeşitler')
              )}
            </button>
          </div>
          <button className="mt-2 w-full text-center text-[13px] text-muted underline short:mt-0.5 underline-offset-4" onClick={onModes}>
            {t('Modlar')}
          </button>
        </div>
        <div className="mt-5 flex min-h-0 flex-1 max-sm:mt-3 flex-col short:mt-0 wide:relative wide:mt-0">
          <SectionTitle title={t('Bugünün Sıralaması')} note={t(PLUS_NAME[mode])} />
          <div className="overlay-scroll mt-2 min-h-[120px] flex-1 overflow-y-auto pr-1 wide:absolute wide:inset-x-0 wide:bottom-0 wide:top-8 wide:mt-0">
            <Board kind={PLUS_BOARD[mode]} day={day} me={player} refresh={status === 'sent' ? 1 : 0} compact />
          </div>
        </div>
      </div>
    </Overlay>
  )
}

