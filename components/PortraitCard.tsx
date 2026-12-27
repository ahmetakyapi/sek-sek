'use client'

import { useState } from 'react'
import type { Look } from '@/game/heroDraw'
import { drawPortrait } from '@/game/portraitDraw'
import { PortraitFill } from '@/components/Portrait'
import { useT } from '@/lib/i18n'
import styles from './PortraitCard.module.css'

/** İndirilen PNG'nin genişliği: büst oranında (64:76), en büyük ekranda bile pikselsiz */
const SAVE_W = 960
const SAVE_H = Math.round((SAVE_W * 76) / 64)

/**
 * Portre o anda vektörden büyük boyda çizilip PNG olarak verilir (hazır dosya gerekmez, şehir insanında da çalışır).
 * Yalnızca yazısız, kombinsiz portre dışarı aktarılır; sahne, mağaza kombini ve hesap verisi eklenmez.
 */
async function savePortrait(id: Look) {
  const canvas = document.createElement('canvas')
  canvas.width = SAVE_W
  canvas.height = SAVE_H
  const c = canvas.getContext('2d')
  if (!c) throw new Error('canvas')
  drawPortrait(c, id, SAVE_W, SAVE_H, 0, { still: true })
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('png')
  const name = `sek-sek-${id}-portre.png`
  const file = new File([blob], name, { type: 'image/png' })
  if (navigator.share && navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    await navigator.share({ files: [file], title: 'Sek-Sek' })
    return
  }
  const link = document.createElement('a')
  const url = URL.createObjectURL(file)
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

/** Portreyi PNG olarak kaydeder; `PortraitCard` ve yolcu sahnesi (`TravellerStage`) aynı kaydı kullanır. */
export function usePortraitSave(id: Look) {
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const save = async () => {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      await savePortrait(id)
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) setError(true)
    } finally {
      setBusy(false)
    }
  }
  return { save, busy, error }
}

/**
 * Yolcu galerisi (19 Aralık 2026'ya dek `TravellerArt`, yapay zekâ resimleri): oyunun kendi vektör portresi, pencereye
 * sığacak boyda ve cihaz çözünürlüğünde canlı çizilir; altta ad ve PNG düğmesi. Pencere ve çerçeve ölçüleri eskisiyle aynı.
 */
export default function PortraitCard({ id, name }: { id: Look; name: string }) {
  const t = useT()
  const { save, busy, error } = usePortraitSave(id)
  return (
    <figure className={styles.art}>
      <div className={styles.window}>
        <PortraitFill id={id} live alt={name} />
      </div>
      <figcaption>
        <span className={styles.name}>{name}</span>
        <button className={styles.save} onClick={save} disabled={busy} aria-label={name + ' · ' + t('PNG Kaydet')} title={t('PNG Kaydet')}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" strokeWidth="1.8" aria-hidden>
            <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
          </svg>
          <span>PNG</span>
        </button>
      </figcaption>
      {error && <span className={styles.error} role="status">{t('Görsel kaydedilemedi.')}</span>}
    </figure>
  )
}
