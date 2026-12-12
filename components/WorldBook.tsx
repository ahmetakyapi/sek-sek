'use client'

import { ItemIcon } from '@/components/HudBits'
import { medalFor } from '@/components/medal'
import { PostcardButton } from '@/components/Postcard'
import { MedalBadge, Overlay, ic } from '@/components/ui'
import { ALL_LEVELS, bookOpen, type WorldBook } from '@/game/levels'
import { localize, useLang, useT } from '@/lib/i18n'
import { formatTime, type Save } from '@/lib/storage'

/**
 * Genel yurt dışı defteri ekranı (Amerika, Asya; 11 Aralık 2026): kendi haritalı ekranı yapılana dek (Avrupa'nınki `EuropeBook.tsx`).
 * Planın şehirleri sırayla açılır (ilki her zaman açık); henüz yapılmamış olanlar "Yakında" pulu olarak durur. Kartta şehrin
 * görseli, defterin plakası, ülke, zorluk, rekor ve hatıralar.
 */
export function WorldBookScreen({ book, save, onPlay, onBack, onEnding }: { book: WorldBook; save: Save; onPlay: (idx: number) => void; onBack: () => void; /** defter sonu sahnesini yeniden aç */ onEnding?: () => void }) {
  const t = useT()
  const lng = useLang()
  const { levels, plan } = book
  const done = levels.filter((l) => save.best[l.id]).length
  const items = levels.reduce((a, l) => a + (save.best[l.id]?.items.filter(Boolean).length ?? 0), 0)
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-4xl flex-col p-4 sm:p-6 short:py-3" style={{ ['--tone' as string]: book.tone }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-3xl leading-none text-cream short:text-2xl">
              <span className="plate text-[18px]" data-code={book.strip} data-book={book.id} aria-hidden>
                <span>★</span>
              </span>
              {t(book.name)}
              <span className="font-mono text-[13px] font-bold text-gold">{t('{n}/{m} bitti', { n: done, m: plan.length })}</span>
            </h2>
            {book.blurb && <p className="mt-1.5 text-[14px] text-muted max-sm:hidden short:hidden">{t(book.blurb)}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {onEnding && <PostcardButton book={book} best={save.best} onOpen={onEnding} />}
            <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onBack}>
              {ic(t('← Geri'))}
            </button>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-3 text-[13px] font-bold tabular-nums text-cream/85">
          <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-ink/70" aria-hidden>
            <span className="block h-full rounded-full bg-gold transition-[width] duration-500" style={{ width: `${Math.round((done / plan.length) * 100)}%` }} />
          </span>
          <span>{t('Hatıra {n}/{m}', { n: items, m: levels.length * 3 })}</span>
        </div>
        <ol className="stagger overlay-scroll mt-3 grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto pr-1 min-[520px]:grid-cols-2 lg:grid-cols-3">
          {plan.map((p, i) => {
            const raw = levels.find((l) => l.id === p.id)
            const lv = raw ? localize(raw, lng) : null
            const open = !!raw && bookOpen(p.id, save.best)
            const best = raw ? save.best[raw.id] : undefined
            const medal = raw && best ? medalFor(raw, best.timeMs) : null
            const name = lng === 'en' ? p.nameEn : p.name
            const country = lng === 'en' ? p.countryEn : p.country
            return (
              <li key={p.id} data-city={p.id}>
                <button
                  className={`group relative flex h-full w-full flex-col overflow-hidden border-2 text-left transition-[transform,box-shadow] duration-200 ${open ? 'border-gold/60 bg-panel-2 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(0,0,0,0.35)]' : 'border-dashed border-line bg-ink/40'}`}
                  disabled={!open}
                  onClick={() => raw && onPlay(ALL_LEVELS.findIndex((l) => l.id === raw.id))}
                  aria-label={open ? t('{city} oyna', { city: name }) : !raw ? t('{city}: yakında', { city: name }) : t('{city}: önceki şehri bitirince açılır', { city: name })}
                >
                  <span className="relative block h-[92px] w-full overflow-hidden short:h-[64px]">
                    {raw ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/sehirler/${raw.id}.webp`} alt="" className={`absolute inset-0 h-full w-full object-cover ${open ? '' : 'opacity-50 grayscale'}`} style={{ objectPosition: '50% 70%' }} />
                    ) : (
                      <span className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.04)_0_10px,transparent_10px_20px)]" />
                    )}
                    <span className="absolute inset-0 bg-gradient-to-b from-transparent to-[#171538]/90" />
                    <span className="plate absolute left-2 top-2 text-[13px]" data-code={book.strip} data-book={book.id}>
                      <span>{p.code}</span>
                    </span>
                    <span className="absolute right-2 top-2 rounded-sm bg-ink/75 px-1.5 py-0.5 text-[11px] font-bold text-cream/85">{i + 1}</span>
                  </span>
                  <span className="flex flex-1 flex-col gap-1 px-3 pb-3 pt-1.5">
                    <span className="flex items-center justify-between gap-2">
                      <span className={`truncate font-display text-[20px] leading-tight ${open ? 'text-cream' : 'text-cream/60'}`}>{name}</span>
                      {medal && <MedalBadge medal={medal} />}
                    </span>
                    <span className="truncate text-[12px] text-muted">
                      {country}
                      {lv ? ` · ${t(lv.difficulty)}` : ''}
                    </span>
                    {!raw ? (
                      <span className="mt-auto w-fit rounded-sm border border-dashed border-gold/50 px-2 py-0.5 text-[12px] font-bold text-gold/80">{t('Yakında')}</span>
                    ) : !open ? (
                      <span className="mt-auto text-[12px] font-semibold text-muted">{t('🔒 {city} bitince açılır', { city: lng === 'en' ? plan[i - 1].nameEn : plan[i - 1].name })}</span>
                    ) : (
                      <span className="mt-auto flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1">
                          {[0, 1, 2].map((k) => (
                            <ItemIcon key={k} city={raw.city} taken={!!best?.items[k]} size={18} />
                          ))}
                        </span>
                        <span className="font-display text-[15px] tabular-nums text-cream">{best ? formatTime(best.timeMs) : <span className="text-[12px] font-bold text-gold">{t('▶ Oyna')}</span>}</span>
                      </span>
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </Overlay>
  )
}
