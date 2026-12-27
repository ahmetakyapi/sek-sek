import { expect, it } from 'vitest'
import { World } from '@/game/sim'
import { LEFT, SCENE_COLS, TERMS, termInput, termLevel } from '@/lib/glossary'
import { UI_EN } from '@/lib/ui.en'

const STEP = 1 / 120
const TILE = 16

it('sözlük sahnelerinde yolcu ölmez ve kadrajda kalır; her terimin İngilizcesi vardır', () => {
  for (const term of TERMS) {
    const world = new World(termLevel(term))
    let far = 0
    for (let t = 0; t < term.loop; t += STEP) {
      world.step(STEP, termInput(term, t + STEP, t))
      far = Math.max(far, world.player.x)
    }
    expect(world.deaths, term.title).toBe(0)
    expect(far, term.title).toBeLessThan((LEFT + SCENE_COLS + 2) * TILE)
    expect(UI_EN[term.title], term.title).toBeTruthy()
    expect(UI_EN[term.text], term.title).toBeTruthy()
  }
})
