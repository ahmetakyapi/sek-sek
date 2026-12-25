import { World } from '../game/sim'
import { T, type LevelDef } from '../game/types'

/** `n`. bayraktan (0 = başlangıç) taze doğmuş, boss'suz dünya: tek bacağı çözmek için (`bacak.ts`, `tests/mechanicsHarika.test.ts`) */
export function bornAt(level: LevelDef, n: number): World {
  const w = new World(level)
  w.boss = null
  if (n === 0) return w
  const flags = [...w.checkpoints].sort((a, b) => a.index - b.index)
  const cp = flags[n - 1]
  w.spawn = { x: cp.x + (T - w.player.w) / 2, y: cp.y + T * 2 - w.player.h }
  w.checkpointIndex = cp.index
  for (const c of flags) c.active = c.index <= cp.index
  w.respawn()
  return w
}
