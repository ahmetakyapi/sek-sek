/** Küçük menü önizlemeleri. Boyutu her karede okumaz. Kapalı kart ve gizli sekme rAF istemez. */
export function animatePreview(
  cv: HTMLCanvasElement,
  draw: (c: CanvasRenderingContext2D, w: number, h: number, t: number, now: number, still: boolean) => void,
  locked = false,
  dprLimit = 2,
) {
  const c = cv.getContext('2d')
  if (!c) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false
  let raf = 0
  let last = -1
  let elapsed = 0
  const frame = (now: number) => {
    const still = locked || reduced.matches
    if (!still) raf = requestAnimationFrame(frame)
    if (last >= 0 && now - last < 32.5) return
    if (last >= 0) elapsed += Math.min(100, now - last) / 1000
    last = now
    c.clearRect(0, 0, cv.width, cv.height)
    draw(c, cv.width, cv.height, still ? 0.3 : elapsed, now, still)
  }
  const sync = () => {
    cancelAnimationFrame(raf)
    last = -1
    if (!visible || document.hidden) return
    const dpr = Math.min(window.devicePixelRatio || 1, dprLimit)
    const w = Math.round(cv.clientWidth * dpr)
    const h = Math.round(cv.clientHeight * dpr)
    if (!w || !h) return
    if (cv.width !== w) cv.width = w
    if (cv.height !== h) cv.height = h
    frame(performance.now())
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  const ro = new ResizeObserver(sync)
  io.observe(cv)
  ro.observe(cv)
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
  window.addEventListener('resize', sync)
  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
    document.removeEventListener('visibilitychange', sync)
    reduced.removeEventListener('change', sync)
    window.removeEventListener('resize', sync)
  }
}
