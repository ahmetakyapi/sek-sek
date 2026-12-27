/**
 * Work-list closure behind verify-respawn (pure, no solver): "from every flag, in every state you can arrive in, the exit is reachable".
 *
 * Stages are ordered: 0 = level start, flags before the gate, the gate, flags behind the gate (square road), the exit (last stage). An item is a (stage, state) pair.
 * `expand(item)` solves ONE map part: from the item it returns the arrivals at later stages it found (a skipped flag counts at the
 * stage actually reached) and whether the exit itself was reached. Every item must progress (some later arrival or the exit); new
 * (stage, state) pairs join the work list. Because the last stage leads to the exit and each item reaches a later stage, the closure
 * proves the same thing as solving every flag to the exit, at the cost of one part per item instead of the whole rest of the map.
 */
export interface Item {
  stage: number
  /** the state at that stage (switch / key / chest / door), part of the visited key */
  id: string
}
export interface Step<A extends Item> {
  arrivals: A[]
  exit: boolean
  /** why it got stuck (only read when nothing progressed) */
  note?: string
}
export interface Closure<A extends Item> {
  /** respawn items expanded (the start item is not a respawn) */
  tried: number
  failures: Array<{ item: A; note: string }>
  /** distinct stages arrived at (start and exit excluded) */
  seen: Set<number>
  exit: boolean
}

/**
 * Stage of an arrival: `index` is the checkpoint index (x order over the whole map, -1 = the gate); `before` flags lie left of the gate,
 * the rest are on the square road behind it, so the stage order is: flags before the gate, the gate, flags behind it.
 */
export const stageOfIndex = (index: number, before: number) => (index < 0 ? before + 1 : index < before ? index + 1 : index + 2)

/**
 * want: stages that must be arrived at at least once (every flag and the gate). The first-found path may skip a flag (a side perch);
 * after the work list drains, `rescue(stage, from)` runs a search aimed at that stage from the expanded items before it (latest stage
 * first) and returns the arrivals it found; they join the work list like any other arrival, so the flag is respawn-checked too.
 */
export function closure<A extends Item>(start: A, expand: (item: A) => Step<A>, want: number[] = [], rescue?: (stage: number, from: A[]) => A[]): Closure<A> {
  const visited = new Set<string>([`${start.stage}|${start.id}`])
  const queue: A[] = [start]
  const done: A[] = []
  const out: Closure<A> = { tried: 0, failures: [], seen: new Set(), exit: false }
  const add = (item: A, from: number) => {
    if (item.stage <= from) return
    out.seen.add(item.stage)
    const k = `${item.stage}|${item.id}`
    if (visited.has(k)) return
    visited.add(k)
    queue.push(item)
  }
  const drain = () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      if (item !== start) out.tried++
      done.push(item)
      const r = expand(item)
      if (r.exit) out.exit = true
      if (!r.exit && !r.arrivals.some((a) => a.stage > item.stage)) out.failures.push({ item, note: r.note ?? '' })
      for (const a of r.arrivals) add(a, item.stage)
    }
  }
  drain()
  if (rescue) {
    for (let progress = true; progress; ) {
      progress = false
      for (const stage of want.filter((s) => !out.seen.has(s))) {
        const found = rescue(stage, done.filter((d) => d.stage < stage).sort((x, y) => y.stage - x.stage))
        for (const a of found) if (a.stage === stage) add(a, 0)
        if (out.seen.has(stage)) progress = true
      }
      if (progress) drain()
    }
  }
  return out
}
