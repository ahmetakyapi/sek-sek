import { describe, expect, it } from 'vitest'
import { appHeight, type ViewportSample } from '@/lib/appHeight'

/** iPhone 15 Pro: iOS ekran ölçüsünü yönden bağımsız dikey verir (393 × 852) */
const iphone = (o: Partial<ViewportSample>): ViewportSample => ({
  innerWidth: 852,
  innerHeight: 393,
  visual: 393,
  screenWidth: 393,
  screenHeight: 852,
  ios: true,
  standalone: true,
  ...o,
})

describe('appHeight (yatay telefonda altta bant kalmaz)', () => {
  it('ana ekran uygulamasında döndürmeden sonra kısa kalan görüntü alanı ekranın kısa kenarına tamamlanır', () => {
    // 19 Aralık 2026 ekran görüntüsü: içerik 393 yerine ~337 CSS px'te bitiyordu
    expect(appHeight(iphone({ innerHeight: 337, visual: 337 }))).toBe(393)
  })

  it('dikeyde ölçülen yükseklik kullanılır: WebView kısalırsa alt kontroller ekran dışına itilmez', () => {
    expect(appHeight(iphone({ innerWidth: 393, innerHeight: 793, visual: 793 }))).toBe(793)
  })

  it('Safari sekmesinde araç çubuğu açıkken görünür alan kullanılır, kontroller çubuğun altına inmez', () => {
    expect(appHeight(iphone({ standalone: false, innerHeight: 343, visual: 343 }))).toBe(343)
  })

  it('innerHeight geç güncellenirse visualViewport büyüğü kazanır', () => {
    expect(appHeight(iphone({ standalone: false, innerHeight: 337, visual: 361.6 }))).toBe(362)
  })

  it('Android ekran ölçüsü sistem çubuklarını saydığı için kullanılmaz', () => {
    expect(appHeight(iphone({ ios: false, innerWidth: 412, innerHeight: 860, visual: 860, screenWidth: 412, screenHeight: 915 }))).toBe(860)
  })

  it('iPad Bölünmüş Görünüm: pencere ekrandan darsa ekran ölçüsü kullanılmaz', () => {
    expect(appHeight(iphone({ innerWidth: 678, innerHeight: 1000, visual: 1000, screenWidth: 1024, screenHeight: 1366 }))).toBe(1000)
  })

  it('ölçülen alan ekran ölçüsünden büyükse küçültülmez', () => {
    expect(appHeight(iphone({ innerHeight: 400, visual: 400 }))).toBe(400)
  })
})
