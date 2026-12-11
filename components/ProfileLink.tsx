'use client'

import { siteOrigin } from '@/lib/site'
import { useState } from 'react'
import { useT } from '@/lib/i18n'

/**
 * Oyun içinde profil bağlantısı (1 Aralık 2026, kullanıcı kararı: oyun başka sayfaya götürmez). Basınca
 * `/oyuncu/<ad>` adresi panoya kopyalanır; paylaşmak isteyen yapıştırır, oyuncu ekranından ayrılmaz.
 */
export function ProfileLink({ name, className = '', label }: { name: string; className?: string; label?: string }) {
  const t = useT()
  const [done, setDone] = useState(false)
  const copy = async () => {
    const url = `${siteOrigin()}/oyuncu/${encodeURIComponent(name)}`
    try {
      await navigator.clipboard.writeText(url)
      setDone(true)
      setTimeout(() => setDone(false), 1800)
    } catch {
      window.prompt(t('Profil Bağlantısı'), url)
    }
  }
  return (
    <button type="button" className={className} onClick={() => void copy()}>
      {done ? t('Kopyalandı ✓') : (label ?? t('Profil Bağlantısını Kopyala'))}
    </button>
  )
}
