/**
 * Doğa sesi yatağı (25 Kasım 2026, "düşük kortizol"): müziğin altında şehrin havasına göre rüzgâr, dalga, yağmur,
 * kuş cıvıltısı ve cırcır böceği. Hepsi WebAudio ile üretilir (kayıt yok): döngüye alınmış süzülmüş gürültü ve kısa
 * sinüs kaymaları. Çok kısıktır; müzik ses düzeyine bağlıdır (müzik kapalıysa susar). Şehre özgü beste yok kararı
 * (24 Kasım) değişmez: bu müzik değil, yerin sesidir.
 */
import type { CityStyle } from './art'

export interface Bed {
  wind: number
  water: number
  rain: number
  birds: number
  crickets: number
  /** kıyının martı çığlığı */
  gulls?: number
  /** kuşun ötüşü (`BIRDS` sırası) */
  bird?: number
  /** rüzgârın ve suyun rengi: süzgeç frekansının çarpanı (dar sokak, açık ova, sığ kıyı, derin liman) */
  tone?: number
}

/**
 * Kuş ötüşleri: perde (Hz), nota sayısı (en az, en çok), notaların arası ve boyu (sn), notadan notaya perde çarpanı, nota içi kayış
 * (1'den büyük: yükselir) ve ses düzeyi. Pes ötüş daha uzun ve biraz daha güçlüdür, telefonda duyulsun.
 */
export const BIRDS = [
  { hz: 3000, notes: [2, 6], gap: 0.11, len: 0.08, step: 1, glide: 1.5, vol: 0.012 }, // serçe
  { hz: 620, notes: [3, 3], gap: 0.46, len: 0.32, step: 0.97, glide: 0.9, vol: 0.017 }, // kumru
  { hz: 3900, notes: [6, 9], gap: 0.075, len: 0.055, step: 0.93, glide: 0.86, vol: 0.011 }, // ispinoz: inen dizi
  { hz: 2100, notes: [3, 5], gap: 0.2, len: 0.15, step: 1.09, glide: 1.12, vol: 0.012 }, // karatavuk: çıkan ıslık
  { hz: 900, notes: [2, 2], gap: 0.38, len: 0.22, step: 0.8, glide: 0.98, vol: 0.015 }, // guguk
  { hz: 2700, notes: [8, 12], gap: 0.06, len: 0.04, step: 1, glide: 1.2, vol: 0.01 }, // bülbül: titrek dizi
] as const
/** kuşu olmayan yatakta bile komşu şehirler ayrılsın */
const TONES = [1, 0.78, 1.26, 0.9, 1.12] as const

/** menülerde: hafif esinti ve uzakta birkaç kuş */
export const MENU_BED: Bed = { wind: 0.2, water: 0, rain: 0, birds: 0.35, crickets: 0 }

/** şehrin ses yatağı: havası karışımı, aynı havadaki sırası (`nth`) kuşu ve rengi seçer (saf; tests/music.test.ts) */
export function bedOf(weather: CityStyle['weather'], nth = 0): Bed {
  return { ...mixOf(weather), bird: nth % BIRDS.length, tone: TONES[nth % TONES.length] }
}

function mixOf(weather: CityStyle['weather']): Bed {
  switch (weather) {
    case 'gulls':
      return { wind: 0.2, water: 0.9, rain: 0, birds: 0, crickets: 0, gulls: 0.6 }
    case 'dust':
      return { wind: 0.4, water: 0, rain: 0, birds: 0.25, crickets: 0.6 }
    case 'petals':
      return { wind: 0.15, water: 0.2, rain: 0, birds: 0.85, crickets: 0 }
    case 'leaves':
      return { wind: 0.3, water: 0.15, rain: 0, birds: 0.7, crickets: 0.1 }
    case 'snow':
      return { wind: 0.6, water: 0, rain: 0, birds: 0, crickets: 0 }
    case 'storm':
      return { wind: 1, water: 0, rain: 0, birds: 0, crickets: 0 }
    case 'rain':
      return { wind: 0.2, water: 0, rain: 0.8, birds: 0.12, crickets: 0 }
  }
}

/** yatağın genel düzeyi: müziğin ~20 dB altı (24 Aralık 2026 ölçümü: eskisi 31-40 dB altındaydı, telefonda hiç duyulmuyordu) */
const WIND_HZ = 380
const WATER_HZ = 520
const LEVEL = { wind: 0.2, water: 0.17, rain: 0.045 }

