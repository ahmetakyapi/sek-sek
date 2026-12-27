'use client'

import BtnIcon from '@/components/BtnIcon'
import { useState } from 'react'
import { localPlayer, sendReport } from '@/lib/cloud'
import { isBlocked, toggleBlock, useBlocked } from '@/lib/blocked'
import type { ReportReason } from '@/lib/communityMaps'
import { useT } from '@/lib/i18n'

/**
 * Şikâyet Et + Engelle (App Store kuralı 1.2): yolcu çekmecesinde ve topluluk haritası kartında. Şikâyet giriş ister ve
 * nedeni sorar; engel bu cihazda tutulur (`lib/blocked.ts`), yolcunun adı ve haritaları skor tablolarından ve galeriden kalkar.
 */
export default function ReportMenu({ kind, target, name, onBlock, className = '' }: { kind: 'map' | 'player'; target: number | string; name: string; onBlock?: () => void; className?: string }) {
  const t = useT()
  const blocked = isBlocked(useBlocked(), name)
  const [step, setStep] = useState<'idle' | 'why' | 'busy' | 'sent'>('idle')
  const [msg, setMsg] = useState<string | null>(null)

  const send = async (reason: ReportReason) => {
    const p = localPlayer()
    if (!p) return setMsg(t('Şikâyet için giriş yap ya da Ayarlar’daki Destek sayfasından yaz.')), setStep('idle')
    setStep('busy')
    const err = await sendReport(p, kind, target, reason)
    setMsg(err ? t(err) : null)
    setStep(err ? 'idle' : 'sent')
  }
  const block = () => {
    toggleBlock(name)
    if (!blocked) onBlock?.()
  }

  if (step === 'sent') return <p className={`text-[13px] text-muted ${className}`}>{t('Teşekkürler, şikâyetini inceleyeceğiz.')}</p>
  return (
    <div className={`flex flex-wrap items-center gap-1.5 text-[13px] ${className}`}>
      {step === 'idle' ? (
        <>
          <button type="button" className="pixel-btn px-2.5 py-1 text-[13px]" onClick={() => (setMsg(null), setStep('why'))}>
            {t('⚑ Şikâyet Et')}
          </button>
          <button type="button" className="pixel-btn px-2.5 py-1 text-[13px]" aria-pressed={blocked} onClick={block}>
            <BtnIcon kind="close" />
            {blocked ? t('Engeli Kaldır') : t('Engelle')}
          </button>
        </>
      ) : (
        <>
          <span className="text-muted">{t('Neden?')}</span>
          <button type="button" className="pixel-btn px-2.5 py-1 text-[13px]" disabled={step === 'busy'} onClick={() => void send('kaba')}>
            <BtnIcon kind="flag" />
            {kind === 'map' ? t('Kaba Başlık ya da Çizim') : t('Kaba Ad')}
          </button>
          {kind === 'player' && (
            <button type="button" className="pixel-btn px-2.5 py-1 text-[13px]" disabled={step === 'busy'} onClick={() => void send('hile')}>
              <BtnIcon kind="flag" />
              {t('Hile')}
            </button>
          )}
          <button type="button" className="pixel-btn px-2.5 py-1 text-[13px]" disabled={step === 'busy'} onClick={() => void send('diger')}>
            <BtnIcon kind="flag" />
            {t('Başka')}
          </button>
          <button type="button" className="px-1.5 py-1 text-muted hover:text-cream" disabled={step === 'busy'} onClick={() => setStep('idle')}>
            {t('Vazgeç')}
          </button>
        </>
      )}
      {msg && <span className="basis-full text-[13px] text-accent-2">{msg}</span>}
    </div>
  )
}
