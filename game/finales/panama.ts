import type { Prelude } from './types'

/**
 * Panamá Viejo'nun çan kulesi: eski şehirden ayakta kalan üç katlı kule. Pano üç çanın sırasını verir (1-3-2): alttaki çan, en üst kat, sonra
 * dönüşte orta kat; orta katın taşları nöbet taşıdır, her zıplayışta yer değiştirir. Son çan zıplayarak çalınır, taş ayağın altından gider ve
 * yolcu doğru kapının önüne düşer. Nazar boncuğu en üst katın öbür ucundaki pencerede: çanı çalıp hemen inen görmez.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Panamá Viejo Kulesi: Panodaki üç biçim çanların sırasıdır; yanlış çan sırayı baştan başlatır, altından zıplamadan geçersen çalmaz. Orta katın kalkanlı ve baklavalı taşları her zıplayışında nöbet değiştirir. Üç çan doğru sırayla çalınca alttaki kapı açılır.'],
  hintsEn: ['The Tower of Panamá Viejo: The three shapes on the board give the order of the bells; a wrong bell starts it over, but walk beneath one without jumping and it stays silent. The shield and diamond stones on the middle floor swap guard every time you jump. Ring all three in order and the gate below opens.'],
  npcs: [{ name: 'Müze Bekçisi Zenaida', look: 'ky4bgJ', text: 'Kule 17. yüzyıldan kalma. 1671’de şehir yandı, taşları gitti, o ayakta kaldı. Çan bir zamanlar yangını da şenliği de haber verirdi. En üst katın penceresinden denize bak: tuzlu ışığın içinde mavi bir göz parlar.' }],
  npcsEn: [{ name: 'Zenaida the Museum Keeper', text: 'The tower dates from the 17th century. In 1671 the city burned and its stones were carried off, but this stayed standing. Its bells once called out fires and feast days alike. Look to the sea from the window on the top floor: a blue eye glints in the salty light.' }],
  chunks: [
    [
      '              ##                  ##          ',
      '              ##                  ##          ',
      '              ##                  ##          ',
      '              ##                  ##          ',
      '              ##             ß    ##          ',
      '              ##                  %%          ',
      '              ##                  %%!         ',
      '              ##   ###################        ',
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
