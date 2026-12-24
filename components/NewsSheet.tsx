'use client'

import { useState } from 'react'
import HeroMini from '@/components/HeroMini'
import { fitName, ic } from '@/components/ui'
import { BOSSES } from '@/game/boss'
import type { CharacterId } from '@/game/characters'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS, bookOpen, bookPlace } from '@/game/levels'
import { cityThumb } from '@/game/paintings'
import type { BookId } from '@/game/types'
import { scarfFor } from '@/lib/extras'
import { useLang, useT } from '@/lib/i18n'
import { RELEASE_NOTES, type NoteGo, type ReleaseNote } from '@/lib/releaseNotes'
import { kitOf, scarfIdOf, type mapNews, type Save } from '@/lib/storage'
import styles from './NewsSheet.module.css'

type Tab = 'yenilik' | BookId | 'turkiye' | 'yenilenen'

/**
 * "Yolda Neler Değişti": sekmeli yol defteri sayfası. İlk sekmede bu sürümün yenilikleri oyunun içinden resimleriyle (basınca
 * ilgili ekrana gider), ötekilerde defter defter yeni ve yenilenen şehirler resimli kart olarak durur. Açık şehir karttan
 * doğrudan oynanır; kilitli dünya şehri defterinin haritasını açar.
 */
export default function NewsSheet({ news, save, hero, onClose, onPlay, onBook, onGo }: {
  news: ReturnType<typeof mapNews>
  save: Save
  hero: CharacterId
  onClose: () => void
  onPlay: (index: number) => void
  onBook: (id: BookId) => void
  onGo: (to: NoteGo) => void
}) {
  const t = useT()
  const releases = [...news.added, ...news.world].map((id) => RELEASE_NOTES[id]).filter((r) => !!r).reverse()
  const [latest = [], ...older] = releases
  const tabs = (
    [
      ['yenilik', t('Yenilikler'), 0],
      ...WORLD_BOOKS.map((b) => [b.id, t(b.region), news.world.filter((id) => bookPlace(id)?.book.id === b.id).length] as const),
      ['turkiye', t('Türkiye'), news.added.length],
      ['yenilenen', t('Yenilenen'), news.renewed.length],
    ] as [Tab, string, number][]
  ).filter(([k, , n]) => (k === 'yenilik' ? releases.length > 0 : n > 0))
  const [chosen, setTab] = useState<Tab | null>(null)
  // bulut kaydı not açıkken birleşebilir: boşalan sekmede kalınmaz
  const tab = tabs.some(([k]) => k === chosen) ? chosen! : tabs[0][0]
  /** hemen oynanabilecek yeni şehir başta durur */
  const fresh = (id: string) => Number(bookOpen(id, save.best) && !save.best[id])
  const cities = tab === 'turkiye' ? news.added : tab === 'yenilenen' ? news.renewed : news.world.filter((id) => bookPlace(id)?.book.id === tab).sort((a, b) => fresh(b) - fresh(a))
  const step = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    e.stopPropagation()
    const [next] = tabs[(tabs.findIndex(([k]) => k === tab) + d + tabs.length) % tabs.length]
    setTab(next)
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-tab="${next}"]`)?.focus()
  }

  return (
    <div className="safe-veil fixed inset-0 z-50 flex items-center justify-center bg-ink/80 [--gap:16px] max-sm:[--gap:10px] short:[--gap:8px]" role="dialog" aria-modal="true" aria-labelledby="harita-notu">
      <div className={`rise pixel-panel ${styles.sheet}`}>
        <header className={styles.head}>
          <div className="min-w-0">
            <p className={styles.eyebrow}>{t('Deftere Yeni Sayfalar')}</p>
            <h2 id="harita-notu" className="font-display text-3xl leading-tight text-cream max-sm:text-2xl short:text-xl">{t('Yolda Neler Değişti')}</h2>
          </div>
          {news.world.length + news.added.length > 0 && (
            <p className={styles.stamp}>
              <strong>{news.world.length + news.added.length}</strong>
              <span>{news.world.length + news.added.length === 1 ? t('Yeni Şehir{ek}', { ek: '' }) : t('Yeni Şehir')}</span>
            </p>
          )}
        </header>
        {tabs.length > 1 && (
          <div className={styles.tabs} data-many={tabs.length > 5 || undefined} role="tablist" aria-label={t('Yolda Neler Değişti')} onKeyDown={step}>
            {tabs.map(([k, name, n]) => (
              <button key={k} type="button" role="tab" id={`not-${k}`} data-tab={k} aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)}>
                {name}
                {n > 0 && <small>{n}</small>}
              </button>
            ))}
          </div>
        )}
        <div key={tab} className={`overlay-scroll ${styles.body}`} role="tabpanel" aria-labelledby={tabs.length > 1 ? `not-${tab}` : 'harita-notu'}>
          {tab === 'yenilik' ? (
            <>
              <ul className={styles.notes}>
                {latest.filter((n) => n[2]).map((n) => <NoteCard key={n[0]} note={n} save={save} hero={hero} onGo={onGo} />)}
              </ul>
              {[latest.filter((n) => !n[2]), ...older].map((list, i) => list.length > 0 && (
                <ul key={i} className={styles.lines}>
                  {list.map(([title, body]) => (
                    <li key={title}><strong>{t(title)}</strong>{t(body)}</li>
                  ))}
                </ul>
              ))}
            </>
          ) : (
            <>
              {tab === 'yenilenen' && <p className={styles.tip}>{t('Rekorun ve sıralaman duruyor; yeni yolu görmek için yeniden oyna')}</p>}
              <ul className={styles.cities}>
                {cities.map((id) => <CityCard key={id} id={id} save={save} onPlay={onPlay} onBook={onBook} />)}
              </ul>
            </>
          )}
        </div>
        <button className={`pixel-btn primary justify-center text-base ${styles.close}`} autoFocus onClick={onClose}>
          {t('Tamam, Menüye Dön')}
        </button>
      </div>
    </div>
  )
}

function NoteCard({ note: [title, body, art, go], save, hero, onGo }: { note: ReleaseNote; save: Save; hero: CharacterId; onGo: (to: NoteGo) => void }) {
  const t = useT()
  const scarf = scarfFor(scarfIdOf(save, hero))
  const inner = (
    <>
      <span className={styles.art}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/resimler/yenilik/${art}.webp`} alt="" width={640} height={300} decoding="async" />
        {art === 'dans' && <HeroMini id={hero} dancing scarf={scarf.id === 'al' ? null : scarf} kit={kitOf(save, hero)} className={styles.dancer} />}
      </span>
      <span className={styles.text}>
        <strong>{t(title)}</strong>
        <span>{t(body)}</span>
        {go && <em>{go === 'modes' ? t('Modlara Bak') : go === 'shop' ? t('Mağazaya Git') : t('Deftere Git')} ›</em>}
      </span>
    </>
  )
  return <li>{go ? <button type="button" className={styles.note} onClick={() => onGo(go)}>{inner}</button> : <div className={styles.note}>{inner}</div>}</li>
}

