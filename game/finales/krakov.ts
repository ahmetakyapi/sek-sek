import type { Prelude } from './types'

/**
 * Wieliczka'nın lamba kolu: tek plaka dizisi, üç oda. Plaka perdelerin ve taşların hâlini çevirir: `[` taşı plaka basılana dek (kapalı
 * hâlde) sağlam, `]` taşı basılınca sağlam. İlk plaka (ON) `]` tuz basamaklarını sağlamlaştırır (tepede nazar boncuğu) ve `[` perdesini
 * açar; ikinci plaka (OFF) ilk çukurun `[` taşlarını sağlamlaştırır, üçüncü plaka (ON) son çukurun `]` taşlarını. Bayraklar plakaların
 * hemen ardında: düşen o hâlde doğar. Sıra mantığı: her çukurdan önce o çukurun taşlarına uyan hâli kur.
 */
export const prelude: Prelude = {
  medal: 55,
  hints: ['Lambalı galeri: plakaya basınca taşların hâli döner. Önündeki çukurun taşları şimdi sağlam mı, hayalet mi, ona bak; değilse plakaya yeniden bas.'],
  hintsEn: ['The lamp passage: stepping on a plate flips the stones. Check whether the stones of the pit ahead are solid or ghostly right now; if not, press a plate again.'],
  npcs: [{ name: 'Madenci Bogdan', look: 'ey2fgNm', text: 'Galeride her lamba bir plakaya bağlı: basınca bir taş sırası yanar, öbürü söner. İlk plakaya basınca basamaklar belirir, tepesinde mavi bir göz parlıyor; sonra perde açılır. Çukurdan önce o çukurun taşlarına uyan plakaya bas, yanlışsa geri dönüp yeniden bas.' }],
  npcsEn: [{ name: 'Bogdan the Miner', text: 'Every lamp in the gallery is wired to a plate: press it and one row of stones lights up while the other goes dark. The first plate raises steps, and a blue eye glows at the top; then the curtain opens. Before each pit press the plate that matches that pit’s stones; if it is wrong, walk back and press again.' }],
  chunks: [
    [
      '                         [                                              ',
      '                         [                                              ',
      '                         [                                              ',
      '                         [                                              ',
      '                         [                                              ',
      '                         [                                              ',
      '                         [                                              ',
      '                         [                                              ',
      '                         [                                              ',
      '                         [                                              ',
      '                         [                                              ',
      '                         [                                              ',
      '                         [                                              ',
      '                     !   [                                              ',
      '                    ]]   [                                              ',
      '                         [                                              ',
      '                 ]]      [                                              ',
      '                         [                                              ',
      '              ]]         [                                              ',
      ' ?  n      _             [     _  F                 _  F                ',
      '####################################  [[   [[  ###########  ]]   ]]   ##',
      '####################################^^##^^^##^^###########^^##^^^##^^^##',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
