/**
 * Boss botu: arenada gerçek fizik motoruyla dövüşür, her boss’un yenilebildiğini kanıtlar.
 *
 * Yöntem: kısa ufuklu deneme-yanılma (her 0,15 sn'de bir avuç tuş dizisini 1,6 sn ileri oynatır,
 * en iyisinin ilk adımını uygular). Tohumlu sözde-rastgele: aynı girdiyle hep aynı dövüş.
 * `node scripts/run.mjs scripts/bossbot.ts [şehir]` dört botla dövüşür (CI ve `npm run test:degisen` etkilenen şehirlerde koşar; 14 Aralık 2026'ya dek
 * aynı dövüşler `tests/bossbots-*.test.ts` olarak tam test takımında da koşuyordu, sürenin ~%85'i oydu); kural `tests/boss.test.ts`te.
 *
 * İki görüş vardır:
 *  - 'full': bot bütün ufku gerçek benzetimle görür. Kanıtladığı şey: her saldırının güvenli bir cevabı var.
 *  - 'telegraph' (insan payı): bot yalnız ekranda gösterilmiş işaretin sonucunu öngörür. İleri oynatma, boss yeni
 *    bir işaret verdiği anda kesilir (henüz verilmemiş işaretin nereye, ne zaman geleceğini bilemez); verdiği karar
 *    bir dilim (0,15 sn) sonra uygulanır (tepki süresi). Kanıtladığı şey: kuralı bilen, işarete tepki veren oyuncu yener.
 */
import type { LevelDef } from '../game/types'
import { PHYS, World, restore, snapshot } from '../game/sim'
import { BOSS, bossShadow, platePoints, skipBeats, skipRope, swipeReach } from '../game/boss'
import { BOSS_TIME } from '../game/medals'
import { emptyInput, type Input } from '../game/types'

const DT = 1 / 120
const SEG = 0.15
const HORIZON = 11
const TRIES = 16
/** hazır kalıplar (yalnız boss yorgunken): boss'a yürü, j. dilimde üstüne zıpla, sonra uzaklaş */
const STOMPS = 6
/** hazır kalıplar (yalnız `rally` topu gelirken): j. dilimde topa dash */
const DASHES = 4
/** hazır kalıplar (yalnız `skip` halatı dönerken): halat inerken zıpla; üç yön × iki erkenlik */
const HOPS = 6

interface Act {
  dir: -1 | 0 | 1
  jump: boolean
  dash?: boolean
}

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** yeni işaret: boss 'warn' durumuna girdi ya da saklıyken başka bir delikte kabardı (sahte kabarmadan sonraki gerçek) */
interface Seen {
  state: string
  x: number
  fresh: boolean
}

/** arenadaki ayakta boss'lar (Çifte Boss Rush ve Co-op'ta iki boss) */
const alive = (w: World) => [w.boss, w.boss2].filter((b): b is NonNullable<World['boss']> => !!b && b.state !== 'down')
const allDown = (w: World) => alive(w).length === 0
const hpSum = (w: World) => (w.boss?.hp ?? 0) + (w.boss2?.hp ?? 0)
/** hedef: yorgun olan, yoksa en yakın ayaktaki boss */
function target(w: World) {
  const p = w.player
  const list = alive(w)
  return list.find((b) => b.state === 'tired' && !b.hidden) ?? list.sort((x, y) => Math.abs(x.x - p.x) - Math.abs(y.x - p.x))[0]
}

const orbNear = (w: World) => w.projectiles.find((q) => q.kind === 'orb' && (w.player.x + w.player.w / 2 - (q.x + q.w / 2)) * Math.sign(q.vx) > -4 && Math.abs(q.x - w.player.x) < 130)

