'use client'

import { useEffect, useState } from 'react'
import BtnIcon, { type BtnIconKind } from '@/components/BtnIcon'
import HeroTurntable from '@/components/HeroTurntable'
import { PortraitHead } from '@/components/Portrait'
import { usePortraitSave } from '@/components/PortraitCard'
import { NO_KIT } from '@/game/accessories'
import { CHARACTERS, CHARACTER_IDS, unlockNeed, type CharacterId } from '@/game/characters'
import { cityImage, cityThumb } from '@/game/paintings'
import type { DemoMode } from '@/game/stance'
import { characterFor, useLang, useT } from '@/lib/i18n'
import { TRAVELLER_LINES } from '@/lib/travellerLines'
import styles from './TravellerStage.module.css'

/** Yolcunun arkasındaki şehir: anlatısında geçen memleketi */
const HOME: Record<CharacterId, string> = { uktun: 'istanbul', memo: 'diyarbakir', lina: 'viyana', teo: 'lizbon', defne: 'hatay', ayaz: 'trabzon', lale: 'istanbul' }

const MOVES = [
  ['selam', 'Selam', 'wave'],
  ['kos', 'Koş', 'run'],
  ['zipla', 'Zıpla', 'jump'],
  ['dans', 'Dans', 'music'],
] as const satisfies readonly (readonly [DemoMode, string, BtnIconKind])[]

/** seçilen yolcu bu kadar selam verir, sonra kendi bekleme hareketine döner (Lina keman çalar, Teo fotoğraf çeker) */
const GREET_MS = 2600

/**
 * Yolcu sahnesi (27 Aralık 2026, kullanıcı: "daha görsel animasyonlu olmalı"): seçilen yolcu memleketinin önünde canlı durur, sürüklenince
 * döner, düğmelerle koşar, zıplar, dans eder. Yedi yüz aynı sırada durur; seçim sahneyi ve metni yerinde değiştirir, aşağıya kart açılmaz.
 * Oyun içi "Oyun Hakkında" ve `/hakkinda` sayfası aynı bileşeni kullanır (`links`: sayfada "ile Oyna" bağlantısı).
 */
export default function TravellerStage({ first = 'uktun', best, links = false }: { first?: CharacterId; best?: Record<string, unknown>; links?: boolean }) {
  const t = useT()
  const lang = useLang()
  const [id, setId] = useState<CharacterId>(first)
  const [mode, setMode] = useState<DemoMode>('selam')
  const [greet, setGreet] = useState(true)
  const { save, busy, error } = usePortraitSave(id)
  const c = CHARACTERS[id]
  const en = characterFor(lang, id)
  const need = unlockNeed(id, best, lang === 'en')

  useEffect(() => {
    if (!greet) return
    const timer = window.setTimeout(() => (setMode('dur'), setGreet(false)), GREET_MS)
    return () => window.clearTimeout(timer)
  }, [greet, id])

  const pick = (next: CharacterId) => {
    setId(next)
    setMode('selam')
    setGreet(true)
  }
  const keys = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? CHARACTER_IDS.length - 1 : 0
    if (!step) return
    e.preventDefault()
    const at = (CHARACTER_IDS.indexOf(id) + step) % CHARACTER_IDS.length
    pick(CHARACTER_IDS[at])
    ;(e.currentTarget.children[at] as HTMLElement).focus()
  }

  return (
    <section className={links ? `${styles.wrap} ${styles.page}` : styles.wrap}>
      <div className={styles.stage} style={{ backgroundImage: `url(${cityThumb(HOME[id])})` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={HOME[id]} src={cityImage(HOME[id])} alt="" />
        <HeroTurntable hero={id} kit={NO_KIT} scarf={null} mode={mode} spin={false} onStopSpin={() => {}} label={t('Karakteri Döndür')} className={styles.turn} />
        <div className={styles.moves} role="group" aria-label={t('Önizleme Pozu')}>
          {MOVES.map(([m, label, icon]) => (
            <button key={m} type="button" aria-pressed={mode === m} aria-label={t(label)} onClick={() => (setGreet(false), setMode(mode === m ? 'dur' : m))}>
              <BtnIcon kind={icon} />
              <span>{t(label)}</span>
            </button>
          ))}
        </div>
      </div>

      <div key={id} className={`about-card ${styles.info}`} aria-live="polite">
        <p className={styles.role}>{en?.role ?? c.role}</p>
        <h3>{c.name}</h3>
        <p className={styles.line}>{t(TRAVELLER_LINES[id])}</p>
        <p className={styles.bio}>{en?.bio ?? c.bio}</p>
        {need && (
          <p className={styles.need}>
            <BtnIcon kind="key" />
            {t('Açmak için: {need}', { need: need.text })}
          </p>
        )}
        <div className={styles.actions}>
          {links && !need && (
            <a href={`/?karakter=${id}`} className="pixel-btn primary">
              <BtnIcon kind="user" />
              {t('{name} ile Oyna', { name: c.short })}
            </a>
          )}
          <button type="button" className="pixel-btn" onClick={save} disabled={busy}>
            <BtnIcon kind="save" />
            {t('PNG Kaydet')}
          </button>
        </div>
        {error && <p role="status" className={styles.need}>{t('Görsel kaydedilemedi.')}</p>}
      </div>

      <div className={styles.picker} role="radiogroup" aria-label={t('Yedi Yolcu, Tek Defter')} onKeyDown={keys}>
        {CHARACTER_IDS.map((k) => (
          <button key={k} type="button" role="radio" aria-checked={id === k} aria-label={CHARACTERS[k].short} tabIndex={id === k ? 0 : -1} onClick={() => pick(k)}>
            <span className={styles.face}>
              <PortraitHead id={k} still={id !== k} />
            </span>
            <span className={styles.name} aria-hidden>{CHARACTERS[k].short}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
