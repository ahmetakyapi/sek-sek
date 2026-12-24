import type { Prelude } from './types'

/**
 * Trollenes Dører (the Troll Doors): the cellar of the Fløyen troll forest. Portals of one number are twins.
 *  1. A wall up to the sky stops the way; the turquoise doors (1) carry you through it.
 *  2. A small vault floats above the second room: its door (2) is the odd one out in the room, the charm is inside.
 *  3. A crumbling log lane over spikes, then the golden doors (3) carry you through the last wall.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Troll Kapıları: duvar gökyüzüne dek çıkar, geçmenin yolu kapılardan. Aynı renkli iki kapı kardeştir: birine gir, öbüründen çık. Odada fazladan bir kapı daha var: merak edeni ödüllendirir.'],
  hintsEn: ['The Troll Doors: the wall rises to the sky, so the doors are the way. Two doors of one colour are twins: step into one and come out of the other. There is one extra door in the room, and it rewards the curious.'],
  npcs: [{ name: 'Troll Bekçisi Ragna', look: 'ko1brT', text: 'Fløyen’in trolleri duvarların içinden gezer. Turkuaz kapı seni duvarın ötesine taşır, altın kapı da sondaki duvardan geçirir. Odanın ortasında mercan renkli bir kapı daha var: o seni havada duran küçük bir odaya çıkarır, nazar boncuğu orada saklı.' }],
  npcsEn: [{ name: 'Troll Keeper Ragna', text: 'The trolls of Fløyen walk through the walls. The turquoise door carries you past the wall, the golden door past the last one. In the middle of the room there is one more door, a coral one: it takes you to a small room hanging in the air, and the evil eye bead hides there.' }],
  chunks: [
    [
      '                 ####                       ####                    ',
      '                 ####                       ####                    ',
      '                 ####                       ####                    ',
      '                 ####                       ####                    ',
      '                 ####                       ####                    ',
      '                 ####   ##########          ####                    ',
      '                 ####   #        #          ####                    ',
      '                 ####   #        #          ####                    ',
      '                 ####   #        #          ####                    ',
      '                 ####   #        #          ####                    ',
      '                 ####   #        #          ####                    ',
      '                 ####   # 2    ! #          ####                    ',
      '                 ####   ##########          ####                    ',
      '                 ####                       ####                    ',
      '                 ####                       ####                    ',
      '                 ####                       ####                    ',
      '                 ####                       ####                    ',
      '                 ####                       ####                    ',
      '                 ####                       ####                    ',
      ' ?  n        1   ####   1   ^^  2        3  ####  3  F  ^^          ',
      '##################################XXXX##############################',
      '##################################    ##############################',
      '##################################^^^^##############################',
      '####################################################################',
    ],
  ],
}