export class Ambience {
  private ac: AudioContext
  private out: GainNode
  private gains: { wind: GainNode; water: GainNode; rain: GainNode }
  private color: { wind: AudioParam; water: AudioParam }
  private bed: Bed = MENU_BED
  private nextBird = 0
  private nextCricket = 0
  private nextGull = 0

  constructor(ac: AudioContext, dest: AudioNode) {
    this.ac = ac
    this.out = ac.createGain()
    this.out.connect(dest)
    // the 4 s noise loops cost tens of ms of sample generation each: build them in their own tasks right after the
    // unlock tap instead of inside it (the beds fade in over seconds, so the short delay is inaudible)
    const later = (fn: () => void) => void setTimeout(fn, 0)
    const src = (buf: AudioBuffer) => {
      const s = ac.createBufferSource()
      s.buffer = buf
      s.loop = true
      s.start()
      return s
    }
    const lfo = (hz: number, depth: number, to: AudioParam) => {
      const o = ac.createOscillator()
      o.frequency.value = hz
      const g = ac.createGain()
      g.gain.value = depth
      o.connect(g)
      g.connect(to)
      o.start()
    }
    // rüzgâr: kahverengi gürültü, geniş bant süzgeç; gücü ve rengi çok yavaş dalgalanır (esinti)
    const wind = ac.createGain()
    wind.gain.value = 0
    const wf = ac.createBiquadFilter()
    wf.type = 'bandpass'
    wf.frequency.value = WIND_HZ
    wf.Q.value = 0.45
    const wsw = ac.createGain()
    wsw.gain.value = 0.7
    lfo(0.055, 0.3, wsw.gain)
    lfo(0.08, 140, wf.frequency)
    later(() => src(this.loop('brown')).connect(wf))
    wf.connect(wsw)
    wsw.connect(wind)
    // dalga: beyaz gürültü, alçak geçiren; iki ayrı salınım kıyıya vuran dalga gibi kabarıp çekilir
    const water = ac.createGain()
    water.gain.value = 0
    const lf = ac.createBiquadFilter()
    lf.type = 'lowpass'
    lf.frequency.value = WATER_HZ
    lf.Q.value = 0.3
    const swell = ac.createGain()
    swell.gain.value = 0.55
    lfo(0.11, 0.3, swell.gain)
    lfo(0.19, 0.15, swell.gain)
    lfo(0.11, 260, lf.frequency)
    later(() => {
      const white = this.loop('white')
      src(white).connect(lf)
      src(white).connect(hp)
    })
    lf.connect(swell)
    swell.connect(water)
    // yağmur: tiz bant, düzenli hışırtı
    const rain = ac.createGain()
    rain.gain.value = 0
    const hp = ac.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 1700
    const rl = ac.createBiquadFilter()
    rl.type = 'lowpass'
    rl.frequency.value = 6500
    hp.connect(rl)
    rl.connect(rain)
    for (const g of [wind, water, rain]) g.connect(this.out)
    this.gains = { wind, water, rain }
    this.color = { wind: wf.frequency, water: lf.frequency }
  }

