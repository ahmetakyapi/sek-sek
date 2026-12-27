import type { ScoreResult } from '@/lib/sendScore'
import { useT } from '@/lib/i18n'

/** Bitiş ekranlarında gönderilemeyen skor: nedeni ve (ağ hatasında) elle yeniden deneme */
export default function ScoreError({ hata, onRetry }: { hata: Extract<ScoreResult, { ok: false }>; onRetry: () => void }) {
  const t = useT()
  if (hata.neden === 'ret') return <span className="text-accent-2">{t(hata.mesaj)}</span>
  return (
    <span role="status" className="text-accent-2">
      {hata.neden === 'ag' && hata.sakli ? t('Skor gönderilemedi: cihazında saklandı, bağlantı gelince yeniden gönderilir.') : t('Skor gönderilemedi; bağlantını kontrol et.')}{' '}
      <button type="button" className="inline-flex items-center px-1 font-semibold text-gold underline underline-offset-4 pointer-coarse:min-h-[44px]" onClick={onRetry}>
        {t('Tekrar Dene')}
      </button>
    </span>
  )
}
