/**
 * In-play message lane: checkpoint, found-item, mode note, death quip and restart notices share ONE slot at the top
 * edge (below or beside the HUD), never the action area. Only the highest-priority message shows; the rest are dropped,
 * so messages never stack on each other or on the hero.
 */
export type LaneKind = 'reset' | 'item' | 'flag' | 'note' | 'quip'

/** Highest priority first: the restart reason matters most, a found item scores, the flag line is flavour. */
export const LANE_ORDER: readonly LaneKind[] = ['reset', 'item', 'flag', 'note', 'quip']

/** How long each kind stays (ms). Short on purpose: a checkpoint line is a glance, not a read. */
export const LANE_MS: Record<LaneKind, number> = { reset: 3000, item: 2200, flag: 1900, note: 2600, quip: 1400 }

/** Duration for one message: flavour kinds are fixed; notes, restart reasons and quips that must be read grow with their length (capped). */
export function laneMs(kind: LaneKind, text = ''): number {
  if (kind === 'flag' || kind === 'item') return LANE_MS[kind]
  return Math.min(5200, Math.max(LANE_MS[kind], 1100 + text.length * 50))
}

/** Lane position rule (CSS lives in globals.css `.msg-lane`): under the HUD on portrait / wide screens, in the HUD row on a landscape phone. */
export const LANE_RULE = {
  /** px below the HUD safe line when the lane sits under the HUD */
  belowHud: 50,
  /** landscape phone: the lane sits in the HUD row between the two HUD groups, centred */
  landscapeMaxHeight: 500,
}

export function pickLane(active: Partial<Record<LaneKind, boolean>>): LaneKind | null {
  return LANE_ORDER.find((k) => active[k]) ?? null
}
