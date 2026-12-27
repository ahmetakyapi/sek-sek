'use client'

import BtnIcon from '@/components/BtnIcon'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ItemIcon } from '@/components/HudBits'
import { CourseScene } from '@/components/MapThumb'
import { RankTag } from '@/components/RankTag'
import { useTilt } from '@/components/useTilt'
import { medalFor } from '@/components/medal'
import { CHALLENGE_TABS, MENU_COURSES, challengeGroup, challengeTargets, coursesIn, coursesOfTab, kindOf, nextMedal, tabOf, type ChallengeTab, type ChallengeTier } from '@/lib/challengeGuide'
import styles from './Modes.module.css'
import { Board } from '@/components/ScoreBoard'
import { MedalBadge, Overlay, SectionTitle, displayName, ic } from '@/components/ui'
import { ALL_CHALLENGES, LEGEND_UNLOCK, NIGHTMARE_UNLOCK, RAGE_COURSES, challengeLevel, challengeMedals, courseOpen, type Challenge } from '@/game/challenges'
import { ALL_LEVELS } from '@/game/levels'
import { localize, useLang, useT } from '@/lib/i18n'
import { useListRanks } from '@/lib/listRanks'
import { formatGap, formatSec, formatTime } from '@/lib/storage'

const MEDALS = ['altin', 'gumus', 'bronz'] as const

/** kademelerin görünüşü (1 Aralık 2026): renk, simge, zorluk çentiği (1-4) ve kısa tanım */
const TIERS: Record<ChallengeTier, { name: string; one: string; icon: string; color: string; pips: number; note: string }> = {
  kesit: { name: 'Kesitler', one: 'Kesit', icon: '◇', color: 'var(--color-accent-2)', pips: 1, note: 'Bayrak ve hatıra yok. En kısa sürede bitir.' },
  usta: { name: 'Usta', one: 'Usta', icon: '◆', color: 'var(--color-gold)', pips: 2, note: 'Zamanlama ve bulmaca: kısa ama kafa yoran' },
  akis: { name: 'Akış', one: 'Akış', icon: '≈', color: 'var(--color-teal)', pips: 2, note: 'Hamleleri yere inmeden üst üste yap: duvar, baca, dash, halat', },
  efsane: { name: 'Efsane', one: 'Efsane', icon: '✦', color: 'var(--color-coral)', pips: 3, note: 'Uzun, iki üç mekanik birden' },
  kabus: { name: 'Kâbus', one: 'Kâbus', icon: '✹', color: 'var(--color-nightmare)', pips: 4, note: 'En üst kademe: dinlenme yok, düşman ve ok tuzağı da yolda' },
  evren: { name: 'Evren', one: 'Evren', icon: '◐', color: 'var(--color-realm)', pips: 3, note: 'İki dünya, tek yol: Evren Kapısı Gün ile Gölge’yi değiştirir' },
  yetenek: { name: 'Yetenek', one: 'Yetenek', icon: '➶', color: 'var(--color-gold)', pips: 2, note: 'Hava Adımı ya da Çift Dash: yere inince yeteneğin yenilenir' },
  oda: { name: 'Kaçış Odası', one: 'Kaçış Odası', icon: '⌂', color: 'var(--color-teal)', pips: 3, note: 'Önce düşün, sonra koş: anahtarı bul, sandığı aç, kapıları çöz' },
}

/** dört başlığın görünüşü: renk ve simge başlığın ilk türünden */
const TABS: Record<ChallengeTab, { name: string; icon: string; color: string; pips: number }> = {
  kesit: { ...TIERS.kesit },
  usta: { ...TIERS.usta },
  efsane: { ...TIERS.efsane, pips: 4 },
  ozel: { ...TIERS.oda, name: 'Özel' },
}

/** kademe kilidi: kaç parkur gerekir, hangi kademeden (Efsane için Usta, Kâbus için Efsane) */
const NEED: Partial<Record<ChallengeTier, { from: ChallengeTier; n: number }>> = { efsane: { from: 'usta', n: LEGEND_UNLOCK }, kabus: { from: 'efsane', n: NIGHTMARE_UNLOCK }, evren: { from: 'usta', n: LEGEND_UNLOCK } }

/** kademe içi zorluk derecesinin adı */
const STAR_NAME = ['', 'Isınma', 'Zor', 'Acımasız'] as const

/** kademe içi zorluk: ★ Isınma, ★★ Zor, ★★★ Acımasız (adı ipucunda ve ekran okuyucuda) */
function Stars({ n }: { n: 0 | 1 | 2 | 3 }) {
  const t = useT()
  if (!n) return null
  return (
    <span className="ml-1.5 text-[11px] tracking-[1px] text-[var(--tone)]" title={t(STAR_NAME[n])} aria-label={t(STAR_NAME[n])}>
      {'★'.repeat(n)}
      <span className="text-cream/25">{'★'.repeat(3 - n)}</span>
    </span>
  )
}

