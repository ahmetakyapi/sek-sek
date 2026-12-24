import { useCallback, useEffect, useRef, useState } from 'react'
import { kuyrukGonder, skorGonder, type SkorGovdesi, type SkorSonuc, type SkorYanit } from '@/lib/skorGonder'
import type { Player } from '@/lib/storage'

/** Bitiş ekranının skoru: `sonuc` o koşunun sonuç nesnesi (aynı koşu bir kez gönderilir), `body` sunucuya giden gövde */
export interface SkorIsi {
  sonuc: object
  body: SkorGovdesi
}
interface Durum {
  status: 'idle' | 'sending' | 'sent' | 'error'
  data: SkorYanit
  hata?: Extract<SkorSonuc, { ok: false }>
}
const BOS: Durum = { status: 'idle', data: {} }

/**
 * Modların skor gönderimi: bitiş ekranı açıkken ve oyuncu girişliyken bir kez (misafir bitirip sonra giriş yaparsa da). Ekrandan
 * çıkılsa da gönderim sürer. Koşu ilk gönderildiği hesabındır: oturum düşer de aynı ekrandan başka hesap girerse ona yazılmaz. `yeniden` düğmeyle, `online` olayı kendiliğinden yeniden dener; oturum düşmüşse `onOturum` girişi ister.
 */
export function useSkor(is: SkorIsi | null, player: Player | null, onOturum: (p: Player) => void) {
  const [durumlar] = useState(() => new WeakMap<object, Durum>())
  const [sahipler] = useState(() => new WeakMap<object, string>())
  const [, ciz] = useState(0)
  const son = useRef({ is, player, onOturum })
  useEffect(() => {
    son.current = { is, player, onOturum }
  })
  const gonder = useCallback(async () => {
    const { is, player } = son.current
    if (!is || !player || (sahipler.get(is.sonuc) ?? player.id) !== player.id) return
    sahipler.set(is.sonuc, player.id)
    const st = durumlar.get(is.sonuc)?.status ?? 'idle'
    if (st === 'sending' || st === 'sent') return
    const koy = (d: Durum) => (durumlar.set(is.sonuc, d), ciz((n) => n + 1))
    koy({ status: 'sending', data: {} })
    const s = await skorGonder(player, is.body)
    if (s.ok) return koy({ status: 'sent', data: s.data })
    if (s.neden !== 'oturum') return koy({ status: 'error', data: {}, hata: s })
    // aynı hesap yeniden girince koşu yeniden gönderilir
    durumlar.delete(is.sonuc)
    son.current.onOturum(player)
  }, [durumlar, sahipler])
  const sonuc = is?.sonuc
  const token = player?.token
  useEffect(() => {
    if (sonuc && token && !durumlar.has(sonuc)) void gonder()
  }, [sonuc, token, durumlar, gonder])
  useEffect(() => {
    if (!token) return
    const online = () => {
      const { is, player } = son.current
      if (is && durumlar.get(is.sonuc)?.hata?.neden === 'ag') void gonder()
      if (player) void kuyrukGonder(player)
    }
    if (son.current.player) void kuyrukGonder(son.current.player)
    window.addEventListener('online', online)
    return () => window.removeEventListener('online', online)
  }, [token, durumlar, gonder])
  return { ...((sonuc && durumlar.get(sonuc)) || BOS), yeniden: gonder }
}