function CityCard({ id, save, onPlay, onBook }: { id: string; save: Save; onPlay: (index: number) => void; onBook: (id: BookId) => void }) {
  const t = useT()
  const en = useLang() === 'en'
  const index = ALL_LEVELS.findIndex((l) => l.id === id)
  const level = ALL_LEVELS[index]
  const at = bookPlace(id)
  const place = at?.book.plan.find((p) => p.id === id)
  const open = at ? bookOpen(id, save.best) : index <= save.unlocked
  const name = place ? (en ? place.nameEn : place.name) : level.name
  const boss = BOSSES[level.city]
  const previous = at ? at.book.plan[at.book.plan.indexOf(place!) - 1] : LEVELS[index - 1]
  const before = previous && ('nameEn' in previous && en ? previous.nameEn : previous.name)
  return (
    <li>
      <button
        type="button"
        className={styles.city}
        data-open={open || undefined}
        disabled={!open && !at}
        onClick={() => (open ? onPlay(index) : onBook(at!.book.id))}
      >
        <span className={styles.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cityThumb(id)} alt="" loading="lazy" decoding="async" />
          <span className="plate" data-code={at?.book.strip} data-book={at?.book.id}><span>{place ? place.code : String(level.plate).padStart(2, '0')}</span></span>
          <strong style={fitName(name)}>{name}</strong>
        </span>
        <span className={styles.facts}>
          <span>{place ? `${en ? place.countryEn : place.country} · ` : ''}{t(level.difficulty)}</span>
          {boss && <span className={styles.boss}>{t('Boss: {name}', { name: en ? boss.nameEn : boss.name })}</span>}
          <b>{open ? ic(save.best[id] ? t('▶ Yeniden Oyna') : t('▶ Oyna')) : before ? ic(t('🔒 {city} bitince açılır', { city: before })) : t('Kilitli')}</b>
        </span>
      </button>
    </li>
  )
}
