/**
 * Machine-wide slots (23 Dec 2026): five city agents plus the main session put a load of 18 on 4 cores, every job got a fifth of a core
 * and ran into its time limit. A slot is a pid file in a fixed temp folder, so every process on the machine shares the same limit
 * whoever started it; the slot of a dead process is taken over.
 *
 *   kind 'is'       : one CPU-bound script per core. Long jobs (solver steps) leave a quarter (at least one) of the slots to short ones.
 *   kind 'tarayici' : one headless browser per two cores.
 * SIRA=0 turns the queue off.
 */
import { mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { availableParallelism, tmpdir, platform } from 'node:os'
import { join } from 'node:path'

/** fixed folder: TMPDIR may differ between agents */
const DIR = process.env.SIRA_DIZIN || join(platform() === 'win32' ? tmpdir() : '/tmp', 'seksek-sira')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch (e) {
    return e.code === 'EPERM'
  }
}
const owner = (file) => {
  try {
    return Number(readFileSync(file, 'utf8'))
  } catch {
    return 0
  }
}
/** a slot file left empty (full disk, killed while writing) belongs to nobody once it is a few seconds old */
const abandoned = (file) => {
  try {
    return Date.now() - statSync(file).mtimeMs > 5000
  } catch {
    return false
  }
}
const claim = (file) => {
  try {
    writeFileSync(file, String(process.pid), { flag: 'wx' })
    return true
  } catch {
    return false
  }
}
const tryTake = (file) => {
  if (claim(file)) return true
  const pid = owner(file)
  if (pid ? alive(pid) : !abandoned(file)) return false
  // move the dead slot aside; if another process renewed it in between, give it back
  const old = `${file}.${process.pid}`
  try {
    renameSync(file, old)
  } catch {
    return false
  }
  const seen = owner(old)
  if (seen !== pid && alive(seen)) {
    renameSync(old, file)
    return false
  }
  rmSync(old, { force: true })
  return claim(file)
}

/** how many slots a job of this kind may use */
export const slotCount = (kind, long = false, cpus = availableParallelism()) =>
  kind === 'tarayici' ? Math.max(1, Math.floor(cpus / 2)) : long ? Math.max(1, cpus - Math.max(1, Math.floor(cpus / 4))) : cpus

/** waits for a free slot; returns the function that gives it back (also runs on exit) */
export async function takeSlot(kind = 'is', long = false) {
  if (process.env.SIRA === '0') return () => {}
  mkdirSync(DIR, { recursive: true })
  const n = slotCount(kind, long)
  const t0 = Date.now()
  for (let told = false; ; ) {
    for (let i = 0; i < n; i++) {
      const file = join(DIR, `${kind}-${i}`)
      if (!tryTake(file)) continue
      const free = () => {
        if (owner(file) === process.pid) rmSync(file, { force: true })
      }
      process.once('exit', free)
      if (told) console.error(`sıra geldi (${((Date.now() - t0) / 1000).toFixed(0)} sn beklendi)`)
      return free
    }
    if (!told && Date.now() - t0 > 5000) {
      console.error(`sıra bekleniyor: ${n} ${kind === 'tarayici' ? 'tarayıcı' : 'iş'} yerinin hepsi dolu`)
      told = true
    }
    await sleep(300 + Math.random() * 300)
  }
}
