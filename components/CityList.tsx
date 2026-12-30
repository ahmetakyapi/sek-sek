'use client'

import { MedalBadge } from '@/components/ui'
import { medalFor } from '@/components/medal'
import { LEVELS } from '@/game/levels'
import { useT } from '@/lib/i18n'
import type { ListRank } from '@/lib/listRanks'
import type { Best } from '@/lib/storage'
import type { CityFilter } from '@/lib/cityFilter'
import styles from './Atlas.module.css'

export { CITY_FILTERS, cityMatches, type CityFilter } from '@/lib/cityFilter'

/** yolun sayıları (özet şeridi ve ipucu şeridi aynı hesabı kullanır) */
function summary(save: { best: Record<string, Best>; unlocked: number }, ranks: Record<string, ListRank>) {
  const open = LEVELS.slice(0, save.unlocked + 1)
  const done = LEVELS.filter((l) => save.best[l.id]).length
  const goldOf = (l: (typeof LEVELS)[number]) => {
    const b = save.best[l.id]
    return !!b && !b.stale && medalFor(l, b.timeMs) === 'altin'
  }
  const gold = LEVELS.filter(goldOf).length
  const keeps = LEVELS.reduce((a, l) => a + (save.best[l.id]?.items.filter(Boolean).length ?? 0), 0)
  const lead = Object.values(ranks).filter((r) => r.myRank === 1).length
  return {
    done,
    gold,
    keeps,
    lead,
    /** açık ama bitmemiş şehirler */
    todo: open.filter((l) => !save.best[l.id]),
    /** bitmiş ama hatırası eksik şehirler ve eksik sayısı */
    missing: open.map((l) => [l, save.best[l.id] ? 3 - save.best[l.id].items.filter(Boolean).length : 0] as const).filter(([, n]) => n > 0),
    nogold: open.filter((l) => !goldOf(l)),
    notlead: open.filter((l) => ranks[l.id]?.myRank !== 1),
    locked: LEVELS.length - open.length,
  }
}

/**
 * Şehirler ekranının başlık şeridi: geçilen şehir (ilerleme çubuğuyla), altın madalya, hatıra ve lider olunan şehir sayısı.
 * Her sayı bir düğmedir (1 Aralık 2026, kullanıcı isteği): basınca liste o eksiği gösteren süzgece geçer, altında ipucu şeridi
 * (`FilterHint`) neyin eksik olduğunu ve nasıl tamamlanacağını söyler; bir daha basınca süzgeç kalkar.
 * Dar ekranda yalnız yol ilerlemesi ve giriş yapıldıysa lider sayısı görünür. Yatay telefonda yerine başlıktaki süzgeç düğmeleri gelir.
 */
export function CityStats({ save, ranks, filter, player, onFilter }: { save: { best: Record<string, Best>; unlocked: number }; ranks: Record<string, ListRank>; filter: CityFilter; /** giriş yapılmış mı (Lider süzgeci) */ player: boolean; onFilter: (f: CityFilter) => void }) {
  const t = useT()
  const s = summary(save, ranks)
  const cell = 'city-stat flex min-w-0 flex-col items-center px-3 py-1 leading-none'
  const tap = (f: CityFilter) => ({ type: 'button' as const, 'aria-pressed': filter === f, onClick: () => onFilter(filter === f ? 'all' : f) })
  return (
    <div className={`${styles.stats} city-stats mx-auto flex items-stretch short:hidden`} role="group" aria-label={t('Yolun Özeti')}>
      <button className={cell} {...tap('new')} title={t('Bitmemiş şehirleri göster')}>
        <span className="font-display text-[18px] tabular-nums text-cream">
          {s.done}
          <span className="text-[13px] text-muted">/{LEVELS.length}</span>
        </span>
        <span className="mt-1 h-1 w-full overflow-hidden rounded-full bg-ink/70" aria-hidden>
          <span className="block h-full rounded-full bg-gold" style={{ width: `${Math.round((s.done / LEVELS.length) * 100)}%` }} />
        </span>
        <span className="mt-1 text-[11px] text-muted">{t('Geçildi')}</span>
      </button>
      <button className={cell} {...tap('nogold')} title={t('Altını olmayan şehirleri göster')}>
        <span className="flex items-center gap-1 font-display text-[18px] tabular-nums text-cream">
          <MedalBadge medal="altin" /> {s.gold}
        </span>
        <span className="mt-2 text-[11px] text-muted">{t('Altın')}</span>
      </button>
      <button className={cell} {...tap('missing')} title={t('Hatırası eksik şehirleri göster')}>
        <span className="font-display text-[18px] tabular-nums text-cream">
          {s.keeps}
          <span className="text-[13px] text-muted">/{LEVELS.length * 3}</span>
        </span>
        <span className="mt-2 text-[11px] text-muted">{t('Hatıra')}</span>
      </button>
      <button className={cell} {...tap('notlead')} disabled={!player} title={player ? t('Lider olmadığın şehirleri göster') : t('Sıralama için giriş yap')}>
        <span className="font-display text-[18px] tabular-nums text-gold">★ {s.lead}</span>
        <span className="mt-2 text-[11px] text-muted">{t('Lider')}</span>
      </button>
    </div>
  )
}

