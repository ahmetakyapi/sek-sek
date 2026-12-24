import type { Prelude } from './types'

/**
 * Plaza de Armas, iki katlı çizim: üst katın sahte taşı alt katın merdivenidir. Önce gözetleme kulesinin bacası, tepeden iki katın
 * ışığı birlikte görünür; sonra üstten alta düşülür, orta basamaktan yeniden üste çıkılır, sonda bir kez daha düşülür.
 * Nazar boncuğu gözetleme taşının içindeki kovukta: alt kata inince ileri değil geri bakan görür.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Plaza de Armas: Çizim iki katlı. Üst kattaki sahte taş her zaman tuzak değildir, altında gerçek bir taş varsa merdivendir. Tepeye çık, iki katı birlikte ezberle.'],
  hintsEn: ['Plaza de Armas: The drawing has two storeys. A false stone upstairs is not always a trap; with a real one beneath it, it is a stairway. Climb to the top and learn both storeys together.'],
  npcs: [{ name: 'Meydan Bekçisi Juana', look: 'ky4ewJ', text: 'Akşamları bu meydanda herkes çizgilerden konuşur ama kimse aynı şeyi anlatmaz. Mavi boncuk, baktığın taşın karnında durur; alt kata inen herkes ileri koştuğu için onu göremez.' }],
  npcsEn: [{ name: 'Juana of the Square', text: 'In the evenings everyone in this square talks about the lines, and no two tell the same story. The blue bead sits in the belly of the stone you look out from; everyone who drops to the lower storey runs ahead and never sees it.' }],
  chunks: [
    [
      '      ###                                            ',
      '      ###                                            ',
      '      ###                                            ',
      '      ###                                            ',
      '      ###                                            ',
      '      ###                                            ',
      '      ###                                            ',
      '      ###                                            ',
      '      ###    F                                       ',
      '      ###   #####                                    ',
      '      ###   #####êêÊÊÊÊÊÊÊÊÊêêêÊÊÊÊÊÊ                ',
      '      ###   ##            ==                         ',
      '      ###   ##!                                      ',
      '      ###   #####ÊÊêêêêÊÊÊêêÊÊÊêêêÊÊÊ#####           ',
      '      ###   #####                    #####           ',
      '      ###   #####                    #####           ',
      '      ###   #####                    #####           ',
      '      ###   #####                    #####           ',
      '            #####                    #####           ',
      ' ? n        #####^^^^^^^^^^^^^^^^^^^^#####   ^  ^    ',
      '#####################################################',
      '#####################################################',
      '#####################################################',
      '#####################################################',
    ],
  ],
}