/** zorluk çentikleri: dört çentikten kademenin kadarı dolu */
function Pips({ n, color, on }: { n: number; color: string; /** dolu sekmede: boş çentik koyu */ on?: boolean }) {
  return (
    <span className="flex items-end gap-[3px]" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="w-[4px] rounded-[1px]" style={{ height: 5 + i * 3, background: i < n ? color : on ? 'rgb(14 13 34 / 0.2)' : 'rgb(255 255 255 / 0.14)' }} />
      ))}
    </span>
  )
}

/**
 * Aynı öbekte (Kesit, Usta, Akış, Efsane, Evren, Kâbus, Yetenek, Kaçış Odası; Öfke Parkurları) listede bir sonraki açık mücadele.
 * Sıra listedekiyle aynıdır (elle çizilmiş kademelerde kolaydan zora). Bitiş ekranında "Sıradaki" (Enter) buna gider.
 */
export function nextChallenge(c: Challenge, finished: Set<string>, best: Record<string, number>): Challenge | null {
  const group = challengeGroup(c)
  const i = group.findIndex((x) => x.id === c.id)
  for (let j = i + 1; j < group.length; j++) if (courseOpen(group[j], finished, best)) return group[j]
  return null
}

export function ChallengeList({ rage, last, best, finished, player, onStart, onBack }: { /** Öfke Parkurları (RAGE_COURSES) */ rage?: boolean; /** az önce biten parkur: listeye dönünce onun başlığı açılır */ last?: string; best: Record<string, number>; finished: Set<string>; player: string; onStart: (c: Challenge) => void; onBack: () => void }) {
  const t = useT()
  const lng = useLang()
  // Mücadeleler dört başlıktır (lib/challengeGuide.ts CHALLENGE_TABS); Öfke Parkurları başlıksız tek liste, kendi rengi ve metniyle
  const list = rage ? RAGE_COURSES : MENU_COURSES
  const isOpen = (c: Challenge) => courseOpen(c, finished, best)
  const resume = useMemo(() => {
    return list.find((x) => !best[x.id] && courseOpen(x, finished, best)) ?? null
  }, [list, finished, best])
  const [selected, setPick] = useState(() => (!rage && list.find((x) => x.id === last)) || (resume ?? list.find(isOpen) ?? list[0]))
  const tab = tabOf(selected)
  const group = useMemo(() => (rage ? list : coursesOfTab(tab)), [rage, list, tab])
  const targets = useMemo(() => challengeTargets(group, finished, best), [group, finished, best])
  const [requested, setFilter] = useState<keyof typeof targets>('all')
  // Bulut birleşirse son eksik madalya da tamamlanmış olabilir.
  const filter = targets[requested].length ? requested : 'all'
  const shown = targets[filter]
  const pick = shown.includes(selected) ? selected : shown[0]
  const scroll = useRef<HTMLOListElement>(null)
  const chooseTier = (k: ChallengeTab) => {
    if (k === tab) return
    const items = coursesOfTab(k)
    setFilter('all')
    setPick(items.find((c) => isOpen(c) && !best[c.id]) ?? items.find(isOpen) ?? items[0])
  }
  // İlk açık parkur aşağıda kalabilir. Yalnız liste kayar, üst başlık ile seçim düğmeleri yerinde durur.
  useEffect(() => {
    const box = scroll.current
    const row = box?.querySelector<HTMLElement>('[aria-pressed="true"]')?.closest('li')
    if (!box || !row) return
    const reveal = () => {
      if (row.offsetTop < box.scrollTop || row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)
        box.scrollTop = row.offsetTop - Math.max(0, (box.clientHeight - row.offsetHeight) / 2)
    }
    const observer = new ResizeObserver(reveal)
    observer.observe(box)
    observer.observe(row)
    return () => observer.disconnect()
  }, [tab, filter, pick])
  const stars = (c: Challenge): 0 | 1 | 2 | 3 => {
    const kind = kindOf(c)
    const peers = coursesIn(kind)
    // kesitler, yetenek ve odalar zorluğa göre dizili değil: yıldızsız
    return !c.map || rage || kind === 'yetenek' || kind === 'oda' || peers.length < 2 ? 0 : ((Math.floor((peers.indexOf(c) * 3) / peers.length) + 1) as 1 | 2 | 3)
  }
  const medalOf = (c: Challenge) => {
    if (!best[c.id]) return null
    const thresholds = challengeMedals(c)
    return MEDALS[thresholds.findIndex((s) => best[c.id] <= s * 1000)] ?? null
  }
  const done = list.filter((c) => best[c.id]).length
  const tone = rage ? 'var(--color-coral)' : TIERS[kindOf(pick)].color
  // her mücadelenin lideri ve oyuncunun sırası: satırda, tıklamadan
  const ranks = useListRanks('mucadele', player)
  const doneIn = (k: ChallengeTier) => list.filter((c) => kindOf(c) === k && best[c.id]).length
  const lockText = (c: Challenge, lvName: string) => {
    if (!finished.has(c.level)) return t('🔒 {city} bitince açılır', { city: lvName })
    return c.tier === 'kabus' ? t('🔒 {n} Efsane Parkuru bitince açılır', { n: NIGHTMARE_UNLOCK }) : t('🔒 {n} Usta Parkuru bitince açılır', { n: LEGEND_UNLOCK })
  }
  // seçili kademenin şeridi: kilitliyse kilit ilerlemesi, açıksa madalya özeti
  const need = rage ? undefined : NEED[kindOf(pick)]
  const needHave = need ? Math.min(need.n, doneIn(need.from)) : 0
  const medals = group.reduce(
    (a, c) => {
      const m = medalOf(c)
      if (m === 'altin') a[0]++
      else if (m === 'gumus') a[1]++
      else if (m === 'bronz') a[2]++
      return a
    },
    [0, 0, 0],
  )
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col p-4 sm:p-6 short:py-3 wide:max-w-[min(1040px,100%)]" style={{ ['--tone' as string]: tone }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-3xl leading-none text-cream short:text-2xl">
              {rage ? t('Öfke Parkurları') : t('Mücadeleler')}
              <span className="flex items-center gap-2 font-mono text-[13px] font-bold text-[var(--tone)]">
                {t('{n}/{m} bitti', { n: done, m: list.length })}
                <span className="h-1 w-16 overflow-hidden rounded-full bg-ink/70" aria-hidden>
                  <span className="block h-full rounded-full bg-[var(--tone)] transition-[width] duration-500" style={{ width: `${Math.round((done / list.length) * 100)}%` }} />
                </span>
              </span>
            </h2>
            <p className={`mt-1.5 text-[14px] text-muted max-sm:hidden short:hidden ${rage ? '[@media(max-height:700px)]:hidden' : '[@media(max-height:820px)]:hidden'}`}>{rage ? t('Elle çizilmiş uzun ve acımasız parkurlar. Görünüşünü veren şehri bitirince açılır.') : t('Kısa kesitlerden Kâbus’a parkurlar, yetenekler ve kaçış odaları.')}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {done > 0 && resume && (
              <button className="pixel-btn primary max-w-[min(260px,38vw)] gap-2 px-3 max-sm:hidden" onClick={() => onStart(resume)} title={t('Kaldığın yerden devam et')}>
                <span aria-hidden>▶</span>
                <span className="min-w-0 text-left leading-tight max-sm:sr-only">
                  <span className="block text-[11px] font-semibold text-ink/80 short:hidden">{t('Kaldığın Yerden')}</span>
                  <span className="block text-[14px] font-semibold">{t(resume.name)}</span>
                </span>
              </button>
            )}
            <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onBack}>
              {ic(t('← Geri'))}
            </button>
          </div>
        </div>
        {!rage && (
          <div className="mt-2.5 grid gap-1 sm:gap-1.5 short:mt-2" style={{ gridTemplateColumns: `repeat(${CHALLENGE_TABS.length}, minmax(0, 1fr))` }} role="tablist" aria-label={t('Mücadeleler')}>
            {CHALLENGE_TABS.map(({ id: k }, i) => {
              const items = coursesOfTab(k)
              const n = items.filter((c) => best[c.id]).length
              const on = tab === k
              const T = TABS[k]
              const locked = items.every((c) => !isOpen(c))
              return (
                <button
                  key={k}
                  role="tab"
                  aria-selected={on}
                  className={`tier-tab hit min-w-0 ${on ? 'on' : ''} ${locked ? 'locked' : ''}`}
                  style={{ ['--tier' as string]: T.color }}
                  tabIndex={on ? 0 : -1}
                  onClick={() => chooseTier(k)}
                  onKeyDown={(e) => {
                    const next = { ArrowLeft: (i + CHALLENGE_TABS.length - 1) % CHALLENGE_TABS.length, ArrowRight: (i + 1) % CHALLENGE_TABS.length, Home: 0, End: CHALLENGE_TABS.length - 1 }[e.key]
                    if (next === undefined) return
                    e.preventDefault()
                    chooseTier(CHALLENGE_TABS[next].id)
                    e.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus()
                  }}
                >
                  <span className="flex min-w-0 items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-1.5 font-display text-[16px] leading-none short:text-[13px]">
                      <span className="tier-icon shrink-0" aria-hidden>
                        {locked ? '🔒' : T.icon}
                      </span>
                      <span className="truncate">{t(T.name)}</span>
                    </span>
                    <span className="hidden shrink-0 font-mono text-[12px] font-bold tabular-nums leading-none short:inline">
                      {n}/{items.length}
                    </span>
                    <span className="max-sm:hidden short:hidden">
                      <Pips n={T.pips} color={on ? 'currentColor' : T.color} on={on} />
                    </span>
                  </span>
                  <span className="mt-1.5 flex items-center gap-2 short:hidden">
                    <span className="tier-bar h-1 min-w-0 flex-1 overflow-hidden rounded-full" aria-hidden>
                      <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.round((n / items.length) * 100)}%` }} />
                    </span>
                    <span className="shrink-0 font-mono text-[12px] font-bold tabular-nums leading-none">
                      {n}/{items.length}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        )}
        {!rage && (
          <div className="tier-band mt-1.5 flex items-center gap-3 px-3 py-1.5 max-sm:hidden short:hidden [@media(max-height:700px)]:hidden" style={{ ['--tier' as string]: tone }}>
            <span className="min-w-0 flex-1 truncate text-[13px] text-cream/90">
              <strong className="font-display text-[14px] font-normal" style={{ color: tone }}>
                {TIERS[kindOf(pick)].icon} {t(TIERS[kindOf(pick)].name)}
              </strong>
              <span className="text-muted"> · {t(TIERS[kindOf(pick)].note)}</span>
            </span>
            {need && needHave < need.n ? (
              <span className="flex shrink-0 items-center gap-2 text-[12px] font-bold tabular-nums text-cream/85">
                {need.from === 'usta' ? t('Usta {n}/{m}', { n: needHave, m: need.n }) : t('Efsane {n}/{m}', { n: needHave, m: need.n })}
                <span className="flex gap-[3px]" aria-hidden>
                  {Array.from({ length: need.n }, (_, i) => (
                    <span key={i} className="h-2 w-2 rotate-45" style={{ background: i < needHave ? TIERS[need.from].color : 'rgb(255 255 255 / 0.16)' }} />
                  ))}
                </span>
              </span>
            ) : (
              <span className="flex shrink-0 items-center gap-2.5 text-[12px] font-bold tabular-nums text-cream/85" aria-label={t('Madalyalar')}>
                {(['altin', 'gumus', 'bronz'] as const).map((k, i) => (
                  <span key={k} className="flex items-center gap-1">
                    <MedalBadge medal={k} /> {medals[i]}
                  </span>
                ))}
              </span>
            )}
          </div>
        )}
        {/* geniş ekranda liste iki sütun: sol ve sağ aynı boyda biter, panel ekranı boydan boya uzamaz */}
        <div className={`${shown.length <= (filter === 'all' ? 6 : 4) ? styles.focused : ''} mt-3 grid min-h-0 flex-1 gap-4 max-sm:grid-rows-[minmax(120px,1fr)_auto] max-sm:gap-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] wide:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] short:mt-1.5 short:grid-cols-2 short:gap-3`}>
          <div className="flex min-h-0 min-w-0 flex-col gap-1.5">
            {(targets.fresh.length || targets.medals.length) > 0 && (
              <div className={styles.filters} role="group" aria-label={t('Parkur Hedefi')}>
                {([['all', 'Hepsi'], ['fresh', 'Bitmemiş'], ['medals', 'Madalyaya Yakın']] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={filter === key}
                    disabled={!targets[key].length}
                    onClick={() => {
                      if (key === filter) return
                      setFilter(key)
                      setPick(key === 'all' ? pick : targets[key][0])
                    }}
                  >
                    {t(label)} <span>{targets[key].length}</span>
                  </button>
                ))}
              </div>
            )}
            <ol ref={scroll} key={`${tab}:${filter}`} className="stagger overlay-scroll relative grid min-h-0 flex-1 content-start gap-1.5 overflow-y-auto overscroll-contain pr-1 wide:grid-cols-2">
              {shown.map((c) => {
                const lv = localize(ALL_LEVELS.find((l) => l.id === c.level)!, lng)
                const open = isOpen(c)
                const ms = best[c.id]
                const medal = medalOf(c)
                const goal = filter === 'medals' ? nextMedal(challengeMedals(c), ms) : null
                const on = pick.id === c.id
                const k = kindOf(c)
                return (
                  <li key={c.id} className="min-w-0">
                    <button
                      className={`${styles.courseTile} mode-tile course-tile grid h-full w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 py-1.5 pr-2.5 pl-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${open ? '' : 'locked'} ${on ? 'on' : ''} ${k === 'efsane' || k === 'kabus' || k === 'evren' ? 'glow' : ''}`}
                      style={{ ['--tone' as string]: rage ? tone : TIERS[k].color }}
                      aria-pressed={on}
                      onClick={() => setPick(c)}
                    >
                      <span className={`relative flex h-8 w-8 items-center justify-center rounded-full bg-panel-2 ${open ? '' : 'opacity-50 grayscale'}`}>
                        <ItemIcon city={lv.city} taken={open} size={20} />
                        <span className="course-num" aria-hidden>
                          {group.indexOf(c) + 1}
                        </span>
                      </span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center justify-between gap-x-1 gap-y-0.5">
                          <span className={`min-w-0 font-display text-[15px] leading-tight ${open ? 'text-cream' : 'text-cream/70'}`}>{t(c.name)}</span>
                          {open && <RankTag rank={ranks[c.id]} className="shrink-0" />}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                          <span className="min-w-0 text-[12px] leading-snug text-muted">
                            {open ? (!rage && TIERS[k].name !== TABS[tab].name ? `${t(TIERS[k].one)} · ${lv.name}` : lv.name) : lockText(c, lv.name)}
                            {c.power && <span className="ml-1 text-accent-2">· {t(c.power === 'step' ? 'Hava Adımı' : 'Çift Dash')}</span>}
                            {open && <Stars n={stars(c)} />}
                          </span>
                          {open && (
                            <span className="flex shrink-0 items-center gap-1.5 font-display text-[14px] leading-none tabular-nums text-cream">
                              {goal ? (
                                <span className="flex items-center gap-1.5 text-[13px] text-gold">
                                  <MedalBadge medal={MEDALS[goal.index]} /> {gapText(goal.gap, lng)}
                                </span>
                              ) : ms ? <>{medal && <MedalBadge medal={medal} />} {formatTime(ms)}</> : <span className="rounded-[4px] bg-[var(--tone)]/20 px-1.5 py-0.5 text-[11px] font-bold text-[var(--tone)]">{t('Yeni')}</span>}
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
          <div className="flex min-h-0 min-w-0 flex-col">
            <ChallengeCard c={pick} open={isOpen(pick)} cityDone={finished.has(pick.level)} best={best[pick.id]} tone={rage ? tone : TIERS[kindOf(pick)].color} badge={rage ? null : `${TIERS[kindOf(pick)].icon} ${t(TIERS[kindOf(pick)].one)}${stars(pick) ? ` · ${t(STAR_NAME[stars(pick)])}` : ''}`} onStart={() => onStart(pick)} />
            {/* sıralama sağ sütunun kalanını doldurur; içeriği paneli uzatmaz (kendi alanında kayar) */}
            <div className="mt-3 flex min-h-[150px] flex-1 flex-col max-sm:hidden short:hidden [@media(max-height:700px)]:min-h-[90px]">
              <SectionTitle title={t('Sıralama')} note={t(pick.name)} tone={tone} />
              <div className="relative mt-1 min-h-0 flex-1">
                <div className="absolute inset-0">
                  <div className="overlay-scroll h-full overflow-y-auto pr-1">
                    <Board kind="city" level={`mucadele-${pick.id}`} me={player} compact />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Overlay>
  )
}

function ChallengeCard({ c, open, cityDone, best, tone, badge, onStart }: { c: Challenge; open: boolean; cityDone: boolean; best?: number; /** kademenin rengi */ tone: string; /** görselin köşesindeki kademe etiketi */ badge: string | null; onStart: () => void }) {
  const t = useT()
  const lng = useLang()
  const lv = localize(ALL_LEVELS.find((l) => l.id === c.level)!, lng)
  const level = useMemo(() => challengeLevel(c), [c])
  const m = level.medals
  const tilt = useTilt()
  // haritadan kısa bilgiler: uzunluk, bayrak, tehlike ve zamanlamalı engeller (sağ sütun liste kadar dolu, dengeli)
  const all = level.map.join('')
  const n = (re: RegExp) => (all.match(re) ?? []).length
  const facts: Array<[string, number]> = [
    [t('Karo'), level.map[0].length],
    [t('Bayrak'), n(/F/g)],
    [t('Diken'), n(/[\^v]/g)],
    [t('Düşman'), n(/[efhcuxj]/g)],
    [t('Ok Tuzağı'), n(/[<>]/g)],
    [t('Zamanlı'), n(/[{}YMN]/g)],
  ]
  // bulmaca odası ya da yeni mekanikli parkur: düşman ve ok yerine kapı, tüy, anahtar sayılır
  // evrenli parkurda evren kapısı ve evren taşı; bantlı ya da halkalı parkurda bant ve kanat halkası
  if (/0/.test(all)) facts.splice(3, 2, [t('Evren Kapısı'), n(/0/g)], [t('Evren Taşı'), n(/[()]/g)])
  else if (/[789]/.test(all)) facts.splice(3, 2, [t('Bant'), n(/[78]/g)], [t('Kanat Halkası'), n(/9/g)])
  else if (/[1-6K]/.test(all))
    facts.splice(3, 2, [t('Işınlanma'), n(/[123]/g) / 2], [n(/4/g) ? t('Tüy') : t('Anahtar'), n(/4/g) || n(/K/g)])
  // Akış Parkuru: kartta süre madalyalarının yanında hedef zincir
  if (c.chain) facts.unshift([t('Hedef Akış'), c.chain])
  return (
    <section className={`mode-card ${styles.courseCard} p-3 short:p-2`} style={{ ['--tone' as string]: tone }}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="min-w-0 font-display text-xl leading-tight text-cream">{t(c.name)}</p>
        <p className="shrink-0 text-[13px] text-muted">{displayName(lv)}</p>
      </div>
      <div {...tilt} className={`tilt relative mt-2 short:mt-1 overflow-hidden rounded-xl ${styles.scene}`}>
        <CourseScene key={c.id} map={level.map} city={lv.city} panLabel={open ? t('Parkuru İncele') : undefined} className={`h-[clamp(72px,16vh,160px)] max-sm:h-20 ${c.power ? 'short:h-9' : 'short:h-14'}`} />
        {badge && <span className="tier-chip">{badge}</span>}
        {!open && <span className="course-lock" aria-hidden>🔒</span>}
      </div>
      {c.power ? (
        <p className="my-2 text-sm leading-snug text-cream short:my-0.5 short:text-[12.5px] short:leading-tight">{t(c.power === 'step' ? 'Hava Adımı ile havada tekrar zıpla ve dash hakkını yenile.' : 'Çift Dash ile yere inmeden bir kez daha dash at.')}</p>
      ) : <dl className={styles.facts}>
        {facts.filter(([, count]) => count > 0).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>}
      <MedalTrack key={c.id} medals={m} best={best} />
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] tabular-nums text-cream/85">
        {(
          [
            ['altin', m[0], t('Altın')],
            ['gumus', m[1], t('Gümüş')],
            ['bronz', m[2], t('Bronz')],
          ] as const
        ).map(([k, v, name]) => (
          <span key={k} className="flex items-center gap-1.5">
            <MedalBadge medal={k} /> <span className="max-sm:hidden">{name}</span> {formatSec(v)}
          </span>
        ))}
      </div>
      <div className="mt-2.5 grid grid-cols-[1fr_auto] items-center gap-3 short:mt-1">
        <button className="pixel-btn primary justify-center" disabled={!open} onClick={onStart} autoFocus>
          {ic(open ? (best ? t('▶ Yeniden Oyna') : t('▶ Oyna')) : !cityDone ? t('{city} bitince açılır', { city: lv.name }) : c.tier === 'kabus' ? t('{n} Efsane Parkuru bitince açılır', { n: NIGHTMARE_UNLOCK }) : t('{n} Usta Parkuru bitince açılır', { n: LEGEND_UNLOCK }))}
        </button>
        {best ? (
          <span className="text-right leading-none">
            <span className="block font-display text-lg tabular-nums text-cream">{formatTime(best)}</span>
            <span className="mt-1 block text-[12px] text-muted">{t('Rekorun')}</span>
          </span>
        ) : null}
      </div>
    </section>
  )
}

/**
 * Madalya çizgisi: soldan sağa süre (0 → bronzun biraz ötesi); altın, gümüş, bronz işaretleri ve oyuncunun rekoru.
 * Sıradaki madalyaya ne kadar kaldığını yazar. Rekor yoksa yalnız hedefler görünür.
 */
function MedalTrack({ medals, best }: { medals: [number, number, number]; best?: number }) {
  const t = useT()
  const lng = useLang()
  const goal = best ? nextMedal(medals, best) : null
  const max = Math.max(medals[2] * 1.15, (best ?? 0) / 1000 * 1.05)
  const at = (sec: number) => `${((sec / max) * 100).toFixed(2)}%`
  const target = goal ? (['Altına {s}', 'Gümüşe {s}', 'Bronza {s}'] as const)[goal.index] : null
  return (
    <div className="mt-2.5" aria-label={t('Madalya Çizgisi')}>
      <div className="medal-track relative h-2 rounded-full">
        {goal && <span aria-hidden className={styles.gap} style={{ left: at(medals[goal.index]), width: at(goal.gap / 1000) }} />}
        {MEDALS.map((k, i) => (
          <span key={k} className={`medal-tick ${k}`} style={{ left: at(medals[i]) }} aria-hidden />
        ))}
        {!!best && <span className={`medal-me ${styles.marker}`} style={{ left: at(best / 1000) }} aria-hidden />}
      </div>
      <p className="mt-1.5 text-[12px] tabular-nums text-muted">
        {!best ? <><span className="[@media(max-height:380px)]:hidden">{t('Rekorun yok: önce bronzu hedefle.')}</span><span className="hidden [@media(max-height:380px)]:inline">{t('Bronz')} · {formatSec(medals[2])}</span></> : goal && target ? <strong className="text-gold">{t(target, { s: gapText(goal.gap, lng) })}</strong> : <span className="font-semibold text-gold">{t('Altın senin: şimdi sıralamaya oyna.')}</span>}
      </p>
    </div>
  )
}

// Fark küçükken 0,0 sn gösterme. Bir saniyenin altında kayıttaki milisaniyeyi koru.
export function gapText(ms: number, lang: string) {
  if (ms >= 1000) return formatGap(ms / 1000, lang)
  const value = (ms / 1000).toFixed(3)
  return lang === 'en' ? `${value} s` : `${value.replace('.', ',')} sn`
}

export interface ChallengeResult {
  id: string
  timeMs: number
  deaths: number
  best: boolean
  /** önceki en iyi (yoksa ilk koşu) */
  prev?: number
  relaxed: boolean
  /** turnuva koşusuysa haftası */
  week?: string
  /** Günün Mücadelesi koşusuysa günü */
  daily?: string
}

export function ChallengeEnd({
  result,
  player,
  status,
  rank,
  hata,
  weekRank,
  onRetry,
  onList,
  onLogin,
  next,
  onNext,
}: {
  result: ChallengeResult
  player: string
  status: 'idle' | 'sending' | 'sent' | 'error'
  rank: number | null
  /** gönderilemeyen skorun açıklaması (ScoreError) */
  hata?: React.ReactNode
  /** turnuvada toplam ve sıra (üçü bitmediyse null) */
  weekRank?: { total: number; rank: number } | null
  onRetry: () => void
  onList: () => void
  onLogin: () => void
  /** aynı öbekte sıradaki açık mücadele (yoksa öbeğin sonu) */
  next?: Challenge | null
  onNext?: () => void
}) {
  const t = useT()
  const c = ALL_CHALLENGES.find((x) => x.id === result.id)!
  // kısayollar: Enter sıradaki (düğme odakta), R ya da Shift + R yeniden dene (11 Aralık 2026, kullanıcı: bitince hemen sıradakine geçilsin)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
      if (e.code === 'KeyR') {
        e.preventDefault()
        onRetry()
      } else if (e.code === 'KeyN' && next && onNext) {
        e.preventDefault()
        onNext()
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [onRetry, onNext, next])
  const level = challengeLevel(c)
  const medal = medalFor(level, result.timeMs)
  return (
    <Overlay dim>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-2xl flex-col p-5 sm:grid sm:max-w-[min(920px,100%)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:gap-6 sm:p-6 short:gap-5 short:py-3">
        <div className="flex min-w-0 flex-col">
          <p className={`text-[13px] font-bold ${result.best ? 'text-gold' : 'text-accent-2'}`}>{result.best ? t('★ Yeni Rekor') : result.week ? t('Haftalık Turnuva') : result.daily ? t('Günün Mücadelesi') : t('Mücadele')}</p>
          <h2 className="mt-1 font-display text-3xl leading-tight text-cream short:text-2xl">{t(c.name)}</h2>
          <p className="mt-3 flex items-center gap-3 font-display text-5xl leading-none tabular-nums text-cream short:mt-1.5 short:text-4xl">
            {formatTime(result.timeMs)}
            {medal && <MedalBadge medal={medal} size="lg" />}
          </p>
          <p className="mt-2 text-[13px] text-muted">
            {t('{deaths} düşüş', { deaths: result.deaths })}
            {result.prev && !result.best ? ` · ${t('Rekorun {time}', { time: formatTime(result.prev) })}` : ''}
            {result.prev && result.best ? ` · ${t('{d} daha hızlı', { d: formatTime(result.prev - result.timeMs) })}` : ''}
          </p>
          {result.relaxed && <p className="mt-1 text-[13px] text-muted">{t('Rahat Mod’da koştun: rekor yazılmadı.')}</p>}
          <p className="mt-1 text-[13px]">
            {result.relaxed ? null : !player ? (
              <button className="text-gold underline underline-offset-4" onClick={onLogin}>
                {t('Sıralamaya girmek için giriş yap')}
              </button>
            ) : status === 'sending' ? (
              <span className="text-muted">{t('Skorun kaydediliyor…')}</span>
            ) : hata ? (
              hata
            ) : status === 'sent' && result.week ? (
              weekRank ? (
                <strong className="text-gold">{t('Turnuvada toplam {time} ile {rank}. sıradasın.', { time: formatTime(weekRank.total), rank: weekRank.rank })}</strong>
              ) : (
                <span className="text-muted">{t('Üç mücadeleyi de bitirince turnuva sıralamasına girersin.')}</span>
              )
            ) : status === 'sent' && rank ? (
              <strong className="text-gold">{result.daily ? t('Bugünün sıralamasında {rank}. sıradasın.', { rank }) : t('Bu mücadelede {rank}. sıradasın.', { rank })}</strong>
            ) : null}
          </p>
          {/* parkurun kuşbakışı ve madalya hedefleri: hangisine yetiştin, sıradaki ne kadar uzakta */}
          <CourseScene map={level.map} city={ALL_LEVELS.find((l) => l.id === c.level)!.city} className="mt-3 h-[clamp(54px,13vh,132px)] rounded-xl max-sm:hidden short:hidden" />
          <div className="short:hidden"><MedalTrack medals={level.medals} best={result.timeMs} /></div>
          <dl className="mb-4 mt-2 grid grid-cols-3 gap-[2px] overflow-hidden rounded-xl border border-line bg-line/70 text-center short:hidden">
            {(
              [
                ['altin', level.medals[0], t('Altın')],
                ['gumus', level.medals[1], t('Gümüş')],
                ['bronz', level.medals[2], t('Bronz')],
              ] as const
            ).map(([k, v, name]) => {
              const got = result.timeMs <= v * 1000
              return (
                <div key={k} className={`min-w-0 px-1 py-1.5 ${got ? 'bg-panel-2' : 'bg-panel'}`}>
                  <dd className={`flex items-center justify-center gap-1.5 font-display text-[15px] leading-none tabular-nums ${got ? 'text-cream' : 'text-cream/60'}`}>
                    <MedalBadge medal={k} /> {formatSec(v)}
                  </dd>
                  <dt className="mt-1 text-[12px] text-muted">{got ? t('{m} Yetişti', { m: name }) : name}</dt>
                </div>
              )
            })}
          </dl>
          {next && onNext && (
            <button className="pixel-btn primary w-full justify-between gap-3 px-4 py-3 text-left sm:mt-auto short:mt-2 short:py-2" onClick={onNext} autoFocus aria-keyshortcuts="Enter N">
              <span className="min-w-0">
                <span className="block text-[12px] font-semibold opacity-80">{t('Sıradaki Mücadele')}</span>
                <span className="block truncate text-[17px] font-semibold">{t(next.name)}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-[15px] font-semibold">
                {t('Başla')} ▶<span className="key-cap" aria-hidden>Enter</span>
              </span>
            </button>
          )}
          <div className={`grid grid-cols-2 gap-2.5 short:mt-2 short:pt-0 ${next && onNext ? 'mt-2.5' : 'sm:mt-auto short:pt-2'}`}>
            <button className={`${styles.retry} pixel-btn justify-center whitespace-nowrap px-3 short:py-2 ${next && onNext ? '' : 'primary'}`} onClick={onRetry} autoFocus={!(next && onNext)} aria-keyshortcuts="R">
              {ic(t('↺ Yeniden Dene'))}
              <span className="key-cap ml-1" aria-hidden>R</span>
            </button>
            <button className="pixel-btn justify-center" onClick={onList}>
              <BtnIcon kind="grid" />
              {result.week ? t('Turnuva') : result.daily ? t('Modlar') : t('Mücadeleler')}
            </button>
          </div>
        </div>
        <div className="mt-4 flex min-h-0 flex-1 flex-col sm:mt-0">
          <SectionTitle title={result.week ? t('Bu Haftanın Sıralaması') : result.daily ? t('Bugünün Sıralaması') : t('Sıralama')} />
          <div className="overlay-scroll mt-1 min-h-[120px] flex-1 overflow-y-auto pr-1 sm:max-h-[min(440px,calc(100dvh-140px))]">
            {result.week ? <Board kind="turnuva" week={result.week} me={player} refresh={status === 'sent' ? 1 : 0} compact /> : result.daily ? <Board kind="gunluk-m" day={result.daily} me={player} refresh={status === 'sent' ? 1 : 0} compact /> : <Board kind="city" level={level.id} me={player} refresh={status === 'sent' ? 1 : 0} compact />}
          </div>
        </div>
      </div>
    </Overlay>
  )
}
