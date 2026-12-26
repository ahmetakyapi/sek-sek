import { useEffect } from 'react'

/**
 * Tarayıcının geri düğmesi iki kişilik oyunu silmez: ilk basış Mola'yı açar (`popstate`i oyun kendi döngüsünde dinler),
 * Mola'dayken ikincisi sayfadan çıkar. Oyun sürerken geçmişte bir "oyun" kaydı durur.
 */
export function useBackPause(paused: boolean) {
  useEffect(() => {
    if (!paused && !history.state?.oyun) history.pushState({ oyun: true }, '')
  }, [paused])
}