function stepFor(w: World, a: Act, secs: number, prevJump: { v: boolean }, seen?: Seen) {
  const n = Math.round(secs / DT)
  for (let i = 0; i < n; i++) {
    const b = target(w)
    if (seen && b) {
      if (b.state === 'warn' && (seen.state !== 'warn' || (b.hidden && b.x !== seen.x))) seen.fresh = true
      seen.state = b.state
      seen.x = b.x
    }
    const inp: Input = emptyInput()
    inp.left = a.dir < 0
    inp.right = a.dir > 0
    inp.jump = a.jump
    inp.jumpPressed = a.jump && !prevJump.v
    inp.dashPressed = !!a.dash && i === 0
    prevJump.v = a.jump
    w.step(DT, inp)
    if (w.player.dead || allDown(w)) return
  }
}

function score(w: World, hp0: number, deaths0: number): number {
  const p = w.player
  if (w.deaths > deaths0 || p.dead) return -1000
  let s = (hp0 - hpSum(w)) * 600
  const b = target(w)
  if (!b) return s + 600
  // kalkan açıkken (shield): basılamaz; plakaya git, kırılınca yorgun boss'a basılır
  if (b.shield) {
    // plaka oyuncuya uzak uçtadır: mesafe cezası bir vuruşun ödülünü (600) geçmesin, yoksa kalkandan hemen önceki yorgunlukta
    // basmak, uzak plakaya düşen puan yüzünden kötü görünür
    const [x] = platePoints(b)
    s -= Math.abs(p.x + p.w / 2 - x) * 1.2
    for (const q of w.projectiles) if (Math.abs(q.x - p.x) < 20 && Math.abs(q.y - p.y) < 28) s -= 30
    return s
  }
  // kalkan kırıldı: plakanın ödülü korunur (yoksa kırmak, plakada beklemekten düşük puan alır)
  if (b.move === 'shield' && (b.state === 'tired' || b.state === 'hurt')) s += 2500
  // ikinci boss da varsa: öbürünün saldırısından uzak dur
  for (const o of alive(w)) if (o !== b && o.state !== 'tired' && o.state !== 'sleep') s -= Math.max(0, 48 - Math.abs(p.x + p.w / 2 - (o.x + o.w / 2))) * 0.8
  const dx = Math.abs(p.x + p.w / 2 - (b.x + b.w / 2))
  // mermisiz hamleler (18 Aralık 2026): çekimde menzilden uzaklaş; atılmada iniş halkasından, savurmada bölgeden, ezmede şeritlerden uzak dur
  if (b.move === 'pull' && b.state === 'attack') s += Math.min(dx, BOSS.pullReach + 10) * 0.6
  if (b.move === 'lunge' && b.state === 'warn') s -= Math.max(0, 44 - Math.abs(p.x + p.w / 2 - (b.tx + b.w / 2))) * 1.2
  if (b.move === 'swipe' && (b.state === 'warn' || b.state === 'attack')) s -= Math.max(0, b.w / 2 + swipeReach(b) + 16 - dx) * 0.8
  // çekişin sonundaki ısırık: işaret belirince boss'un dibinden çekil
  if (b.move === 'pull' && b.n === 1) s -= Math.max(0, b.w / 2 + BOSS.pullBite + 16 - dx) * 0.8
  // İkizler: iniş anında gerçeğin halkasında durma (gölgesi belli); sahteler zararsız
  if (b.move === 'decoy' && b.state === 'attack') s -= Math.max(0, b.w / 2 + 20 - dx) * 1.2
  // Gölgen: gölgeden uzak dur (arkadan gelir; sıkışmadan önce üstünden atlayacak yer kalsın)
  const sh = bossShadow(b)
  if (sh && b.state === 'attack') s -= Math.max(0, 60 - Math.hypot(p.x + p.w / 2 - sh.x, p.y + p.h - sh.y)) * 1.5
  if (b.move === 'snare' && (b.state === 'warn' || b.state === 'attack')) {
    // Kapan: halka kilitlenene dek kapanın hemen yanında dur, kilitlenince halkadan çekil
    const off = Math.min(...(b.cols ?? []).map((c) => Math.max(0, Math.abs(Math.abs(p.x + p.w / 2 - c) - 37) - 7)))
    // arenanın dışına kaçma (boss oraya gelmez, kapana da girmez)
    s -= Math.max(0, b.min + 12 - p.x) * 1.5
    if (b.state === 'warn' && (b.n === 0 || b.timer > BOSS.snareLock)) s -= off * 1.2
    else s -= Math.max(0, 40 - Math.abs(p.x + p.w / 2 - (b.tx + b.w / 2))) * 1.5
    return s
  }
  // Ralli: geri dönen top boss'u yorar
  if (w.projectiles.some((q) => q.kind === 'back')) s += 250
  if (b.move === 'rally' && b.aux && b.state !== 'tired') s += 250
  // Kıskaç: alçak perde yaklaşırken yerde, yüksek perde yaklaşırken havada durma (son anda değil, erkenden karar ver)
  for (const q of w.projectiles) {
    if (q.kind !== 'low' && q.kind !== 'high') continue
    const d = (p.x + p.w / 2 - (q.x + q.w / 2)) * Math.sign(q.vx)
    if (d <= 0 || d >= 44) continue
    if (q.kind === 'low' ? p.y + p.h >= q.y : p.y < q.y + q.h + 4) s -= (44 - d) * 2
  }
  // yorgunken yanaş ve tepesine çık; değilken bir zıplama uzağında dur (yorulunca yetişebilmek için)
  // kalkanı kırılıp havadan düşen boss'ta tepe, ineceği yerdir (insan da düşüşü görür; o anki havadaki y'ye zıplamak yanlış an)
  if (b.state === 'tired' && !b.hidden) s -= dx * 2 + Math.max(0, p.y + p.h - Math.max(b.y, b.floor - b.h)) * 0.5
  else if (b.state !== 'hurt') s -= Math.abs(dx - 64) * 0.4
  for (const q of w.projectiles) if (Math.abs(q.x - p.x) < 20 && Math.abs(q.y - p.y) < 28) s -= 30
  // yürüyen yaratık (summon): yaklaşan yaratığın önünde yerde durma; insan gibi erkenden zıpla ya da aradaki boşlukta bekle
  // (insan paylı bot kararı 0,15 sn geç uygular: 205 px/sn kapanışta son anda zıplamak yetişmez)
  for (const q of w.projectiles) {
    if (q.kind !== 'minion' || !q.vx) continue
    const d = (p.x + p.w / 2 - (q.x + q.w / 2)) * Math.sign(q.vx)
    if (d > 0 && d < 56 && p.y + p.h >= q.y) s -= (56 - d) * 2
  }
  return s
}

