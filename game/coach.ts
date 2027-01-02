/**
 * Tuş işareti (22 Aralık 2026, kullanıcı: "açılıp kapanan kapılar var, üst oka üst üste basılınca geçileceği anlaşılmıyor; ilk
 * karşılaşmada anlatalım, böyle ux detaylarını da ekleyelim").
 *
 * İlk karşılaşma kartı (`tips.ts`) mekaniği anlatır; tuş işareti mekaniğin yanındayken yolcunun başının üstünde tam o an ne
 * yapılacağını gösterir: tuş, ritmi (bir kez, üst üste, basılı) ve "bekle" ise kalan süre. Oyuncu hareketi bir kez başarınca
 * öğrenilmiş sayılır ve bir daha çıkmaz (`save.tips` içinde `do:<id>`, bulutla birleşir). Yalnız okur: fiziğe dokunmaz.
 * DOM'suz: Game.tsx her 0,1 sn `step` çağırır, render.ts `drawCoach` çizer.
 */
import { BREATH, BREATH_L, BREATH_R, CABLE, CHIMNEY, CRUMBLE, EMPTY, GUARD_A, GUARD_B, RHYTHM, RHYTHM_A, RHYTHM_B, ROPE, type World } from './sim'

const T = 16

export const COACH_IDS = ['shaft', 'gate', 'chimney', 'rope', 'cable', 'swing', 'kite', 'wing', 'fly', 'ring', 'swim', 'curtain', 'clock', 'flame'] as const
export type CoachId = (typeof COACH_IDS)[number]

/** stay: zıplama, yerde kal · jump: bir kez · mash: üst üste · hold: basılı tut · climb: yukarı basılı (kolda yukarı it) · dash · go: yürü · wait: bekle */
export type CoachAct = 'jump' | 'mash' | 'hold' | 'climb' | 'dash' | 'go' | 'wait' | 'stay'

export interface CoachCue {
  id: CoachId
  act: CoachAct
  text: string
  textEn: string
  /** `go`: gidilecek yön */
  dir?: 1 | -1
  /** `wait`: kalan süresi gösterilen nefes yüzünün faz kayması (sn) */
  off?: number
}

/** ateş sönünce "yeniden al" işaretinin süresi (sn) */
const DOUSED = 8
const HOP = { text: 'Yerinde Zıpla, Zaman Aksın', textEn: 'Hop on the Spot to Move Time' }

/** bacada hiç sekmeden bundan hızlı düşen (px/sn) yukarı çıkmıyor, iniyordur */
const WELL_FALL = 200
/** yan yana iki sekmeye (baca) kaç başarılı sekişten sonra öğrenildi denir */
const HOPS = 4
/** bacada bu kadar yükselen yolcu tırmanmayı öğrenmiştir (px) */
const CLIMBED = 4 * T
/** kıskaç perdesi bu kadar yaklaşınca söz çıkar (px): alçakta tam zıplama anı (erken ve kısa zıplayan üstüne iner), yüksekte erkenden */
const LOW_NEAR = 4.6 * T
const HIGH_NEAR = 6.5 * T

interface Shaft {
  l: number
  r: number
  top: number
  /** sağ duvarın tepesi: çıkış sahanlığı soldakinden alçak olabilir (elle oynanan Cenevre) */
  topR: number
  bottom: number
  /** üstü taşla kapalı: tırmanılmaz, açılınca içinden geçilir */
  gate: boolean
}

/** Oyuncuya en yakın nefes çifti (yan yana körüklü taş değil: arasında boşluk olan) */
function shaftNear(w: World, cx: number, cy: number): Shaft | null {
  let best: Shaft | null = null
  let score = Infinity
  for (let ty = Math.max(0, cy - 5); ty <= Math.min(w.rows - 1, cy + 1); ty++)
    for (let l = Math.max(0, cx - BREATH.span - 3); l <= cx + 3; l++) {
      if (w.raw(l, ty) !== BREATH_L) continue
      let r = l + 1
      while (r - l <= BREATH.span && w.raw(r, ty) !== BREATH_R && w.raw(r, ty) !== BREATH_L) r++
      if (r === l + 1 || w.raw(r, ty) !== BREATH_R) continue
      const d = Math.max(0, l - cx, cx - r) + Math.abs(ty - cy) * 0.1
      if (d >= score || d > 3.6) continue
      score = d
      let top = ty
      while (top > 0 && w.raw(l, top - 1) === BREATH_L) top--
      let topR = ty
      while (topR > 0 && w.raw(r, topR - 1) === BREATH_R) topR--
      let bottom = ty
      while (bottom < w.rows - 1 && w.raw(l, bottom + 1) === BREATH_L) bottom++
      const mid = (l + r) >> 1
      const above = top > 0 ? w.raw(mid, top - 1) : EMPTY
      best = { l, r, top, topR, bottom, gate: above !== BREATH_L && above !== BREATH_R && w.isSolid(mid, top - 1) && top > 0 }
    }
  return best
}

