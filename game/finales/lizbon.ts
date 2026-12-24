import type { Prelude } from './types'

/**
 * Belém Kulesi'nin burcu, Tejo'nun ağzında: nehir gelgitle (A) dolar ve çekilir (8 sn). Burcun duvarı göğe dek çıkar;
 * altında, nehrin dibinde iki karoluk kemer. Su çekilince nehrin dibinden yürünür, kemerin altından geçilir (yüksek suda
 * dalınır). Karşı kıyı taşan bir kaya tabladır: altı oyuk, yüzü nehrin dibinden yedi karo yukarıda; kurudayken ne
 * zıplayarak ne duvardan sekerek çıkılır. Su yükselince yüzeyden sıçrayıp tablaya çıkılır. Nazar boncuğu nehrin ortasındaki
 * yüzen taşın üstünde (burç duvarından sekiz karo): yalnız yüksek suda yüzeyden sıçrayan ya da tabladan zıplayan alır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Belém Kulesi’nin burcu: Tejo gelir gider. Su çekilince nehrin dibinden yürü, kemerin altından geç. Karşı kıyının kayası yüksek: su yükselince yüz, yüzeyden sıçrayıp çık.'],
  hintsEn: ['The bastion of Belém Tower: the Tagus comes and goes. When the water ebbs, walk along the riverbed and under the arch. The far bank’s rock is high: when the water rises, swim and leap out from the surface.'],
  npcs: [{ name: 'Fenerci Tomás', look: 'ey3vgE', text: 'Kırk yıldır nehrin ağzındaki feneri yakarım; Tejo burada okyanusa karışır, gelip gitmesi hiç durmaz. Su yükselince nehrin ortasındaki taşa bak: yüzeyden sıçrayan, üstündeki mavi parıltıyı alır.' }],
  npcsEn: [{ name: 'Tomás the Lighthouse Keeper', text: 'For forty years I have lit the lamp at the river mouth; here the Tagus meets the ocean and never stops coming and going. When the water rises, look at the stone in the middle of the river: whoever leaps from the surface takes the blue glint on top of it.' }],
  chunks: [
    [
      '                  ###                                   ',
      '                  ###                                   ',
      '                  ###                                   ',
      '                  ###                                   ',
      '                  ###                                   ',
      '                  ###                                   ',
      '                  ###                                   ',
      '                  ###                                   ',
      '                  ###                                   ',
      '                  ###         !                         ',
      '                  ###                                   ',
      '                  ###        ###                        ',
      '                  ###                                   ',
      '            #AAAAA###AAAAAAAAAAAA############           ',
      '            #AAAAA###AAAAAAAAAAAA############           ',
      '          ###AAAAA###AAAAAAAAAAAAAAAA##########         ',
      '          ###AAAAA###AAAAAAAAAAAAAAAA##########         ',
      '        #####AAAAA###AAAAAAAAAAAAAAAA############       ',
      '        #####AAAAAAAAAAAAAAAAAAAAAAAA############       ',
      ' ?  n #######AAAAAAAAAAAAAAAAAAAAAAAA##############     ',
      '########################################################',
      '########################################################',
      '########################################################',
      '########################################################',
    ],
  ],
}
