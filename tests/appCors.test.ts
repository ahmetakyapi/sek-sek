import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { crossSite } from '../lib/sameOrigin'
import { proxy } from '../proxy.web'

/**
 * iOS uygulaması (Capacitor, `capacitor://localhost`) API'ye canlı siteden ulaşır: CORS yalnız bu kökene açılır, çerez
 * paylaşılmaz; CSRF süzgeci uygulamanın yazma isteklerini geçirir, başka sitelerinkini reddetmeyi sürdürür.
 */
const APP = 'capacitor://localhost'
const req = (method: string, origin?: string, extra: Record<string, string> = {}) =>
  new NextRequest('https://sek-sek.vercel.app/api/scores', { method, headers: { ...(origin ? { origin } : {}), ...extra } })

describe('iOS uygulaması: CORS ve CSRF', () => {
  it('ön uçuş (OPTIONS) uygulama kökenine 204 ve izin başlıkları döner, çerez izni vermez', () => {
    const r = proxy(req('OPTIONS', APP, { 'access-control-request-method': 'POST' }))
    expect(r.status).toBe(204)
    expect(r.headers.get('access-control-allow-origin')).toBe(APP)
    expect(r.headers.get('access-control-allow-methods')).toContain('DELETE')
    expect(r.headers.get('access-control-allow-headers')).toContain('x-seksek-oyuncu')
    expect(r.headers.get('access-control-allow-credentials')).toBeNull()
  })

  it('uygulamanın GET ve POST isteği izin başlığıyla sürer', () => {
    for (const m of ['GET', 'POST']) {
      const r = proxy(req(m, APP))
      expect(r.headers.get('x-middleware-next')).toBe('1')
      expect(r.headers.get('access-control-allow-origin')).toBe(APP)
    }
  })

  it('başka köken ya da kökensiz istek için CORS başlığı yok', () => {
    for (const o of ['https://kotu.example', 'capacitor://kotu', 'http://localhost', undefined]) {
      const r = proxy(req('GET', o))
      expect(r.headers.get('access-control-allow-origin'), String(o)).toBeNull()
    }
  })

  it('CSRF: uygulama kökeni geçer (Sec-Fetch-Site cross-site olsa da), taklit kökenler reddedilir', () => {
    expect(crossSite(req('POST', APP, { 'sec-fetch-site': 'cross-site' }))).toBe(false)
    expect(crossSite(req('POST', 'capacitor://kotu', { 'sec-fetch-site': 'cross-site' }))).toBe(true)
    expect(crossSite(req('POST', 'https://kotu.example'))).toBe(true)
    expect(crossSite(req('POST', 'https://sek-sek.vercel.app', { host: 'sek-sek.vercel.app', 'sec-fetch-site': 'same-origin' }))).toBe(false)
  })
})