  /** dört saniyelik döngü tamponu (iki kanal ayrı: geniş stereo); kahverengi gürültü rüzgârın gövdesi */
  private loop(kind: 'white' | 'brown') {
    const ac = this.ac
    const len = ac.sampleRate * 4
    const buf = ac.createBuffer(2, len, ac.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch)
      let b = 0
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1
        if (kind === 'white') d[i] = w * 0.5
        else {
          b = (b + 0.02 * w) / 1.02
          d[i] = b * 3.5
        }
      }
      // döngü dikişi duyulmasın: baş ve son 50 ms birbirine karışır
      const fade = Math.floor(ac.sampleRate * 0.05)
      for (let i = 0; i < fade; i++) {
        const k = i / fade
        d[i] = d[i] * k + d[len - fade + i] * (1 - k)
      }
    }
    return buf
  }

  /** yeni yatak birkaç saniyede gelir (şehre girerken birden başlamaz) */
  set(bed: Bed) {
    this.bed = bed
    const t = this.ac.currentTime
    this.gains.wind.gain.setTargetAtTime(bed.wind * LEVEL.wind, t, 1.2)
    this.gains.water.gain.setTargetAtTime(bed.water * LEVEL.water, t, 1.2)
    this.gains.rain.gain.setTargetAtTime(bed.rain * LEVEL.rain, t, 1.2)
    this.color.wind.setTargetAtTime(WIND_HZ * (bed.tone ?? 1), t, 1.2)
    this.color.water.setTargetAtTime(WATER_HZ * (bed.tone ?? 1), t, 1.2)
  }

  /** zamanlayıcıdan (~50 ms) çağrılır: kuş cümleleri ve cırcır böceği seyrek, rastgele aralıkla */
  tick() {
    const now = this.ac.currentTime
    if (this.bed.birds > 0 && now >= this.nextBird) {
      if (this.nextBird > 0) this.bird(now + 0.05)
      this.nextBird = now + (2.5 + Math.random() * 6) / this.bed.birds
    }
    if (this.bed.gulls && now >= this.nextGull) {
      if (this.nextGull > 0) this.gull(now + 0.05)
      this.nextGull = now + (5 + Math.random() * 9) / this.bed.gulls
    }
    if (this.bed.crickets > 0 && now >= this.nextCricket) {
      if (this.nextCricket > 0) this.cricket(now + 0.05)
      this.nextCricket = now + (0.9 + Math.random() * 2.2) / this.bed.crickets
    }
  }

  /** kuş: şehrin ötüşü (`BIRDS`); her seferinde biraz başka perde ve hız, yumuşak zarf, rastgele bir yanda */
  private bird(t: number) {
    const ac = this.ac
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null
    if (pan) {
      pan.pan.value = Math.random() * 1.6 - 0.8
      pan.connect(this.out)
    }
    const dest = pan ?? this.out
    const b = BIRDS[this.bed.bird ?? 0]
    const base = b.hz * (0.92 + Math.random() * 0.16)
    const n = b.notes[0] + Math.floor(Math.random() * (b.notes[1] - b.notes[0] + 1))
    const pace = 0.9 + Math.random() * 0.25
    for (let i = 0; i < n; i++) {
      const at = t + i * b.gap * pace
      const len = b.len * pace
      const f0 = base * b.step ** i * (0.98 + Math.random() * 0.04)
      const o = ac.createOscillator()
      o.type = 'sine'
      o.frequency.setValueAtTime(f0, at)
      o.frequency.exponentialRampToValueAtTime(f0 * b.glide, at + len)
      const g = ac.createGain()
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(b.vol, at + len * 0.3)
      g.gain.exponentialRampToValueAtTime(0.0001, at + len)
      o.connect(g)
      g.connect(dest)
      o.start(at)
      o.stop(at + len + 0.02)
    }
  }

  /** martı: uzakta iki-dört çığlık; her biri kısa yükselip uzun iner, sonrakiler kısalır */
  private gull(t: number) {
    const ac = this.ac
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null
    if (pan) {
      pan.pan.value = Math.random() * 1.6 - 0.8
      pan.connect(this.out)
    }
    const base = 1050 + Math.random() * 250
    const n = 2 + Math.floor(Math.random() * 3)
    for (let i = 0; i < n; i++) {
      const at = t + i * 0.42
      const len = 0.34 - i * 0.04
      const g = ac.createGain()
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(0.01, at + 0.05)
      g.gain.exponentialRampToValueAtTime(0.0001, at + len)
      g.connect(pan ?? this.out)
      // ikinci ses bir oktav üstte ve kısık: ıslık değil, gırtlak
      for (const [k, v] of [[1, 1], [2, 0.35]]) {
        const o = ac.createOscillator()
        o.type = 'triangle'
        o.frequency.setValueAtTime(base * k * 0.85, at)
        o.frequency.exponentialRampToValueAtTime(base * k * 1.2, at + 0.06)
        o.frequency.exponentialRampToValueAtTime(base * k * 0.75, at + len)
        const og = ac.createGain()
        og.gain.value = v
        o.connect(og)
        og.connect(g)
        o.start(at)
        o.stop(at + len + 0.02)
      }
    }
  }

  /** cırcır böceği: 4,4 kHz'de üç-beş kısa titreşim */
  private cricket(t: number) {
    const ac = this.ac
    const n = 3 + Math.floor(Math.random() * 3)
    const o = ac.createOscillator()
    o.type = 'sine'
    o.frequency.value = 4300 + Math.random() * 300
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    for (let i = 0; i < n; i++) {
      const at = t + i * 0.045
      g.gain.setValueAtTime(0.0001, at)
      g.gain.linearRampToValueAtTime(0.004, at + 0.01)
      g.gain.linearRampToValueAtTime(0.0001, at + 0.03)
    }
    o.connect(g)
    g.connect(this.out)
    o.start(t)
    o.stop(t + n * 0.045 + 0.05)
  }
}
