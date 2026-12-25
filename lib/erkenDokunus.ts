/**
 * Yavaş ağda sayfa, kodu inmeden görünür: "Yolculuğa Başla"ya o arada dokunan oyuncunun dokunuşu yok oluyordu (1,6 Mbps'te 16 sn).
 * Bu satır içi betik (`app/layout.tsx`) ana düğmeye yapılan erken dokunuşu tutar ve düğmeye bekleme işareti koyar
 * (`globals.css`, `[data-bekliyor]`); oyun hazır olunca `erkenDokunus` dokunuşu yerine getirir.
 */
export const erkenDokunusScript = `if(location.pathname==='/'){(function(){var w=window,f=function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-primary]');if(!b)return;e.preventDefault();e.stopPropagation();w.__erken.oldu=1;b.setAttribute('data-bekliyor','')};w.__erken={oldu:0,bitir:function(){document.removeEventListener('click',f,true)}};document.addEventListener('click',f,true)})()}`

type Erken = { oldu: number; bitir: () => void }

/** oyun hazır: dinlemeyi bitirir, bekleyen dokunuş varsa ana düğmeye basar */
export function erkenDokunus() {
  const w = window as unknown as { __erken?: Erken }
  const e = w.__erken
  if (!e) return
  delete w.__erken
  e.bitir()
  document.querySelectorAll('[data-bekliyor]').forEach((b) => b.removeAttribute('data-bekliyor'))
  if (e.oldu) document.querySelector<HTMLElement>('[data-primary]')?.click()
}
