import type { Prelude } from './types'

/**
 * Biosphère: çevre müzesinin kubbesi iki mevsimlidir (evren kapısı `0`; güneş taşı `(` yazın, gölge taşı `)` kışın katı). Üç küreden ilki
 * tuzaktır: dokunan kışı getirir ve cam köprü önünden kaybolur (üstünden atlanır ya da ikinci kez dokunulur). Ortadaki küre döşemedeki yaz
 * camını siler, alttaki küre yazı geri getirir ve son bacanın kış camını açar. Nazar boncuğu son bacanın dibini geçince, duvarın dibindeki karanlık ağızda.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Biosphère: Işıklı küre kubbeye yazı ya da kışı getirir. Bazı camlar yalnız yazın, bazıları yalnız kışın sağlamdır; öbür mevsimde içinden geçilir. Yürüyecek misin, düşecek misin? Önündeki cama bak; gerekmiyorsa kürenin üstünden atla.'],
  hintsEn: ['The Biosphère: The glowing globe brings summer or winter to the dome. Some panes are solid only in summer, others only in winter; in the other season you pass right through. Do you want to walk on it or drop through it? Look at the pane ahead, and jump over the globe if you do not need it.'],
  npcs: [{ name: 'Müze Rehberi Thérèse', look: 'ko2rcI', text: 'Bu kubbe 1967 Dünya Fuarı için yapıldı. Saydam örtüsü 1976’da yandı, çelik iskeleti ayakta kaldı; şimdi içinde çevreyi anlatıyoruz. Son bacaya gelen herkes yukarı bakar. Sen bir de duvarın dibine bak, orada mavi bir göz üşüyor.' }],
  npcsEn: [{ name: 'Thérèse the Museum Guide', text: 'This dome was built for the 1967 World’s Fair. Its skin burned in 1976 but the steel frame stood; now we teach about the environment inside it. Everyone who reaches the last shaft looks up. Look at the foot of the wall too; a blue eye is shivering there.' }],
  chunks: [
    [
      '        ##                         ##              ',
      '        ##                         ##              ',
      '        ##                         ##              ',
      '        ##                         ##              ',
      '        ##                         ##              ',
      '        ##                         ##   ##         ',
      '        ##                         ##   ##         ',
      '        ##                         ##   ##         ',
      '        ##                         ##   ##         ',
      '        ##      0             0    ##   ##         ',
      '        ##   ######   (((   #####((##   ##         ',
      '        ##   ######         ####   ##   ##         ',
      '        ##   ######         ####   ##   ##         ',
      '        ##   ######^^^^^^^^^####   ##   ##         ',
      '        ##   ###################   ##)))##         ',
      '        ##   ###################   ##   ##         ',
      '        ##   ###################   ##   #####      ',
      '             ###################        #####      ',
      '             ###################        %% ##      ',
      ' ?   n       ###################    0   %%!##      ',
      '###################################################',
      '###################################################',
      '###################################################',
      '###################################################',
    ],
  ],
}
