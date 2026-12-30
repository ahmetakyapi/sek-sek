'use client'

import HeroMini from '@/components/HeroMini'
import type { Kit } from '@/game/accessories'
import type { CharacterId } from '@/game/characters'
import type { LevelDef } from '@/game/types'
import { cityThumb } from '@/game/paintings'
import { useT } from '@/lib/i18n'
import styles from './Passport.module.css'

/** Belgeye yapışan pul sayısı; kalanlar sıradaki şehirlerin kesik çizgili, soluk yeridir */
const SLOTS = 4

/** pasaportun okunur satırı: harfler büyük ve aksansız, boşluklar "<" */
const machine = (name: string) => {
  const plain = name.replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '<')
  return `P<SEKSEK<<${plain}`.padEnd(44, '<')
}

/**
 * Yolcu belgesi (30 Aralık 2026, kullanıcı: "üye ol giriş yap kısımları çok daha premium"): üye olurken neyin saklanacağını gösterir.
 * Fotoğrafta yolcunun kendisi, ad satırında yazılan ad, altında gezdiği son şehirlerin pulları. Ad boşta çıkınca mühür vurulur.
 */
export default function Passport({ name, approved, hero, scarf, kit, cities, ahead, keeps }: { name: string; approved: boolean; hero: CharacterId; scarf?: { color: string; shade: string } | null; kit?: Kit; cities: LevelDef[]; ahead: LevelDef[]; keeps: number }) {
  const t = useT()
  const last = cities.at(-1)
  const shown = cities.slice(-SLOTS)
  return (
    <section className={styles.page} aria-label={t('Yolcu Belgesi')}>
      <svg className={styles.rosette} viewBox="-50 -50 100 100" aria-hidden>
        {Array.from({ length: 18 }, (_, i) => <ellipse key={i} rx="48" ry="19" transform={`rotate(${i * 10})`} />)}
        {Array.from({ length: 12 }, (_, i) => <ellipse key={`i${i}`} rx="18" ry="5" transform={`rotate(${i * 15})`} />)}
      </svg>
      <p className={styles.head}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-emblem.png" alt="" />
        {t('Yolcu Belgesi')}
      </p>
      <div className={styles.body}>
        <div className={styles.photo}>
          <HeroMini id={hero} scarf={scarf} kit={kit} hop={approved ? 1 : 0} className={styles.figure} />
        </div>
        <dl className={styles.lines}>
          <div>
            <dt>{t('Adı')}</dt>
            <dd className={`${styles.name} ${name ? '' : styles.blank}`}>{name || t('Adın Buraya')}</dd>
          </div>
          <div>
            <dt>{last ? t('Son Sayfa') : t('İlk Durak')}</dt>
            <dd>{(last ?? ahead[0])?.name}</dd>
          </div>
          {last && (
            <div>
              <dt>{t('Saklanacaklar')}</dt>
              <dd>{t('{s} şehir, {h} hatıra', { s: cities.length, h: keeps })}</dd>
            </div>
          )}
        </dl>
      </div>
      <div className={styles.pages} aria-hidden>
        {shown.map((l) => (
          <div key={l.id} className={styles.pul}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cityThumb(l.city)} alt="" />
            <span>{l.name}</span>
          </div>
        ))}
        {ahead.slice(0, SLOTS - shown.length).map((l) => (
          <div key={l.id} className={styles.bos}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cityThumb(l.city)} alt="" />
            <span>{l.name}</span>
          </div>
        ))}
      </div>
      <p className={styles.mrz} aria-hidden>{machine(name)}</p>
      {approved && <p className={styles.seal} aria-hidden>{t('Uygun')}</p>}
    </section>
  )
}
