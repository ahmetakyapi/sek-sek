import { describe, expect, it } from 'vitest'
import { formatGap, formatSec, formatTotal, yuzde } from '../lib/storage'

describe('süre biçimi', () => {
  it('madalya süreleri dakika:saniye yazılır', () => {
    expect(formatSec(115)).toBe('1:55')
    expect(formatSec(150)).toBe('2:30')
    expect(formatSec(205)).toBe('3:25')
    expect(formatSec(60)).toBe('1:00')
    expect(formatSec(9)).toBe('0:09')
    expect(formatSec(23.5)).toBe('0:23.5')
    expect(formatSec(83.4)).toBe('1:23.4')
  })
  it('fark: bir dakikanın altında saniye, üstünde dakika:saniye', () => {
    expect(formatGap(12.34, 'tr')).toBe('12,3 sn')
    expect(formatGap(12.34, 'en')).toBe('12.3 s')
    expect(formatGap(65, 'tr')).toBe('1:05')
    // the finish time is cut to a tenth, so the gap is too: 4:07.09 against 3:25 reads 42,0
    expect(formatGap(42.09, 'tr')).toBe('42,0 sn')
    expect(formatGap(12.3, 'tr')).toBe('12,3 sn')
  })
})

it('uzun toplam saatle, yüzde dilin sırasıyla yazılır', () => {
  expect(formatTotal(134 * 60000 + 44400, 'tr')).toBe('2 sa 14 dk')
  expect(formatTotal(134 * 60000 + 44400, 'en')).toBe('2 h 14 min')
  expect(formatTotal(59 * 60000 + 59900, 'tr')).toBe('59:59.9')
  expect([yuzde(80, 'tr'), yuzde(80, 'en')]).toEqual(['%80', '80%'])
})