/** Bacanın altında basılacak yer yok mu (havada asılı) */
function hangs(w: World, s: Shaft): boolean {
  const mid = (s.l + s.r) >> 1
  for (let ty = s.bottom + 1; ty <= s.bottom + 4; ty++) if (w.isSolid(mid, ty)) return false
  return true
}

/** Oyuncu iki yanı duvarlı, yukarı uzanan bir bacanın içinde mi */
function inChimney(w: World, cx: number, cy: number): boolean {
  const max = CHIMNEY.gap / T
  const side = (ty: number, dir: 1 | -1) => {
    // devrilen sütun duvar değildir: yanında tırmanma değil dash gerekir (elle oynanan Valletta)
    for (let d = 1; d <= max; d++) if (w.isSolid(cx + dir * d, ty)) return w.duzenek && w.pillarAt(cx + dir * d, ty) ? 0 : d
    return 0
  }
  for (let k = 1; k <= 4; k++) {
    if (cy - k < 0 || w.isSolid(cx, cy - k)) return false
    const l = side(cy - k, -1)
    const r = side(cy - k, 1)
    if (!l || !r || l + r - 1 > max) return false
  }
  return true
}

/** Saat sütunlarının arasında (Bern) önünü kesen ritim kapısının sütunu: arada taş yoksa en çok 5 karo ötede */
function clockGate(w: World, cx: number, cy: number): number {
  for (let tx = cx; tx <= cx + 5; tx++) {
    const k = w.raw(tx, cy)
    if (k === RHYTHM_A || k === RHYTHM_B) return tx
    if (w.isSolid(tx, cy)) return -1
  }
  return -1
}

/** bacanın içinde, yolcunun hizasında ya da hemen altında ışınlanma kapısı var mı (duvarın ardındaki sayılmaz) */
function portalBelow(w: World, cx: number, cy: number): boolean {
  return w.portals.some((q) => {
    const [tx, ty] = [Math.floor(q.x / T), Math.floor(q.y / T)]
    if (Math.abs(tx - cx) > 3 || ty < cy || ty > cy + 3) return false
    for (let x = Math.min(tx, cx); x <= Math.max(tx, cx); x++) if (w.isSolid(x, ty)) return false
    return true
  })
}

export class Coach {
  private hop0 = 0
  /** bacaya girilen yükseklik ve bacanın türü */
  private low = 0
  private kind: CoachId = 'chimney'
  private inside = false
  /** bacaya yukarıdan düşerek girildi: dibe basana dek yolu aşağıdadır */
  private sinking = false
  /** en son basılan sabit zeminin satırı */
  private base = Infinity
  /** sabit zeminden aşağı inip nöbet taşından kapağa bastı: kapak zıpladıkça açılır, yolu aşağıdadır (Quito, elle oynandı) */
  private lid = false
  private side: 1 | -1 | 0 = 0
  private hang0 = 0
  private hangY = 0
  private air = 0
  private rise = 0
  private wing = false
  private ring = -1
  private ringFor = -1
  /** kıskaç perdesi: yaklaşan perdenin türü ve üstünden/altından sağ geçilen perde sayısı */
  private veil: 'low' | 'high' | null = null
  private passed = 0
  /** saatli kapı: önündeki kapının son sütunu ve geçilen kapı sayısı */
  private gateX = -1
  private gates = 0
  /** dilek feneri: ateş elinde miydi, sönünce işaretin süresi (sn) */
  private flame = false
  private doused = 0
  /** bu adımda öğrenilen (çağıran kayda yazar) */
  learned: CoachId | null = null

