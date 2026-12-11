/**
 * Canlı adres ve iOS uygulaması ayrımı. `IS_APP` derleme anında sabittir (`CAPACITOR_BUILD=1` → next.config `env`):
 * web paketinde `false` olur, uygulamaya özgü kod web'e hiç girmez.
 */
export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sek-sek.vercel.app'

export const IS_APP = process.env.NEXT_PUBLIC_APP_SHELL === '1'

/** Paylaşılan bağlantının kökü: tarayıcıda bulunulan adres, uygulamada canlı site (uygulamanın kendi kökeni dışarıdan açılmaz) */
export const siteOrigin = () => (IS_APP ? SITE : location.origin)

/** Sunucuda üretilen adres (skor kartı görseli): web'de göreli, uygulamada canlı site */
export const remote = (path: string) => (IS_APP ? SITE + path : path)

/**
 * Destek ve iletişim (App Store kuralı 1.2: kullanıcı içeriği olan uygulamada iletişim bilgisi yayımlanır). E-posta adresi
 * yalnız ortam değişkeninden gelir (`NEXT_PUBLIC_CONTACT_EMAIL`, depoya yazılmaz); yoksa projenin herkese açık GitHub sayfası.
 */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? ''
export const CONTACT_URL = 'https://github.com/ahmetakyapi/sek-sek/issues'
