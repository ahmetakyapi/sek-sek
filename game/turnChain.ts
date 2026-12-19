/**
 * Spine-like turning (18 Dec 2026). A direction change does not flip one sprite: the head turns first, the shoulders and chest
 * follow, the hips come last, and the arms, hair, scarf and back gear settle afterwards on springs.
 *
 * The chest keeps the verified timeline of `heroAnim` (rise over `TURN_A`, optional front view `TURN_F`, opening over `TURN_B`).
 * Every segment gets a signed azimuth in world terms (+1 faces right, 0 faces the viewer, -1 faces left):
 * - chest `sc`: exact (derived from the existing `yaw` and the drawn orientation),
 * - head `sh`: the same timeline sampled `lead` seconds ahead, so the head crosses the front before the chest does,
 * - hips `sp`: a first-order lag of the chest (`lag` seconds), so the legs still face the old way when the chest has flipped.
 * The sign picks the mirror of that segment, `1 - |azimuth|` its yaw (how far it has come round).
 * Everything is a function of the virtual clock `dt` (exact exponential steps), so 30, 60 and 144 Hz agree. Pure and
 * allocation-free: the per-hero state object is created once (`newChain`) and rewritten each frame.
 */

/** turn phases (s): come round to three quarters, front view (slow turns only), open to the new direction */
export const TURN_A = 0.05
export const TURN_F = 0.06
export const TURN_B = 0.075
export const T_AF = TURN_A + TURN_F
export const T_ALL = TURN_A + TURN_F + TURN_B
/** how far ahead of the chest the head turns, and how far the hips trail (s); reduced motion shrinks both */
export const HEAD_LEAD = 0.042
export const HIP_LAG = 0.05
/** time constants of the follow filters (s): head (hides timeline jumps), hips, arm yaw */
/** how far round to the new side the head already is by the end of the front window of a slow turn */
const HEAD_AHEAD = 0.6
/** while the chest is part-way round without a turn (braking, resting view) the head is this much further round */
const HEAD_YAW_GAIN = 1.7
const TAU_HEAD = 0.012
const TAU_ARM = 0.03
/** secondary springs after a turn: arms follow the chest spring, hair/scarf/back gear follow the arms (angular frequency, damping) */
const ARM_W = 12
const ARM_Z = 0.36
const TAIL_W = 9
const TAIL_Z = 0.32

/** field slots of the chain state (see `TurnChain`) */
const F = { sh: 0, sc: 1, sp: 2, hy: 3, py: 4, ay: 5, hk: 6, pk: 7, aq: 8, av: 9, tq: 10, tv: 11, ht: 12, n: 13 } as const

/**
 * Per-hero chain state. The numbers live in one `Float64Array` behind accessors, so rewriting them every frame never boxes a
 * double (plain object fields did: measured in `tests/turnChain.test.ts` notes and the 3 M-call GC count in the round-3 report).
 */
export class TurnChain {
  private readonly f = new Float64Array(F.n)
  /** the head / hips are mirrored against the chest right now (hysteresis keeps it stable near the front) */
  hm = false
  pm = false
  /** signed azimuth of the head, chest and hips (+1 right, 0 front, -1 left) */
  get sh() { return this.f[F.sh] }
  set sh(v: number) { this.f[F.sh] = v }
  get sc() { return this.f[F.sc] }
  set sc(v: number) { this.f[F.sc] = v }
  get sp() { return this.f[F.sp] }
  set sp(v: number) { this.f[F.sp] = v }
  /** yaw (0 side .. 1 front) of the head, hips and arms; the chest yaw is the caller's own */
  get hy() { return this.f[F.hy] }
  set hy(v: number) { this.f[F.hy] = v }
  get py() { return this.f[F.py] }
  set py(v: number) { this.f[F.py] = v }
  get ay() { return this.f[F.ay] }
  set ay(v: number) { this.f[F.ay] = v }
  /** x scale of the head / hips relative to the chest sprite (the sprite itself narrows with the chest yaw) */
  get hk() { return this.f[F.hk] }
  set hk(v: number) { this.f[F.hk] = v }
  get pk() { return this.f[F.pk] }
  set pk(v: number) { this.f[F.pk] = v }
  /** arm spring (follows the chest turn spring) and tail spring (hair, scarf, back gear follow the arms), with velocities */
  get aq() { return this.f[F.aq] }
  set aq(v: number) { this.f[F.aq] = v }
  get av() { return this.f[F.av] }
  set av(v: number) { this.f[F.av] = v }
  get tq() { return this.f[F.tq] }
  set tq(v: number) { this.f[F.tq] = v }
  get tv() { return this.f[F.tv] }
  set tv(v: number) { this.f[F.tv] = v }
  /** scratch: the head's target azimuth of the current step (written by `headInto`, so no double is returned and boxed) */
  get ht() { return this.f[F.ht] }
  set ht(v: number) { this.f[F.ht] = v }
  constructor() {
    this.f[F.sh] = this.f[F.sc] = this.f[F.sp] = 1
    this.f[F.hk] = this.f[F.pk] = 1
  }
}

export const newChain = (): TurnChain => new TurnChain()

const smooth01 = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u))

/**
 * The chest's signed azimuth at turn time `tt`, for a turn that starts facing `oOld` (+1 right, -1 left): it comes round to
 * the front over `TURN_A`, rests there through the front window, and opens to the other side over `TURN_B`.
 */
