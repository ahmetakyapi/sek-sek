'use client'

import { ItemIcon } from '@/components/HudBits'
import { daysLeft } from '@/components/Tournament'
import { Overlay, ic } from '@/components/ui'
import { ALL_LEVELS, cityOpenAt } from '@/game/levels'
import { istanbulDay, scarfFor, type Scarf } from '@/lib/extras'
import { COINS, PEAK_SCARF, POINTS, SCARF_TIER, SEASON_TIERS, taskPlace, TAKVIM_COINS, TAKVIM_DAYS, TAKVIM_SCARF, TIER_STEP, WEEK_CITY_SCARF, WEEK_CITY_WEEKS, seasonOf, seasonPoints, seasonScarf, takvimBoard, taskBoard, tierOf, tierReward, weekCityBoard, weekScarf, type Rewards, type TaskPlace, type TaskProgress } from '@/lib/quests'
import { useLang, useT } from '@/lib/i18n'
import { keepScroll } from '@/lib/keepScroll'

/** ayın sonuna (İstanbul) kaç gün kaldı: 1 = bugün son gün */
const monthLeft = (today: string) => {
  const [y, m, d] = today.split('-').map(Number)
  return new Date(Date.UTC(y, m, 0)).getUTCDate() - d + 1
}

/** atkının renk örneği: iki tonlu küçük şerit */
function Swatch({ scarf, size = 22 }: { scarf: Scarf; size?: number }) {
  return <span aria-hidden className="inline-block shrink-0 rounded-sm shadow-[0_0_0_2px_rgba(0,0,0,0.35)]" style={{ width: size, height: size * 0.55, background: `linear-gradient(180deg, ${scarf.color} 0 60%, ${scarf.shade} 60% 100%)` }} />
}

/** tek görev satırı: metin, sayaç ve ödül. Bitmemiş görev düğmedir: dokununca görevin yapılacağı ekran açılır (`taskPlace`) */
function TaskRow({ text, have, target, done, coins, points, onGo }: { text: string; have: number; target: number; done: boolean; coins: number; points: number; onGo: () => void }) {
  const t = useT()
  const row = (
    <>
      <span className={`flex h-8 w-8 items-center justify-center rounded-full bg-panel-2 font-display text-[14px] ${done ? 'text-teal shadow-[0_0_0_2px_var(--color-teal)]' : 'text-gold shadow-[0_0_0_2px_var(--color-gold)]'}`} aria-hidden>
        {done ? '✓' : '◎'}
      </span>
      <span className="min-w-0">
        <span className="block font-display text-[15px] leading-tight text-cream">{text}</span>
        {target > 1 && (
          <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-ink/60" role="progressbar" aria-valuemin={0} aria-valuemax={target} aria-valuenow={have} aria-label={text}>
            <span className={`block h-full ${done ? 'bg-teal' : 'bg-gold'}`} style={{ width: `${(have / target) * 100}%` }} />
          </span>
        )}
      </span>
      <span className="text-right leading-tight">
        <span className="block font-display text-[15px] tabular-nums text-cream">{target > 1 ? `${have}/${target}` : done ? '1/1' : '0/1'}</span>
        <span className="block whitespace-nowrap text-[12px] text-muted">{t('+{c} parça · +{p}', { c: coins, p: points })}</span>
      </span>
    </>
  )
  const look = 'mode-tile w-full items-center gap-2.5 px-2.5 py-2 text-left short:py-1'
  if (done) return <li className={`${look} grid grid-cols-[auto_minmax(0,1fr)_auto] [--tone:var(--color-teal)]`}>{row}</li>
  return (
    <li>
      <button type="button" className={`${look} task-go grid grid-cols-[auto_minmax(0,1fr)_auto_auto] [--tone:var(--color-gold)]`} onClick={onGo}>
        {row}
        <span className="task-go-arrow font-display text-[20px] leading-none text-gold" aria-hidden>›</span>
      </button>
    </li>
  )
}

/** günün üç görevinin halkası: biten her görev bir dilim doldurur */
function DayRing({ done }: { done: number }) {
  const r = 22
  const c = 2 * Math.PI * r
  const seg = c / 3
  return (
    <svg viewBox="0 0 56 56" className="day-ring h-14 w-14 shrink-0 lg:h-20 lg:w-20" aria-hidden>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="28" cy="28" r={r} fill="none" strokeWidth="6" strokeLinecap="round"
          stroke={i < done ? 'var(--tone)' : 'rgb(255 255 255 / 0.1)'}
          strokeDasharray={`${seg - 5} ${c - seg + 5}`} strokeDashoffset={-i * seg} transform="rotate(-87 28 28)" />
      ))}
      <text x="28" y="33" textAnchor="middle" className="fill-cream font-display text-[15px]">{done}/3</text>
    </svg>
  )
}

