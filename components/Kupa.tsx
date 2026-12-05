'use client'

import { useState } from 'react'
import { SetupHead } from '@/components/Modes'
import { Overlay, ic } from '@/components/ui'
import { BOSSES } from '@/game/boss'
import { CHALLENGES } from '@/game/challenges'
import { LEVELS } from '@/game/levels'
import { localize, useLang, useT } from '@/lib/i18n'
import { KUPA_NEED, KUPA_SILVER, MEDAL_NAME, REGIONS, kupaCities, kupaLegs, kupaTally, regionById, type KupaLeg, type KupaMark, type KupaMarks, type KupaMedal, type RegionId } from '@/lib/kupa'
import { formatTime } from '@/lib/storage'
import { ILLER } from '@/scripts/iller'

/** madalya renkleri (Altın, Gümüş, Bronz) */
export const MEDAL_COLOR: Record<KupaMedal, string> = { 3: '#ffcc66', 2: '#d5dcef', 1: '#d79a62' }

/** şehrin mücadele kesiti: CHALLENGES'tan ilki */
const kesitOf = (id: string) => CHALLENGES.find((c) => c.level === id)?.id

/** bölgenin bugünkü ayakları (bitirilmiş, TASLAK olmayan şehirlerden) */
export const regionLegs = (region: RegionId, finished: (id: string) => boolean) => kupaLegs(kupaCities(region, LEVELS, finished, kesitOf))

/** ayağın görünen adı: boss'un ya da kesitin adı */
function useLegName() {
  const t = useT()
  const lng = useLang()
  return (leg: KupaLeg) => {
    if (leg.kind === 'kesit') return t(CHALLENGES.find((c) => c.id === leg.id)?.name ?? leg.id)
    const lv = LEVELS.find((l) => l.id === leg.level)
    const b = lv && BOSSES[lv.city]
    return b ? (lng === 'en' ? b.nameEn : b.name) : leg.level
  }
}

/** Kupa simgesi: kulplu kupa, kaide ve yıldız; renk madalyadan (Modlar kutucuğu ve sonuç ekranı) */
export function KupaGlyph({ color = '#ffcc66', className = '' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path d="M14 9h20v9a10 10 0 0 1-20 0z" fill={color} stroke="#5a3a12" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 12H8.5a1.5 1.5 0 0 0-1.5 1.7C7.6 18 10 21 14.6 21.6M34 12h5.5a1.5 1.5 0 0 1 1.5 1.7c-.6 4.3-3 7.3-7.6 7.9" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <path d="M17 11.5v6a7 7 0 0 0 3 5.7" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
      <rect x="21.5" y="27" width="5" height="7" fill={color} stroke="#5a3a12" strokeWidth="1.5" />
      <rect x="15" y="34" width="18" height="6" rx="1.5" fill="#6b4a2a" stroke="#3a2412" strokeWidth="1.5" />
      <rect x="18.5" y="35.8" width="11" height="2.4" rx="1" fill={color} opacity="0.85" />
      <path d="M24 12.2l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="#fff8e1" />
    </svg>
  )
}

/**
 * Bölgenin küçük haritası: 81 il noktası, seçili bölge renginde (bitirilmiş dolu, bitirilmemiş halka, kupa ayağı halkalı),
 * öbür bölgeler soluk. İllerin konumu `scripts/iller.ts`ten.
 */
function RegionMap({ region, finished, legs, className = '' }: { region: RegionId; finished: (id: string) => boolean; legs: KupaLeg[]; className?: string }) {
  const r = regionById(region)
  const inRegion = new Set(r.cities)
  const onLeg = new Set(legs.map((l) => l.level))
  const X = (lon: number) => (lon - 25.6) * 10
  const Y = (lat: number) => (42.3 - lat) * 12.5
  return (
    <svg viewBox="0 0 196 82" className={className} role="img" aria-label={r.name}>
      {ILLER.map((il) => {
        const x = X(il.konum[0])
        const y = Y(il.konum[1])
        if (!inRegion.has(il.id)) return <circle key={il.id} cx={x} cy={y} r={1.6} fill="#8a87c9" opacity="0.28" />
        const done = finished(il.id)
        return (
          <g key={il.id}>
            {onLeg.has(il.id) && <circle cx={x} cy={y} r={5.2} fill="none" stroke="#fff8e1" strokeWidth="1.2" opacity="0.9" />}
            <circle cx={x} cy={y} r={3} fill={done ? r.tone : 'none'} stroke={r.tone} strokeWidth={done ? 0 : 1.3} />
          </g>
        )
      })}
    </svg>
  )
}

