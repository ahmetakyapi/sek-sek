/** Cihaz tercihi. Kayda girer, başka bir cihaza taşınmaz. */
export type Graphics = 'auto' | 'smooth' | 'rich'

export const PIXEL_BUDGET = 2_600_000
const LIGHT_BUDGET = 1_250_000
/**
 * Bilgisayar ve tablette ekranın kendi pikseli (27 Aralık 2026, kullanıcı: "karakter hareket ederken de dururken de HD durmuyor").
 * 2,6 milyonluk bütçe 1512×860 Retina'da piksellerin yarısını çiziyor, tarayıcı onu kesirli büyütüyordu. 16 inçlik MacBook'un
 * ekranı tam sığar. Zorlanan cihaz ilk ölçümde `BLUNT_BUDGET`e iner.
 */
export const SHARP_BUDGET = 7_800_000
const PHONE_AREA = 480_000
/**
 * Telefonda da ekranın kendi pikseli (28 Aralık 2026, kullanıcı: "karakter çok daha net olsun, puslu gibi olmasın"). 2,6 milyonluk bütçe
 * yatay iPhone'u ekranın 0,93'ünde, Pro Max'i 0,83'ünde çiziyor, tarayıcı kesirli büyütürken bütün kenarlar yumuşuyordu. En büyük
 * telefon (956×440, 3 kat) sığar; yetişemeyen telefonda belirgin fazlası varsa önce çözünürlük (`bluntHelps`), yoksa doğrudan ışık düşer.
 */
export const PHONE_BUDGET = 3_900_000
/** Tam çözünürlüğe yetişemeyen cihazın indiği basamak: `PIXEL_BUDGET`te tam sayı ölçek bir basamak fazla düşüyor, 1512×860'ta
 * tuval 2,6 yerine 2,0 milyon piksele iniyordu */
export const BLUNT_BUDGET = 3_000_000

/** Çözünürlük basamağı bu tuvalde işe yarar mı: bütçeyi kıl payı aşanda tam sayı ölçek tuvali üçte bir küçültür, altındakinde hiçbir şey değişmez */
export const bluntHelps = (pixels: number) => pixels > BLUNT_BUDGET * 1.1

/** Bu ekranın bütçesi: `sharp` ekran kartı olan ve zorlanmayan cihaz */
export const budgetFor = (cssW: number, cssH: number, sharp: boolean) => (!sharp ? PIXEL_BUDGET : cssW * cssH > PHONE_AREA ? SHARP_BUDGET : PHONE_BUDGET)

/** Bütçeyi uygularken tam sayı ölçeğini ve görünen dünya genişliğini birlikte koru.
 * DPR 1 bile 4K'da sekiz milyon piksel eder. Ekranı bölüşen iki tuval bütçeyi de paylaşır. */
export function fitSurface(width: number, height: number, scale: number, light: boolean, split: boolean, full: number = PIXEL_BUDGET) {
  const budget = (light ? LIGHT_BUDGET : full) / (split ? 2 : 1)
  // DPR hesabı genişlik ve yüksekliği en yakın piksele yuvarlar. Yarım piksellik taşma
  // yüzünden 1440×900 ekranda bir ölçek basamağını kaybetmeyelim.
  if ((width - 0.5) * (height - 0.5) <= budget) return { width, height, scale }
  const allowed = Math.sqrt(budget / Math.max(1, width * height))
  const pixels = Math.max(1, Math.floor(scale * Math.min(1, allowed)))
  const ratio = pixels / scale
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)), scale: pixels }
}

/** Otomatik ayarda çok zayıf cihazın önce birkaç saniye takılmasını bekleme.
 * Donanım bilgisi bulunmayan cihazlar olağan bütçeyle başlar. */
export function limitedDevice() {
  if (typeof navigator === 'undefined') return false
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  return (memory ?? 8) <= 2 || (navigator.hardwareConcurrency ?? 8) <= 2
}

/** Tekil takılmalar yerine iki saniye boyunca yinelenen gecikmeyi ölçer.
 * Yüksek Hz ekranlarda kısa karelerin ortalaması, araya giren uzun kareleri gizleyebilir. */
export class FramePressure {
  private seconds = 0
  private late = 0
  private frames = 0

  reset() {
    this.seconds = this.late = this.frames = 0
  }

  /** `beat`: ekranın kendi temposu. Düşük Güç Modu kareyi 30'a sabitler; o tempoya uyan cihaz yavaş sayılmaz. */
  add(dt: number, beat = 1 / 60) {
    if (!(dt > 0) || dt > 0.1) return false
    this.seconds += dt
    this.frames++
    if (dt > Math.max(0.025, beat * 1.4)) this.late++
    if (this.seconds < 2) return false
    const slow = this.seconds / this.frames > Math.max(0.021, beat * 1.26) || this.late / this.frames > 0.08
    this.reset()
    return slow
  }
}

/** Yavaş ölçüm ancak ardından bir yenisi gelirse kaliteyi düşürür: dakikalar arayla iki kısa takılma oturum boyunca
 * bulanık görüntü bırakmaz (26 Aralık 2026). Zorlanan cihazda ölçümler art arda gelir, düşüş dört saniyede olur. */
export class SlowTwice {
  private at = -Infinity

  /** `t`: saniye. İkinci yavaş ölçüm beş saniye içinde geldiyse true. */
  hit(t: number) {
    const again = t - this.at <= 5
    this.at = again ? -Infinity : t
    return again
  }
}

