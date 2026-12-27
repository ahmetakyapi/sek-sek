/**
 * Ölçüme giden adres: sorgu ve çapa silinir (`?yaris=<şehir>~<ad>` yolcu adı, `?ozel=` harita kodu taşır), profil yolundaki
 * yolcu adı yolun kalıbıyla değişir. /privacy sayfası "adreslerdeki ad gönderilmeden silinir" der: ad taşıyan yeni yol buraya eklenir.
 */
export const telemetryUrl = (url: string) => {
  const u = new URL(url)
  u.search = ''
  u.hash = ''
  if (/^\/player\/./.test(u.pathname)) u.pathname = '/player/[name]'
  return u.toString()
}
