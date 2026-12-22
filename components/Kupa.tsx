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

/** Türkiye kıyısı ve sınırı: Natural Earth 1:50m (world-atlas), `RegionMap` izdüşümünde sadeleştirilmiş */
const TURKIYE =
  'M3.7 27L1.4 27.4L0.7 27.1L1.4 26.3L3.2 25.8ZM159.1 9.8L162.2 10.8L163.2 10L168.7 10.8L170.1 9L171.9 9.2L172.2 10.1L175.5 12.4L176.1 13.8L178.3 14.3L178.5 15.4L180.3 17.1L181.2 19.7L179.7 22.7L181.1 26.7L180.7 27.2L183.4 28.5L186.9 28.3L188 28.8L192.2 33.1L189.9 31.6L188.6 32.9L187.9 36L184.2 36.5L184.8 38.5L185.8 39.4L185.7 42.1L186.7 43.3L187 48.9L188.5 49.6L186.1 54.9L189.9 57.4L189.5 58L189.7 60.8L191.9 62.6L191.6 64.5L190.1 64.1L186.8 66.5L186 65.6L185.9 63.1L185.1 62.5L184.1 62.3L182.4 63.4L180.8 63.4L174.9 61.6L173.4 62.2L171.7 61.6L168.6 64.6L167.6 64.9L167.1 63.4L166 62.5L164.6 63.7L159.1 65.1L151.1 65L144.2 68.4L137.6 70.2L131.7 70.1L128.4 68L125.9 67.5L118.3 70.7L114.7 70.6L113.4 69.3L110.6 68.7L109.4 73L110.4 75.8L107.8 76.6L107.5 78.7L106 79.5L105.5 80.8L102.9 79.8L103.6 78.8L102.1 74.9L105.9 70.5L105.8 68.7L104.5 67.4L100.6 69.7L99.4 71.3L97.9 71.6L91 68.5L87 71.2L83.5 75.1L80.9 76.5L73.3 77.6L71.9 78.3L67.8 76.4L64.2 72.1L57.5 68.7L50.5 67.9L49.8 68.8L49.6 72.2L48.5 75.4L47.9 75.7L46.3 74.9L40.9 76.8L36.2 74.7L35.4 73.8L34.4 70.1L33.7 69.8L32.2 70.3L28.9 68.7L27.1 68.6L26 70.2L24.2 70.8L24.9 69.4L22 69.5L20.6 70.3L18.6 69.9L20.3 68.9L24.1 68.4L26.4 65.9L17.5 66L16.6 66.6L16.5 65.3L17 64.7L19.3 64.2L19.2 63.1L16.2 61.4L15.5 58.7L14.7 58L16.3 57.2L16.3 54L12.8 53.1L10.8 51.3L9.8 51.9L6.9 50.3L7.4 49.1L8.2 49.1L7.7 46.7L7.8 45.9L8.4 45.7L9.9 46.8L10 48.5L10.7 49.6L11.3 48.5L12.6 49.1L15.4 48.1L13.1 47.7L11.6 44.9L14.1 42.7L12.1 41.7L12.5 39.8L10.8 37.6L13 34.4L5.1 35.4L4.9 34.7L5.6 33L5.8 28.9L7.1 28.4L11.4 23.7L14.1 23.8L15.2 23.1L16.8 23L17.3 24L18.8 24.8L21.3 24.7L22.5 24L21.3 22.7L22.7 22.3L23.9 22.6L23.3 24L23.6 24.1L34.1 23.9L34.5 23.5L31.9 22.1L33.6 20.9L42.5 19.5L37.6 18.6L35.2 17L34.5 16.2L35.5 13.5L43.2 14.4L47.5 13.8L52.1 15.2L56.5 14.9L57.5 14.3L58.6 12.3L67 7.1L77.8 3.5L91.5 4.3L94 3L95.6 3.4L95.2 5.1L97 7.1L99.6 8.3L103.2 7.3L104.5 7.7L105.8 10.9L108.1 12.8L109.1 13L110.5 11.8L111.8 11.7L113.9 12.8L114.7 14L121.7 15.3L123.1 16.2L127.8 17.2L138.3 14.9L142.1 16.5L146.6 16.7L154.8 13L158.1 11ZM24.1 4.1L23.9 5.6L26 9.3L27.4 10.4L34.6 13.4L33.6 16.1L31.8 16.6L25.7 15.2L23.2 16.4L21.5 16.1L19 16.6L18.3 18.2L16.6 20.2L11.7 22.5L7.3 27.2L6 27.8L6.5 24.8L8.5 23.2L11.2 21.9L11.9 20.9L5.1 21.1L4.4 19.7L6.4 17.7L7.5 16.3L7.3 13.3L10 11.8L10.2 11.2L9.8 8.7L7.2 6.9L7.6 6.2L9.1 5.9L9.8 4.4L16.4 2.6L19.3 4.7L22.8 3.9Z'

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
      <path d={TURKIYE} fill={r.tone} fillOpacity="0.1" stroke="#a9b4e6" strokeOpacity="0.55" strokeWidth="0.8" strokeLinejoin="round" />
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
              {/* ekranın başlığı zaten "Bölge Kupası": kartta yalnız bölgenin adı */}
              <h3 className="min-w-0 truncate font-display text-[24px] leading-tight text-cream short:text-[20px]">{t(region.name)}</h3>
              {mark && (
                <span className="flex shrink-0 items-center gap-1.5 text-[13px] font-bold text-cream">
                  <MedalDot medal={mark.medal} />
                  {t(MEDAL_NAME[mark.medal])}
                </span>
              )}
            </div>
            <RegionMap region={sel} finished={finished} legs={legs} className="h-auto max-h-[150px] w-full max-sm:max-h-[96px] short:hidden wide:[@media(max-height:700px)]:max-h-[96px]" />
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
              <span className="min-w-0 truncate text-[13px] text-muted">{mark ? t('Rekor: {time} · {n} ayak · {d} düşüş', { time: formatTime(mark.ms), n: mark.n, d: mark.deaths }) : relaxed ? t('Rahat Mod’da rekor kaydedilmez.') : t('Henüz kupa yok')}</span>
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