/**
 * Kare temposu (26 Kasım 2026): yüksek tazeleme hızlı ekranda (≥90 Hz) çizim her kareye yetişemiyorsa kareler 8 ve 16 ms arasında
 * gidip gelir, hareket doğru hesaplansa da göz takılma görür. O zaman çizim sabit yarı hıza (120 Hz'de 60) iner; fizik etkilenmez.
 * Yarı hız kalıcı değildir (26 Aralık 2026, kullanıcı: "kamera kasıyor, hareket ederken buğulu"): eskiden bölüm başındaki iki
 * saniyelik tek düzensizlik 120 Hz ekranı oturum boyunca 60 karede bırakıyordu; 60 karede kayan görüntü gözde iki kat bulanır.
 * Şimdi art arda iki düzensiz ölçüm gerekir ve tam hız yeniden denenir (10 sn; her başarısız denemede bekleme ikiye katlanır).
 */
export class FramePace {
  private gaps: number[] = []
  private last = 0
  private bad = 0
  private flip = 0
  private slow = 0
  private since = 0
  private wait = 10_000
  private drops = 0
  half = false

  /** Oyun dışı kare (menü, mola): aradaki boşluk ölçüye girmez */
  pause() {
    this.last = 0
  }

  /** Bu kare çizilsin mi? */
  draw(now: number): boolean {
    const gap = this.last ? now - this.last : 0
    this.last = now
    if (gap > 0) {
      if (this.half) {
        this.slow = gap >= 13 ? this.slow + 1 : 0
        // ekran 60 Hz'e döndü ya da deneme vakti geldi
        if (this.slow >= 8 || now - this.since > this.wait) {
          this.half = false
          this.bad = this.slow >= 8 ? 0 : 1
          this.slow = this.gaps.length = 0
        }
      } else {
        this.gaps.push(gap)
        if (this.gaps.length >= 240) this.judge(now)
      }
    }
    return !this.half || ++this.flip % 2 === 1
  }

  private judge(now: number) {
    const med = [...this.gaps].sort((a, b) => a - b)[this.gaps.length >> 1]
    const late = this.gaps.filter((g) => g > med * 1.5).length / this.gaps.length
    this.gaps.length = 0
    if (med >= 11 || late <= 0.08) {
      this.bad = 0
      return
    }
    if (++this.bad < 2) return
    this.half = true
    this.since = now
    // ilk inişte 10 sn, sonra 20, 40, en çok 80 sn sonra yeniden denenir
    this.wait = this.drops++ ? Math.min(80_000, this.wait * 2) : this.wait
    this.bad = 0
  }
}

/** Boşta (menü, şehir kartı, mola) gelen kare aralıklarından ekranın temposu (sn): çeyreklik, araya giren uzun karelerden
 * etkilenmez. Yirmi dört örnek 30 Hz'te 0,8 sn'dir: hemen oyuna dokunanda da ölçülmüş olur. */
export class ScreenBeat {
  private gaps: number[] = []
  beat = 1 / 60

  add(ms: number) {
    if (!(ms > 0) || ms > 100) return
    this.gaps.push(ms)
    if (this.gaps.length < 24) return
    this.beat = Math.max(1 / 60, Math.min(1 / 30, [...this.gaps].sort((a, b) => a - b)[6] / 1000))
    this.gaps.length = 0
  }
}

/** Arka tamponun dolu yeri: ana tuvale yalnız burası büyütülür. Resimli şehirde tamponda birkaç sokak süsü vardır; bütün
 * tamponu yumuşak büyütmek saydam pikseller için tam ekran doldurma demekti. Kayıt dünya pikselinde, `CELL` genişlikte
 * sütunlarla tutulur; komşu dolu sütunlar tek dikdörtgen verir (dikdörtgenler hiç örtüşmez, saydam çizim iki kez binmez). */
const CELL = 16
export class Coverage {
  private lo: number[] = []
  private hi: number[] = []
  private w = 0
  private h = 0

  reset(w: number, h: number) {
    this.w = w
    this.h = h
    const n = Math.ceil(w / CELL)
    this.lo.length = this.hi.length = n
    this.lo.fill(h)
    this.hi.fill(0)
  }

  /** Kenarda bir piksel saydam pay kalır: yumuşak örnekleme dolu alanın kenarını kesmez. */
  add(x: number, y: number, w: number, h: number) {
    const y0 = Math.max(0, Math.floor(y) - 1)
    const y1 = Math.min(this.h, Math.ceil(y + h) + 1)
    if (y1 <= y0) return
    const last = Math.min(this.lo.length - 1, Math.floor((x + w + 1) / CELL))
    for (let i = Math.max(0, Math.floor((x - 1) / CELL)); i <= last; i++) {
      if (y0 < this.lo[i]) this.lo[i] = y0
      if (y1 > this.hi[i]) this.hi[i] = y1
    }
  }

  all() {
    this.lo.fill(0)
    this.hi.fill(this.h)
  }

  each(paint: (x: number, y: number, w: number, h: number) => void) {
    for (let i = 0; i < this.lo.length; i++) {
      if (this.hi[i] <= this.lo[i]) continue
      const from = i
      let y0 = this.lo[i]
      let y1 = this.hi[i]
      while (i + 1 < this.lo.length && this.hi[i + 1] > this.lo[i + 1]) {
        i++
        y0 = Math.min(y0, this.lo[i])
        y1 = Math.max(y1, this.hi[i])
      }
      const x = from * CELL
      paint(x, y0, Math.min(this.w, (i + 1) * CELL) - x, y1 - y0)
    }
  }
}
