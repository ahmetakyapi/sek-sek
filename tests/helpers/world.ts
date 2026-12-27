import { LEVELS } from '../../game/levels'
import { World } from '../../game/sim'
import { emptyInput, type Input } from '../../game/types'

/** Mekanik testlerinin küçük dünyası: elle çizilmiş haritadan rüzgârsız bölüm ve `secs` saniye boyunca aynı girdiyle adım */
export const mk = (map: string[]) => new World({ ...LEVELS[0], map, wind: 0 })
export const step = (w: World, secs: number, inp: Partial<Input> = {}, press = false) => {
  for (let i = 0; i < Math.round(secs * 120); i++) w.step(1 / 120, { ...emptyInput(), ...inp, jumpPressed: press && i === 0 })
}
