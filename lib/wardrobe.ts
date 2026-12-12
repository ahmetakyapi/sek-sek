import { SLOTS, forHero, hasAccessory, type Kit, type Hero, type AccessoryId } from '../game/accessories'
import { axisDef, hasLook, normalizeLook, optionsFor, type Axis } from '../game/looks'
import type { Deal } from './gorevler'

/** Günün Vitrini tek parça alırken her sekmede geçerli. Aynı ad farklı eksenlerde bulunabilir. */
export function offerIndex(deals: readonly Deal[], id: string, axis?: Axis) {
  return deals.findIndex((d) => d.id === id && (d.kind === 'acc' ? !axis : d.axis === axis))
}

/** Dolaptan deneme kombini kur. Yüzü, saçı ve hareketleri koru. Sepete ürün ya da kayda para yazma. */
export function suggestOutfit(hero: Hero, worn: Kit, preview: Kit, owned: Record<string, boolean>, seals: number, random = Math.random): Kit {
  const pick = <T,>(items: T[]) => items[Math.floor(random() * items.length)]
  const accessories = forHero(hero).filter((a) => hasAccessory(owned, hero, a.id) || (a.seals !== undefined && a.seals <= seals))
  const next = { ...worn }
  for (const slot of SLOTS) {
    const options: AccessoryId[] = ['yok', ...accessories.filter((a) => a.slot === slot.id).map((a) => a.id)]
    next[slot.id] = pick(options)
  }

  const look = { ...worn.look }
  for (const axis of ['oc', 'op'] as const) {
    const available = optionsFor(hero, axis).filter((o) => hasLook(owned, hero, axis, o))
    // Boş bir dolapta bile bir sonraki önerinin rengi hem giyilenden hem de son denemeden farklı olsun.
    const choices = axis === 'oc'
      ? available.filter((o) => o.id !== (worn.look?.oc ?? axisDef(axis).base) && o.id !== (preview.look?.oc ?? axisDef(axis).base))
      : available
    look[axis] = pick(choices.length ? choices : available).id
  }
  next.look = normalizeLook(hero, look)
  return next
}
