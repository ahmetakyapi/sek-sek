'use client'

import { useState } from 'react'
import { ItemIcon } from '@/components/HudBits'
import { CourseScene } from '@/components/MapThumb'
import { RuleIcon } from '@/components/RuleArt'
import { Board } from '@/components/ScoreBoard'
import { daysLeft } from '@/components/Tournament'
import { Overlay, SectionTitle, ic } from '@/components/ui'
import { LEVELS } from '@/game/levels'
import { DAILY_RULES, istanbulDay } from '@/lib/extras'
import { eventFor, eventTotal, mondayOf, type EventMark } from '@/lib/gorevler'
import { localize, useLang, useT } from '@/lib/i18n'
import { formatTime } from '@/lib/storage'

/**
 * Haftanın Etkinliği: her hafta bir Sinir Bozucu kuralı ve kuralın kanıtlandığı üç şehir. Herkese açık (kilitli şehir de
 * koşulur); üçünü bitirenler toplam skorla haftalık sıralamaya girer. Pazar gecesi (İstanbul) yeni kural ve şehirler gelir.
 */
export function EventHub({ mark, player, friends, onStart, onBack }: { mark: EventMark | null | undefined; player: string; friends: string[]; onStart: (city: string) => void; onBack: () => void }) {
  const t = useT()
  const lng = useLang()
  const today = istanbulDay(new Date())
  const ev = eventFor(mondayOf(today))
  const rule = DAILY_RULES[ev.rule]
  const best = mark?.week === ev.week ? mark.best : {}
  const total = eventTotal(mark, ev)
  const [onlyFriends, setOnlyFriends] = useState(false)
  const left = daysLeft(today)
  const next = ev.cities.findIndex((c) => best[c] === undefined)
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col p-4 sm:p-6 short:py-3 wide:max-w-[min(960px,100%)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-3xl leading-none text-cream short:text-2xl">
              {t('Haftanın Etkinliği')}
              <span className={`border-2 px-2 py-0.5 font-mono text-[13px] font-bold leading-snug ${left === 1 ? 'border-coral/80 bg-coral/10 text-coral' : 'border-gold/70 bg-gold/10 text-gold'}`}>
                {left === 1 ? t('Bugün Son Gün') : t('{n} Gün Kaldı', { n: left })}
              </span>
            </h2>
            <p className="mt-1.5 text-[14px] text-muted max-sm:hidden short:hidden">{t('Bu haftanın kuralıyla üç şehir; üçünü bitirenler toplam skorla sıralanır.')}</p>
          </div>
          <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onBack}>
            {ic(t('← Geri'))}
          </button>
        </div>
        <div className="mt-4 grid min-h-0 flex-1 gap-4 max-sm:grid-rows-[auto_minmax(0,1fr)] max-sm:gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] short:mt-2 short:grid-cols-2 short:gap-3">
          <div className="flex min-h-0 flex-col gap-1.5">
            {/* haftanın kuralı: simgesi, adı ve ne yaptığı */}
            <div className="mode-tile flex shrink-0 items-center gap-2.5 px-2.5 py-2 [--tone:var(--color-coral)] short:py-1">
              <RuleIcon rule={ev.rule} size={34} />
              <span className="min-w-0">
                <span className="block font-display text-[17px] leading-tight text-cream">{t(rule.name)}</span>
                <span className="line-clamp-2 text-[13px] leading-snug text-muted">{t(rule.text)}</span>
              </span>
            </div>
            {ev.cities.map((id, i) => {
              const lv = localize(LEVELS.find((l) => l.id === id)!, lng)
              const ms = best[id]
              return (
                <section key={id} className={`mode-tile flex min-h-0 flex-1 flex-col px-2.5 py-2 short:shrink-0 short:justify-center short:py-0.5 ${ms !== undefined ? '[--tone:var(--color-teal)]' : '[--tone:var(--color-gold)]'}`}>
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-panel-2 font-display text-[15px] short:h-7 short:w-7 ${ms !== undefined ? 'text-teal shadow-[0_0_0_2px_var(--color-teal)]' : 'text-gold shadow-[0_0_0_2px_var(--color-gold)]'}`}>
                      {ms !== undefined ? '✓' : i + 1}
                    </span>
                    <span className="min-w-0 short:flex short:items-center short:gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 font-display text-[16px] leading-tight text-cream">
                        <ItemIcon city={lv.city} taken size={18} />
                        <span className="truncate">{lv.name}</span>
                      </span>
                      <span className={`block truncate text-[13px] text-muted ${ms === undefined ? 'short:hidden' : ''}`}>
                        {ms !== undefined ? <strong className="font-semibold tabular-nums text-cream">{formatTime(ms)}</strong> : t('henüz koşulmadı')}
                      </span>
                    </span>
                    <button className={`pixel-btn justify-center px-3 py-1.5 text-[13px] short:py-1 ${i === next ? 'primary' : 'tone'}`} onClick={() => onStart(id)} autoFocus={i === next}>
                      {ic(ms !== undefined ? t('↺ Yeniden') : t('▶ Oyna'))}
                    </button>
                  </div>
                  <CourseScene map={LEVELS.find((l) => l.id === id)!.map} city={lv.city} className="mt-1.5 h-[clamp(48px,9vh,96px)] max-sm:hidden short:hidden" />
                </section>
              )
            })}
            <div className="mt-0.5 flex shrink-0 items-end justify-between gap-3 border-t-2 border-line px-1 pt-2 short:items-center short:pt-1">
              <span className="min-w-0 text-[13px] leading-snug text-muted">
                <strong className="block font-bold text-gold">{t('Toplamın')}</strong>
                <span className="short:hidden">{t('Her şehir sezon puanı da getirir.')}</span>
              </span>
              <span className="shrink-0 font-display text-2xl leading-none tabular-nums text-cream">{total !== null ? formatTime(total) : `${ev.cities.filter((c) => best[c] !== undefined).length}/3`}</span>
            </div>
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
              <Board kind="etkinlik" week={ev.week} me={player} compact names={onlyFriends ? friends : undefined} />
            </div>
          </div>
        </div>
      </div>
    </Overlay>
  )
}
