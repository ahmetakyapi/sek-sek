import type { BookId } from './types'

export interface StoryPage {
  title: string
  text: string
}

export const STORY: StoryPage[] = [
  {
    title: 'Sahaftaki Defter',
    text: '{name}, bir sahafın en alt rafında eski bir yol defteri buldu. Kapağında soluk harflerle tek bir kelime yazıyordu: Memleket. Kimden kaldığını sahaf da bilmiyordu; sayfaların altında hep aynı imza vardı: Gezgin.',
  },
  {
    title: 'Yarım Kalan Sayfalar',
    text: 'Her sayfa bir şehre ayrılmıştı. Her sayfada Gezgin’in kısa bir notu vardı: ne yenir, nereden bakılır, kime selam verilir. Notun altında da üç boş kutu. Her şehirden üç hatıra… Gezgin kutuları doldurmamış, defteri bulana bırakmıştı.',
  },
  {
    title: 'Son Satır',
    text: 'Son sayfada yalnızca bir cümle vardı: “Yolun sonu, başladığım yer.” {name} sırt çantasını hazırladı, kırmızı atkısını boynuna doladı. Defter tamamlanacaktı.',
  },
]

export const ENDING: StoryPage = {
  title: 'Defter Tamamlandı',
  text: '{name}, Bayburt Kalesi’nin burcunda defterin son sayfasını açtı. Üç kutu da doldu. Gezgin kimdi, yola neden buradan çıktı, defter söylemiyor; sayfanın köşesinde yalnız küçük bir not var: “Sıra sende.” Yol bitti ama memleket bitmez: sıradaki şehirler yolda.',
}

/**
 * Yurt dışı defterlerinin son sözü (`components/BookEnding.tsx`, Türkiye'nin ENDING'i gibi kısa): {name} yolcu, {city} defterin
 * son şehri (sayı yazılmaz; düzyazıda rakam yerine yolun kendisi anlatılır). İngilizcesi `content.en.ts` BOOK_ENDINGS_EN.
 */
export const BOOK_ENDINGS: Record<BookId, StoryPage> = {
  avrupa: {
    title: 'Avrupa Sayfaları Doldu',
    text: '{name}, {city} meydanında Avrupa sayfalarının sonuncusunu kapattı. Atina’nın mermerinden Londra’nın köprülerine, Venedik’in kanallarından Tuna’nın buharına yol şehir şehir aktı; her şehir defterde bir sayfa. Gezgin bu sayfaların kenarına hep aynı notu düşmüş: “Uzaklaştıkça ev daha iyi görünür.” Son sayfanın arasından boş bir kartpostal düştü; pulu yapıştırılmış, adresi yazılmamış. Belki de bir sonraki defterin ilk satırı odur.',
  },
  amerika: {
    title: 'Amerika Sayfaları Doldu',
    text: '{name}, {city} sokaklarında Amerika sayfalarının sonuncusunu kapattı. Kuzeyin gökdelenlerinden And Dağları’nın yamaçlarına yol şehir şehir aktı; her şehir defterde bir sayfa. Gezgin buraya kısa bir not bırakmış: “Okyanusun öbür yakasında da çay demlenir; yeter ki sofraya oturmayı bil.” Defterin arasından bir kartpostal daha düştü. Yol, sen yürüdükçe uzuyor.',
  },
  asya: {
    title: 'Asya Sayfaları Doldu',
    text: '{name}, {city} çarşısında Asya sayfalarının sonuncusunu kapattı. İpek Yolu’nun kervansaraylarından Uzak Doğu’nun tapınaklarına yol şehir şehir aktı; her şehir defterde bir sayfa. Gezgin son sayfaya tek bir cümle yazmış: “Yol, başladığın yere dönmek için de yürünür.” Defterin arasından son bir kartpostal düştü; arkasında tanıdık bir el yazısı: Sıra sende.',
  },
}

export const fill = (t: string, name: string) => t.replaceAll('{name}', name)