  /** `dt` sn aralıkla çağrılır; `known` öğrenilmiş işaretler. Gösterilecek işaret yoksa null.
   * `upJumps`: yukarı tuşu aynı zamanda zıplama (varsayılan klavye): halatta yeni basış bırakır, tırmanmak için tutunurken basılı kalmalı. */
  step(w: World, dt: number, known: ReadonlySet<string>, upJumps = false): CoachCue | null {
    this.learned = null
    const p = w.player
    if (!w.started || w.complete || p.dead || w.partner) {
      // düşüş ya da yeni şehir "başardı" sayılmasın: halattan düşmek bırakmak değildir
      this.side = this.hang0 = this.air = this.rise = this.passed = 0
      this.inside = this.wing = false
      this.ring = -1
      this.veil = null
      this.gateX = -1
      return null
    }
    const knows = (id: CoachId) => known.has(`do:${id}`) || this.learned === id
    const learn = (id: CoachId) => {
      if (!knows(id)) this.learned = id
    }
    const cx = Math.floor((p.x + p.w / 2) / T)
    const cy = Math.floor((p.y + p.h / 2) / T)

    if ([w.boss, w.boss2].some((b) => b && b.state !== 'sleep' && b.state !== 'down')) return this.curtain(w, knows('curtain'), () => learn('curtain'))
    this.passed = 0

    // öğrenme izleri: her adımda sürer, yalnız gösterim koşula bağlıdır
    if (p.hang !== this.hang0) {
      if (this.hang0 === 3) learn('kite')
      if (this.hang0 === 4) learn('swing')
      if (p.hang === 2) learn('cable')
      this.hangY = p.y
      this.hang0 = p.hang
    }
    // sönen ateş (Chiang Mai, Nara): yanan fener yoksa yolcu ateşin yanına çağrılır; geri dönüp alınca öğrenilir
    if (p.flame > 0 && this.doused > 0) learn('flame')
    this.doused = p.flame > 0 || w.platforms.some((b) => b.axis === 'l' && (b.vs === 1 || b.vs === 2)) ? 0 : this.flame ? DOUSED : Math.max(0, this.doused - dt)
    this.flame = p.flame > 0
    if (p.hang === 1 && Math.abs(this.hangY - p.y) > 1.5 * T) learn('rope')
    if (this.wing && !p.wing && !p.grounded && !p.hang && !p.swim) learn('wing')
    this.wing = p.wing
    this.air = p.fly > 0 && p.vy < 0 ? this.air + dt : p.fly > 0 ? this.air : 0
    if (this.air > 1) learn('fly')
    this.rise = p.swim && p.vy < -10 ? this.rise + dt : p.swim ? this.rise : 0
    if (this.rise > 0.8) learn('swim')

    if (p.hang === 1) return knows('rope') || upJumps ? null : { id: 'rope', act: 'climb', text: 'Basılı Tut, Tırman', textEn: 'Hold to Climb' }
    // namludayken zıplamak topu ateşler: başka işaret verilmez
    if (p.hang === 2 || p.ride) return null
    if (p.hang === 3) return knows('kite') ? null : { id: 'kite', act: 'jump', text: 'Varınca Zıpla, Bırak', textEn: 'Jump to Let Go' }
    if (p.hang === 4) return knows('swing') ? null : { id: 'swing', act: 'jump', text: 'Öne Sallanırken Zıpla', textEn: 'Jump on the Forward Swing' }
    if (p.fly > 0) return knows('fly') ? null : { id: 'fly', act: 'hold', text: 'Basılı Tut, Yüksel', textEn: 'Hold to Rise' }
    if (p.swim) return knows('swim') ? null : { id: 'swim', act: 'mash', text: 'Üst Üste Bas, Yüz', textEn: 'Keep Pressing to Swim' }

    if (this.doused > 0 && !knows('flame') && w.harika?.fires.length) {
      const q = w.harika.fires.reduce((a, b) => (Math.abs(b.x - p.x) < Math.abs(a.x - p.x) ? b : a))
      // fenerler geçilip arkada kalınca geri çağırmaz (Nara, elle oynandı)
      const near = [q, ...w.platforms.filter((b) => b.axis === 'l')].some((b) => Math.abs(b.x - p.x) < 14 * T)
      if (near && Math.abs(q.x - p.x) < 40 * T) return { id: 'flame', act: 'go', dir: q.x < p.x ? -1 : 1, text: 'Ateş Söndü, Yeniden Al', textEn: 'The Flame Went Out, Get It Again' }
    }

    // duran yolcuyla duran saatte (Bern) beklemek hiçbir şeyi değiştirmez: zaman zıpladıkça akar
    const mid = p.x + p.w / 2
    const frozen = !!w.harika?.zones.some(([a, b]) => mid >= a && mid <= b)
    const s = w.hasBreath ? shaftNear(w, cx, cy) : null
    const within = !!s && !s.gate && cx > s.l - 1 && cx < s.r + 1 && cy <= s.bottom + 4
    const chim = !s && inChimney(w, cx, cy)
    if ((within || chim) !== this.inside) {
      // bacadan yukarı çıkan da öğrenmiştir: uzun sekişle dört vuruştan azı yeter (Hong Kong, elle oynandı)
      if (this.inside && p.hop - this.hop0 >= 2 && this.low - p.y >= CLIMBED) learn(this.kind)
      this.low = p.y
      this.kind = within ? 'shaft' : 'chimney'
      this.inside = within || chim
      this.sinking = this.inside && !p.grounded && p.vy > 0
      this.hop0 = p.hop
    }
    if (p.grounded || p.hop !== this.hop0) this.sinking = false
    if (p.grounded) {
      const under = w.raw(cx, Math.floor((p.y + p.h + 2) / T))
      const guard = under === GUARD_A || under === GUARD_B
      this.lid = guard && cy > this.base
      if (!guard) this.base = cy
    }
    if (this.inside && p.hop - this.hop0 >= HOPS) learn(within ? 'shaft' : 'chimney')

    if (s) {
      const off = w.breaths.get(s.top * w.cols + s.l) ?? 0
      const shut = w.breathShut(s.l, s.top)
      if (s.gate) {
        const at: 1 | -1 | 0 = cx < s.l ? -1 : cx > s.r ? 1 : 0
        if (at && this.side && at !== this.side) learn('gate')
        if (at) this.side = at
        if (knows('gate')) return null
        if (shut) return frozen ? { id: 'gate', act: 'mash', ...HOP } : { id: 'gate', act: 'wait', off, text: 'Bekle, Açılacak', textEn: 'Wait for It to Open' }
        const dir = this.side === 1 ? -1 : 1
        return { id: 'gate', act: 'go', dir, text: 'Şimdi Geç', textEn: 'Go Now' }
      }
      // tepesine çıkılmış baca geride kaldı: ok yolcuyu ona geri çağırmaz (elle oynanan Bern, 27 Aralık 2026)
      if (knows('shaft') || (!within && cy < (cx > s.r ? s.topR : s.top))) return null
      const dir = cx < s.l ? 1 : -1
      const wait = (text: string, textEn: string): CoachCue =>
        frozen ? { id: 'shaft', act: 'mash', ...HOP } : { id: 'shaft', act: 'wait', off, text, textEn }
      if (!shut && within) return wait('Duvarların Kapanmasını Bekle', 'Wait for the Walls to Close')
      // açık yüzün içinden geçilir: girmenin anı budur
      if (!shut) return { id: 'shaft', act: 'go', dir, text: 'Şimdi İçine Gir', textEn: 'Get In Now' }
      if (within && this.sinking) return null
      if (within) return { id: 'shaft', act: 'mash', text: 'Üst Üste Zıpla, Tırman', textEn: 'Keep Jumping to Climb' }
      // altı boş bacaya kapalıyken kıyıdan girilmez
      if (hangs(w, s)) return wait('Bekle, Açılacak', 'Wait for It to Open')
      return { id: 'shaft', act: 'go', dir, text: 'İki Duvarın Arasına Gir', textEn: 'Get Between the Walls' }
    }
    this.side = 0
    if (frozen && !knows('clock')) {
      if (this.gateX >= 0 && cx > this.gateX && ++this.gates >= 2) learn('clock')
      const gx = clockGate(w, cx, cy)
      this.gateX = gx
      while (gx >= 0 && w.raw(this.gateX + 1, cy) === w.raw(gx, cy)) this.gateX++
      if (gx >= 0) {
        // kapanmak üzere olan kapıya "geç" denmez
        const open = !w.rhythmOn(w.raw(gx, cy)) && (gx === cx || RHYTHM.half - (w.clock % RHYTHM.half) > RHYTHM.warn)
        return open ? { id: 'clock', act: 'go', dir: 1, text: 'Kapı Açık, Geç', textEn: 'Open Now, Go' } : { id: 'clock', act: 'mash', text: 'Yerinde Zıpla, Kapı Açılsın', textEn: 'Hop on the Spot to Open It' }
      }
    } else this.gateX = -1
    // kuyuya yukarıdan düşen ya da duvarından kayan yolcuya "tırman" denmez: yolu aşağıdadır (elle oynanan San José, Karlovy Vary)
    if (chim && (this.lid || this.sinking || (!p.grounded && p.wallDir === 0 && p.vy > WELL_FALL && p.hop === this.hop0))) return null
    // çatlak taşın üstünde de öyle: taş kırılınca aşağı inilir (elle oynanan Siem Reap)
    if (chim && p.grounded && w.tile(cx, Math.floor((p.y + p.h + 2) / T)) === CRUMBLE) return null
    // dibinde ışınlanma kapısı olan kuyunun yolu kapıdır (elle oynanan Toronto)
    if (chim && portalBelow(w, cx, cy)) return null
    // üç kez sekene aynı söz söylenmez: balon bacanın ağzındaki ok tuzağını örtüyordu (elle oynanan Cartagena, Valparaíso)
    if (chim) return knows('chimney') || (!p.grounded && p.hop - this.hop0 >= 3) ? null : { id: 'chimney', act: 'mash', text: 'Üst Üste Zıpla, Tırman', textEn: 'Keep Jumping to Climb' }
    if (p.wing && !p.grounded) return knows('wing') ? null : { id: 'wing', act: 'jump', text: 'Havada Bir Daha Zıpla', textEn: 'Jump Again in the Air' }

    // halat önündeyken asılınacak şey odur: halka etiketi onun ucunu örtüyor, yanlış hamleyi söylüyordu (Varanasi, elle oynandı)
    if (!knows('ring') && !w.swings.some((s) => s.y < p.y && (s.x - p.x) * p.facing > 0 && Math.abs(s.x - p.x) < 5 * T)) {
      if (this.ring >= 0 && this.ringFor === w.crystals.length && w.crystals[this.ring] && !w.crystals[this.ring].active) learn('ring')
      this.ringFor = w.crystals.length
      // geride kalan halkaya çağırmaz (Shanghai, elle oynandı)
      this.ring = w.crystals.findIndex((k) => k.active && (k.x + k.w / 2 - p.x - p.w / 2) * p.facing > -T && Math.abs(k.x + k.w / 2 - p.x - p.w / 2) < 4 * T && Math.abs(k.y + k.h / 2 - p.y - p.h / 2) < 3 * T)
      if (this.ring >= 0 && !this.learned) return { id: 'ring', act: 'dash', text: 'Halkaya Doğru Dash At', textEn: 'Dash Through the Ring' }
    }
    for (let ty = cy; ty >= Math.max(0, cy - 4); ty--)
      for (let tx = cx - 2; tx <= cx + 2; tx++) {
        const k = w.tile(tx, ty)
        if (k === ROPE && !knows('rope'))
          return upJumps
            ? { id: 'rope', act: 'hold', text: 'Zıpla, Hep Basılı Tut', textEn: 'Jump and Keep Holding' }
            : { id: 'rope', act: 'jump', text: 'Zıpla, Tutun', textEn: 'Jump to Grab On' }
        if (k === CABLE && !knows('cable')) return { id: 'cable', act: 'jump', text: 'Zıpla, Halata Asıl', textEn: 'Jump to Hang On' }
      }
    return null
  }

  /** Boss'un kıskaç perdesi yaklaşırken: alçakta zıpla, yüksekte zıplama. Dört perde sağ geçilince öğrenildi. */
  private curtain(w: World, known: boolean, learn: () => void): CoachCue | null {
    const mid = w.player.x + w.player.w / 2
    let kind: 'low' | 'high' | null = null
    let near = Infinity
    for (const q of w.projectiles) {
      if (q.kind !== 'low' && q.kind !== 'high') continue
      const ahead = (mid - q.x - q.w / 2) * Math.sign(q.vx)
      if (ahead > -8 && ahead < near && ahead < (q.kind === 'low' ? LOW_NEAR : HIGH_NEAR)) [near, kind] = [ahead, q.kind]
    }
    if (this.veil && kind !== this.veil && ++this.passed >= 4) learn()
    this.veil = kind
    if (known || !kind) return null
    return kind === 'low'
      ? { id: 'curtain', act: 'jump', text: 'Üstünden Zıpla', textEn: 'Jump Over It' }
      : { id: 'curtain', act: 'stay', text: 'Zıplama, Yerde Kal', textEn: 'Do Not Jump, Stay Put' }
  }
}
