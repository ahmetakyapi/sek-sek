'use client'

import { useSyncExternalStore } from 'react'
import { getSync, subscribeSync } from '@/lib/cloud'
import { useT } from '@/lib/i18n'

/** Eşitleme ilk kez sonuçlanana kadar başarı gösterme. */
export default function SyncStatus() {
  const sync = useSyncExternalStore(subscribeSync, getSync, () => 'idle' as const)
  const t = useT()
  if (sync === 'idle') return null
  return (
    <span className={`flex shrink-0 items-center gap-1.5 text-[13px] ${sync === 'offline' ? 'text-accent-2' : sync === 'pending' ? 'text-gold' : 'text-teal'}`} role="status">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={sync === 'pending' ? 'pulse-dot' : ''} aria-hidden>
        <path d="M6 18a5 5 0 1 1 0-10 6.5 6.5 0 0 1 12.6 1A4.6 4.6 0 0 1 18 18" />
        {sync === 'ok' ? <path d="m8 16 3 3 5-6" /> : sync === 'offline' ? <path d="M12 11v4m0 3v.2" /> : <path d="M12 19v-8m-3 3 3-3 3 3" />}
      </svg>
      {sync === 'pending' ? t('Eşitleniyor…') : sync === 'offline' ? t('Eşitlenemedi') : t('Eşitlendi')}
    </span>
  )
}
