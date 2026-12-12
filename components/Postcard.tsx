'use client'

import { cityThumb } from '@/game/paintings'
import { useId } from 'react'
import type { WorldBook } from '@/game/levels'
import { postcardEarned, postcardProgress } from '@/lib/bookEnding'
import { useLang, useT } from '@/lib/i18n'
import type { Save } from '@/lib/storage'

/**
 * Defterin kartpostalı (Kartpostal başarımı): ön yüzde defterin şehir resimleri ve bölgenin adı, arkasında pul, posta
 * damgası, iki satırlık not ve adres. Kazanılmadıysa resimler soluk, pul yeri boş ve notta kalan hatıra yazar.
 * Boyutlar kabın genişliğine göre (`cqw`): aynı kart defter ekranında küçük düğme, defter sonunda büyük kart olur.
 */
export function Postcard({ book, earned, keeps, max, mini = false, slam = false, className = '' }: { book: WorldBook; earned: boolean; keeps: number; max: number; /** küçük hâli: yazılar gizli */ mini?: boolean; /** pul ve damga basılarak gelir */ slam?: boolean; className?: string }) {
  const t = useT()
  const lng = useLang()
  const uid = useId().replace(/:/g, '')
  const region = t(book.region)
  // ön yüz: oynanır şehirlerin resimleri (planda "Yakında" olanın resmi yok)
  const pics = book.plan.filter((p) => book.levels.some((l) => l.id === p.id))
  const cols = pics.length > 9 ? 4 : pics.length > 4 ? 3 : Math.max(1, Math.min(2, pics.length))
  const stars = Math.max(5, book.plan.length)
  const label = earned ? t('{book} kartpostalı: bütün hatıralar toplandı', { book: t(book.name) }) : t('{book} kartpostalı: hatıra {n}/{m}', { book: t(book.name), n: keeps, m: max })
  return (
    <div
      className={`postcard ${earned ? 'pc-earned' : 'pc-blank'} ${mini ? 'pc-mini' : ''} ${slam && earned ? 'pc-slam' : ''} ${className}`}
      style={{ ['--tone' as string]: book.tone }}
      role={mini ? undefined : 'img'}
      aria-hidden={mini || undefined}
      aria-label={mini ? undefined : label}
    >
      <div className="pc-card">
        <div className="pc-front">
          <div className="pc-mosaic" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {pics.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.id} src={cityThumb(p.id)} alt="" loading="lazy" />
            ))}
          </div>
          <div className="pc-title">
            <span className="pc-region">{region.toLocaleUpperCase(lng === 'en' ? 'en' : 'tr')}</span>
            <span className="pc-sub">{t('Gezgin’in Defterinden')}</span>
          </div>
        </div>
        <div className="pc-back">
          <div className="pc-stamp-slot">
            {earned ? (
              <svg viewBox="0 0 60 72" className="pc-stamp">
                <rect x="1" y="1" width="58" height="70" rx="2" fill="#fffaf0" />
                <rect x="5" y="5" width="50" height="62" fill="var(--tone)" />
                <rect x="5" y="5" width="50" height="62" fill={`url(#${uid}-shade)`} />
                <defs>
                  <linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
                    <stop offset="1" stopColor="#000" stopOpacity="0.25" />
                  </linearGradient>
                </defs>
                {Array.from({ length: stars }, (_, i) => {
                  const a = (i / stars) * Math.PI * 2 - Math.PI / 2
                  return <circle key={i} cx={30 + Math.cos(a) * 15} cy={31 + Math.sin(a) * 15} r="1.9" fill="#1b2160" />
                })}
                <text x="30" y="35.5" textAnchor="middle" className="pc-stamp-code">
                  {book.strip}
                </text>
                <text x="30" y="61" textAnchor="middle" className="pc-stamp-name">
                  SEK-SEK
                </text>
              </svg>
            ) : (
              <span className="pc-stamp-empty">?</span>
            )}
            {earned && (
              <svg viewBox="0 0 120 70" className="pc-mark" aria-hidden>
                <defs>
                  <path id={`${uid}-arc`} d="M30 35a20 20 0 1 1 40 0a20 20 0 1 1 -40 0" />
                </defs>
                <circle cx="50" cy="35" r="27" fill="none" strokeWidth="2.2" />
                <circle cx="50" cy="35" r="17" fill="none" strokeWidth="1.4" />
                <text className="pc-mark-ring">
                  <textPath href={`#${uid}-arc`} startOffset="0">
                    {`SEK-SEK ✦ ${region.toLocaleUpperCase(lng === 'en' ? 'en' : 'tr')} ✦`}
                  </textPath>
                </text>
                <text x="50" y="39.5" textAnchor="middle" className="pc-mark-mid">
                  ★
                </text>
                {[0, 1, 2, 3].map((i) => (
                  <path key={i} d={`M76 ${22 + i * 8.5}q7-4 14 0t14 0t14 0`} fill="none" strokeWidth="2" />
                ))}
              </svg>
            )}
          </div>
          <p className="pc-note">{earned ? t('{region}’dan selamlar! Bütün hatıralar defterde.', { region }) : t('Hatıra {n}/{m}', { n: keeps, m: max })}</p>
          <p className="pc-address">
            <span>{t('Sahafın Rafına')}</span>
            <span>{lng === 'en' ? 'Istanbul' : 'İstanbul'}</span>
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * Defter ekranındaki "Defter Sonu" düğmesi (defter bitince ya da sahne görülünce): küçük kartpostal ve ad; sahneyi yeniden açar.
 * Kartpostal kazanıldıysa pullu, değilse kalan hatıra yazar. Dar ekranda yalnız kartpostal görünür (ad ekran okuyucuda).
 */
export function PostcardButton({ book, best, onOpen }: { book: WorldBook; best: Save['best']; onOpen: () => void }) {
  const t = useT()
  const earned = postcardEarned(book, best)
  const [keeps, max] = postcardProgress(book, best)
  return (
    <button className="be-open shrink-0" onClick={onOpen} aria-label={t('Defter Sonunu İzle')}>
      <Postcard book={book} earned={earned} keeps={keeps} max={max} mini className="w-[58px]" />
      <span className="max-sm:hidden short:hidden" aria-hidden>
        {t('Defter Sonu')}
        <small>{earned ? t('{region} Kartpostalı', { region: t(book.region) }) : t('Hatıra {n}/{m}', { n: keeps, m: max })}</small>
      </span>
    </button>
  )
}
