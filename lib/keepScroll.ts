/**
 * Kayan listenin yeri: listeden bir karta girip dönünce liste kaldığı yerde açılır (30 Aralık 2026: dikey telefonda Şehirler
 * listesinin sonundan bir şehre bakıp dönen başa atılıyordu). Ana menüye dönünce yerler unutulur; yeni giriş baştan başlar.
 */
const places = new Map<string, number>()

/** `ref={keepScroll('ad')}`; `fresh`: kayıtlı yer yoksa ilk konum (ör. sıradaki şehir ortada) */
const refs = new Map<string, (el: HTMLElement | null) => (() => void) | void>()
export function keepScroll(name: string, fresh?: (el: HTMLElement) => void) {
  // aynı ad hep aynı işlevi alır: her çizimde yeni ref listeyi yerinden oynatmasın
  const had = refs.get(name)
  if (had) return had
  const ref = (el: HTMLElement | null) => {
    if (!el) return
    const top = places.get(name)
    if (top === undefined) fresh?.(el)
    else el.scrollTop = top
    const save = () => places.set(name, el.scrollTop)
    el.addEventListener('scroll', save, { passive: true })
    return () => el.removeEventListener('scroll', save)
  }
  refs.set(name, ref)
  return ref
}

export const forgetScroll = () => places.clear()
