import styles from './Shop.module.css'

type Landscape = 'coast' | 'ridge' | 'town' | 'dunes' | 'night'

const scenes: Record<string, Landscape> = {
  salda: 'coast', yaz: 'coast', korsan: 'coast',
  kervanci: 'dunes', kervansaray: 'dunes', uzuncarsi: 'dunes',
  hakkari: 'ridge', cilo: 'ridge', yayla: 'ridge',
  tramvay: 'town', atolye: 'town', gezgin: 'town', muzisyen: 'town',
}

/** Yılbaşı karı: on iki tanecik, konum ve gecikme sıraya göre sabit (kare başına rastgele yok; hareket tamamen CSS'te) */
const FLAKES = Array.from({ length: 12 }, (_, i) => ({ x: (i * 37 + 11) % 100, d: 6 + (i % 5) * 1.3, w: -((i * 1.7) % 7), s: 4 + (i % 4) }))

/** Kostüm kartları setin manzarasını, deneme alanı sabit terası gösterir. `festive`: hafif kar ve sıcak ışık (Yılbaşı sezonu). */
export default function ShopBackdrop({ id, festive = false }: { id?: string; festive?: boolean }) {
  const scene = (id && scenes[id]) || 'night'
  return (
    <span className={styles.scene} data-scene={scene} aria-hidden>
      {festive && (
        <span className={styles.snow}>
          {FLAKES.map((f, i) => (
            <i key={i} style={{ left: `${f.x}%`, width: f.s, height: f.s, animationDuration: `${f.d}s`, animationDelay: `${f.w}s` }} />
          ))}
        </span>
      )}
    </span>
  )
}
