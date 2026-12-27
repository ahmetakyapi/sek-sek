import { CHALLENGES } from '@/game/challenges'
import { LEVELS } from '@/game/levels'
import { kupaCities, kupaLegs, type RegionId } from './regionCup'

/** şehrin mücadele kesiti: CHALLENGES'tan ilki */
const kesitOf = (id: string) => CHALLENGES.find((c) => c.level === id)?.id

/** bölgenin bugünkü ayakları (bitirilmiş, TASLAK olmayan şehirlerden) */
export const regionLegs = (region: RegionId, finished: (id: string) => boolean) => kupaLegs(kupaCities(region, LEVELS, finished, kesitOf))