/**
 * Yolcu Takvimi: yedi günlük giriş takvimi. Bugün bir koşu bitince günün damgası basılır; art arda günler ilerler, yedinci
 * gün büyük ödül (ilk kez atkı da), boş kalan gün takvimi başa döndürür (lib/quests.ts takvimBoard).
 */
function Takvim({ odul, today }: { odul: Rewards | undefined; today: string }) {
  const t = useT()
  const lng = useLang()
  const { stamped, day } = takvimBoard(odul, today)
  const scarf = scarfFor(TAKVIM_SCARF)
  return (
    <div className="mode-tile px-2.5 py-2 [--tone:var(--color-teal)] short:py-1" data-takvim>
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-display text-[15px] leading-tight text-cream">{t('Yolcu Takvimi')}</span>
        <span className="font-mono text-[12px] font-bold text-muted">{stamped ? t('Bugün Damgalandı') : t('Bugün {n}. Gün', { n: day })}</span>
      </span>
      <ol className="mt-1.5 grid grid-cols-7 gap-1" aria-label={t('Yolcu Takvimi')}>
        {Array.from({ length: TAKVIM_DAYS }, (_, i) => {
          const k = i + 1
          const done = k < day || (k === day && stamped)
          const now = k === day && !stamped
          const big = k === TAKVIM_DAYS
          return (
            <li key={k} title={t('{n}. Gün: +{c} parça', { n: k, c: TAKVIM_COINS[i] })} className={`flex aspect-square flex-col items-center justify-center border-2 leading-none short:aspect-auto short:h-11 ${done ? 'border-teal bg-teal/20 text-cream' : now ? 'border-gold bg-gold/15 text-gold' : 'border-line bg-ink/40 text-muted'}`}>
              <span className="text-[11px] font-bold">{done ? '✓' : big ? '★' : k}</span>
              <span className="mt-0.5 text-[10px] tabular-nums">+{TAKVIM_COINS[i]}</span>
            </li>
          )
        })}
      </ol>
      <span className="mt-1 flex items-center gap-1.5 text-[12px] leading-snug text-muted short:hidden">
        <Swatch scarf={scarf} size={16} />
        <span>{t('Her gün bir koşu bitir; art arda yedi gün {s} atkısı getirir.', { s: lng === 'en' ? scarf.nameEn : scarf.name })}</span>
      </span>
    </div>
  )
}

/**
 * Haftanın Şehri: o hafta herkes için aynı öne çıkan şehir (lib/quests.ts cityOfWeek). Bitirmek ve altın madalya birer kez
 * parça + sezon puanı verir; sıralaması sunucuda o haftanın şehir koşularından türer. Şehir açık değilse Oyna yerine kilit.
 */
function WeekCity({ odul, today, unlocked, best, onPlay, onBoard }: { odul: Rewards | undefined; today: string; unlocked: number; best: Record<string, unknown>; onPlay: (idx: number) => void; onBoard: () => void }) {
  const t = useT()
  const lng = useLang()
  const wc = weekCityBoard(odul, today)
  const idx = ALL_LEVELS.findIndex((l) => l.id === wc.city)
  const lv = ALL_LEVELS[idx]
  const open = cityOpenAt(idx, unlocked, best)
  const scarf = scarfFor(WEEK_CITY_SCARF)
  return (
    <div className={`mode-tile px-2.5 py-2 short:py-1 ${wc.done ? '[--tone:var(--color-teal)]' : '[--tone:var(--color-gold)]'}`} data-haftasehir>
      <span className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-panel-2 shadow-[0_0_0_2px_var(--color-gold)]" aria-hidden>
          <ItemIcon city={lv.city} taken size={24} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[12px] font-bold leading-tight text-gold">{t('Haftanın Şehri')}</span>
          <span className="block truncate font-display text-[16px] leading-tight text-cream">{lv.name}</span>
        </span>
        <span className="shrink-0 text-right text-[12px] leading-tight">
          <span className={`block font-bold ${wc.done ? 'text-teal' : 'text-muted'}`}>{wc.done ? t('✓ Bitti') : t('+{c} parça · +{p}', { c: COINS.weekCity, p: POINTS.weekCity })}</span>
          <span className={`block font-bold ${wc.gold ? 'text-teal' : 'text-muted'}`}>{wc.gold ? t('✓ Altın') : t('Altın: +{c} · +{p}', { c: COINS.weekCityGold, p: POINTS.weekCityGold })}</span>
        </span>
      </span>
      <span className="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto] gap-1.5">
        <button className="pixel-btn tone justify-center py-1 text-[13px] [--tone:var(--color-gold)]" disabled={!open} onClick={() => onPlay(idx)} title={open ? undefined : t('Bu şehre henüz varmadın: yolda ilerledikçe açılır.')}>
          {ic(open ? t('▶ Oyna') : t('🔒 Kilitli'))}
        </button>
        <button className="pixel-btn justify-center px-2.5 py-1 text-[13px]" onClick={onBoard} aria-label={t('Haftanın Şehri Sıralaması')} title={t('Haftanın Şehri Sıralaması')}>
          {ic('🏆')}
        </button>
      </span>
      <span className="mt-1 flex items-center gap-1.5 text-[12px] leading-snug text-muted short:hidden">
        <Swatch scarf={scarf} size={16} />
        <span>{t('{n} ayrı haftada bitir: {s} atkısı ({k}/{n}).', { n: WEEK_CITY_WEEKS, s: lng === 'en' ? scarf.nameEn : scarf.name, k: Math.min(wc.weeks, WEEK_CITY_WEEKS) })}</span>
      </span>
    </div>
  )
}

