'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import { NO_KIT, kitKey, type Kit } from '@/game/accessories'
import { CHARACTERS, isCharacterId, type CharacterId } from '@/game/characters'
import type { Look } from '@/game/heroDraw'
import { drawPortrait } from '@/game/portraitDraw'
import { drawWhenIdle, onScreen } from './idleDraw'

interface ScarfColor {
  color: string
  shade: string
}

/**
 * Kutuya oturtma: verilmezse tuval kutunun kendisidir (portre kutuya göre kırpılır). `cover` / `contain`: tuval büstün
 * 64:76 oranında, kutuyu örten ya da kutuya sığan boyda çizilir, CSS `object-fit` aynı kırpımı yapar; durağan PNG'nin
 * `<img>`i ile canlı tuval aynı kadrajı gösterir.
 */
type Fit = 'cover' | 'contain'

/** sunucuda useLayoutEffect uyarı verir; tarayıcıda boyamadan önce çalışsın diye o */
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * İlk karenin önbelleği: aynı kılık, atkı, kombin ve boyuttaki portre bir kez çizilir, sonra anında basılır. Sekmeler arası
 * geçişte kartlar yeniden kurulunca tuval boş açılıp sonra dolmasın (yanıp sönme). En çok `CACHE_MAX` kare (en eskisi düşer).
 */
const CACHE_MAX = 120
const firstFrames = new Map<string, HTMLCanvasElement>()
function cachedFrame(key: string) {
  const hit = firstFrames.get(key)
  if (hit) {
    firstFrames.delete(key)
    firstFrames.set(key, hit)
  }
  return hit
}
function keepFrame(key: string, from: HTMLCanvasElement) {
  const copy = document.createElement('canvas')
  copy.width = from.width
  copy.height = from.height
  copy.getContext('2d')?.drawImage(from, 0, 0)
  firstFrames.set(key, copy)
  while (firstFrames.size > CACHE_MAX) firstFrames.delete(firstFrames.keys().next().value!)
}

/**
 * Portreyi tuvalde, cihaz çözünürlüğünde canlı tutar: nefes alır, saçı ve atkısı salınır, arada göz kırpar.
 * İlk kare boyamadan önce çizilir (önbellekte varsa oradan basılır): tuval hiçbir karede boş görünmez.
 * Saniyede ~24 kare yeter; hareket azaltma seçiliyse tek kare çizilir, yalnız boyut değişince yenilenir.
 */