/**
 * Süzgeç seçiliyken listenin üstündeki ipucu şeridi: kaç şehirde ne eksik, ilk birkaçı (basınca şehir kartı açılır) ve nasıl
 * tamamlanır. "Hepsi"de görünmez.
 */
export function FilterHint({ save, ranks, filter, onPick, onClear }: { save: { best: Record<string, Best>; unlocked: number }; ranks: Record<string, ListRank>; filter: CityFilter; onPick: (index: number) => void; onClear: () => void }) {
  const t = useT()
  if (filter === 'all') return null
  const s = summary(save, ranks)
  const list = filter === 'new' ? s.todo : filter === 'missing' ? s.missing.map(([l]) => l) : filter === 'nogold' ? s.nogold : s.notlead
  const lost = s.missing.reduce((a, [, n]) => a + n, 0)
  const head =
    filter === 'new'
      ? t('{n} şehir seni bekliyor', { n: list.length })
      : filter === 'missing'
        ? t('{k} hatıra eksik, {n} şehirde', { k: lost, n: list.length })
        : filter === 'nogold'
          ? t('{n} şehirde altın yok', { n: list.length })
          : t('{n} şehirde lider değilsin', { n: list.length })
  const how =
    filter === 'new'
      ? t('Sıradaki şehri bitir; her biri bir sonrakini açar.')
      : filter === 'missing'
        ? t('Şehri seç: kartta hangi hatıranın eksik olduğu görünür. Hatıralar çoğu zaman yolun üstünde ya da tünel ağızlarında.')
        : filter === 'nogold'
          ? t('Kartta altın süresi yazar. Bayrak bayrak koş, hayaletinle yarış, gereksiz dönüşleri kes.')
          : t('Liderin süresini kartta gör, hayaletiyle yarış.')
  return (
    <div className={`${styles.hint} filter-hint rise grid gap-1.5 px-3 py-2 text-[13px]`} role="status">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <strong className="font-display text-[14px] font-normal text-gold">{list.length ? head : t('Burada eksik yok, aferin!')}</strong>
        <button type="button" className="shrink-0 text-[12px] font-bold text-accent-2 hover:text-cream" onClick={onClear}>
          {t('✕ Süzgeci Kaldır')}
        </button>
      </div>
      {list.length > 0 && (
        <>
          <span className="text-muted">{how}</span>
          <span className="flex flex-wrap gap-1">
            {list.slice(0, 3).map((l) => {
              const miss = filter === 'missing' ? s.missing.find(([m]) => m.id === l.id)?.[1] : 0
              return (
                <button key={l.id} type="button" className="tile-chip px-1.5 py-0.5 text-[12px] font-bold" style={{ ['--tone' as string]: 'var(--color-gold)' }} onClick={() => onPick(LEVELS.indexOf(l))}>
                  {String(l.plate).padStart(2, '0')} {l.name}
                  {miss ? <span className="ml-1 opacity-80">{'◇'.repeat(miss)}</span> : null}
                </button>
              )
            })}
            {list.length > 3 && <span className="self-center text-[12px] text-muted">{t('+{n} daha', { n: list.length - 3 })}</span>}
          </span>
        </>
      )}
      {filter === 'new' && s.locked > 0 && <span className="text-[12px] text-muted">{t('{n} şehir hâlâ kilitli: sırayla açılır.', { n: s.locked })}</span>}
    </div>
  )
}