/**
 * Görevler: bugünün üç görevi, haftanın dört görevi ve sandığı, ayın Sezon Yolu tek ekranda. Hepsi tarihten türer
 * (lib/quests.ts) ve İstanbul saatiyle kendiliğinden yenilenir; ödüller kayıttaki `odul` bitlerinden hesaplanır.
 */
export function QuestsHub({
  gorev,
  odul,
  eventDone,
  unlocked,
  best,
  onTask,
  onEvent,
  onWeekCity,
  onBoard,
  onBack,
}: {
  gorev: TaskProgress | null | undefined
  odul: Rewards | undefined
  eventDone: number
  /** açık şehirlerin son sırası (save.unlocked): Haftanın Şehri yalnız açıksa oynanır */
  unlocked: number
  /** en iyi süreler (save.best): yurt dışı defter şehri bir öncekini bitirince açılır */
  best: Record<string, unknown>
  /** bitmemiş görev satırına dokunuldu: görevin yapılacağı ekranı aç */
  onTask: (place: TaskPlace) => void
  onEvent: () => void
  onWeekCity: (idx: number) => void
  /** Skor Tablosu → Günlük'ün alt tablosu: s Sezon, h Haftanın Şehri, a Ayın Gezgini */
  onBoard: (sub: 's' | 'h' | 'a') => void
  onBack: () => void
}) {
  const t = useT()
  const lng = useLang()
  const today = istanbulDay(new Date())
  const board = taskBoard(gorev, odul, today)
  const month = today.slice(0, 7)
  const season = seasonOf(month)
  const points = seasonPoints(odul)[month] ?? 0
  const tier = tierOf(points)
  const sScarf = seasonScarf(month)
  const peak = scarfFor(PEAK_SCARF)
  const wScarf = weekScarf(board.monday)
  const scarfName = (s: Scarf) => (lng === 'en' ? s.nameEn : s.name)
  const dailyDone = board.daily.filter((x) => x.done).length
  const weeklyDone = board.weekly.filter((x) => x.done).length
  const wLeft = daysLeft(today)
  const mLeft = monthLeft(today)
  const toNext = tier >= SEASON_TIERS ? 0 : TIER_STEP - (points % TIER_STEP)
  const next = tier < SEASON_TIERS ? tierReward(tier + 1) : null
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col p-4 sm:p-6 short:py-3 wide:max-w-[min(1120px,100%)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-3xl leading-none text-cream short:text-2xl">{t('Görevler')}</h2>
            <p className="mt-1.5 text-[14px] text-muted max-sm:hidden short:hidden">{t('Her gün üç görev, her hafta dört görev ve bir sandık; hepsi sezon puanı getirir.')}</p>
          </div>
          <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onBack}>
            {ic(t('← Geri'))}
          </button>
        </div>
        <div ref={keepScroll('gorevler')} className="overlay-scroll mt-4 grid min-h-0 flex-1 auto-rows-max gap-4 overflow-y-auto pr-1 max-lg:gap-5 lg:auto-rows-auto lg:grid-cols-3 lg:overflow-visible short:mt-2">
          {/* bugünün görevleri */}
          <section className="flex flex-col gap-1.5 lg:min-h-0 lg:overflow-y-auto" aria-label={t('Bugün')}>
            <h3 className="flex items-center justify-between gap-2 font-display text-[18px] text-gold">
              {t('Bugün')}
              <span className="font-mono text-[13px] font-bold text-muted">{dailyDone}/3</span>
            </h3>
            <ul className="grid gap-1.5">
              {board.daily.map((x) => (
                <TaskRow key={x.def.id} text={t(x.def.text, { n: x.def.target })} have={x.have} target={x.def.target} done={x.done} coins={COINS.task} points={POINTS.task} onGo={() => onTask(taskPlace(x.def.id, false)!)} />
              ))}
            </ul>
            <Takvim odul={odul} today={today} />
            {/* günün ödülü: üç görevin halkası; sütunun kalan yerini o doldurur */}
            <div className={`mode-tile day-prize flex items-center gap-3 px-3 py-2.5 lg:flex-1 lg:flex-col lg:justify-center lg:text-center ${board.dayBonus ? '[--tone:var(--color-teal)]' : '[--tone:var(--color-gold)]'}`}>
              <DayRing done={dailyDone} />
              <p className={`text-[13px] leading-snug ${board.dayBonus ? 'text-teal' : 'text-muted'}`}>
                {board.dayBonus ? t('Günün Görevleri Tamam: +{c} parça, +{p} puan alındı.', { c: COINS.dayBonus, p: POINTS.dayBonus }) : t('Üçü bitince +{c} parça ve +{p} puan. Yeni görevler gece yarısı.', { c: COINS.dayBonus, p: POINTS.dayBonus })}
              </p>
            </div>
          </section>
          {/* bu haftanın görevleri ve sandık */}
          <section className="flex flex-col gap-1.5 lg:min-h-0 lg:overflow-y-auto" aria-label={t('Bu Hafta')}>
            <h3 className="flex items-center justify-between gap-2 font-display text-[18px] text-gold">
              {t('Bu Hafta')}
              <span className="font-mono text-[13px] font-bold text-muted">{wLeft === 1 ? t('Bugün Son Gün') : t('{n} Gün Kaldı', { n: wLeft })}</span>
            </h3>
            <ul className="grid gap-1.5">
              {board.weekly.map((x) => (
                <TaskRow key={x.def.id} text={t(x.def.text, { n: x.def.target })} have={x.have} target={x.def.target} done={x.done} coins={COINS.weekTask} points={POINTS.weekTask} onGo={() => onTask(taskPlace(x.def.id, true)!)} />
              ))}
            </ul>
            <div className={`mode-tile mt-auto flex items-center gap-2.5 px-2.5 py-2 short:py-1 ${board.chest ? '[--tone:var(--color-teal)]' : '[--tone:var(--color-coral)]'}`}>
              <span className="font-display text-[24px] leading-none" aria-hidden>
                {board.chest ? '✦' : '▣'}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[15px] leading-tight text-cream">{board.chest ? t('Haftalık Sandık Açıldı') : t('Haftalık Sandık')}</span>
                <span className="flex items-center gap-1.5 text-[12px] leading-snug text-muted">
                  <Swatch scarf={wScarf} size={18} />
                  <span className="line-clamp-2">{t('+{c} parça ve {s} atkısı', { c: COINS.chest, s: scarfName(wScarf) })}</span>
                </span>
              </span>
              <span className="shrink-0 font-display text-[15px] tabular-nums text-cream">{weeklyDone}/4</span>
            </div>
            <WeekCity odul={odul} today={today} unlocked={unlocked} best={best} onPlay={onWeekCity} onBoard={() => onBoard('h')} />
            <button className="pixel-btn tone justify-center py-1.5 text-[13px] [--tone:var(--color-gold)]" onClick={onEvent}>
              {ic(t('🏆 Haftanın Etkinliği {n}/3', { n: eventDone }))}
            </button>
          </section>
          {/* Sezon Yolu */}
          <section className="flex flex-col gap-1.5 lg:min-h-0 lg:overflow-y-auto" aria-label={t('Sezon Yolu')}>
            <h3 className="flex items-center justify-between gap-2 font-display text-[18px] text-gold">
              {t('Sezon Yolu')}
              <span className="font-mono text-[13px] font-bold text-muted">{mLeft === 1 ? t('Bugün Son Gün') : t('{n} Gün Kaldı', { n: mLeft })}</span>
            </h3>
            <div className="mode-tile px-2.5 py-2 [--tone:var(--color-accent-2)] short:py-1">
              <span className="block font-display text-[18px] leading-tight text-cream">{t(season.name)}</span>
              <span className="block text-[13px] leading-snug text-muted short:hidden">{t(season.text)}</span>
              <span className="mt-1.5 flex items-baseline justify-between gap-2">
                <span className="font-display text-[15px] text-cream">{t('Basamak {k}/{n}', { k: tier, n: SEASON_TIERS })}</span>
                <span className="text-[12px] tabular-nums text-muted">{t('{p} puan', { p: points })}</span>
              </span>
              <span className="mt-1 block h-2 overflow-hidden rounded-full bg-ink/60" role="progressbar" aria-valuemin={0} aria-valuemax={SEASON_TIERS} aria-valuenow={tier} aria-label={t('Sezon Yolu')}>
                <span className="block h-full bg-accent-2" style={{ width: `${tier >= SEASON_TIERS ? 100 : ((tier + (points % TIER_STEP) / TIER_STEP) / SEASON_TIERS) * 100}%` }} />
              </span>
              <span className="mt-1 block text-[12px] leading-snug text-muted">
                {next ? t('Sonraki basamağa {p} puan: {r}.', { p: toNext, r: next.scarf ? t('{s} atkısı', { s: scarfName(sScarf) }) : tier + 1 === SEASON_TIERS ? t('+{c} parça ve {s} atkısı', { c: next.coins, s: scarfName(peak) }) : t('+{c} parça', { c: next.coins }) }) : t('Sezon Yolu tamam. Kazandıkların kalıcı.')}
              </span>
            </div>
            {/* basamak izi: her hücre bir basamak; atkı basamağı renk örneğiyle */}
            {/* basamak izi: beşer beşer beş sıra; geniş ekranda sütunun kalan boyunu doldurur */}
            <ol className="season-ladder grid grid-cols-5 gap-1.5 lg:min-h-[150px] lg:flex-1 lg:auto-rows-fr" aria-label={t('Basamaklar')}>
              {Array.from({ length: SEASON_TIERS }, (_, i) => {
                const k = i + 1
                const r = tierReward(k)
                const got = k <= tier
                return (
                  <li key={k} title={r.scarf ? scarfName(sScarf) : k === SEASON_TIERS ? t('+{c} parça ve {s} atkısı', { c: r.coins, s: scarfName(peak) }) : t('+{c} parça', { c: r.coins })} className={`relative flex min-h-[30px] flex-col items-center justify-center gap-0.5 rounded-lg text-[12px] font-bold leading-none ${got ? 'bg-accent-2/25 text-cream shadow-[inset_0_0_0_1.5px_var(--color-accent-2)]' : k === tier + 1 ? 'bg-gold/10 text-gold shadow-[inset_0_0_0_1.5px_var(--color-gold)]' : 'bg-ink/40 text-muted shadow-[inset_0_0_0_1px_var(--color-line)]'}`}>
                    <span className="absolute left-1.5 top-1 text-[9px] font-semibold opacity-60">{k}</span>
                    {r.scarf ? <Swatch scarf={sScarf} size={18} /> : k === SEASON_TIERS ? <Swatch scarf={peak} size={18} /> : got ? '✓' : `+${r.coins}`}
                  </li>
                )
              })}
            </ol>
            <p className="flex items-center gap-1.5 text-[12px] leading-snug text-muted">
              <Swatch scarf={sScarf} size={18} />
              {t('{k}. basamakta {s} atkısı; yalnız bu sezon kazanılır.', { k: SCARF_TIER, s: scarfName(sScarf) })}
            </p>
            <p className="flex items-center gap-1.5 text-[12px] leading-snug text-muted short:hidden">
              <Swatch scarf={peak} size={18} />
              {t('Son basamak bir kez {s} atkısı verir.', { s: scarfName(peak) })}
            </p>
            <div className="mt-auto grid grid-cols-2 gap-1.5">
              <button className="pixel-btn tone justify-center px-1.5 py-1.5 text-[13px] [--tone:var(--color-accent-2)]" onClick={() => onBoard('s')}>
                {ic(t('🏆 Sezon Sıralaması'))}
              </button>
              <button className="pixel-btn tone justify-center px-1.5 py-1.5 text-[13px] [--tone:var(--color-accent-2)]" onClick={() => onBoard('a')} title={t('Ayda en çok farklı şehir bitiren yolcular.')}>
                {ic(t('🧭 Ayın Gezgini'))}
              </button>
            </div>
          </section>
        </div>
      </div>
    </Overlay>
  )
}