function usePortraitCanvas(look: Look, face: boolean, scarf?: ScarfColor | null, kit: Kit = NO_KIT, frozen = false, transparent = false, fit?: Fit) {
  const ref = useRef<HTMLCanvasElement>(null)
  // kombin nesnesi her çizimde yeni olabilir: yeniden kurulum yalnız içeriği değişince (anahtar)
  const key = kitKey(kit)
  const kitRef = useRef(kit)
  kitRef.current = kit
  const color = scarf?.color
  const shade = scarf?.shade
  useBeforePaint(() => {
    const cv = ref.current
    if (!cv) return
    const c = cv.getContext('2d')!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let still = frozen || reduced.matches
    let timer: ReturnType<typeof setTimeout> | undefined
    let last = -1
    const t0 = performance.now()
    const draw = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3)
      let bw = cv.clientWidth
      let bh = cv.clientHeight
      if (fit && bw && bh) {
        const k = fit === 'cover' ? Math.max(bw / 64, bh / 76) : Math.min(bw / 64, bh / 76)
        bw = 64 * k
        bh = 76 * k
      }
      const w = Math.round(bw * dpr)
      const h = Math.round(bh * dpr)
      if (!w || !h) return
      const resized = cv.width !== w || cv.height !== h
      if (!resized && (still ? last >= 0 : now - last < 30)) return
      if (resized) {
        cv.width = w
        cv.height = h
      }
      // ilk kare (t = 0): önbellekte varsa basılır, yoksa çizilip saklanır
      const first = last < 0
      last = now
      const id = first ? `${look}|${face ? 1 : 0}|${color ?? ''}|${shade ?? ''}|${key}|${still ? 1 : 0}|${w}x${h}|${transparent}` : ''
      const hit = first ? cachedFrame(id) : undefined
      if (hit) {
        c.clearRect(0, 0, w, h)
        c.drawImage(hit, 0, 0)
        return
      }
      drawPortrait(c, look, w, h, (now - t0) / 1000, { scarf: color, scarfS: shade, face, still, acc: kitRef.current, transparent })
      if (first) keepFrame(id, cv)
    }
    // İlk kare boyamadan önce hazır. Uzun dolap listelerinde yalnız görünür portreler saat tutar.
    // Ekran dışındakinin ilk karesi sıraya girer: liste açılırken görünmeyen kartlar için donulmaz.
    let visible = onScreen(cv)
    let cancelIdle = visible ? undefined : drawWhenIdle(() => draw(performance.now()))
    // portre zaten saniyede 25 kez boyanır: her tazelemede uyanmak yerine sayaçla (menü boşta dinlenir)
    const frame = () => {
      timer = setTimeout(frame, 40)
      draw(performance.now())
    }
    const sync = () => {
      clearTimeout(timer)
      still = frozen || reduced.matches
      if (!visible) return
      draw(performance.now())
      if (!still) timer = setTimeout(frame, 40)
    }
    const resize = new ResizeObserver(() => {
      if (visible && still) draw(performance.now())
    })
    const visibility = new IntersectionObserver(([entry]) => {
      if (visible === entry.isIntersecting) return
      visible = entry.isIntersecting
      cancelIdle?.()
      cancelIdle = undefined
      sync()
    })
    const motion = () => {
      last = -1
      sync()
    }
    sync()
    visibility.observe(cv)
    resize.observe(cv)
    if (!frozen) reduced.addListener(motion)
    return () => {
      cancelIdle?.()
      clearTimeout(timer)
      visibility.disconnect()
      resize.disconnect()
      if (!frozen) reduced.removeListener(motion)
    }
  }, [look, face, color, shade, key, frozen, transparent, fit])
  return ref
}

/**
 * Büst portre (64:76). `id` oynanan karakter ya da şehir insanı kılığıdır; `scarf` verilirse oyuncunun seçtiği
 * atkı rengi, `accessory` verilirse Mağaza kombini giydirilir. Tuval çizilene dek (ve betiksiz)
 * public/portraits'deki hazır kare görünür (aksesuarlı ya da atkılı portrede görünmez: hazır kare aksesuarsızdır).
 * `face`: kare kadrajda yalnız baş (Mağaza'nın baş, yüz ve saç kartları: parça küçük boyda da seçilir; `transparent` ile).
 * `live={false}`: yalnız hazır kare (çok portreli sayfa: Hakkında); atkı ya da kombinle kullanılmaz.
 */
export default function Portrait({ id, className = '', scarf, accessory, transparent = false, live = true, face = false }: { id: Look; className?: string; scarf?: ScarfColor | null; accessory?: Kit; transparent?: boolean; live?: boolean; face?: boolean }) {
  const name = isCharacterId(id) ? CHARACTERS[id].name : null
  return (
    <span
      className={`relative block ${face ? 'aspect-square' : 'aspect-[64/76]'} bg-cover ${className}`}
      style={transparent || scarf || (accessory && kitKey(accessory) !== kitKey(NO_KIT)) ? undefined : { backgroundImage: `url(/portraits/${id}.png)` }}
      role={name ? 'img' : undefined}
      aria-label={name ? `${name} portresi` : undefined}
      aria-hidden={name ? undefined : true}
    >
      {live && <PortraitCanvas id={id} scarf={scarf} accessory={accessory} transparent={transparent} face={face} className="absolute inset-0 h-full w-full" />}
    </span>
  )
}

function PortraitCanvas({ id, scarf, accessory, transparent = false, face = false, fit, className }: { id: Look; scarf?: ScarfColor | null; accessory?: Kit; transparent?: boolean; face?: boolean; fit?: Fit; className: string }) {
  const ref = usePortraitCanvas(id, face, scarf, accessory, false, transparent, fit)
  return <canvas ref={ref} className={className} />
}