function sigmaInto(ch: TurnChain, tt: number, oOld: number, hasFront: boolean) {
  const f = hasFront ? TURN_F : 0
  if (tt <= 0) ch.ht = oOld
  else if (tt < TURN_A) ch.ht = oOld * (1 - smooth01(tt / TURN_A))
  // a run turn has no front window: the chest opens right after coming round (heroAnim jumps its clock over the window)
  else if (tt < TURN_A + f) ch.ht = 0
  else if (tt < T_ALL - (TURN_F - f)) ch.ht = -oOld * smooth01((tt - TURN_A - f) / TURN_B)
  else ch.ht = -oOld
}

/** the head's timeline (see `headSigmaAt`), written into `ch.ht` */
function headInto(ch: TurnChain, tt: number, oOld: number, hasFront: boolean) {
  if (!hasFront || tt < TURN_A) sigmaInto(ch, tt, oOld, hasFront)
  else if (tt < T_AF) ch.ht = -oOld * HEAD_AHEAD * smooth01((tt - TURN_A) / TURN_F)
  else if (tt < T_ALL) ch.ht = -oOld * (HEAD_AHEAD + (1 - HEAD_AHEAD) * smooth01((tt - T_AF) / TURN_B))
  else ch.ht = -oOld
}

const SCRATCH = new TurnChain()

/** The chest azimuth at turn time `tt` (see `sigmaInto`); for tests and tools, the frame loop uses `stepChain` */
export function sigmaAt(tt: number, oOld: number, hasFront = true): number {
  sigmaInto(SCRATCH, tt, oOld, hasFront)
  return SCRATCH.ht
}

/**
 * The head's timeline: the chest's, except that in the front window of a slow turn the head is already looking toward the new side
 * (60 % of the way) instead of resting at the front, so it is the first segment to cross and mirror.
 */
export function headSigmaAt(tt: number, oOld: number, hasFront: boolean): number {
  headInto(SCRATCH, tt, oOld, hasFront)
  return SCRATCH.ht
}

/**
 * Advances the chain by `dt`.
 * @param o drawn orientation of the chest (+1 right, -1 left)
 * @param yaw the chest's final yaw (0 side .. 1 front)
 * @param front the front view is being drawn (the chest sits at azimuth 0)
 * @param canFront this turn may use the front window (slow turns); a run turn skips it, so the head's timeline skips it too
 * @param turnT the heroAnim turn clock (>= T_ALL: not turning)
 * @param narrow how much the sprite narrows at full yaw (render's `narrow`)
 * @param tsp the chest turn spring (heroAnim `tsp`), which the arm spring follows
 * @param still reduced motion: shorter lead and lag, no spring
 */
export function stepChain(ch: TurnChain, dt: number, o: number, yaw: number, front: boolean, canFront: boolean, turnT: number, narrow: number, tsp: number, still: boolean) {
  const sc = front ? 0 : o * (1 - yaw)
  const lead = still ? HEAD_LEAD * 0.4 : HEAD_LEAD
  const lag = still ? HIP_LAG * 0.4 : HIP_LAG
  // outside a turn (braking, resting three-quarter view) the head is turned further than the chest: it looks ahead of the body
  let headT = front ? 0 : o * (1 - Math.min(1, yaw * HEAD_YAW_GAIN))
  if (turnT < T_ALL) {
    // the head's own clock: a run turn's clock jumps over the front window at the flip, so take that gap back out
    const te = canFront || turnT < T_AF ? turnT : turnT - TURN_F
    headInto(ch, te + lead, turnT < T_AF ? o : -o, canFront)
    headT = ch.ht
  }
  const kh = 1 - Math.exp(-dt / TAU_HEAD)
  const kp = 1 - Math.exp(-dt / lag)
  const ka = 1 - Math.exp(-dt / TAU_ARM)
  ch.sc = sc
  ch.sh += (headT - ch.sh) * kh
  ch.sp += (sc - ch.sp) * kp
  ch.hy = 1 - Math.abs(ch.sh)
  ch.py = 1 - Math.abs(ch.sp)
  ch.ay += (yaw - ch.ay) * ka
  // mirror against the chest: the segment faces the other way than the drawn orientation (kept while it is near the front)
  if (Math.abs(ch.sh) > 0.04) ch.hm = ch.sh * o < 0
  if (Math.abs(ch.sp) > 0.04) ch.pm = ch.sp * o < 0
  const base = 1 - narrow * yaw
  ch.hk = (1 - narrow * ch.hy) / base
  ch.pk = (1 - narrow * ch.py) / base
  // secondary springs (closed sub-steps so the response does not depend on the frame rate)
  if (still) {
    ch.aq = ch.av = ch.tq = ch.tv = 0
    return
  }
  const n = 3
  const h = dt / n
  for (let i = 0; i < n; i++) {
    ch.av += (-ARM_W * ARM_W * (ch.aq - tsp) - 2 * ARM_Z * ARM_W * ch.av) * h
    ch.aq += ch.av * h
    ch.tv += (-TAIL_W * TAIL_W * (ch.tq - ch.aq) - 2 * TAIL_Z * TAIL_W * ch.tv) * h
    ch.tq += ch.tv * h
  }
}

/** snaps the chain onto a steady orientation (no turn in progress): spawns, teleports, holds */
export function restChain(ch: TurnChain, o: number) {
  ch.sh = ch.sc = ch.sp = o
  ch.hy = ch.py = ch.ay = 0
  ch.hm = ch.pm = false
  ch.hk = ch.pk = 1
}