export interface BotResult {
  won: boolean
  deaths: number
  seconds: number
  hpLeft: number
}

/** Oyuncuyu arena bayrağına koyar, boss yenilene ya da süre dolana dek dövüşür. weak: zıplaması ve koşusu zayıf oyuncu. */
export function fightBoss(level: LevelDef, opts: { seed?: number; limit?: number; weak?: boolean; sight?: 'full' | 'telegraph' } = {}): BotResult {
  const human = opts.sight === 'telegraph'
  const phys = PHYS as unknown as Record<string, number>
  const base = { ...phys }
  if (opts.weak) Object.assign(phys, { jumpV: base.jumpV * 0.95, run: base.run * 0.92, dashSpeed: base.dashSpeed * 0.92 })
  try {
    const w = new World(level)
    w.enemies.length = 0
    w.turrets.length = 0
    if (!w.boss) return { won: false, deaths: 0, seconds: 0, hpLeft: -1 }
    // arenanın bayrağı yolun sonundaki bayraktır
    const flag = [...w.checkpoints].sort((x, y) => y.x - x.x)[0]
    const p = w.player
    p.x = flag.x + 2
    p.y = flag.y + flag.h - p.h
    w.spawn = { x: p.x, y: p.y }
    const rand = rng(opts.seed ?? 7)
    const prevJump = { v: false }
    let last: Act = { dir: 1, jump: false }
    /** insan payı: şimdi uygulanan karar bir dilim önce verilmişti */
    let pending: Act = last
    /** tam görüşlü bot bir önceki dilimde seçtiği planın kalanını da dener: bulduğu güvenli cevabı unutup rastgele aramaya kalmaz (Pisa) */
    let plan: Act[] | undefined
    const limit = opts.limit ?? 150
    let t = 0
    const down = () => allDown(w)
    while (t < limit && !down()) {
      if (p.dead) {
        plan = undefined
        w.step(DT, emptyInput())
        t += DT
        continue
      }
      const s0 = snapshot(w)
      const hp0 = hpSum(w)
      const deaths0 = w.deaths
      let best = -Infinity
      let bestSeq: Act[] = [last]
      const b = target(w)!
      const toBoss: -1 | 1 = b.x + b.w / 2 > p.x + p.w / 2 ? 1 : -1
      const orb = b.state === 'tired' ? undefined : orbNear(w)
      const rope = skipRope(b)
      const tries = b.state === 'tired' && !b.hidden ? TRIES + STOMPS : orb ? TRIES + DASHES : rope ? TRIES + HOPS : TRIES
      const lag = human ? SEG : 0
      for (let k = plan ? -1 : 0; k < tries; k++) {
        const seq: Act[] = k < 0 ? [...plan!] : []
        let a: Act = k < 6 ? { dir: ([-1, 0, 1] as const)[k % 3], jump: k >= 3 } : last
        for (let i = seq.length; i < HORIZON; i++) {
          if (k >= TRIES && orb) {
            const at = -Math.sign(orb.vx) as -1 | 1
            a = i === k - TRIES ? { dir: at, jump: false, dash: true } : { dir: i < k - TRIES ? 0 : (-at as -1 | 1), jump: false }
          } else if (k >= TRIES && rope) {
            // vuruştan 0,3 / 0,42 sn önce bas, iki dilim basılı tut (ekrandaki halat ne zaman ineceğini gösterir)
            const beats = skipBeats(b).map((x) => rope.next + x - skipBeats(b)[skipBeats(b).length - rope.left])
            const until = (x: number) => x - lag - (k - TRIES < 3 ? 0.3 : 0.42) - i * SEG
            a = { dir: ([-1, 0, 1] as const)[(k - TRIES) % 3], jump: beats.some((x) => until(x) <= 0 && until(x) > -2 * SEG) }
          } else if (k >= TRIES) {
            const j = k - TRIES
            a = i < j ? { dir: toBoss, jump: false } : i < j + 4 ? { dir: toBoss, jump: true } : { dir: -toBoss as -1 | 1, jump: false }
          } else if (k >= 6 && rand() < 0.45) a = { dir: ([-1, 0, 1] as const)[Math.floor(rand() * 3)], jump: rand() < 0.4 }
          seq.push(a)
        }
        restore(w, s0)
        const pj = { v: prevJump.v }
        const seen: Seen | undefined = human ? { state: b.state, x: b.x, fresh: false } : undefined
        for (const act of human ? [pending, ...seq] : seq) {
          stepFor(w, act, SEG, pj, seen)
          if (w.player.dead || down() || seen?.fresh) break
        }
        const sc = score(w, hp0, deaths0)
        if (sc > best) {
          best = sc
          bestSeq = seq
        }
      }
      restore(w, s0)
      w.deaths = deaths0
      const bestAct = bestSeq[0]
      stepFor(w, human ? pending : bestAct, SEG, prevJump)
      pending = bestAct
      if (!human) plan = bestSeq.slice(1)
      w.events.length = 0
      last = bestAct
      t += SEG
    }
    return { won: down(), deaths: w.deaths, seconds: t, hpLeft: hpSum(w) }
  } finally {
    Object.assign(phys, base)
  }
}