/** Madalya rozeti: dolu daire + 1-2-3 (renk körü için ikinci işaret) */
function MedalDot({ medal, size = 18 }: { medal: KupaMedal; size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.25)]" style={{ width: size, height: size, background: MEDAL_COLOR[medal] }} aria-hidden>
      {4 - medal}
    </span>
  )
}

/**
 * Bölge Kupası kurulumu: yedi bölge kartı (açık şehir sayısı, madalya, kilit) ve seçili bölgenin ayrıntısı (küçük harita,
 * kupanın ayakları, madalya ölçüsü, rekor, Başla).
 */
export function KupaSetup({ marks, finished, relaxed, onStart, onBack }: { marks: KupaMarks; finished: (id: string) => boolean; relaxed: boolean; onStart: (region: RegionId) => void; onBack: () => void }) {
  const t = useT()
  const lng = useLang()
  const legName = useLegName()
  const legsOf = (id: RegionId) => regionLegs(id, finished)
  // ilk açılışta açık ve kupası alınmamış ilk bölge, yoksa ilk açık bölge
  const [sel, setSel] = useState<RegionId>(() => (REGIONS.find((r) => legsOf(r.id).length && !marks[r.id]) ?? REGIONS.find((r) => legsOf(r.id).length) ?? REGIONS[0]).id)
  const tally = kupaTally(marks)
  const region = regionById(sel)
  const legs = legsOf(sel)
  const mark = marks[sel]
  const doneIn = (id: RegionId) => regionById(id).cities.filter(finished).length
  const cityName = (id: string) => {
    const l = LEVELS.find((x) => x.id === id)
    return l ? localize(l, lng).name : id
  }
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-5xl flex-col p-4 sm:p-5 short:py-3">
        <SetupHead
          title={t('Bölge Kupası')}
          note={t('Bir bölgenin şehirleri arka arkaya: boss arenaları ve kesitler, tek süre.')}
          side={
            <span className="flex items-center gap-1.5 rounded-full border border-line bg-ink/50 px-2.5 py-1 text-[13px] font-bold tabular-nums text-cream max-sm:hidden" title={t('Kazandığın kupalar')}>
              <MedalDot medal={3} size={16} /> {tally.gold}
              <MedalDot medal={2} size={16} /> {tally.silver}
              <MedalDot medal={1} size={16} /> {tally.bronze}
            </span>
          }
          onBack={onBack}
        />
        <div className="overlay-scroll mt-3 grid min-h-0 flex-1 content-start gap-3 overflow-y-auto pr-1 short:mt-2 short:gap-2 wide:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] wide:overflow-hidden">
          {/* yedi bölge: tek dokunuş seçer */}
          {/* geniş ekranda tek sütun: iki sütunda sol alt boş kalıyor, "Güneydoğu Anadolu" kesiliyordu */}
          <div className="grid min-w-0 content-start gap-2 sm:grid-cols-2 wide:grid-cols-1 wide:overflow-y-auto wide:pr-1" role="radiogroup" aria-label={t('Bölgeler')}>
            {REGIONS.map((r) => {
              const n = legsOf(r.id).length
              const m = marks[r.id]
              const locked = n === 0
              return (
                <button
                  key={r.id}
                  role="radio"
                  aria-checked={sel === r.id}
                  data-region={r.id}
                  className={`kupa-region mode-tile flex min-h-[64px] min-w-0 wide:min-h-[56px] wide:py-2 items-center gap-3 p-2.5 text-left ${locked ? 'locked' : ''}`}
                  style={{ ['--tone' as string]: r.tone }}
                  onClick={() => setSel(r.id)}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--tone)]/50 bg-ink/50">{m ? <KupaGlyph color={MEDAL_COLOR[m.medal]} className="h-8 w-8" /> : <span className="h-3 w-3 rounded-full bg-[var(--tone)] opacity-80" />}</span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-display text-[17px] leading-tight text-cream">{t(r.name)}</span>
                    <span className={`truncate text-[12px] font-bold ${locked ? 'text-muted' : 'text-[var(--tone)]'}`}>
                      {locked ? `🔒 ${t('{k}/{n} şehir bitir, açılsın', { k: doneIn(r.id), n: KUPA_NEED })}` : m ? `${t(MEDAL_NAME[m.medal])} · ${formatTime(m.ms)}` : t('{n} ayak hazır', { n })}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[12px] font-bold tabular-nums text-muted">
                    {doneIn(r.id)}/{r.cities.length}
                  </span>
                </button>
              )
            })}
          </div>
          {/* seçili bölgenin kupası */}
          <section className="kupa-detail mode-card flex min-w-0 flex-col gap-2 p-3 short:p-2.5" style={{ ['--tone' as string]: region.tone }} aria-label={t(region.name)}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-[var(--tone)]">{t('Bölge Kupası')}</p>
                <h3 className="truncate font-display text-[24px] leading-tight text-cream short:text-[20px]">{t(region.name)}</h3>
              </div>
              {mark && (
                <span className="flex shrink-0 items-center gap-1.5 text-[13px] font-bold text-cream">
                  <MedalDot medal={mark.medal} />
                  {t(MEDAL_NAME[mark.medal])}
                </span>
              )}
            </div>
            <RegionMap region={sel} finished={finished} legs={legs} className="h-auto max-h-[150px] w-full short:hidden wide:[@media(max-height:700px)]:max-h-[96px]" />
            {legs.length ? (
              <ol className="flex flex-col gap-1 text-[14px]" aria-label={t('Ayaklar')}>
                {legs.map((leg, i) => (
                  <li key={`${leg.kind}:${leg.level}`} className="flex min-w-0 items-center gap-2 border-b border-line/40 pb-1 last:border-b-0">
                    <span className="w-4 shrink-0 font-mono text-[12px] text-muted">{i + 1}</span>
                    <span aria-hidden className="w-4 shrink-0 text-center text-[var(--tone)]">
                      {leg.kind === 'boss' ? '♛' : '▲'}
                    </span>
                    <span className="min-w-0 flex-1 truncate">
                      <span className="text-cream">{legName(leg)}</span>
                      <span className="text-muted"> · {cityName(leg.level)}</span>
                    </span>
                    <span className="shrink-0 text-[12px] font-bold text-muted">{leg.kind === 'boss' ? t('Boss') : t('Kesit')}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-[14px] leading-snug text-muted">{t('Bu bölgede en az {n} şehir bitir: kupa açılır, şehir bittikçe büyür.', { n: KUPA_NEED })}</p>
            )}
            <p className="text-[13px] leading-snug text-cream/80">
              <span className="text-gold">●</span> {t('Düşmeden Altın')} · <span className="text-[#d5dcef]">●</span> {t('En çok {n} düşüşle Gümüş', { n: KUPA_SILVER })} · <span className="text-[#d79a62]">●</span> {t('Bitirince Bronz')}
            </p>
            <div className="mt-auto flex items-center justify-between gap-2 border-t-2 border-line/50 pt-2">
              <span className="min-w-0 truncate text-[13px] text-muted">{mark ? t('Rekor: {time} · {n} ayak · {d} düşüş', { time: formatTime(mark.ms), n: mark.n, d: mark.deaths }) : relaxed ? t('Rahat Mod açık: rekor yazılmaz.') : t('Henüz kupa yok')}</span>
              <button className="pixel-btn primary cta hit shrink-0 justify-center px-4" disabled={!legs.length} onClick={() => onStart(sel)} autoFocus={legs.length > 0}>
                {ic(t('▶ Kupaya Başla'))}
              </button>
            </div>
          </section>
        </div>
      </div>
    </Overlay>
  )
}

export interface KupaResult {
  region: RegionId
  legs: KupaLeg[]
  splits: number[]
  ms: number
  deaths: number
  medal: KupaMedal
  best: boolean
  relaxed: boolean
}

/** Kupanın sonu: madalya, toplam süre, düşüş, ayak ayak ara süreler */
export function KupaEnd({ result, record, onRetry, onSetup, onModes }: { result: KupaResult; record?: KupaMark; onRetry: () => void; onSetup: () => void; onModes: () => void }) {
  const t = useT()
  const lng = useLang()
  const legName = useLegName()
  const r = regionById(result.region)
  const cityName = (id: string) => {
    const l = LEVELS.find((x) => x.id === id)
    return l ? localize(l, lng).name : id
  }
  return (
    <Overlay dim>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-lg flex-col p-6 text-center short:max-w-2xl short:p-4" style={{ ['--tone' as string]: r.tone }}>
        <p className="text-[14px] font-semibold text-[var(--tone)]">
          {t('Bölge Kupası')} · {t(r.name)}
        </p>
        <div className="kupa-win mx-auto mt-2 short:hidden">
          <KupaGlyph color={MEDAL_COLOR[result.medal]} className="h-20 w-20" />
        </div>
        <h2 className="mt-1 font-display text-4xl text-cream short:text-3xl">{t(MEDAL_NAME[result.medal])}</h2>
        <p className="mt-1 font-display text-3xl tabular-nums text-gold short:text-2xl">{formatTime(result.ms)}</p>
        <p className="mt-1 text-[14px] text-muted">
          {result.best ? `${t('Yeni Rekor')} · ` : ''}
          {t('{n} ayak · {d} düşüş', { n: result.legs.length, d: result.deaths })}
        </p>
        <ol className="overlay-scroll mt-3 min-h-0 flex-1 overflow-y-auto border-2 border-line/60 bg-ink/40 text-left text-[14px]" aria-label={t('Ara Süreler')}>
          {result.legs.map((leg, i) => (
            <li key={`${leg.kind}:${leg.level}`} className="flex items-center justify-between gap-3 border-b border-line/40 px-3 py-1 last:border-b-0">
              <span className="min-w-0 truncate">
                <span className="mr-2 font-mono text-[12px] text-muted">{i + 1}.</span>
                <span aria-hidden className="mr-1 text-[var(--tone)]">
                  {leg.kind === 'boss' ? '♛' : '▲'}
                </span>
                {legName(leg)}
                <span className="text-muted"> · {cityName(leg.level)}</span>
              </span>
              <span className="shrink-0 font-display tabular-nums text-cream">{result.splits[i] !== undefined ? formatTime(result.splits[i]) : '—'}</span>
            </li>
          ))}
        </ol>
        {result.relaxed && <p className="mt-2 text-[13px] text-muted">{t('Rahat Mod’da koştun: rekor yazılmadı.')}</p>}
        {!result.best && !result.relaxed && record && <p className="mt-2 text-[13px] text-muted">{t('Rekor: {time} · {n} ayak · {d} düşüş', { time: formatTime(record.ms), n: record.n, d: record.deaths })}</p>}
        <div className="mt-4 grid grid-cols-[1.5fr_1fr_1fr] gap-2 max-sm:grid-cols-2 short:mt-3">
          <button className="pixel-btn primary justify-center whitespace-nowrap max-sm:col-span-2" onClick={onRetry} autoFocus>
            {ic(t('↺ Yeniden Oyna'))}
          </button>
          <button className="pixel-btn justify-center" onClick={onSetup}>
            {t('Bölgeler')}
          </button>
          <button className="pixel-btn justify-center" onClick={onModes}>
            {t('Modlar')}
          </button>
        </div>
      </div>
    </Overlay>
  )
}
