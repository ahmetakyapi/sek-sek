import type { Prelude } from './types'

/**
 * Grossmünster terazisi: ikiz kulelerin arasında iki kefe, orta basamağın altında kripta. Galerinin ışık kapısı kriptadaki aynaya
 * bağlıdır: önce aşağı inip ışını yukarı çevir, sonra bir kefeyi batırıp yükselen öbür kefeden galeriye çık. Sırayı tersten kuran
 * galeride kapalı kapıyla karşılaşır ve geri iner. Nazar boncuğu kulenin arkasında, geri bakana görünen oyukta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Grossmünster Terazisi: Galerinin kapısını ışık açar, aynası orta basamağın altındaki kriptada. Kefeye basmadan önce sırayı kur.'],
  hintsEn: ['The Grossmünster Scales: Light opens the gallery gate; its mirror is in the crypt below the middle step. Work out the order before you step on the pan.'],
  npcs: [{ name: 'Zangoç Trudi', look: 'ky2bgJ', text: 'Kriptamızda taştan bir Şarlman oturur; efsaneye göre bu kiliseyi o kurmuş. Mavi boncuğu görmek isteyen, kuleden inince önüne değil arkasına baksın.' }],
  npcsEn: [{ name: 'Trudi the Sexton', text: 'A stone Charlemagne sits in our crypt; legend says he founded this church. If you want to see the blue bead, look behind you, not ahead, once you come down from the tower.' }],
  chunks: [
    [
      '              ###         Ä                ',
      '               Ü          Ä                ',
      '                          Ä                ',
      '                          Ä                ',
      '                          Ä                ',
      '                          Ä                ',
      '                          Ä                ',
      '                          Ä                ',
      '                          Ä                ',
      '                          Ä F              ',
      '                       ###########         ',
      '                           #######         ',
      '                           #######         ',
      '                           #######         ',
      '                           #######         ',
      '                           #######         ',
      '         âââ  ==  âââ      #######         ',
      '                           #######         ',
      '      ##                   ####  %         ',
      ' ?  n ##     Ş Ñ           ####! %   ^  ^  ',
      '########     ####          ################',
      '########     ####          ################',
      '########^^^^^####^^^^^^^^^^################',
      '###########################################',
    ],
  ],
}
