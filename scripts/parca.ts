/**
 * Part-by-part solving helpers (pure). A city road is a chain of parts (`partStartsOf` in tasarim-denetim.ts) followed by the square road
 * behind the gate (`@`). Solving one part costs seconds; solving the whole map does not always converge (the solver's macro moves only
 * line up with a designed jump chain from the places the game really puts the hero: the level start and the flag respawns).
 *
 * Boundary convention (verify-parca, `sehir-hizli --parca`, `solver-time`): a part is a chain of flag-to-flag solves. The solver walks the chain
 * from the level start; each solve starts at the respawn of the flag the previous one arrived at (hero standing, velocity 0, the switch /
 * mirror / key state that arrival had, platform and tide phases from the arrival clock) and runs to the next flag (`solve` segment mode).
 * A part starts at the last flag at or left of its first column (stage 0 = the level start) and ends at the stage where the next part starts
 * (the last road part ends at the gate, the square road at the exit). Part times are the sum of its flag-to-flag times.
 *
 * Stages: 0 = level start, 1..before = road flags left of the gate, before + 1 = the gate, then the flags behind it.
 */
export interface PartStages {
  /** 1-based part number */
  n: number
  /** first column of the part */
  from: number
  /** stage the chain starts at (respawn of that flag; 0 = level start; the gate stage for the square road) */
  startStage: number
  /** stage the chain ends at (arrival), or null for the square road (ends at the exit) */
  endStage: number | null
  /** the square road behind the gate */
  square: boolean
}

/**
 * starts: first column of every road part (0 first), then the gate column when `gate` is true.
 * flagCols: columns of the road flags left of the gate, ascending (flag i is stage i + 1).
 */
export function partStages(starts: number[], flagCols: number[], gate: boolean): PartStages[] {
  const floor = (col: number) => flagCols.filter((c) => c <= col).length
  const roadParts = gate ? starts.length - 1 : starts.length
  const gateStage = flagCols.length + 1
  let reached = 0
  return starts.map((from, i) => {
    if (gate && i === roadParts) return { n: i + 1, from, startStage: gateStage, endStage: null, square: true }
    // the part before had no flag: its chain already ran to this part's first flag, so start there (uyuni counted 16 s twice)
    const startStage = Math.min(Math.max(floor(from), reached), gateStage - 1)
    const next = i + 1 < roadParts ? floor(starts[i + 1]) : gateStage
    // a part with no flag of its own still has to progress: end at the next stage
    reached = Math.max(next, startStage + 1)
    return { n: i + 1, from, startStage, endStage: reached, square: false }
  })
}
