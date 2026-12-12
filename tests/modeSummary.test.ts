import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { DailyEnd } from '../components/Modes'
import { dailyScore, markDaily } from '../lib/extras'

it('dünya şehrinde günlük sonuç eksik hatıra cezasını açıklar, serbest koşuya taşımaz', () => {
  const run = { day: '2027-01-11', levelId: 'viyana', rule: 'tekcan' } as const
  const summary = (free: boolean) => {
    const scoreMs = dailyScore(run.rule, 60_000, 0, 1, free ? '' : run.day)
    const result = { run, free, scoreMs, timeMs: 60_000, deaths: 0, found: 1, best: true, mark: markDaily(null, run.day, scoreMs) }
    return renderToStaticMarkup(createElement(DailyEnd, { result, player: '', rank: null, status: 'idle', onModes() {}, onLogin() {} }))
  }
  const daily = summary(false)
  expect(daily).toContain('Viyana')
  expect(daily).toContain('2 eksik hatıra × 5 sn')
  expect(daily).toContain('+10 sn')
  expect(daily).toContain('1:10.0')
  expect(summary(true)).not.toContain('eksik hatıra')
})
