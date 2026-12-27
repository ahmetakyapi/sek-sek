import type { Prelude } from './types'

/**
 * Panamá Viejo'nun çan kulesi: eski şehirden ayakta kalan üç katlı kule. Pano üç çanın sırasını verir (1-3-2): alttaki çan, en üst kat, sonra
 * dönüşte orta kat; orta katın taşları nöbet taşıdır, her zıplayışta yer değiştirir. Son çan zıplayarak çalınır, taş ayağın altından gider ve
 * yolcu doğru kapının önüne düşer. Nazar boncuğu en üst katın öbür ucundaki kapalı gözde: çanı çalıp
 * hemen inen görmez; göz dışarı açılmaz, yoksa son çan atlanıyordu (elle oynandı).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Panamá Viejo Kulesi: Çanları panodaki sırayla çal, yanlış çanın altından zıplamadan geç. Orta katın taşları her zıplayışında yer değiştirir.'],
  hintsEn: ['The Tower of Panamá Viejo: Ring the bells in the board’s order, and walk beneath a wrong one without jumping. The middle floor’s stones swap every time you jump.'],
  npcs: [{ name: 'Müze Bekçisi Zenaida', look: 'ky4bgJ', text: 'Kule 17. yüzyıldan kalma. 1671’de şehir yandı, taşları gitti, o ayakta kaldı. Çan bir zamanlar yangını da şenliği de haber verirdi. En üst katın ucundaki taşları yokla: ardında, tuzlu karanlığın içinde mavi bir göz parlar.' }],
  npcsEn: [{ name: 'Zenaida the Museum Keeper', text: 'The tower dates from the 17th century. In 1671 the city burned and its stones were carried off, but this stayed standing. Its bells once called out fires and feast days alike. Feel along the stones at the far end of the top floor: behind them a blue eye glints in the salty dark.' }],
  chunks: [
    [
      '              ##                  #####       ',
      '              ##                  #####       ',
      '              ##                  #####       ',
      '              ##                  #####       ',
      '              ##             ß    #####       ',
      '              ##                  %% ##       ',
      '              ##                  %%!##       ',
      '              ##   #####################      ',
      '              ##   ##             ##          ',
      '              ##   ##             ##          ',
      '              ##   ##ß            ##          ',
      '              ##                  ##          ',
      '              ##                  ##          ',
      '              #######éééÉÉÉ####   ##          ',
      '              ##             ##   ##          ',
      '              ##             ##   ##          ',
      '    øøøø      ##             ##   ŠŠ          ',
      '                    ß        ##   ŠŠ          ',
      '                                  ŠŠ          ',
      ' ?        n                       ŠŠ     ^    ',
      '##############################################',
      '##############################################',
      '##############################################',
      '##############################################',
    ],
  ],
}
