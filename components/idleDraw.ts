/**
 * Ekran dışındaki küçük çizimlerin sırası (29 Aralık 2026): Mağaza açılırken listenin altındaki kartlar da aynı anda çiziliyordu,
 * ekran donuyordu. Görünen tuval boyamadan önce çizilir; görünmeyen, tarayıcı boş kaldıkça birer birer.
 */
const queue = new Set<() => void>()
let waiting = false

const later = (run: (left: () => number) => void) => {
  if (typeof requestIdleCallback === 'function') requestIdleCallback((d) => run(() => d.timeRemaining()), { timeout: 500 })
  else setTimeout(() => run(() => 0), 30) // Safari
}

function pump(left: () => number) {
  waiting = false
  do {
    const job = queue.values().next().value
    if (!job) return
    queue.delete(job)
    job()
  } while (left() > 8)
  schedule()
}

function schedule() {
  if (waiting || !queue.size) return
  waiting = true
  later(pump)
}

/** çizimi sıraya koyar; dönen işlev sıradan çıkarır (tuval kalkınca ya da önce görününce) */
export function drawWhenIdle(job: () => void): () => void {
  queue.add(job)
  schedule()
  return () => void queue.delete(job)
}

/** tuval şu an ekranın içinde mi (ilk karede gözlemci henüz haber vermemiştir) */
export function onScreen(el: Element): boolean {
  const r = el.getBoundingClientRect()
  return r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth
}
