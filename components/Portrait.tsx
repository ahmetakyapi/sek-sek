'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import { NO_KIT, kitKey, type Kit } from '@/game/accessories'
import { CHARACTERS, isCharacterId, type CharacterId } from '@/game/characters'
import type { Look } from '@/game/heroDraw'
import { drawPortrait } from '@/game/portraitDraw'

interface ScarfColor {
  color: string
  shade: string
}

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
function usePortraitCanvas(look: Look, face: boolean, scarf?: ScarfColor | null, kit: Kit = NO_KIT, frozen = false, transparent = false) {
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
    let raf = 0
    let last = -1
    const t0 = performance.now()
    const draw = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3)
      const w = Math.round(cv.clientWidth * dpr)
      const h = Math.round(cv.clientHeight * dpr)
      if (!w || !h) return
      const resized = cv.width !== w || cv.height !== h
      if (!resized && (still ? last >= 0 : now - last < 40)) return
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
    let visible = true
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      draw(now)
    }
    const sync = () => {
      cancelAnimationFrame(raf)
      still = frozen || reduced.matches
      if (!visible) return
      draw(performance.now())
      if (!still) raf = requestAnimationFrame(frame)
    }
    const resize = new ResizeObserver(() => {
      if (visible && still) draw(performance.now())
    })
    const visibility = new IntersectionObserver(([entry]) => {
      if (visible === entry.isIntersecting) return
      visible = entry.isIntersecting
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
      cancelAnimationFrame(raf)
      visibility.disconnect()
      resize.disconnect()
      if (!frozen) reduced.removeListener(motion)
    }
  }, [look, face, color, shade, key, frozen, transparent])
  return ref
}

/**
 * Büst portre (64:76). `id` oynanan karakter ya da şehir insanı kılığıdır; `scarf` verilirse oyuncunun seçtiği
 * atkı rengi, `accessory` verilirse Mağaza kombini giydirilir. Tuval çizilene dek (ve betiksiz)
 * public/portreler'deki hazır kare görünür (aksesuarlı ya da atkılı portrede görünmez: hazır kare aksesuarsızdır).
 */
export default function Portrait({ id, className = '', scarf, accessory, transparent = false }: { id: Look; className?: string; scarf?: ScarfColor | null; accessory?: Kit; transparent?: boolean }) {
  const ref = usePortraitCanvas(id, false, scarf, accessory, false, transparent)
  const name = isCharacterId(id) ? CHARACTERS[id].name : null
  return (
    <span
      className={`relative block aspect-[64/76] bg-cover ${className}`}
      style={transparent || scarf || (accessory && kitKey(accessory) !== kitKey(NO_KIT)) ? undefined : { backgroundImage: `url(/portreler/${id}.png)` }}
      role={name ? 'img' : undefined}
      aria-label={name ? `${name} portresi` : undefined}
      aria-hidden={name ? undefined : true}
    >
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
 * saydam zeminde, kutunun yüksekliğinde kare; kombin ve atkıyla, arada göz kırpar.
 */
export function PortraitHead({ id, scarf, accessory, className = '' }: { id: CharacterId; scarf?: ScarfColor | null; accessory?: Kit; className?: string }) {
  const ref = usePortraitCanvas(id, true, scarf, accessory, false, true)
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
