'use client'

import { useState } from 'react'
import { deleteAccount } from '@/lib/cloud'
import { useT } from '@/lib/i18n'
import type { Player } from '@/lib/storage'

/**
 * Hesabı Sil (App Store kuralı 5.1.1(v)): hesap ekranının dibinde, iki adımlı onayla. Sunucu hesabı ve ona bağlı her şeyi
 * kalıcı olarak siler; başarıda `onDeleted` cihazdaki ilerlemeyi de temizler.
 */
export default function DeleteAccount({ player, onDeleted }: { player: Player; onDeleted: () => void }) {
  const t = useT()
  const [step, setStep] = useState<'idle' | 'ask' | 'busy'>('idle')
  const [err, setErr] = useState<string | null>(null)

  const go = async () => {
    setStep('busy')
    const e = await deleteAccount(player)
    if (!e) return onDeleted()
    setErr(t(e))
    setStep('ask')
  }

  if (step === 'idle')
    return (
      <button type="button" className="justify-self-start text-[13px] text-muted underline decoration-line underline-offset-4 hover:text-cream" onClick={() => setStep('ask')}>
        {t('Hesabı Sil')}
      </button>
    )
  return (
    <div className="grid gap-2 border-2 border-accent-2/60 p-3" role="alertdialog" aria-label={t('Hesabı Sil')}>
      <p className="text-[14px] leading-snug text-cream">{t('Hesabın, skorların, bulut kaydın, hayaletlerin ve yayınladığın haritalar kalıcı olarak silinir. Bu geri alınamaz.')}</p>
      {err && <p className="text-[13px] text-accent-2">{err}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="pixel-btn px-3 py-1.5 text-[13px]" disabled={step === 'busy'} onClick={() => (setErr(null), setStep('idle'))}>
          {t('Vazgeç')}
        </button>
        <button type="button" className="pixel-btn tone px-3 py-1.5 text-[13px] [--tone:var(--color-accent-2)]" disabled={step === 'busy'} onClick={() => void go()}>
          {step === 'busy' ? '…' : t('Kalıcı Olarak Sil')}
        </button>
      </div>
    </div>
  )
}
