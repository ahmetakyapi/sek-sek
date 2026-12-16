import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { DailyEnd } from '../components/Modes'
import { dailyScore, markDaily } from '../lib/extras'

const summary = (day: string, free: boolean, extra: { stamp?: boolean; charm?: boolean } = {}) => {
  const run = { day, levelId: 'viyana', rule: 'tekcan' } as const
  const scoreMs = dailyScore(run.rule, 60_000, 0, 1, free ? '' : run.day, extra)
  const result = { run, free, scoreMs, timeMs: 60_000, deaths: 0, found: 1, ...extra, best: true, mark: markDaily(null, run.day, scoreMs) }
  return renderToStaticMarkup(createElement(DailyEnd, { result, player: '', rank: null, status: 'idle', onModes() {}, onLogin() {} }))
}

it('dünya şehrinde günlük sonuç eksik hatıra cezasını açıklar (net süreden önceki günler), serbest koşuya taşımaz', () => {
  const daily = summary('2026-12-16', false)
  expect(daily).toContain('Viyana')
  expect(daily).toContain('2 eksik hatıra × 5 sn')
  expect(daily).toContain('+10 sn')
  expect(daily).toContain('1:10.0')
  expect(summary('2026-12-16', true)).not.toContain('eksik hatıra')
})

it('net süre günlerinde (17 Aralık 2026dan) toplananlar süreyi düşürür ve dökümde görünür', () => {
  const daily = summary('2027-01-11', false, { stamp: true })
  expect(daily).toContain('Net Süre')
  expect(daily).toContain('Ham Süre')
  expect(daily).toContain('1 hatıra × 5 sn')
  expect(daily).toContain('Gizli Pul')
  expect(daily).toContain('0:45.0')
  expect(daily).not.toContain('eksik hatıra')
  expect(summary('2027-01-11', true)).not.toContain('Net Süre')
})
