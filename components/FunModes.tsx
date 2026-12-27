'use client'
import { useState } from 'react'
import { CityPicker } from '@/components/CityPicker'
import { Overlay, ic } from '@/components/ui'
import { useT } from '@/lib/i18n'

/**
 * Sakin Gezi: bir şehri acele etmeden gez. Düşüş sayılmaz, skor ve rekor yazılmaz, hiçbir şeye dokunulmaz;
 * son bayrakta kısa bir soluktan sonra doğarsın. Fotoğraf Kipi molada hazırdır.
 */
export function CalmSetup({ startLevel, open, onStart, onBack }: { startLevel: number; open: number; onStart: (level: number) => void; onBack: () => void }) {
  const t = useT()
  const [level, setLevel] = useState(Math.min(startLevel, open))
  return (
    <Overlay>
      <div className="rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-xl flex-col p-4 sm:p-6 short:py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-3xl leading-none text-cream short:text-2xl">{t('Sakin Gezi')}</h2>
            <p className="mt-1.5 text-[14px] text-muted short:hidden">{t('Süre yok, düşüş sayılmaz, skor yazılmaz. Şehri gez, fotoğraf çek.')}</p>
          </div>
          <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onBack}>
            {ic(t('← Geri'))}
          </button>
        </div>
        <div className="mt-3 min-h-0 flex-1">
          <CityPicker value={level} onChange={setLevel} isOpen={(i) => i <= open} tone="var(--color-teal)" compact className="h-[clamp(176px,42vh,380px)] short:h-[clamp(140px,46dvh,190px)]" />
        </div>
        <button className="pixel-btn primary mt-3 w-full justify-center py-2.5 text-base short:py-2" onClick={() => onStart(level)}>
          {ic(t('▶ Gezmeye Başla'))}
        </button>
      </div>
    </Overlay>
  )
}
