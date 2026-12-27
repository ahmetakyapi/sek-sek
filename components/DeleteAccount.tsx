'use client'

import BtnIcon from '@/components/BtnIcon'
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
      <button type="button" className="justify-self-start text-[13px] text-coral underline decoration-coral/50 underline-offset-4 hover:text-cream" onClick={() => setStep('ask')}>
        {t('Hesabı Sil')}
      </button>
    )
  return (
    <div className="grid gap-2 rounded-xl border border-coral/60 bg-coral/5 p-3" role="alertdialog" aria-label={t('Hesabı Sil')}>
      <p className="text-[14px] leading-snug text-cream">{t('Hesabın, skorların, bulut kaydın, hayaletlerin ve yayınladığın haritalar kalıcı olarak silinir. Bu geri alınamaz.')}</p>
      {err && <p className="text-[13px] text-accent-2">{err}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="pixel-btn hit px-3 py-1.5 text-[13px]" disabled={step === 'busy'} onClick={() => (setErr(null), setStep('idle'))}>
          <BtnIcon kind="close" />
          {t('Vazgeç')}
        </button>
        <button type="button" className="pixel-btn danger confirm hit px-3 py-1.5 text-[13px]" disabled={step === 'busy'} onClick={() => void go()}>
          <BtnIcon kind="trash" />
          {step === 'busy' ? '…' : t('Kalıcı Olarak Sil')}
        </button>
      </div>
    </div>
  )
}