if (process.argv[1]?.endsWith('bossbot.ts')) {
  // Geçici deneme boss'u (kayıt değişmez): MOVES=shield,quake [FURY=summon] [TIER=3] [HP=4] [SPEED=1.05] node scripts/run.mjs scripts/bossbot.ts <şehir>
  // süreç içinde o şehrin boss'unu değiştirir; levels içe aktarılmadan önce uygulanır (arena hamleye göre kurulur)
  const patch = async () => {
    const { BOSSES } = await import('../game/boss')
    const id = process.argv[2] as keyof typeof BOSSES
    if (id && process.env.MOVES) {
      const d = BOSSES[id]
      d.moves = process.env.MOVES.split(',') as typeof d.moves
      if (process.env.FURY) d.fury = process.env.FURY as typeof d.fury
      if (process.env.TIER) d.tier = Number(process.env.TIER) as 1 | 2 | 3
      if (process.env.HP) d.hp = Number(process.env.HP)
      if (process.env.SPEED) d.speed = Number(process.env.SPEED)
    }
  }
  void patch().then(() => Promise.all([import('../game/levels'), import('../game/boss')])).then(([{ ALL_LEVELS: LEVELS }, { BOSSES }]) => {
    const only = process.argv.slice(2)
    const show = (r: BotResult) => (r.won ? `${String(Math.round(r.seconds)).padStart(3)} sn, ${r.deaths} düşüş` : `yenemedi (kalan can ${r.hpLeft}, ${r.deaths} düşüş)`)
    let fail = false
    for (const l of LEVELS.filter((x) => !only.length || only.includes(x.id))) {
      const t0 = Date.now()
      // Bot kısa ufuklu bir arama: yarı kaotiktir (başka tohumla aynı boss'u farklı sürede yener, kıyıdaki şehirde bazen yenemez).
      // Kanıtladığı şey "güvenli bir cevap var"dır: tek tohum (7) kullanılır, onunla yenemiyorsa gerçekten FAIL'dir
      const easy = BOSSES[l.city].tier === 1
      const tries: number[] = []
      const run = (i: number, o: Parameters<typeof fightBoss>[1]) => {
        let best: BotResult | undefined
        // a single seed: when it does not hold, that is a real FAIL
        for (const seed of [7]) {
          const r = fightBoss(l, { ...o, seed })
          const good = r.won && (i === 0 ? r.deaths <= 2 : !easy || i < 2 || r.deaths <= 2)
          if (!best || (r.won && !best.won) || (r.won === best.won && r.deaths < best.deaths)) best = r
          if (good) break
          tries[i] = (tries[i] ?? 0) + 1
        }
        return best!
      }
      const runs = [run(0, {}), run(1, { weak: true }), run(2, { sight: 'telegraph', limit: 240 }), run(3, { weak: true, sight: 'telegraph', limit: 240 })]
      // dört bot da yener; tam görüşlü bot en çok iki kez düşer; Kolay şehirde (kademe 1) insan paylı botlar da en çok iki kez
      const ok = runs.every((r) => r.won) && runs[0].deaths <= 2 && (!easy || Math.max(runs[2].deaths, runs[3].deaths) <= 2)
      fail ||= !ok
      // BOSS_TIME: madalya formülünün dayandığı ölçü (insan paylı bot); sapma burada görünür
      const bt = BOSS_TIME[l.city]
      const drift = bt === undefined || !runs[2].won ? '' : ` · BOSS_TIME ${bt} (${runs[2].seconds - bt >= 0 ? '+' : ''}${Math.round(runs[2].seconds - bt)})`
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${l.name.padEnd(10)} bot ${show(runs[0])} · zayıf ${show(runs[1])} · insan paylı ${show(runs[2])} · insan paylı zayıf ${show(runs[3])}${drift}${tries.some(Boolean) ? ` · tohum yeniden ${[0, 1, 2, 3].map((i) => tries[i] ?? 0).join('/')}` : ''} · ${Date.now() - t0} ms`)
    }
    if (fail) process.exitCode = 1
  })
}