/**
 * Kutuyu dolduran büst (19 Aralık 2026, sahibin kararı: yapay zekâ resimleri yerine oyunun kendi vektör portresi). Kare ya da
 * yatay kutuda (gösterge pulu, defter yüzü, yolcu kartı) varsayılan `cover`, kadraj tepeden; `contain` büstü kutuya sığdırır (galeri penceresi `PortraitFill`).
 * Hep public/portraits'deki durağan PNG basılır; `live` verilirse üstünde aynı kadrajda, cihaz çözünürlüğünde canlı tuval
 * çizilir. Çok portreli ekranda (yolcu seçici, Hakkında, defter) yalnız seçili portre canlıdır.
 */
export function PortraitTile({ id, live = false, fit = 'cover', alt = '', className = '' }: { id: Look; live?: boolean; fit?: Fit; alt?: string; className?: string }) {
  const place = `absolute inset-0 h-full w-full ${fit === 'cover' ? 'object-cover object-top' : 'object-contain'}`
  return (
    <span className={`relative block h-full w-full overflow-hidden rounded-[inherit] ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- statik dışa aktarımda (iOS) next/image iyileştirmesi yok; PNG zaten boyutunda */}
      <img src={`/portraits/${id}.png`} alt="" width={384} height={456} decoding="async" draggable={false} className={place} />
      {live && <PortraitCanvas id={id} fit={fit} className={place} />}
    </span>
  )
}

/**
 * Yatay ya da dar kartı dolduran portre: `face` yüzü (saçın tepesinden çeneye) kısa kenara sığdırır, yoksa büst kutunun boyuna
 * oturur; fon iki yana uzar, boş bant ve kesik yüz kalmaz (21 Aralık 2026). `live` değilse tek kare çizilir.
 */
export function PortraitFill({ id, live = false, face = false, alt = '' }: { id: Look; live?: boolean; face?: boolean; alt?: string }) {
  const ref = usePortraitCanvas(id, face, null, undefined, !live)
  return (
    <span className="relative block h-full w-full overflow-hidden rounded-[inherit]" role={alt ? 'img' : undefined} aria-label={alt || undefined}>
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
    </span>
  )
}

/**
 * Göstergedeki küçük portre: yüz kare kırpılır, altın çerçeveli bir posta pulu gibi durur, arada göz kırpar.
 * `still`: tek kare çizilir (oyun ekranının HUD'ında: oynanırken saniyede ~25 portre boyamak kareden çalıyordu).
 */
/**
 * Çerçevesiz yüz (mola yolcu kartları, 14 Aralık 2026, kullanıcı: "ayakta olmak yerine yüzleri görünse"): portrenin baş kırpımı,
 * saydam zeminde, kutunun yüksekliğinde kare; kombin ve atkıyla. Yalnız seçili olan göz kırpar (`still`: tek kare).
 */
export function PortraitHead({ id, scarf, accessory, still = false, className = '' }: { id: CharacterId; scarf?: ScarfColor | null; accessory?: Kit; still?: boolean; className?: string }) {
  const ref = usePortraitCanvas(id, true, scarf, accessory, still, true)
  return <canvas ref={ref} aria-hidden className={`block aspect-square h-full ${className}`} />
}

export function PortraitFace({ id, scale = 1, scarf, accessory, still = false }: { id: CharacterId; scale?: 1 | 2; scarf?: ScarfColor | null; accessory?: Kit; still?: boolean }) {
  const ref = usePortraitCanvas(id, true, scarf, accessory, still)
  const size = 38 * scale
  return (
    <span className="relative block shrink-0 bg-[#f3f1ff] p-[2px] [box-shadow:0_0_0_2px_#d9a441,0_2px_0_2px_rgba(0,0,0,0.35)]" style={{ width: size + 4, height: size + 4 }} aria-hidden>
      <canvas ref={ref} className="block" style={{ width: size, height: size }} />
    </span>
  )
}
