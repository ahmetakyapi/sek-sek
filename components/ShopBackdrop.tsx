import styles from './Shop.module.css'

type Landscape = 'coast' | 'ridge' | 'town' | 'dunes' | 'night'

const scenes: Record<string, Landscape> = {
  salda: 'coast', yaz: 'coast', korsan: 'coast',
  kervanci: 'dunes', kervansaray: 'dunes', uzuncarsi: 'dunes',
  hakkari: 'ridge', cilo: 'ridge', yayla: 'ridge',
  tramvay: 'town', atolye: 'town', gezgin: 'town', muzisyen: 'town',
}

/** Kostüm kartları setin manzarasını, deneme alanı sabit terası gösterir. */
export default function ShopBackdrop({ id }: { id?: string }) {
  const scene = (id && scenes[id]) || 'night'
  return <span className={styles.scene} data-scene={scene} aria-hidden />
}
