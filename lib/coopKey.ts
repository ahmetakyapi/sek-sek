import type { CoopPlan } from '@/components/Coop'
import { LEVELS } from '@/game/levels'

/** Co-op rekorunun anahtarı (save.coop): kip + şehir ya da parkur ya da boss'lar ve zorluk */
export function coopKey(plan: CoopPlan): string {
  // Kurtarma kolaylaştırır: eski (kurtarmasız) rekorlar anahtarını korur, kurtarmalı koşunun rekoru ayrıdır
  const tail = plan.rescue === false ? '' : ':kurtar'
  if (plan.mode === 'parkur') return `parkur:${plan.course}${tail}`
  if (plan.mode === 'boss') return `boss:${LEVELS[plan.boss.a].id}${plan.boss.b !== null ? `+${LEVELS[plan.boss.b].id}` : ''}:${plan.boss.diff}${tail}`
  return `yol:${LEVELS[plan.level].id}${tail}`
}
