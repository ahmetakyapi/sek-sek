import { describe, expect, it } from 'vitest'
import { appHeight } from '@/lib/appHeight'

describe('appHeight (kök görünür alanı doldurur, ondan uzun olmaz)', () => {
  it('iOS ana ekran uygulaması kısa başlarsa kök ölçülen alanda kalır: alt sıra bandın altında kesilmez (20 Aralık 2026)', () => {
    // iPhone 16 Pro Max yatay: ekran 440, uygulama 378 başladı; eskiden kök 440'a uzuyor, Şehir Seç ve hesap satırı kesiliyordu
    expect(appHeight({ innerHeight: 378, visual: 378 })).toBe(378)
  })

  it('iOS uygulamayı tam boya büyütünce (resize) kök de büyür', () => {
    expect(appHeight({ innerHeight: 440, visual: 440 })).toBe(440)
  })

  it('innerHeight geç güncellenirse visualViewport büyüğü kazanır', () => {
    expect(appHeight({ innerHeight: 337, visual: 361.6 })).toBe(362)
  })

  it('visualViewport yoksa innerHeight', () => {
    expect(appHeight({ innerHeight: 720 })).toBe(720)
  })
})
