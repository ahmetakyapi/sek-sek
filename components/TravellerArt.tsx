'use client'

import { useRef, useState } from 'react'
import { isCharacterId } from '@/game/characters'
import type { Look } from '@/game/heroDraw'
import { useT } from '@/lib/i18n'
import styles from './TravellerArt.module.css'

type View = 'figur' | 'yolcu' | 'kapak'
const filenames = { figur: 'tam-boy', yolcu: 'portre', kapak: 'kapak' }

/** Yalnızca yerel, yazısız çizim dışarı aktarılır. Sahne, mağaza kombini ve hesap verisi eklenmez. */
async function savePicture(image: HTMLImageElement, name: string) {
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const c = canvas.getContext('2d')
  if (!c || !canvas.width || !canvas.height) throw new Error('image')
  c.drawImage(image, 0, 0)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('png')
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

export default function TravellerArt({ id, name }: { id: Look; name: string }) {
  const t = useT()
  const [view, setView] = useState<View>('figur')
  const [loaded, setLoaded] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const ref = useRef<HTMLImageElement>(null)
  const cover = isCharacterId(id)
  const src = view === 'kapak' ? `/resimler/${id}.webp` : `/resimler/${view}/${id}.webp`
  const save = async () => {
    if (!ref.current || loaded !== src || busy) return
    setBusy(true)
    setError('')
    try {
      await savePicture(ref.current, `sek-sek-${id}-${filenames[view]}.png`)
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) setError(src)
    } finally {
      setBusy(false)
    }
  }
  return (
    <figure className={styles.art} data-view={view}>
      <div className={styles.window}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={src} ref={ref} alt={name} src={src}
          onLoad={() => { setLoaded(src); setError('') }} onError={() => { setLoaded(''); setError(src) }} />
      </div>
      <figcaption>
        <div className="seg" role="group" aria-label={name + ' · ' + t('Karakter Çizimi')}>
          <button aria-pressed={view === 'figur'} onClick={() => setView('figur')}>{t('Tam Boy')}</button>
          <button aria-pressed={view === 'yolcu'} onClick={() => setView('yolcu')}>{t('Portre')}</button>
          {cover && <button aria-pressed={view === 'kapak'} onClick={() => setView('kapak')}>{t('Kapak')}</button>}
        </div>
        <button className={styles.save} onClick={save} disabled={busy || loaded !== src} aria-label={name + ' · ' + t('PNG Kaydet')} title={t('PNG Kaydet')}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" strokeWidth="1.8" aria-hidden>
            <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
          </svg>
          <span>PNG</span>
        </button>
      </figcaption>
      {error === src && <span className={styles.error} role="status">{loaded === src ? t('Görsel kaydedilemedi.') : t('Görsel yüklenemedi.')}</span>}
    </figure>
  )
}
